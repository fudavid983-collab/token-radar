import type { Protocol } from './data.ts'

const filters = {
  minimumTVL: 1_000_000,
  excludedCategories: /wrap|stak|^(?:anchor btc|cex|centrali[sz]ed exchange)$/i,
  excludedNames: /^(?:wrapped|wrapped\.com)$/i,
  wrappedAsset: /\b(?:wrapper protocol|wrapped (?:bitcoin|btc|ether|eth|tokens?|assets?)|(?:pegged|tokenized) (?:bitcoin|btc)|asset tokenization layer|(?:bitcoin|btc) (?:wrapper|pegged token))\b/i,
  tokenFields: ['gecko_id', 'cmcId', 'symbol', 'address', 'assetToken'] as const,
  ignoredTokenValues: new Set(['', '-', 'n/a', 'none', 'null', '0']),
  inactiveFields: ['deprecated', 'rugged', 'deadFrom'] as const
}
export const weights = { scale: 25, monetization: 25, users: 20, category: 15, readiness: 15 } as const
const dimensions = Object.keys(weights) as (keyof typeof weights)[]

function present(value: unknown) {
  return value != null && !filters.ignoredTokenValues.has(String(value).trim().toLowerCase())
}

function hasToken(p: Protocol) {
  return filters.tokenFields.some(field => present(p[field])) || (p.mcap ?? 0) > 0
}

function protocolKeys(p: Protocol) {
  return [...new Set([p.slug, p.parentProtocol, p.parentProtocolSlug]
    .filter((key): key is string => Boolean(key))
    .map(key => key.replace(/^parent#/, '')))]
}

function tokenLinkedKeys(protocols: Protocol[]) {
  const linked = new Map<string, string[]>()
  const tokenKeys = new Set<string>()
  for (const protocol of protocols) {
    const keys = protocolKeys(protocol)
    if (hasToken(protocol)) for (const key of keys) tokenKeys.add(key)
    if (keys.length < 2) continue
    for (const key of keys) {
      const neighbors = linked.get(key) ?? []
      neighbors.push(...keys.filter(other => other !== key))
      linked.set(key, neighbors)
    }
  }
  for (const key of tokenKeys) {
    for (const neighbor of linked.get(key) ?? []) tokenKeys.add(neighbor)
  }
  return tokenKeys
}

function activeChains(p: Protocol) {
  if (!p.chainTvls || !p.chains?.length) return null
  const observed = [...new Set(p.chains)].map(chain => p.chainTvls?.[chain])
    .filter((tvl): tvl is number => typeof tvl === 'number' && Number.isFinite(tvl))
  return observed.length ? observed.filter(tvl => tvl > 0).length : null
}

function feesAdapter(p: Protocol) {
  const fees = p.dimensions?.fees
  const adapter = fees && typeof fees === 'object' && 'adapter' in fees ? fees.adapter : fees
  return typeof adapter === 'string' && present(adapter) ? adapter : null
}

function peerFor(candidate: Protocol, peers: Protocol[]) {
  // Peers are pre-sorted by slug so TVL-distance ties are deterministic.
  let best: Protocol | undefined
  let distance = Infinity
  for (const peer of peers) {
    const next = Math.abs(Math.log(peer.tvl! / candidate.tvl!))
    if (next < distance) {
      best = peer
      distance = next
    }
  }
  return best
}

export function rank(protocols: Protocol[], fetchedAt: string) {
  const knownTokenGroups = tokenLinkedKeys(protocols)
  const exclusions: { slug: string, name: string, category: string, tvl: number | null, reasons: string[] }[] = []
  const candidates: Protocol[] = []
  const live = protocols.filter(p => {
    const reasons: string[] = []
    if (p.tvl == null) reasons.push('tvl_missing')
    else if (p.tvl < filters.minimumTVL) reasons.push('tvl_below_minimum')
    if (filters.inactiveFields.some(field => p[field])) reasons.push('inactive')
    if (filters.excludedCategories.test(p.category) || filters.excludedNames.test(p.name) ||
        filters.wrappedAsset.test(`${p.name} ${p.description ?? ''}`)) reasons.push('excluded_category_or_wrapper')
    const otherwiseEligible = reasons.length === 0
    if (protocolKeys(p).some(key => knownTokenGroups.has(key))) reasons.push('token_signal')
    if (reasons.length) exclusions.push({ slug: p.slug, name: p.name, category: p.category, tvl: p.tvl ?? null, reasons })
    else candidates.push(p)
    return otherwiseEligible
  })
  const categoryCounts = new Map<string, number>()
  const peers = new Map<string, Protocol[]>()
  for (const p of live) {
    categoryCounts.set(p.category, (categoryCounts.get(p.category) ?? 0) + 1)
    if ((p.mcap ?? 0) > 0) {
      const group = peers.get(p.category) ?? []
      group.push(p)
      peers.set(p.category, group)
    }
  }
  for (const group of peers.values()) group.sort((a, b) => a.slug.localeCompare(b.slug, 'en'))

  const observations = candidates.map(protocol => {
    const twin = peerFor(protocol, peers.get(protocol.category) ?? [])
    const ageDays = protocol.listedAt && protocol.listedAt > 0
      ? (Date.parse(fetchedAt) / 1000 - protocol.listedAt) / 86400 : NaN
    const adapter = feesAdapter(protocol)
    const raw = {
      scale: protocol.tvl!,
      monetization: adapter ? 1 : null,
      users: activeChains(protocol),
      category: categoryCounts.get(protocol.category)!,
      readiness: Number.isFinite(ageDays) && ageDays >= 0 ? Math.floor(ageDays) : null
    }
    return { protocol, twin, raw, adapter }
  })
  const withTwin = observations.flatMap(({ twin, ...row }) => twin ? [{ ...row, twin }] : [])
  const maxima = Object.fromEntries(dimensions.map(key => [
    key, Math.max(0, ...withTwin.map(row => row.raw[key] ?? 0))
  ])) as Record<keyof typeof weights, number>

  function scoreFor(raw: typeof observations[number]['raw']) {
    let weightedScore = 0
    let weightUsed = 0
    const components = Object.fromEntries(dimensions.map(key => {
      const value = raw[key]
      const normalized = value === null ? null : maxima[key] === 0
        ? 0 : Math.log1p(value) / Math.log1p(maxima[key])
      if (normalized !== null) {
        weightedScore += weights[key] * normalized
        weightUsed += weights[key]
      }
      return [key, { raw: value, normalized, weight: weights[key] }]
    }))
    return { score: Math.round(10000 * weightedScore / weightUsed) / 100, weightUsed, components }
  }

  const rows = withTwin.map(({ protocol, twin, raw, adapter }) => {
    const anchoredMarketCap = protocol.tvl! * twin.mcap! / twin.tvl!
    return {
      slug: protocol.slug,
      name: protocol.name,
      chain: protocol.chain ?? (protocol.chains?.length === 1 ? protocol.chains[0] : null),
      category: protocol.category,
      url: protocol.url ?? null,
      tvl: protocol.tvl!,
      ...scoreFor(raw),
      signals: {
        tokenEvidence: 'none_in_snapshot',
        feesAdapter: adapter,
        missingDimensions: dimensions.filter(key => raw[key] === null)
      },
      twin: twin.name,
      twinDetails: { slug: twin.slug, category: twin.category, tvl: twin.tvl!, mcap: twin.mcap! },
      fdvLow: Math.round(anchoredMarketCap),
      fdvHigh: Math.round(3 * anchoredMarketCap)
    }
  })
  rows.sort((a, b) => b.score - a.score || b.tvl - a.tvl || a.slug.localeCompare(b.slug, 'en'))
  return {
    exclusions,
    maxima,
    withoutTwin: observations.filter(row => !row.twin).map(({ protocol, raw, adapter }) => ({
      slug: protocol.slug,
      name: protocol.name,
      category: protocol.category,
      tvl: protocol.tvl,
      ...scoreFor(raw),
      feesAdapter: adapter,
      missingDimensions: dimensions.filter(key => raw[key] === null),
      valuation: null,
      missingReason: `No ${protocol.category} peer in the snapshot with TVL ≥ $1M passing the status/category filters and a positive circulating market cap. No supported alternative multiple in the saved data.`
    })),
    ranked: rows.map((row, index) => ({ rank: index + 1, ...row }))
  }
}
