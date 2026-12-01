import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { parseProtocols, snapshotPath, source, writeAtomic } from './data.ts'

const { stdout } = await promisify(execFile)(
  'curl', ['--fail', '--silent', '--show-error', '--max-time', '45', source],
  { maxBuffer: 64 * 1024 * 1024 }
)
const protocols = parseProtocols(JSON.parse(stdout))
await writeAtomic(snapshotPath, JSON.stringify({ fetchedAt: new Date().toISOString(), protocols }) + '\n')
console.log(`Fetched ${protocols.length} protocols from ${source}`)
