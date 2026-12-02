{
  const { fetchedAt, snapshotCount, rankedCount, boardCount, withoutTwin, unmatched, scoring } = globalThis.tokenRadar
  const byId = id => document.getElementById(id)
  const integer = new Intl.NumberFormat('en-US')
  const snapshot = byId('snapshot')
  snapshot.dateTime = fetchedAt
  snapshot.textContent = `${fetchedAt.replace('T', ' ').replace(/Z$/, '')} UTC`

  for (const [id, count] of Object.entries({
    scanned: snapshotCount, ranked: rankedCount, board: boardCount, unmatched: withoutTwin
  })) byId(id).textContent = integer.format(count)

  for (const [key, weight] of Object.entries(scoring.weights)) {
    const { label, rule, proxy } = scoring.dimensions[key]
    const row = byId('weights').insertRow()
    const heading = document.createElement('th')
    heading.scope = 'row'
    heading.textContent = proxy ? `${label} · ${proxy}` : label
    row.append(heading)
    row.insertCell().textContent = rule
    row.insertCell().textContent = `${weight}%`
  }

  for (const { name, reason } of unmatched) {
    const item = document.createElement('li')
    const protocol = document.createElement('strong')
    protocol.textContent = name
    const status = document.createElement('span')
    status.lang = 'zh-CN'
    status.textContent = reason
    item.append(protocol, document.createElement('br'), status)
    byId('unmatched-protocols').append(item)
  }

  const { boardSummary, detailSummary } = globalThis.tokenRadarGrowth
  byId('board-growth').textContent = boardSummary
  byId('detail-growth').textContent = detailSummary
  byId('normalization').textContent = scoring.normalization
  byId('aggregation').textContent = scoring.aggregation
}
