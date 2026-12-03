{
  const { fetchedAt, snapshotCount, rankedCount, boardCount, withoutTwin, unmatched, scoring, details, verifiedTokenProducts } = globalThis.tokenRadar
  const byId = id => document.getElementById(id)
  const integer = new Intl.NumberFormat('en-US')
  const number = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 16 })
  const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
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
    const { min, max } = scoring.bounds[key]
    row.insertCell().textContent = min === null ? 'Unavailable' : `${number.format(min)} – ${number.format(max)}`
  }

  for (const { slug, name, valuation } of details) {
    const row = byId('valuation-scenarios').insertRow()
    const heading = document.createElement('th')
    heading.scope = 'row'
    const protocol = document.createElement('a')
    protocol.href = `index.html?view=score#protocol/${encodeURIComponent(slug)}`
    protocol.textContent = name
    heading.append(protocol)
    if (verifiedTokenProducts?.[slug]) {
      const evidence = document.createElement('a')
      evidence.href = verifiedTokenProducts[slug].source
      evidence.textContent = 'Verified token product ↗'
      heading.append(document.createElement('br'), evidence)
    }
    row.append(heading)
    row.insertCell().textContent = valuation.peer.name
    for (const scenario of ['low', 'mid', 'high']) {
      row.insertCell().textContent = dollars.format(valuation.potentialFdvUsd[scenario])
    }
  }

  for (const { name, reason } of unmatched) {
    const item = document.createElement('li')
    const protocol = document.createElement('strong')
    protocol.textContent = name
    const status = document.createElement('span')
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
