{
  const { fetchedAt, snapshotCount, rankedCount, boardCount, withoutTwin, scoring } = globalThis.tokenRadar
  const byId = id => document.getElementById(id)
  const integer = new Intl.NumberFormat('en-US')
  const snapshot = byId('snapshot')
  snapshot.dateTime = fetchedAt
  snapshot.textContent = `${fetchedAt.slice(0, 16).replace('T', ' ')} UTC`

  for (const [id, count] of Object.entries({
    scanned: snapshotCount, ranked: rankedCount, board: boardCount, unmatched: withoutTwin
  })) byId(id).textContent = integer.format(count)

  for (const [key, weight] of Object.entries(scoring.weights)) {
    const { label, rule } = scoring.dimensions[key]
    const row = byId('weights').insertRow()
    const heading = document.createElement('th')
    heading.scope = 'row'
    heading.textContent = label
    row.append(heading)
    row.insertCell().textContent = rule
    row.insertCell().textContent = `${weight}%`
  }

  byId('normalization').textContent = scoring.normalization
  byId('aggregation').textContent = scoring.aggregation
}
