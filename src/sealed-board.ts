import { farmingPlan } from './farming.ts'
import { rank, weights } from './ranking.ts'
import { categoryIsMissing, scoreCandidates, snapshotActivity } from './scoring.ts'

type SealedProtocol = {
  slug: string
  name: string
  category: string | null
  chains: string[]
  tvl_usd: number
  change_7d: number | null
  mcap_usd: number | null
  listed_at: string | null
  gecko_id: string | null
  symbol: string | null
}

export type SealedSnapshot = {
  as_of: string
  source: string
  floor_usd: number
  protocols: SealedProtocol[]
  watchlist: string[]
}

function stepsFor(protocol: SealedProtocol) {
  const plan = farmingPlan(protocol.slug)
  if (plan) return plan.steps.map(step => `${step.action} ${step.cost}. ${step.verification}`)

  const chain = protocol.chains[0] ?? 'a documented network'
  const actions: Record<string, string> = {
    Lending: 'Preview a small supply and full withdrawal. Check the available cash and collateral settings.',
    Dexs: 'Compare a small swap quote in both directions. Record fees, price impact and minimum received.',
    'Risk Curators': 'Find a vault that names this curator. Check its deposit cap, market exposure and withdrawal queue.',
    RWA: 'Read the eligibility and redemption terms. Check settlement time and whether your address can participate.',
    Yield: 'Preview a small deposit and redemption. Record the share exchange rate, fees and any lock period.',
    Chain: 'Check the native fee asset. Preview a small transfer between your own addresses and record the fee.'
  }
  return [
    `Find ${protocol.name} in its official documentation. Verify the deployment on ${chain} and look for published participation or points rules. Read-only, about 5 min.`,
    `${actions[protocol.category ?? ''] ?? 'Find one documented user action and its exit conditions. Check access restrictions and preview the minimum supported amount if available.'} Keep the preview unsigned. No gas, about 5 min.`,
    `For ${protocol.name}, compare the preview with the published eligibility rules. If eligible and you proceed, save the receipt and check the credited address after settlement. Gas and timing depend on the network; rewards are unconfirmed.`
  ]
}

export function buildSealedBoard(snapshot: SealedSnapshot) {
  const protocols = new Map(snapshot.protocols.map(p => [p.slug, p]))
  const watchlist = new Set(snapshot.watchlist)
  if (protocols.size !== snapshot.protocols.length) throw new Error('Duplicate sealed protocol slug')
  for (const slug of watchlist) {
    if (!protocols.has(slug)) throw new Error(`Watchlist slug missing from snapshot: ${slug}`)
  }

  const ranking = rank(snapshot.protocols.map(p => ({
    ...p, tvl: p.tvl_usd, mcap: p.mcap_usd, category: p.category ?? 'Unclassified',
    listedAt: p.listed_at ? Date.parse(p.listed_at) / 1000 : undefined
  })), snapshot.as_of)
  const { ranked } = ranking
  const scores = scoreCandidates(ranking, snapshotActivity(snapshot.protocols)).bySlug
  const bySlug = new Map(ranked.map(row => [row.slug, row]))
  const selected = new Set(watchlist)
  // Optional seats use the same five-dimensional scores as the dashboard radar.
  const optional = ranked.filter(row => !watchlist.has(row.slug) && row.tvl < snapshot.floor_usd &&
    !/\s(?:v\d+(?:\.\d+)?|\d+\.\d+)$/i.test(row.name))
    .sort((a, b) => scores.get(b.slug)!.score - scores.get(a.slug)!.score ||
      b.tvl - a.tvl || a.slug.localeCompare(b.slug, 'en'))
  for (const { slug } of optional.slice(0, Math.max(0, 150 - selected.size))) selected.add(slug)

  const rows = [...selected].map(slug => {
    const p = protocols.get(slug)!
    const match = bySlug.get(slug)
    const age = p.listed_at === null ? null : Math.max(0, Math.floor((Date.parse(snapshot.as_of) - Date.parse(p.listed_at)) / 86_400_000))
    // Use the ranker's rounded TVL × peer circulating market cap / peer TVL first.
    // Without an anchor, mandatory rows share the kit's radar-1 fallback. Four eligible rows
    // lack a category peer (Symbiotic, Doppler Finance, Firelight, Mezo Earn). The category
    // filter excludes b14g, Saturn and Reti Pooling before peer matching or radar scoring.
    // The radar selects optional seats. Both valuations use raw snapshot inputs.
    const growth = Math.min(120, Math.max(-60, p.change_7d ?? 0))
    const maturity = 0.6 + Math.min(age ?? 365, 1095) / 1095 * 0.4
    const implied = match?.fdvLow ?? Math.round(p.tvl_usd * 0.25 * (1 + growth / 200) * maturity)
    return {
      ...p, watchlist: watchlist.has(slug), age_days: age,
      score: scores.get(slug)?.score ?? null,
      peer: match?.twinDetails ?? null, implied_value_usd: Math.max(1, implied), farm_steps: stepsFor(p)
    }
  })
  rows.sort((a, b) => b.implied_value_usd - a.implied_value_usd || a.slug.localeCompare(b.slug, 'en'))
  return {
    as_of: snapshot.as_of, source: snapshot.source, watchlist_size: watchlist.size, weights,
    rows: rows.map((row, i) => {
      const { peer, slug, category } = row
      const comparable = peer && !categoryIsMissing(category)
      const anchor = comparable ? row.tvl_usd * peer.mcap / peer.tvl : null
      return {
        rank: i + 1, ...row,
        radar: scores.get(slug)?.components ?? null,
        valuation: i < 20 ? {
          peer: comparable ? {
            ...peer, name: protocols.get(peer.slug)!.name,
            fdv: null, fdvToTvl: null, marketCapToTvl: peer.mcap / peer.tvl
          } : null,
          anchor,
          potentialFdvUsd: anchor === null ? null : {
            low: Math.round(anchor), mid: Math.round(2 * anchor), high: Math.round(3 * anchor)
          }
        } : undefined
      }
    })
  }
}
