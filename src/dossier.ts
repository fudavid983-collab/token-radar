import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { buildDossier } from '../vendor/makefun-board.ts'
import { buildSealedBoard, type SealedSnapshot } from './sealed-board.ts'
import { categoryIsMissing } from './scoring.ts'

const root = fileURLToPath(new URL('..', import.meta.url))

export function sealedStories({ as_of, rows }: ReturnType<typeof buildSealedBoard> = buildSealedBoard(
  JSON.parse(readFileSync(join(root, 'input/snapshot.json'), 'utf8')) as SealedSnapshot
)) {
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

export function sealedStoryScript(board?: ReturnType<typeof buildSealedBoard>) {
  return `globalThis.sealedRadarStories = ${JSON.stringify(sealedStories(board))};\n`
}

export function writeSealedEntry(values: { input?: string; output?: string } = {}) {
  const input = values.input ?? (existsSync('/input/snapshot.json') ? '/input' : join(root, 'input'))
  const file = statSync(input).isDirectory() ? join(input, 'snapshot.json') : input
  const out = resolve(values.output ?? process.env.MAKEFUN_OUTPUT_DIR ?? (existsSync('/output') ? '/output' : join(root, 'output')))
  if (out === resolve(root)) throw new Error('Use a separate directory for sealed output')
  const snapshot: SealedSnapshot = JSON.parse(readFileSync(file, 'utf8'))
  const board = buildSealedBoard(snapshot)
  const data = JSON.stringify(board)
  const dashboard = join(out, 'dashboard')
  const shots = join(out, 'screenshots')
  mkdirSync(dashboard, { recursive: true })
  mkdirSync(shots, { recursive: true })
  writeFileSync(join(out, 'board.json'), data + '\n')
  const script = `globalThis.sealedRadar = ${data};\n`
  writeFileSync(join(out, 'data.js'), script)
  writeFileSync(join(dashboard, 'view-data.js'), script)

  // The checkout also serves the historical score view. Only ship the sealed view to the judge.
  const html = readFileSync(join(root, 'dashboard/index.html'), 'utf8')
    .replace(/<!-- historical -->[\s\S]*?<!-- end historical -->/g, '')
    .replace('src="data.js"', 'src="view-data.js"')
  writeFileSync(join(dashboard, 'index.html'), html)
  writeFileSync(join(dashboard, 'story-data.js'), sealedStoryScript(board))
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
  console.log(`Sealed ${snapshot.as_of}: wrote ${board.rows.length} ranked rows and ${dossier.length} dossier bytes to ${out}`)
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { input: { type: 'string' }, output: { type: 'string' } } })
  writeSealedEntry(values)
}
