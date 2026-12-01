import { randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const source = 'https://api.llama.fi/protocols'
export const snapshotPath = fileURLToPath(new URL('../data/snapshot.json', import.meta.url))

export type Protocol = {
  name: string
  slug: string
  category: string
  tvl: number | null
  url?: string
  symbol?: string | null
  address?: string | null
  gecko_id?: string | null
  cmcId?: string | number | null
  mcap?: number | null
  assetToken?: string | null
  description?: string
  parentProtocol?: string
  parentProtocolSlug?: string
  chain?: string
  chains?: string[]
  chainTvls?: Record<string, number | null>
  dimensions?: Record<string, unknown>
  listedAt?: number
  deprecated?: boolean
  rugged?: boolean
  deadFrom?: string | number
}

export function parseProtocols(value: unknown): Protocol[] {
  if (!Array.isArray(value) || value.length === 0 || !value.every(p =>
    p && typeof p.name === 'string' && typeof p.slug === 'string' &&
    typeof p.category === 'string' && (p.tvl == null || Number.isFinite(p.tvl))
  )) {
    throw new Error('Expected a non-empty DefiLlama protocols array')
  }
  return value
}

export async function readSnapshot() {
  const { fetchedAt, protocols } = JSON.parse(await readFile(snapshotPath, 'utf8'))
  if (typeof fetchedAt !== 'string' || !Number.isFinite(Date.parse(fetchedAt))) {
    throw new Error('Snapshot is missing a valid fetch timestamp')
  }
  return { fetchedAt: fetchedAt as string, protocols: parseProtocols(protocols) }
}

export async function writeAtomic(path: string, content: string) {
  await mkdir(dirname(path), { recursive: true })
  const temporary = `${path}.${randomUUID()}.tmp`
  try {
    await writeFile(temporary, content)
    await rename(temporary, path)
  } finally {
    await rm(temporary, { force: true })
  }
}
