import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

// Q29 compares against the frozen pre-Q30 board even when run on a newer branch.
const baseSha = 'd6b6507f7321d632299028e4e572d6c66e8fe61f'
const cwd = fileURLToPath(new URL('..', import.meta.url))
const { as_of, rows } = JSON.parse(execFileSync('git', ['show', `${baseSha}:board.json`], { cwd }))
const peerRows = rows.filter(row => row.peer)
assert.equal(as_of, '2026-11-14')
assert.equal(rows.length, 150)
assert.equal(peerRows.length, 143)
assert.equal(new Set(rows.map(row => row.slug)).size, 150)

function factors(row) {
  const growth = Math.min(120, Math.max(-60, row.change_7d ?? 0))
  const age = Math.min(row.age_days ?? 365, 1095)
  return { growth: 1 + growth / 200, maturity: 0.6 + 0.4 * age / 1095 }
}

function base(row) {
  return row.peer ? row.tvl_usd * row.peer.mcap / row.peer.tvl : row.tvl_usd * 0.25
}

function dollars(value) {
  return Math.max(1, Math.round(value))
}

function rerank({ growth = false, maturity = false } = {}) {
  return rows.map(row => {
    const factor = factors(row)
    const value = dollars(base(row) *
      (!row.peer || growth ? factor.growth : 1) *
      (!row.peer || maturity ? factor.maturity : 1))
    return { slug: row.slug, value, originalRank: row.rank, originalValue: row.implied_value_usd }
  }).sort((a, b) => b.value - a.value || a.slug.localeCompare(b.slug, 'en'))
    .map((row, index) => ({ ...row, rank: index + 1 }))
}

const baseline = rerank()
assert.deepEqual(baseline.map(({ slug, rank, value }) => [slug, rank, value]),
  rows.map(row => [row.slug, row.rank, row.implied_value_usd]))

function summarize(result) {
  const top10 = result.slice(0, 10)
  return {
    ranksChanged: result.filter(row => row.rank !== row.originalRank).length,
    valuesChanged: result.filter(row => row.value !== row.originalValue).length,
    top10SlotsChanged: top10.filter(row => row.originalRank !== row.rank).length,
    top10Entrants: top10.filter(row => row.originalRank > 10).map(row => row.slug),
    steakhouse: result.find(row => row.slug === 'steakhouse-financial')
  }
}

const variant = rerank({ growth: true, maturity: true })
const rankedPeers = variant.filter(row => rows[row.originalRank - 1].peer)
const ratios = rankedPeers.map(row => row.value / row.originalValue).sort((a, b) => a - b)
const steakhouse = rows.find(row => row.slug === 'steakhouse-financial')
console.log(JSON.stringify({
  snapshot: as_of,
  coverage: {
    rows: rows.length,
    peerRows: peerRows.length,
    fallbackRows: rows.length - peerRows.length,
    peerMissingGrowth: peerRows.filter(row => row.change_7d === null).length,
    peerMissingListingAge: peerRows.filter(row => row.age_days === null).length,
    peerGrowthClamped: peerRows.filter(row => row.change_7d < -60 || row.change_7d > 120).length,
    peerAgeCapped: peerRows.filter(row => row.age_days > 1095).length,
    fallbackRanksChanged: variant.filter(row =>
      !rows[row.originalRank - 1].peer && row.rank !== row.originalRank).length
  },
  growthOnly: summarize(rerank({ growth: true })),
  maturityOnly: summarize(rerank({ maturity: true })),
  variant: summarize(variant),
  peerValueRatio: { min: ratios[0], median: ratios[Math.floor(ratios.length / 2)], max: ratios.at(-1) },
  peerValueDirection: {
    down: rankedPeers.filter(row => row.value < row.originalValue).length,
    up: rankedPeers.filter(row => row.value > row.originalValue).length
  },
  steakhouseFactors: factors(steakhouse),
  baselineTop10: baseline.slice(0, 10),
  variantTop10: variant.slice(0, 10)
}, null, 2))
