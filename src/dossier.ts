import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'
import { buildDossier } from '../vendor/makefun-board.ts'
import { buildSealedBoard, type SealedSnapshot } from './sealed-board.ts'

const root = fileURLToPath(new URL('..', import.meta.url))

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
  writeFileSync(join(out, 'data.js'), `globalThis.sealedRadar = ${data};\n`)

  // The checkout also serves the historical score view. Only ship the sealed view to the judge.
  const html = readFileSync(join(root, 'dashboard/index.html'), 'utf8')
    .replace(/<!-- historical -->[\s\S]*?<!-- end historical -->/g, '')
    .replace('src="data.js"', 'src="../data.js"')
  writeFileSync(join(dashboard, 'index.html'), html)
  for (const name of ['app.js', 'style.css']) {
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
