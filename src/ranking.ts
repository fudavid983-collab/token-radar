import type { Protocol } from './data.ts'

const minimumTVL = 1_000_000
const excludedCategories = /wrap|stak|^(?:anchor btc|cex)$/i
const wrappedAsset = /\b(?:wrapped (?:bitcoin|btc|ether|eth|tokens?|assets?)|(?:pegged|tokenized) (?:bitcoin|btc)|asset tokenization layer|(?:bitcoin|btc) (?:wrapper|pegged token))\b/i
const weights = { scale: 25, monetization: 25, users: 20, category: 15, readiness: 15 }
const dimensions = Object.keys(weights) as (keyof typeof weights)[]

function present(value: unknown) {
  return value != null && !['', '-', 'n/a', 'none', 'null', '0'].includes(String(value).trim().toLowerCase())
}

function hasToken(p: Protocol) {
  return [p.gecko_id, p.cmcId, p.symbol, p.address, p.assetToken].some(present) || (p.mcap ?? 0) > 0
}

function activeChains(p: Protocol) {
  if (!p.chainTvls || !p.chains?.length) return null
  return new Set(p.chains.filter(chain => (p.chainTvls?.[chain] ?? 0) > 0)).size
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
  const knownTokenGroups = new Set(protocols.filter(hasToken)
    .flatMap(p => [p.slug, p.parentProtocol, p.parentProtocolSlug].filter(Boolean)))
  const live = protocols.filter(p => (p.tvl ?? 0) >= minimumTVL &&
    !p.deprecated && !p.rugged && !p.deadFrom &&
    !excludedCategories.test(p.category) &&
    !wrappedAsset.test(`${p.name} ${p.description ?? ''}`))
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

  const candidates = live.filter(p => !hasToken(p) &&
    !knownTokenGroups.has(p.parentProtocol) && !knownTokenGroups.has(p.parentProtocolSlug))
  const observations = candidates.flatMap(protocol => {
    const twin = peerFor(protocol, peers.get(protocol.category) ?? [])
    if (!twin) return []
    const ageDays = (Date.parse(fetchedAt) / 1000 - (protocol.listedAt ?? NaN)) / 86400
    const raw = {
      scale: protocol.tvl!,
      monetization: protocol.dimensions?.fees ? 1 : null,
      users: activeChains(protocol),
      category: categoryCounts.get(protocol.category)!,
      readiness: Number.isFinite(ageDays) && ageDays >= 0 ? Math.floor(ageDays) : null
    }
    return [{ protocol, twin, raw }]
  })
  const maxima = Object.fromEntries(dimensions.map(key => [
    key, Math.max(0, ...observations.map(row => row.raw[key] ?? 0))
  ])) as Record<keyof typeof weights, number>

  const rows = observations.map(({ protocol, twin, raw }) => {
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
    const anchoredMarketCap = protocol.tvl! * twin.mcap! / twin.tvl!
    return {
      slug: protocol.slug,
      name: protocol.name,
      category: protocol.category,
      url: protocol.url ?? null,
      tvl: protocol.tvl!,
      score: Math.round(10000 * weightedScore / weightUsed) / 100,
      weightUsed,
      components,
      twin: { slug: twin.slug, name: twin.name, category: twin.category, tvl: twin.tvl!, mcap: twin.mcap! },
      potentialFdv: { low: Math.round(anchoredMarketCap), high: Math.round(3 * anchoredMarketCap) }
    }
  })
  rows.sort((a, b) => b.score - a.score || b.tvl - a.tvl || a.slug.localeCompare(b.slug, 'en'))
  return {
    withoutTwin: candidates.length - observations.length,
    ranked: rows.map((row, index) => ({ rank: index + 1, ...row }))
  }
}
