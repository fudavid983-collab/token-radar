import { existsSync } from 'node:fs'
import { parseArgs } from 'node:util'
import { writeSealedEntry } from './src/dossier.ts'

const { values } = parseArgs({ options: { input: { type: 'string' }, output: { type: 'string' } } })

// The competition mounts sealed input and a writable output directory.
if (values.input !== undefined || values.output !== undefined ||
    process.env.MAKEFUN_OUTPUT_DIR || existsSync('/input/snapshot.json') || existsSync('/output')) {
  writeSealedEntry(values)
} else {
  await import('./src/historical.ts')
}
