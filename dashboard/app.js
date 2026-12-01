const snapshot = globalThis.tokenRadar
if (snapshot) {
  const money = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2
  })
  const integer = new Intl.NumberFormat('en-US')
  const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 })
  const { entries } = snapshot
  const scoreLeaders = entries.slice(0, 20)
  const byTvl = [...entries].sort((a, b) => b.tvl - a.tvl || a.rank - b.rank)
  const tvlLeaders = byTvl.slice(0, 10)
  const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0)
  const totalTvl = sum(entries, 'tvl')
  const share = totalTvl ? sum(tvlLeaders, 'tvl') / totalTvl : 0
  const fdvRange = (low, high) => `${money.format(low)} – ${money.format(high)}`
  const byId = id => document.getElementById(id)
  const setText = (id, value) => { byId(id).textContent = value }

  const time = new Date(snapshot.fetchedAt)
  byId('snapshot').dateTime = time.toISOString()
  setText('snapshot', `${time.toISOString().slice(0, 16).replace('T', ' ')} UTC`)
  setText('scanned', `${integer.format(snapshot.snapshotCount)} protocols scanned`)
  setText('board', integer.format(entries.length))
  setText('tvl', money.format(totalTvl))
  setText('fdv', fdvRange(sum(entries, 'fdvLow'), sum(entries, 'fdvHigh')))
  setText('share', percent.format(share))
  setText('donut-count', integer.format(entries.length))
  setText('story', `The top 10 protocols by TVL account for ${percent.format(share)} of the ${money.format(totalTvl)} tracked on the board.`)

  function addStory(headline, subtitle, number, source) {
    const card = document.createElement('article')
    card.className = 'panel story-card'
    const title = document.createElement('h3')
    title.textContent = headline
    const context = document.createElement('p')
    context.textContent = subtitle
    const value = document.createElement('strong')
    value.className = 'story-number'
    value.textContent = number
    const provenance = document.createElement('small')
    provenance.textContent = source
    card.append(title, context, value, provenance)
    byId('story-cards').append(card)
  }

  const largest = byTvl[0]
  if (largest) {
    addStory(`${largest.name} is the largest tokenless protocol`,
      `#1 by TVL on the board · Q2 score rank #${largest.rank}`,
      money.format(largest.tvl), 'board.json · TVL and score rank')
  }

  const growth = snapshot.details.flatMap(row => row.timeline.changes
    .filter(point => point.days === 30 && Number.isFinite(point.changeFraction))
    .map(point => ({ row, point })))
    .sort((a, b) => b.point.changeFraction - a.point.changeFraction || a.row.rank - b.row.rank)
  const fastest = growth[0]
  const growthPercent = new Intl.NumberFormat('en-US', {
    style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 2
  })
  if (fastest) {
    addStory(`${fastest.row.name} leads 30-day TVL growth`,
      `Fastest of ${growth.length} tracked dossiers · Revenue unavailable in snapshot`,
      growthPercent.format(fastest.point.changeFraction), 'board.json · TVL and 30-day growth · dossier.json · History')
  } else {
    addStory('Fastest-growing protocol', '30-day TVL growth across tracked dossiers',
      'Snapshot unavailable', 'dossier.json · 30-day TVL history')
  }

  const midpoint = (byTvl.length - 1) / 2
  const medianTvl = (byTvl[Math.floor(midpoint)]?.tvl + byTvl[Math.ceil(midpoint)]?.tvl) / 2
  const overlooked = entries.find(row => row.tvl < medianTvl)
  if (overlooked) {
    addStory(`${overlooked.name} is the most overlooked`,
      `${money.format(overlooked.tvl)} TVL vs ${money.format(medianTvl)} board median`,
      overlooked.score.toFixed(2), 'board.json · Highest Q2 score below median TVL')
  }

  for (const row of tvlLeaders) {
    const item = document.createElement('li')
    const name = document.createElement('span')
    const track = document.createElement('span')
    const fill = document.createElement('span')
    const amount = document.createElement('span')
    name.textContent = row.name
    name.title = row.name
    track.className = 'track'
    track.setAttribute('aria-hidden', 'true')
    fill.style.width = percent.format(row.tvl / tvlLeaders[0].tvl)
    track.append(fill)
    amount.className = 'numeric'
    amount.textContent = money.format(row.tvl)
    item.append(name, track, amount)
    byId('bars').append(item)
  }

  const sectorTotals = new Map()
  for (const { category, tvl, score } of entries) {
    const sector = sectorTotals.get(category) ?? { category, count: 0, tvl: 0, score: 0 }
    sector.count += 1
    sector.tvl += tvl
    sector.score += score
    sectorTotals.set(category, sector)
  }

  const sectorsByTvl = [...sectorTotals.values()]
    .sort((a, b) => b.tvl - a.tvl || a.category.localeCompare(b.category, 'en'))
  const tileTemplate = byId('heatmap-tile')
  for (const sector of sectorsByTvl) {
    const tile = tileTemplate.content.firstElementChild.cloneNode(true)
    const intensity = sectorsByTvl[0].tvl ? Math.sqrt(sector.tvl / sectorsByTvl[0].tvl) : 0
    tile.style.setProperty('--heat', intensity)
    tile.querySelector('h3').textContent = sector.category
    const values = [integer.format(sector.count), money.format(sector.tvl), (sector.score / sector.count).toFixed(2)]
    tile.querySelectorAll('dd').forEach((cell, index) => { cell.textContent = values[index] })
    byId('heatmap-sectors').append(tile)
  }

  const sectors = [...sectorTotals.values()].map(({ category, count }) => [category, count])
    .sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b, 'en'))
  const leadingSectors = sectors.slice(0, 6)
  const otherCount = sectors.slice(6).reduce((total, [, count]) => total + count, 0)
  if (otherCount) leadingSectors.push(['Other sectors', otherCount])
  const colors = ['#00D1A9', '#FFB800', '#5B91FF', '#AF8FFF', '#4CD4EA', '#EB82A3', '#66758B']
  let offset = 0
  const stops = leadingSectors.map(([category, count], index) => {
    const color = colors[index]
    const start = offset
    offset += count
    const item = document.createElement('li')
    const swatch = document.createElement('i')
    const label = document.createElement('span')
    const value = document.createElement('span')
    swatch.style.background = color
    label.textContent = category
    value.className = 'numeric'
    value.textContent = percent.format(count / entries.length)
    item.title = `${integer.format(count)} protocols`
    item.append(swatch, label, value)
    byId('legend').append(item)
    return `${color} ${start / entries.length * 100}% ${offset / entries.length * 100}%`
  })
  if (stops.length) byId('donut').style.background = `conic-gradient(${stops.join(', ')})`

  const buttons = Array.from(document.querySelectorAll('th button'))
  let sortKey = 'rank'
  let direction = 1

  function render() {
    const sorted = [...scoreLeaders].sort((a, b) => {
      const left = a[sortKey]
      const right = b[sortKey]
      const comparison = typeof left === 'number' ? left - right : left.localeCompare(right, 'en')
      return direction * comparison || a.rank - b.rank
    })

    byId('rows').replaceChildren(...sorted.map(row => {
      const tr = document.createElement('tr')
      const badge = document.createElement('span')
      badge.className = `rank rank-${row.rank}`
      badge.textContent = row.rank
      tr.insertCell().append(badge)

      const name = document.createElement('th')
      name.scope = 'row'
      const link = document.createElement('a')
      link.href = `#protocol/${encodeURIComponent(row.slug)}`
      link.textContent = row.name
      name.append(link)
      tr.addEventListener('click', event => {
        if (!event.target.closest('a') && !window.getSelection()?.toString()) location.hash = link.hash
      })
      tr.append(name)

      const values = [money.format(row.tvl), '—', row.score.toFixed(2), fdvRange(row.fdvLow, row.fdvHigh)]
      for (const [index, value] of values.entries()) {
        const cell = tr.insertCell()
        cell.textContent = value
        cell.className = 'numeric'
        if (index === 1) {
          cell.classList.add('muted')
          cell.title = 'Revenue unavailable in the DefiLlama protocols snapshot'
        }
        if (index === 2) {
          cell.classList.add('score')
          cell.title = `Observed dimensions cover ${row.weightUsed}% of scoring weight`
          if (row.missingDimensions.length) cell.title += `. Missing: ${row.missingDimensions.join(', ')}`
        }
      }
      return tr
    }))

    for (const button of buttons) {
      const header = button.closest('th')
      if (button.dataset.key === sortKey) {
        header.setAttribute('aria-sort', direction === 1 ? 'ascending' : 'descending')
      } else {
        header.removeAttribute('aria-sort')
      }
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      const key = button.dataset.key
      direction = key === sortKey ? -direction : ['score', 'tvl', 'fdvLow'].includes(key) ? -1 : 1
      sortKey = key
      render()
    })
  }
  render()
}
