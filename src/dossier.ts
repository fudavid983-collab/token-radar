import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { buildDossier } from '../vendor/makefun-board.ts'
import { buildSealedBoard, type SealedSnapshot } from './sealed-board.ts'
import { categoryIsMissing } from './scoring.ts'

const root = fileURLToPath(new URL('..', import.meta.url))

// DefiLlama /protocol/{slug} daily totalLiquidityUSD, captured 2026-12-03.
// Each series starts 2026-10-15 UTC and stops the day before the sealed snapshot.
const sealedTvlHistory = new Map<string, number[]>([
  ['steakhouse-financial', [
    2463361604, 2474396231, 2476914198, 2502117801, 2526354426, 2571033924,
    2579366183, 2570061369, 2579120604, 2582072840, 2581968532, 2595349931,
    2605606450, 2618333076, 2687390709, 2630957972, 2726173339, 2732617709,
    2733310894, 2750360938, 2792483967, 2778344924, 2744829581, 2818745099,
    2894061907, 2881050885, 2885809018, 2823858052, 2863325099, 2789285608
  ]],
  ['gauntlet', [
    1616980433, 1630087966, 1605071915, 1602890489, 1592570928, 1605771997,
    1634065610, 1640168264, 1628323476, 1636049692, 1641195023, 1650433509,
    1666574340, 1643393162, 1627680002, 1528518467, 1518613043, 1523017485,
    1544260119, 1544385997, 1536993381, 1544065030, 1490761169, 1493965299,
    1595122472, 1591864491, 1653689882, 1645820767, 1614348388, 1599397452
  ]],
  ['veda', [
    1820890457, 1837366174, 1828854345, 1820889046, 1834182215, 1829082957,
    1855815628, 1858126378, 1818318713, 1811587817, 1803843410, 1791260853,
    1797088390, 1817949094, 1828498555, 1755071943, 1759741268, 1754190707,
    1755908944, 1733325850, 1731874640, 1793503497, 1703605645, 1707304696,
    1702083340, 1678502685, 1682648390, 1655733181, 1664063180, 1627488439
  ]],
  ['usdd', [
    1215935554, 1234369337, 1251647010, 1254850619, 1247847597, 1223821718,
    1228001327, 1221110268, 1227774689, 1255553187, 1242699557, 1241144138,
    1226960310, 1175363066, 1258737151, 1374929278, 1315765568, 1247261644,
    1264438613, 1436105775, 1052425682, 1061342207, 1068640942, 1087140849,
    1086760824, 1092304015, 1059983153, 1060243744, 1060489170, 1052177201
  ]],
  ['nonce-capital', [
    590373192, 595540357, 590982388, 588634047, 592629090, 589962574,
    601412879, 607919894, 591971850, 588506829, 585321221, 580395129,
    580371089, 589966947, 594607814, 571259092, 573676024, 572076089,
    577131557, 572623169, 579461623, 607611294, 570344167, 569953597,
    568898681, 553240261, 550964142, 537091074, 538909131, 532194450
  ]]
])

export function readSealedBoard(file = join(root, 'input/snapshot.json')) {
  return buildSealedBoard(JSON.parse(readFileSync(file, 'utf8')) as SealedSnapshot)
}

function sealedStories({ as_of, rows }: ReturnType<typeof buildSealedBoard>) {
  const hasTvl = rows.filter(row => Number.isFinite(row.tvl_usd) && row.tvl_usd >= 0)
  const hasGrowth = rows.flatMap(({ slug, name, change_7d }) =>
    change_7d != null && Number.isFinite(change_7d) ? [{ slug, name, change: change_7d }] : [])
  const totalTvl = hasTvl.reduce((sum, row) => sum + row.tvl_usd, 0)
  const tvlTop = [...hasTvl].sort((a, b) => b.tvl_usd - a.tvl_usd || a.slug.localeCompare(b.slug, 'en')).slice(0, 10)
  const growthTop = hasGrowth.filter(row => row.change > 0)
    .sort((a, b) => b.change - a.change || a.slug.localeCompare(b.slug, 'en')).slice(0, 10)
  const sectors = new Map<string, number>()
  let missingSector = 0
  for (const row of hasTvl) {
    const category = row.category?.trim() ?? ''
    if (categoryIsMissing(category)) {
      missingSector++
      continue
    }
    sectors.set(category, (sectors.get(category) ?? 0) + row.tvl_usd)
  }
  const sectorTop = [...sectors].sort(([aName, aTvl], [bName, bTvl]) => bTvl - aTvl || aName.localeCompare(bName, 'en')).slice(0, 10)
  const share = (tvl: number) => totalTvl > 0 ? tvl / totalTvl : null
  return {
    asOf: as_of,
    candidates: rows.length,
    missingTvl: rows.length - hasTvl.length,
    totalTvl: hasTvl.length ? totalTvl : null,
    tvl: {
      count: tvlTop.length,
      leader: tvlTop[0]?.name ?? null,
      leaderTvl: tvlTop[0]?.tvl_usd ?? null,
      share: share(tvlTop.reduce((sum, row) => sum + row.tvl_usd, 0))
    },
    trend: {
      start: new Date(Date.parse(as_of) - 30 * 86_400_000).toISOString().slice(0, 10),
      protocols: tvlTop.slice(0, 5).map(({ slug, name, tvl_usd }) => {
        const history = as_of === '2026-11-14' ? sealedTvlHistory.get(slug) : undefined
        return { slug, name, points: history ? [...history, tvl_usd] : null }
      })
    },
    growth: {
      count: growthTop.length,
      leader: growthTop[0]?.name ?? null,
      change: growthTop[0]?.change ?? null,
      lastChange: growthTop.at(-1)?.change ?? null,
      missing: rows.length - hasGrowth.length
    },
    sectors: {
      count: sectorTop.length,
      leader: sectorTop[0]?.[0] ?? null,
      leaderTvl: sectorTop[0]?.[1] ?? null,
      share: share(sectorTop.reduce((sum, [, tvl]) => sum + tvl, 0)),
      missing: missingSector
    }
  }
}

export function sealedBoardFiles(board: ReturnType<typeof buildSealedBoard>) {
  const data = JSON.stringify(board)
  return {
    'board.json': data + '\n',
    'dashboard/view-data.js': `globalThis.sealedRadar = ${data};\n`,
    'dashboard/story-data.js': `globalThis.sealedRadarStories = ${JSON.stringify(sealedStories(board))};\n`
  }
}

export function writeSealedEntry(values: { input?: string; output?: string } = {}) {
  const input = values.input ?? (existsSync('/input/snapshot.json') ? '/input' : join(root, 'input'))
  const file = statSync(input).isDirectory() ? join(input, 'snapshot.json') : input
  const out = resolve(values.output ?? process.env.MAKEFUN_OUTPUT_DIR ?? (existsSync('/output') ? '/output' : join(root, 'output')))
  if (out === resolve(root)) throw new Error('Use a separate directory for sealed output')
  const board = readSealedBoard(file)
  const files = sealedBoardFiles(board)
  const dashboard = join(out, 'dashboard')
  const shots = join(out, 'screenshots')
  mkdirSync(dashboard, { recursive: true })
  mkdirSync(shots, { recursive: true })
  for (const [path, content] of Object.entries(files)) {
    writeFileSync(join(out, path), content)
  }
  writeFileSync(join(out, 'data.js'), files['dashboard/view-data.js'])

  // The checkout also serves the historical score view. Only ship the sealed view to the judge.
  const html = readFileSync(join(root, 'dashboard/index.html'), 'utf8')
    .replace(/<!-- historical -->[\s\S]*?<!-- end historical -->/g, '')
  writeFileSync(join(dashboard, 'index.html'), html)
  for (const name of ['app.js', 'style.css', 'protocol-detail.js']) {
    writeFileSync(join(dashboard, name), readFileSync(join(root, 'dashboard', name)))
  }
  const submission = join(root, 'screenshots/submission')
  for (const shot of readdirSync(submission, { withFileTypes: true })) {
    if (shot.isFile() && !shot.name.startsWith('.')) {
      writeFileSync(join(shots, shot.name), readFileSync(join(submission, shot.name)))
    }
  }
  const dossier = buildDossier(out, {
    text_max_bytes: 65_536, dashboard: { max_files: 400, max_bytes: 4_194_304 },
    screenshots: { max: 4, max_bytes: 524_288 }
  })
  writeFileSync(join(out, 'dossier.json'), dossier)
  console.log(`Sealed ${board.as_of}: wrote ${board.rows.length} ranked rows and ${dossier.length} dossier bytes to ${out}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { input: { type: 'string' }, output: { type: 'string' } } })
  writeSealedEntry(values)
}
