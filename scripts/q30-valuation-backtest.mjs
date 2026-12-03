import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { buildSealedBoard, sealedListingAge, sealedValuationFactors } from '../src/sealed-board.ts'

const root = fileURLToPath(new URL('..', import.meta.url))
const baseSha = '863bcc06fd7d7e28210ea6e64921900100ac16b8'
const baseline = JSON.parse(execFileSync('git', ['show', `${baseSha}:board.json`], { cwd: root })).rows
const readJson = path => JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'))
const snapshot = readJson('../input/snapshot.json')
const full = buildSealedBoard(snapshot).rows
assert.deepEqual(JSON.parse(JSON.stringify(full)), readJson('../board.json').rows)
assert.equal(full.length, 150)
assert.equal(full.filter(row => row.peer).length, 143)
assert.deepEqual(full.filter(row => row.watchlist).map(row => row.slug).sort(), [...snapshot.watchlist].sort())

const index = rows => new Map(rows.map(row => [row.slug, row]))
const old = index(baseline)
const nonValuationFields = ({ rank, implied_value_usd, valuation, valuation_factors, ...row }) => row
for (const row of full) assert.deepEqual(nonValuationFields(row), nonValuationFields(old.get(row.slug)))

const dollars = value => Math.max(1, Math.round(value))
const anchor = row => row.peer ? row.tvl_usd * row.peer.mcap / row.peer.tvl : row.tvl_usd * 0.25
function rerank(growth, maturity) {
  return full.map(row => {
    const value = row.peer
      ? dollars(anchor(row) * growth(row) * maturity(row))
      : dollars(anchor(row) * row.valuation_factors.growth * row.valuation_factors.maturity)
    if (!row.peer) assert.equal(value, old.get(row.slug).implied_value_usd)
    return { ...row, implied_value_usd: value }
  }).sort((a, b) => b.implied_value_usd - a.implied_value_usd || a.slug.localeCompare(b.slug, 'en'))
    .map((row, i) => ({ ...row, rank: i + 1 }))
}
const one = () => 1
const g = row => row.valuation_factors.growth
const m = row => row.valuation_factors.maturity
const base = rerank(one, one)
const growth = rerank(g, one)
const fullCheck = rerank(g, m)
const rankValue = rows => rows.map(({ slug, rank, implied_value_usd }) => [slug, rank, implied_value_usd])
assert.deepEqual(rankValue(base), rankValue(baseline))
assert.deepEqual(rankValue(fullCheck), rankValue(full))
for (const row of full) {
  const { valuation } = row
  assert.ok(g(row) >= 0.7 && g(row) <= 1.6 && m(row) >= 0.6 && m(row) <= 1)
  assert.equal(Boolean(valuation), row.rank <= 20)
  if (!valuation?.peer) continue
  const adjusted = anchor(row) * g(row) * m(row)
  assert.equal(valuation.anchor, anchor(row))
  assert.deepEqual(valuation.potentialFdvUsd, {
    low: row.implied_value_usd, mid: dollars(2 * adjusted), high: dollars(3 * adjusted)
  })
}

const steakSlug = 'steakhouse-financial'
const ageCases = [
  ['收录日缺失', null, null, 0.6 + 0.4 / 3],
  ['收录日无法解析', 'invalid', null, 0.6 + 0.4 / 3],
  ['收录日晚于快照', '2026-11-15', 0, 0.6],
  ['收录日等于快照日', snapshot.as_of, 0, 0.6],
  ['低于上限一天', '2023-11-16', 1094, 0.6 + 0.4 * 1094 / 1095],
  ['达到上限', '2023-11-15', 1095, 1],
  ['极早收录日', '2000-01-01', 9814, 1]
]
const observedCases = ageCases.map(([label, listed_at, days, factor]) => {
  const age = sealedListingAge(snapshot.as_of, listed_at)
  assert.equal(age, days, label)
  const changed = {
    ...snapshot,
    protocols: snapshot.protocols.map(row => row.slug === steakSlug ? { ...row, listed_at } : row)
  }
  const row = index(buildSealedBoard(changed).rows).get(steakSlug)
  assert.equal(row.age_days, days, label)
  assert.ok(Math.abs(m(row) - factor) < 1e-15, label)
  assert.equal(row.implied_value_usd, dollars(anchor(row) * g(row) * factor), label)
  return [label, listed_at, age, m(row), row.implied_value_usd]
})
assert.deepEqual(sealedValuationFactors(null, null), { growth: 1, maturity: 0.6 + 0.4 / 3 })
assert.equal(sealedValuationFactors(-1000, 0).growth, 0.7)
assert.equal(sealedValuationFactors(1000, 1095).growth, 1.6)

const usd = value => `$${value.toLocaleString('en-US')}`
const signedUsd = value => `${value < 0 ? '−' : value > 0 ? '+' : ''}${usd(Math.abs(value))}`
const signed = (value, digits = 0) => `${value < 0 ? '−' : value > 0 ? '+' : ''}${Math.abs(value).toFixed(digits)}`
const percent = (value, denominator) => `${signed(100 * value / denominator, 2)}%`
const sum = rows => rows.reduce((value, row) => value + row.implied_value_usd, 0)
const cuts = [10, 20, 40]
function compare(before, after) {
  const previous = index(before)
  const differences = after.map(row => {
    const prior = previous.get(row.slug)
    const delta = row.implied_value_usd - prior.implied_value_usd
    return { row, prior, delta, relative: delta / prior.implied_value_usd, places: prior.rank - row.rank }
  })
  return {
    differences,
    moved: differences.filter(row => row.places !== 0).length,
    changed: differences.filter(row => row.delta !== 0).length,
    top: cuts.map(cut => ({
      slots: differences.slice(0, cut).filter(row => row.places).length,
      in: differences.slice(0, cut).filter(row => row.prior.rank > cut).map(row => row.row.name),
      out: differences.slice(cut).filter(row => row.prior.rank <= cut).map(row => row.row.name)
    }))
  }
}
const transitions = [
  ['Baseline → Growth (G)', base, growth],
  ['Growth → Full (M)', growth, full],
  ['Baseline → Full', base, full]
]
const rows = []
const line = (...values) => rows.push(values.join(''))
const table = (head, data) => {
  for (const cells of [head, head.map(() => '---'), ...data]) line('| ', cells.join(' | '), ' |')
  line('')
}

line('# Q30 · 密封估值三模型回测')
line('')
line(`冻结快照 ${snapshot.as_of}，基线为 PR #44 合入提交 \`${baseSha}\`。运行 \`node scripts/q30-valuation-backtest.mjs\` 可复现本报告。`)
line('对同一批 150 席、40/40 必选席位、143 个 peer 映射和七笔回退金额进行横截面对照。Baseline 使用 A，Growth 使用 A × G（M = 1），Full 使用 A × G × M。七笔回退在所有对照中固定为原 radar-1 金额。按整数美元值降序、slug 升序排名。')
line('G 采用有符号七日增幅，截断至 −60…120 个百分点。M 是 DefiLlama 收录时长的成熟度折价，生产范围为 0.6–1。此对照衡量公式带来的变化，预测准确性需要实际发行估值验证。')
line('')
line('## 名次与前十、二十、四十')
line('')
table(['比较', '换位', '金额变化', '总估值变化', '相对起点'], transitions.map(([label, before, after]) => {
  const { moved, changed } = compare(before, after)
  return [label, moved, changed, signedUsd(sum(after) - sum(before)), percent(sum(after) - sum(before), sum(before))]
}))
const peerFull = full.filter(row => row.peer)
const peerRatios = peerFull.map(row => row.implied_value_usd / old.get(row.slug).implied_value_usd).sort((a, b) => a - b)
line(`Full 的 peer 估值下调 ${peerRatios.filter(ratio => ratio < 1).length} 席、上调 ${peerRatios.filter(ratio => ratio > 1).length} 席；Full / Baseline 估值之比的中位数为 ${peerRatios[Math.floor(peerRatios.length / 2)].toFixed(3)} 倍（范围 ${peerRatios[0].toFixed(3)}–${peerRatios.at(-1).toFixed(3)} 倍）。七笔回退金额逐行相同。`)
line('')
table(['比较', '前 N', '位置换人', '进榜', '出榜'], transitions.flatMap(([label, before, after]) =>
  compare(before, after).top.map((top, i) => [label, cuts[i], top.slots, top.in.join('、') || '无', top.out.join('、') || '无'])))
table(['名次', 'Baseline', 'Growth', 'Full'], full.slice(0, 40).map((row, i) =>
  [i + 1, base[i].name, growth[i].name, row.name]))

line('## 最大涨跌')
line('')
const extremes = []
for (const [label, before, after] of transitions) {
  const { differences } = compare(before, after)
  for (const [metric, format] of [['delta', signedUsd], ['relative', value => percent(value, 1)], ['places', signed]]) {
    const ordered = [...differences].sort((a, b) => b[metric] - a[metric])
    const entry = diff => `${diff.row.name} ${format(diff[metric])}（#${diff.prior.rank} → #${diff.row.rank}）`
    extremes.push([label, { delta: '金额', relative: '比例', places: '名次' }[metric],
      ordered[0][metric] > 0 ? entry(ordered[0]) : '无', ordered.at(-1)[metric] < 0 ? entry(ordered.at(-1)) : '无'])
  }
}
table(['比较', '口径', '最大上涨', '最大下跌'], extremes)

line('## 各赛道变化')
line('')
line('席位固定。名次变动以 Baseline → Full 计数。金额贡献按 Baseline → Growth（G）→ Full（M）的顺序归因。每行百分比都以该赛道 Baseline 总额为分母。')
line('')
const sectors = [...new Set(base.map(row => row.category ?? '未分类'))].sort((a, b) => a.localeCompare(b, 'en'))
table(['赛道', '席位', '换位', 'Baseline', 'Growth', 'Full', 'G 贡献', 'M 贡献', '合计变化'], sectors.map(sector => {
  const [b, gRows, f] = [base, growth, full].map(list => list.filter(row => (row.category ?? '未分类') === sector))
  const [bSum, gSum, fSum] = [sum(b), sum(gRows), sum(f)]
  const impact = delta => `${signedUsd(delta)}（${percent(delta, bSum)}）`
  return [sector, b.length, f.filter(row => row.rank !== old.get(row.slug).rank).length, usd(bSum), usd(gSum), usd(fSum),
    impact(gSum - bSum), impact(fSum - gSum), impact(fSum - bSum)]
}))

line('## Steakhouse Financial 归因')
line('')
const [b, growthSteak, f] = [base, growth, full].map(list => index(list).get(steakSlug))
const growthDelta = growthSteak.implied_value_usd - b.implied_value_usd
const maturityDelta = f.implied_value_usd - growthSteak.implied_value_usd
const total = growthDelta + maturityDelta
line(`Api3 锚对应的 **Baseline ${usd(b.implied_value_usd)} → Growth ${usd(growthSteak.implied_value_usd)} → Full ${usd(f.implied_value_usd)}**，三次均为第 1。七日变化 ${f.change_7d}%，收录 ${f.age_days} 天，G = ${g(f).toFixed(7)}，M = ${m(f).toFixed(7)}。`)
line('')
table(['阶段', '金额变化', '占 Baseline 估值', '占总跌幅'], [
  ['G', signedUsd(growthDelta), percent(growthDelta, b.implied_value_usd), percent(growthDelta, total)],
  ['M（施加到 Growth）', signedUsd(maturityDelta), percent(maturityDelta, b.implied_value_usd), percent(maturityDelta, total)],
  ['合计', signedUsd(total), percent(total, b.implied_value_usd), '100.00%']
])
line('以上在整数美元值上逐步相减，G × M 的交互项计入第二步。')
line('')
line('## M 稳健性与时长异常值')
line('')
line('M = 1 对照即 Growth。将各 peer 席 M 统一乘 0.8 或 1.2，向上扰动封顶 1。向下压力测试允许暂时低于生产下限 0.6。七笔回退保持原值。')
line('')
const sensitivity = [
  ['M = 1（Growth）', growth],
  ['M × 0.8', rerank(g, row => 0.8 * m(row))],
  ['min(1, M × 1.2)', rerank(g, row => Math.min(1, 1.2 * m(row)))]
]
table(['测试（相对 Full）', '换位', '前 10 / 20 / 40 位置换人', '全榜估值变化', 'Steakhouse 估值（名次）'], sensitivity.map(([label, after]) => {
  const diff = compare(full, after)
  const steak = index(after).get(steakSlug)
  return [label, diff.moved, diff.top.map(top => top.slots).join(' / '),
    percent(sum(after) - sum(full), sum(full)), `${usd(steak.implied_value_usd)}（#${steak.rank}）`]
}))
table(['对 Steakhouse 注入的时长用例', '收录日', '整天数', 'M', 'Full 估值'], observedCases.map(([label, date, age, factor, value]) =>
  [label, date ?? '缺失', age ?? '缺失', factor.toFixed(6), usd(value)]))
line('每个异常日期均通过生产榜单生成路径实测。缺失和无法解析的日期用 365 天，未来日期按 0 天，1,095 天及更老的记录达到 1 的上限。M 取固定公式，禁止为了维持原有估值或名次上调。')
line('')
line('[Q29 决策](q29-item5-decision.md) · [方法论](../README.md#valuation-methodology) · [复算脚本](../scripts/q30-valuation-backtest.mjs)')
console.log(rows.join('\n'))
