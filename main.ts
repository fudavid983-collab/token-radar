import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { readSnapshot, source, writeAtomic } from './src/data.ts'
import { sealedStories, sealedStoryScript, writeSealedEntry } from './src/dossier.ts'
import { farmingPlan, farmingTiers } from './src/farming.ts'
import { rank, weights } from './src/ranking.ts'

type HistoryPoint = { date: string, tvl: number | null, missingReason?: string }
type HistoryObservation = {
  source: string
  retrievedAt?: string
  points: Record<string, HistoryPoint>
  missingReason?: string
}
type OfficialUrlObservation = { source: string, retrievedAt: string, url: string, missingReason?: string }
type DetailObservations = {
  snapshotAt: string
  history: Record<string, HistoryObservation>
  officialUrls?: Record<string, OfficialUrlObservation>
  peerFdv: Record<string, { fdv: number | null, asOf: string }>
  peerFdvSource: string
}

const dimensions = Object.keys(weights) as (keyof typeof weights)[]
type Ranking = ReturnType<typeof rank>
type Row = Ranking['ranked'][number] | Ranking['withoutTwin'][number]

function scoreRows({ ranked, withoutTwin }: Ranking, activity: Map<string, number>) {
  const inputs = new Map([...ranked, ...withoutTwin].map(({ slug, components }) => [slug, {
    scale: components.scale.raw,
    monetization: components.monetization.raw,
    users: activity.get(slug) ?? null,
    category: components.category.raw,
    readiness: components.readiness.raw
  }]))
  const bounds = Object.fromEntries(dimensions.map(key => {
    const values = [...inputs.values()].flatMap(input => input[key] === null ? [] : [input[key]])
    return [key, { min: values.length ? Math.min(...values) : null,
      max: values.length ? Math.max(...values) : null }]
  })) as Record<keyof typeof weights, { min: number | null, max: number | null }>

  function scoreFor(row: Row) {
    const input = inputs.get(row.slug)!
    let weightedScore = 0
    let weightUsed = 0
    const missingDimensions = dimensions.filter(key => input[key] === null)
    const components = Object.fromEntries(dimensions.map(key => {
      const raw = input[key]
      const weight = weights[key]
      const { min, max } = bounds[key]
      if (raw === null || min === null || max === null) {
        return [key, { raw, score: null, normalized: null, weight }]
      }
      const score = min === max ? 50 :
        100 * (Math.log1p(raw) - Math.log1p(min)) / (Math.log1p(max) - Math.log1p(min))
      weightedScore += score * weight
      weightUsed += weight
      // The dashboard radar reads normalized fractions. Score exposes the same result on a 0–100 scale.
      return [key, { raw, score, normalized: score / 100, weight }]
    }))
    return { score: Math.round(100 * weightedScore / weightUsed) / 100, weightUsed, components, missingDimensions }
  }

  const scored = ranked.map(row => {
    const { missingDimensions, ...scores } = scoreFor(row)
    const anchor = row.tvl * row.twinDetails.mcap / row.twinDetails.tvl
    return { ...row, ...scores, fdvMid: Math.round(2 * anchor),
      signals: { ...row.signals, missingDimensions } }
  }).sort((a, b) => b.score - a.score || b.tvl - a.tvl || a.slug.localeCompare(b.slug, 'en'))

  return {
    bounds,
    ranked: scored.map((row, index) => ({ ...row, rank: index + 1 })),
    withoutTwin: withoutTwin.map(row => ({ ...row, ...scoreFor(row),
      airdropScenario: { low: null, high: null, reason: '暂无对标，无法估算' } }))
  }
}

async function writeScoringBoard() {
  const { fetchedAt, protocols } = await readSnapshot()
  const base = rank(protocols, fetchedAt)
  const activity = new Map(protocols.flatMap(protocol => {
    const change = 'change_7d' in protocol ? protocol.change_7d : undefined
    return typeof change === 'number' && Number.isFinite(change) ? [[protocol.slug, Math.abs(change)] as const] : []
  }))
  const { ranked, withoutTwin, bounds } = scoreRows(base, activity)
  const { exclusions } = base
  const board = ranked.slice(0, 150)
  const observations: DetailObservations = JSON.parse(
    await readFile(new URL('./data/detail-observations.json', import.meta.url), 'utf8')
  )
  const observationsMatch = observations.snapshotAt === fetchedAt
  const protocolsBySlug = new Map(protocols.map(protocol => [protocol.slug, protocol]))
  const scoring = {
    dimensions: {
      scale: { label: 'Scale', rawUnit: 'USD', rule: 'Reported protocol TVL' },
      monetization: { label: 'Monetization', proxy: '费用适配器覆盖', rawUnit: 'adapter flag', rule: '1 if a fees adapter is recorded; revenue amounts are unavailable' },
      users: { label: 'Users', proxy: '七日 TVL 变动幅度', rawUnit: 'percentage points', rule: 'Absolute value of snapshot change_7d as a TVL activity proxy' },
      category: { label: 'Sector', rawUnit: 'protocols', rule: 'Same-category count after TVL, status and category filters, including tokenized peers' },
      readiness: { label: 'Readiness', rawUnit: 'days', rule: 'Whole days since DefiLlama listing, used as a maturity proxy' }
    },
    weights,
    bounds,
    maxima: Object.fromEntries(dimensions.map(key => [key, bounds[key].max])),
    normalization: 'For each dimension, score = 100 × (ln(1 + x) − ln(1 + min)) / (ln(1 + max) − ln(1 + min)). Bounds use observed values across all candidates passing eligibility, including those without a peer. When min = max, observed inputs receive 50 points.',
    aggregation: 'Total = sum of (dimension score × nominal weight) ÷ sum of nominal weights for observed dimensions, rounded to two decimals. Missing inputs and scores stay null and are excluded from both sums.'
  }

  function tvlChange(snapshotTvl: number, history: HistoryObservation | undefined, days: number) {
    const point = history?.points[days]
    const tvl = point?.tvl ?? null
    return {
      days, date: point?.date ?? null, tvl,
      changeUsd: tvl == null ? null : snapshotTvl - tvl,
      changeFraction: tvl == null || tvl <= 0 ? null : snapshotTvl / tvl - 1,
      missingReason: tvl == null ? point?.missingReason ?? history?.missingReason ??
        'No frozen daily observation for this date and board snapshot.' :
        tvl <= 0 ? 'Baseline TVL must be positive to calculate a percentage change.' : null
    }
  }

  function historyFor(slug: string) {
    return observationsMatch ? observations.history[slug] : undefined
  }

  function protocolSource(slug: string) {
    return `https://api.llama.fi/protocol/${encodeURIComponent(slug)}`
  }

  const officialUrlChecks = board.filter(row => row.url === '').flatMap(({ slug, name }) => {
    const observation = observationsMatch ? observations.officialUrls?.[slug] : undefined
    return observation ? [{ slug, name, ...observation }] : []
  })
  const verifiedUrls = new Map(officialUrlChecks.filter(check => check.url && !check.missingReason)
    .map(({ slug, url }) => [slug, url]))
  const tvlGrowth30d = board.slice(0, 50).map(({ slug, tvl }) => {
    const history = historyFor(slug)
    return {
      slug,
      source: history?.source ?? protocolSource(slug),
      retrievedAt: history?.retrievedAt ?? null,
      snapshotTvl: tvl,
      ...tvlChange(tvl, history, 30)
    }
  })

  const growthBySlug = new Map(tvlGrowth30d.map(growth => [growth.slug, growth]))
  const boardWithGrowth = board.map(row => {
    const resolved = { ...row, url: verifiedUrls.get(row.slug) ?? row.url }
    const growth = growthBySlug.get(row.slug)
    if (growth?.changeFraction == null) return resolved
    return { ...resolved, tvlGrowth30d: { baselineDate: growth.date, baselineTvl: growth.tvl, changeFraction: growth.changeFraction } }
  })

  function categoryMissing(category: string | null) {
    const value = category?.trim()
    return !value || /^(?:-|n\/a|unknown|unclassified)$/i.test(value)
  }

  const sectors = new Map<string | null, { category: string | null; slugs: string[]; tvl: number; scoreSum: number }>()
  for (const { category, slug, tvl, score } of boardWithGrowth) {
    const track = categoryMissing(category) ? null : category
    const sector = sectors.get(track) ?? { category: track, slugs: [], tvl: 0, scoreSum: 0 }
    sector.slugs.push(slug)
    sector.tvl += tvl
    sector.scoreSum += score
    sectors.set(track, sector)
  }
  const heatmap = [...sectors.values()]
    .map(({ scoreSum, ...sector }) => ({ ...sector, meanScore: scoreSum / sector.slugs.length }))
    .sort((a, b) => b.tvl - a.tvl || (a.category ?? '').localeCompare(b.category ?? '', 'en'))

  const details = boardWithGrowth.slice(0, 20).map(row => {
    const protocol = protocolsBySlug.get(row.slug)
    const peerId = protocolsBySlug.get(row.twinDetails.slug)?.gecko_id
    const quote = observationsMatch && peerId ? observations.peerFdv[peerId] : undefined
    const peerFdv = quote?.fdv ?? null
    const marketCapToTvl = row.twinDetails.mcap / row.twinDetails.tvl
    const anchor = row.tvl * row.twinDetails.mcap / row.twinDetails.tvl
    const history = historyFor(row.slug)
    const plan = farmingPlan(row.slug)
    const fractions = [0.05, 0.10]
    const [low, high] = fractions.map(fraction =>
      peerFdv == null ? null : Math.round(peerFdv * fraction * 100) / 100
    )

    return {
      ...row,
      positioning: protocol?.description?.split(/(?<=[.!?])\s+(?=[A-Z])/u)[0] || protocol?.category || row.category,
      valuation: {
        peer: {
          ...row.twinDetails,
          name: row.twin,
          tvlSource: source,
          tvlAsOf: fetchedAt,
          fdv: peerFdv,
          fdvSource: observations.peerFdvSource,
          fdvAsOf: quote?.asOf ?? null,
          coinGeckoId: peerId ?? null,
          fdvToTvl: peerFdv == null ? null : peerFdv / row.twinDetails.tvl,
          marketCapToTvl
        },
        anchor,
        multipliers: [1, 2, 3],
        potentialFdvUsd: { low: row.fdvLow, mid: row.fdvMid, high: row.fdvHigh },
        calculation: 'Anchor = candidate TVL × peer circulating market cap ÷ peer TVL. Low, mid and high FDV equal 1×, 2× and 3× the unrounded anchor, each rounded to the nearest USD.',
        peerSelection: 'Same-category tokenized peer with the nearest TVL by absolute log ratio; ties resolved by slug.'
      },
      timeline: {
        snapshot: { date: fetchedAt, tvl: row.tvl, source },
        source: history?.source ?? protocolSource(row.slug),
        retrievedAt: history?.retrievedAt ?? null,
        method: 'Compare the board snapshot with the daily series at midnight UTC 30 or 90 calendar days before the snapshot date.',
        changes: [30, 90].map(days => tvlChange(row.tvl, history, days))
      },
      farming: {
        status: plan ? 'conditional_checklist' : 'checklist_unavailable',
        guide: plan?.guide ?? null,
        tiers: farmingTiers,
        steps: plan?.steps ?? null,
        airdropScenario: {
          basis: 'peer_fdv',
          peerFdv,
          fractions, low, high,
          scope: 'Hypothetical total distribution value in USD. Eligibility, issuance and individual allocations are unverified.'
        }
      }
    }
  })

  const missingLabel = '未分类/缺失'
  const missingSectorSlugs = new Set(heatmap.find(sector => sector.category === null)?.slugs)
  const detailsBySlug = new Map(details.map(row => [row.slug, row]))
  const missingBoardFields = boardWithGrowth.flatMap(row => {
    const fields = row.signals.missingDimensions.map(key => `components.${key}`)
    if (missingSectorSlugs.has(row.slug)) fields.push('category')
    if (!row.chain?.trim()) fields.push('chain')
    if (!row.url?.trim()) fields.push('url')
    const growth = growthBySlug.get(row.slug)
    if (growth && growth.changeFraction == null) fields.push('tvlGrowth30d.changeFraction')
    const detail = detailsBySlug.get(row.slug)
    if (detail) {
      if (detail.valuation.peer.fdv == null) fields.push('valuation.peer.fdv')
      if (detail.valuation.peer.fdvAsOf == null) fields.push('valuation.peer.fdvAsOf')
      if (detail.valuation.peer.coinGeckoId == null) fields.push('valuation.peer.coinGeckoId')
      for (const change of detail.timeline.changes) {
        if (change.changeFraction == null) fields.push(`timeline.changes[${change.days}d].changeFraction`)
      }
      if (detail.farming.steps == null) fields.push('farming.steps')
      if (detail.farming.airdropScenario.low == null) fields.push('farming.airdropScenario.low', 'farming.airdropScenario.high')
    }
    return fields.length ? [{ slug: row.slug, fields }] : []
  })
  const allExclusions = [
    ...exclusions,
    ...ranked.slice(board.length).map(({ slug, name, category, tvl, rank }) =>
      ({ slug, name, category, tvl, rank, reasons: ['board_cutoff'] }))
  ]
  const dossier = {
    source, fetchedAt, scoring,
    counts: {
      scanned: protocols.length, excludedByFilter: exclusions.length,
      withoutTwin: withoutTwin.length, ranked: ranked.length, board: board.length, detailed: details.length
    },
    heatmapCoverage: {
      protocols: boardWithGrowth.length,
      sectors: heatmap.filter(sector => sector.category !== null).length,
      missingSector: missingSectorSlugs.size
    },
    heatmap,
    homepageStories: {
      snapshot: 'input/snapshot.json',
      scope: 'Sealed homepage board. Growth uses positive seven-day TVL changes in percentage points. TVL and sector shares use total observed TVL.',
      ...sealedStories()
    },
    missingData: {
      label: missingLabel,
      boardFields: missingBoardFields,
      exclusionFields: allExclusions.flatMap(({ slug, category, tvl }) => {
        const fields = []
        if (categoryMissing(category)) fields.push('category')
        if (tvl == null) fields.push('tvl')
        return fields.length ? [{ slug, fields }] : []
      }),
      withoutTwinFields: withoutTwin.map(({ slug, missingDimensions, category }) => ({
        slug,
        fields: ['valuation', ...missingDimensions.map(key => `components.${key}`),
          ...(categoryMissing(category) ? ['category'] : [])]
      }))
    },
    missingOfficialUrls: boardWithGrowth.filter(row => !row.url?.trim())
      .map(({ slug, name }) => ({ slug, name })),
    officialUrlChecks,
    tvlGrowth30d,
    exclusionRules: {
      tvl_missing: 'No TVL observation in the snapshot.',
      tvl_below_minimum: 'Reported TVL below $1M.',
      inactive: 'Flagged as deprecated, rugged or dead.',
      excluded_category_or_wrapper: 'Wrapping, staking (including restaking), centralized exchange / Anchor BTC category, or known wrapper name or description.',
      token_signal: 'Evidence of an issued token from snapshot token metadata or positive circulating market cap on the protocol or a linked protocol.',
      board_cutoff: 'Passed the filters and has a peer, but ranked below the first 150 entries.'
    },
    exclusions: allExclusions,
    withoutTwin,
    entries: details
  }

  const dashboard = {
    source,
    fetchedAt,
    snapshotCount: protocols.length,
    rankedCount: ranked.length,
    withoutTwin: withoutTwin.length,
    unmatched: withoutTwin.map(({ name, airdropScenario }) => ({ name, reason: airdropScenario.reason })),
    boardCount: board.length,
    heatmap,
    entries: boardWithGrowth.map(row => {
      const { rank, slug, name, tvl, category, score, weightUsed, fdvLow, fdvMid, fdvHigh, twin, signals } = row
      const tvlGrowth30d = 'tvlGrowth30d' in row ? row.tvlGrowth30d : undefined
      return { rank, slug, name, tvl, category, score, weightUsed, fdvLow, fdvMid, fdvHigh, twin,
        missingDimensions: signals.missingDimensions, tvlGrowth30d }
    }),
    details,
    scoring
  }

  const outputs = {
    'board.json': JSON.stringify(boardWithGrowth, null, 2) + '\n',
    'dossier.json': JSON.stringify(dossier, null, 2) + '\n',
    'dashboard/data.js': `globalThis.tokenRadar = ${JSON.stringify(dashboard)};\n`,
    'dashboard/story-data.js': sealedStoryScript()
  }
  await Promise.all(Object.entries(outputs).map(([path, content]) =>
    writeAtomic(fileURLToPath(new URL(path, import.meta.url)), content)
  ))
  console.log(`Generated ${board.length} board entries and ${details.length} dossiers from ${protocols.length} protocols`)
}

const { values } = parseArgs({ options: { input: { type: 'string' }, output: { type: 'string' } } })

// The competition mounts sealed input and a writable output directory.
if (values.input !== undefined || values.output !== undefined ||
    process.env.MAKEFUN_OUTPUT_DIR || existsSync('/input/snapshot.json') || existsSync('/output')) {
  writeSealedEntry(values)
} else {
  await writeScoringBoard()
}
