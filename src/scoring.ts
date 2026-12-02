import { weights, type rank } from './ranking.ts'

export const dimensions = Object.keys(weights) as (keyof typeof weights)[]
type Ranking = ReturnType<typeof rank>
type Candidate = Ranking['ranked'][number] | Ranking['withoutTwin'][number]

export function categoryIsMissing(category: string | null | undefined) {
  return /^(?:|-|n\/a|none|null|unknown|unclassified|未分类\/缺失)$/i.test(category?.trim() ?? '')
}

export function scoreCandidates({ ranked, withoutTwin }: Ranking, activity: Map<string, number>) {
  const inputs = new Map([...ranked, ...withoutTwin].map(({ slug, category, components }) => [slug, {
    scale: components.scale.raw,
    monetization: components.monetization.raw,
    users: activity.get(slug) ?? null,
    category: categoryIsMissing(category) ? null : components.category.raw,
    readiness: components.readiness.raw
  }]))
  const bounds = Object.fromEntries(dimensions.map(key => {
    const values = [...inputs.values()].flatMap(input => input[key] === null ? [] : [input[key]])
    return [key, { min: values.length ? Math.min(...values) : null,
      max: values.length ? Math.max(...values) : null }]
  })) as Record<keyof typeof weights, { min: number | null, max: number | null }>

  function scoreFor(row: Candidate) {
    const input = inputs.get(row.slug)!
    let weightedScore = 0
    let weightUsed = 0
    const missingDimensions = dimensions.filter(key => input[key] === null)
    const components = Object.fromEntries(dimensions.map(key => {
      const raw = input[key]
      const weight = weights[key]
      const { min, max } = bounds[key]
      if (raw === null || min === null || max === null) {
        return [key, { raw, score: null, normalized: null, weight }]
      }
      const score = min === max ? 50 :
        100 * (Math.log1p(raw) - Math.log1p(min)) / (Math.log1p(max) - Math.log1p(min))
      weightedScore += score * weight
      weightUsed += weight
      return [key, { raw, score, normalized: score / 100, weight }]
    }))
    return { score: Math.round(100 * weightedScore / weightUsed) / 100, weightUsed, components, missingDimensions }
  }

  const bySlug = new Map([...ranked, ...withoutTwin].map(row => [row.slug, scoreFor(row)]))
  return { bounds, bySlug }
}

export function snapshotActivity(protocols: { slug: string; change_7d?: unknown }[]) {
  return new Map(protocols.flatMap(({ slug, change_7d }) =>
    typeof change_7d === 'number' && Number.isFinite(change_7d) ? [[slug, Math.abs(change_7d)] as const] : []))
}
