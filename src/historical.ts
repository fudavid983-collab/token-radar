import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { readSnapshot, source, writeAtomic } from './data.ts'
import { farmingPlan, farmingTiers } from './farming.ts'
import { rank, weights } from './ranking.ts'

type HistoryPoint = { date: string, tvl: number | null, missingReason?: string }
type HistoryObservation = {
  source: string
  retrievedAt?: string
  points: Record<string, HistoryPoint>
  missingReason?: string
}
type DetailObservations = {
  snapshotAt: string
  history: Record<string, HistoryObservation>
  peerFdv: Record<string, { fdv: number | null, asOf: string }>
  peerFdvSource: string
}

const { fetchedAt, protocols } = await readSnapshot()
const { ranked, withoutTwin: unmatched, maxima } = rank(protocols, fetchedAt)
const board = ranked.slice(0, 150)
const withoutTwin = unmatched.map(row => ({
  ...row,
  airdropScenario: { low: null, high: null, reason: '暂无对标，无法估算' }
}))
const observations: DetailObservations = JSON.parse(
  await readFile(new URL('../data/detail-observations.json', import.meta.url), 'utf8')
)
const observationsMatch = observations.snapshotAt === fetchedAt
const protocolsBySlug = new Map(protocols.map(protocol => [protocol.slug, protocol]))
const scoring = {
  dimensions: {
    scale: { label: 'Scale', rawUnit: 'USD', rule: 'Reported protocol TVL' },
    monetization: { label: 'Monetization', proxy: '费用适配器覆盖', rawUnit: 'adapter flag', rule: '1 if a fees adapter is recorded; revenue amounts are unavailable' },
    users: { label: 'Users', proxy: '正 TVL 链数', rawUnit: 'chains', rule: 'Number of reported chains with positive TVL, used as a reach proxy' },
    category: { label: 'Sector', rawUnit: 'protocols', rule: 'Same-category count after TVL, status and category filters, including tokenized peers' },
    readiness: { label: 'Readiness', rawUnit: 'days', rule: 'Whole days since DefiLlama listing, used as a maturity proxy' }
  },
  weights,
  maxima,
  normalization: 'ln(1 + raw) / ln(1 + maximum) across candidates with a peer; zero when the observed maximum is zero.',
  aggregation: 'Total = sum of normalized scores × nominal weights × 100 / sum of observed nominal weights. Missing dimensions are omitted.'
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

const details = board.slice(0, 20).map(row => {
  const protocol = protocolsBySlug.get(row.slug)
  const peerId = protocolsBySlug.get(row.twinDetails.slug)?.gecko_id
  const quote = observationsMatch && peerId ? observations.peerFdv[peerId] : undefined
  const peerFdv = quote?.fdv ?? null
  const marketCapToTvl = row.twinDetails.mcap / row.twinDetails.tvl
  const anchor = row.tvl * marketCapToTvl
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
      multipliers: [1, 3],
      calculation: 'Anchor = candidate TVL × peer circulating market cap ÷ peer TVL. Potential FDV = rounded 1× to 3× anchor.',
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
  const growth = growthBySlug.get(row.slug)
  if (growth?.changeFraction == null) return row
  return { ...row, tvlGrowth30d: { baselineDate: growth.date, baselineTvl: growth.tvl, changeFraction: growth.changeFraction } }
})

const dashboard = {
  source,
  fetchedAt,
  snapshotCount: protocols.length,
  rankedCount: ranked.length,
  withoutTwin: withoutTwin.length,
  unmatched: withoutTwin.map(({ name, airdropScenario }) => ({ name, reason: airdropScenario.reason })),
  boardCount: board.length,
  entries: boardWithGrowth.map(row => {
    const { rank, slug, name, tvl, category, score, weightUsed, fdvLow, fdvHigh, twin, signals } = row
    const tvlGrowth30d = 'tvlGrowth30d' in row ? row.tvlGrowth30d : undefined
    return { rank, slug, name, tvl, category, score, weightUsed, fdvLow, fdvHigh, twin,
      missingDimensions: signals.missingDimensions, tvlGrowth30d }
  }),
  details,
  scoring
}

await writeAtomic(fileURLToPath(new URL('../dashboard/data.js', import.meta.url)),
  `globalThis.tokenRadar = ${JSON.stringify(dashboard)};\n`)
console.log(`Generated ${board.length} board entries and ${details.length} dashboard details from ${protocols.length} protocols`)
