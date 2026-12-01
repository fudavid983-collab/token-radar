import { fileURLToPath } from 'node:url'
import { readSnapshot, source, writeAtomic } from './src/data.ts'
import { rank } from './src/ranking.ts'

const { fetchedAt, protocols } = await readSnapshot()
const { ranked, withoutTwin } = rank(protocols, fetchedAt)
const board = ranked.slice(0, 150)
const dossier = board.slice(0, 30).map(row => ({
  ...row,
  farming: {
    status: 'unverified_template',
    steps: [
      'Verify the official app, supported chain, eligibility rules, and any published incentives.',
      'Check contract addresses, transaction costs, deposit limits, and withdrawal terms.',
      'If proceeding, test a small supported action and record its transaction hash and fees.',
      'Track eligibility updates and verify the withdrawal path before increasing exposure.'
    ]
  }
}))
const dashboard = {
  source,
  fetchedAt,
  snapshotCount: protocols.length,
  rankedCount: ranked.length,
  withoutTwin,
  boardCount: board.length,
  top50: board.slice(0, 50).map(row => {
    const { rank, slug, name, tvl, category, score, weightUsed, fdvLow, fdvHigh, twin, signals } = row
    return { rank, slug, name, tvl, category, score, weightUsed, fdvLow, fdvHigh, twin,
      missingDimensions: signals.missingDimensions }
  })
}

const outputs = {
  'board.json': JSON.stringify(board, null, 2) + '\n',
  'dossier.json': JSON.stringify(dossier, null, 2) + '\n',
  'dashboard/data.js': `globalThis.tokenRadar = ${JSON.stringify(dashboard)};\n`
}
await Promise.all(Object.entries(outputs).map(([path, content]) =>
  writeAtomic(fileURLToPath(new URL(path, import.meta.url)), content)
))
console.log(`Generated ${board.length} board entries and ${dossier.length} dossiers from ${protocols.length} protocols`)
