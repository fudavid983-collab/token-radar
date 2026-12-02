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

  function addStory(headline, metrics, source) {
    const card = document.createElement('article')
    card.className = 'panel story-card'
    const title = document.createElement('h3')
    title.textContent = headline
    const comparison = document.createElement('dl')
    comparison.className = 'story-metrics'
    for (const { label, value } of metrics) {
      const group = document.createElement('div')
      const scope = document.createElement('dt')
      scope.textContent = label
      const number = document.createElement('dd')
      number.className = 'story-number'
      number.textContent = value
      group.append(scope, number)
      comparison.append(group)
    }
    const provenance = document.createElement('small')
    provenance.textContent = source
    card.append(title, comparison, provenance)
    byId('story-cards').append(card)
  }

  const largest = byTvl[0]
  if (largest) {
    addStory(`${largest.name} is the largest tokenless protocol`, [
      { label: `TVL rank #1 of ${entries.length} board entries`, value: money.format(largest.tvl) }
    ], `board.json · Overall score rank #${largest.rank}`)
  }

  const { boardChange, detailPoints: historyBySlug, format: growthPercent, board, detail } =
    globalThis.tokenRadarGrowth

  const trendLeaders = tvlLeaders.slice(0, 5)
  const largestChange = Math.max(0, ...trendLeaders.map(row =>
    Math.abs(historyBySlug.get(row.slug)?.changeFraction ?? 0)))
  for (const row of trendLeaders) {
    const item = document.createElement('li')
    const name = document.createElement('strong')
    const value = document.createElement('span')
    const point = historyBySlug.get(row.slug)
    name.textContent = row.name
    value.className = 'numeric muted'
    item.append(name, value)
    if (Number.isFinite(point?.changeFraction)) {
      const change = point.changeFraction
      value.textContent = growthPercent.format(change)
      value.className = `numeric ${change < 0 ? 'negative' : 'score'}`
      const chart = document.createElement('canvas')
      chart.width = 320
      chart.height = 42
      chart.setAttribute('role', 'img')
      chart.setAttribute('aria-label', `${point.date.slice(0, 10)} UTC: ${money.format(point.tvl)}. Board snapshot: ${money.format(row.tvl)}.`)
      chart.title = chart.getAttribute('aria-label')
      const context = chart.getContext('2d')
      const startY = 21
      const endY = largestChange ? startY - change / largestChange * 16 : startY
      context.strokeStyle = '#34465a'
      context.beginPath()
      context.moveTo(5, startY)
      context.lineTo(315, startY)
      context.stroke()
      context.strokeStyle = context.fillStyle = change < 0 ? '#f48fa2' : '#00d1a9'
      context.lineWidth = 2
      context.beginPath()
      context.moveTo(5, startY)
      context.lineTo(315, endY)
      context.stroke()
      for (const [x, y] of [[5, startY], [315, endY]]) {
        context.beginPath()
        context.arc(x, y, 3, 0, Math.PI * 2)
        context.fill()
      }
      item.append(chart)
    } else {
      value.textContent = 'History unavailable'
      value.lang = 'zh-CN'
    }
    byId('trend-cards').append(item)
  }

  addStory('30-day TVL growth leaders', [
    { label: `Board baseline · ${board.coverage} · Growth rank #1`, value: board.leader },
    { label: `Detail comparison · ${detail.coverage} · Growth rank #1`, value: detail.leader }
  ], 'board.json · data/detail-observations.json')

  const midpoint = (byTvl.length - 1) / 2
  const medianTvl = (byTvl[Math.floor(midpoint)]?.tvl + byTvl[Math.ceil(midpoint)]?.tvl) / 2
  const belowMedian = entries.filter(row => row.tvl < medianTvl)
  const [overlooked] = belowMedian
  if (overlooked) {
    addStory(`${overlooked.name} is the most overlooked`, [
      { label: `Score rank #1 among ${belowMedian.length}/${entries.length} entries below median TVL`,
        value: `${overlooked.score.toFixed(2)} / 100` }
    ], `board.json · Overall score rank #${overlooked.rank} · ${money.format(overlooked.tvl)} TVL vs ${money.format(medianTvl)} median`)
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
  const sectorLeaders = byId('sector-leaders')
  let selectedSector
  let selectedButton
  function showSector(sector, tile) {
    sectorLeaders.hidden = !sector
    if (!sector) return
    setText('sector-leaders-heading', `${sector.category} · Top 5 by TVL`)
    byId('sector-leaders-list').replaceChildren(...byTvl
      .filter(row => row.category === sector.category).slice(0, 5).map(row => {
        const item = document.createElement('li')
        const amount = document.createElement('span')
        amount.className = 'numeric'
        amount.textContent = money.format(row.tvl)
        item.append(row.name, amount)
        return item
      }))
    const heatmapTop = sectorLeaders.parentElement.getBoundingClientRect().top
    const tileTop = tile.getBoundingClientRect().top
    const top = Math.min(tileTop, window.innerHeight - sectorLeaders.offsetHeight - 12)
    sectorLeaders.style.top = `${Math.max(0, top - heatmapTop)}px`
  }

  for (const sector of sectorsByTvl) {
    const tile = tileTemplate.content.firstElementChild.cloneNode(true)
    const intensity = sectorsByTvl[0].tvl ? Math.sqrt(sector.tvl / sectorsByTvl[0].tvl) : 0
    tile.style.setProperty('--heat', intensity)
    tile.querySelector('h3').textContent = sector.category
    const values = [integer.format(sector.count), money.format(sector.tvl), (sector.score / sector.count).toFixed(2)]
    tile.querySelectorAll('dd').forEach((cell, index) => { cell.textContent = values[index] })
    const button = tile.querySelector('button')
    button.setAttribute('aria-label', `${sector.category} top protocols by TVL`)
    tile.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') showSector(sector, tile)
    })
    tile.addEventListener('pointerleave', event => {
      if (event.pointerType === 'mouse') showSector(selectedSector, selectedButton?.parentElement)
    })
    button.addEventListener('click', () => {
      selectedButton?.setAttribute('aria-pressed', 'false')
      selectedSector = selectedSector === sector ? undefined : sector
      selectedButton = selectedSector ? button : undefined
      selectedButton?.setAttribute('aria-pressed', 'true')
      showSector(selectedSector, selectedButton?.parentElement)
    })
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

      const change = boardChange(row)
      const values = [money.format(row.tvl), Number.isFinite(change) ? growthPercent.format(change) : '—',
        '—', row.score.toFixed(2), fdvRange(row.fdvLow, row.fdvHigh)]
      for (const [index, value] of values.entries()) {
        const cell = tr.insertCell()
        cell.textContent = value
        cell.className = 'numeric'
        if (index === 1) {
          cell.classList.add(change > 0 ? 'score' : change < 0 ? 'negative' : 'muted')
          if (!Number.isFinite(change)) {
            cell.title = row.rank <= 50 ? 'No valid frozen TVL baseline' : 'Outside the top-50 baseline sample'
          }
        }
        if (index === 2) {
          cell.classList.add('muted')
          cell.title = 'Revenue unavailable in the DefiLlama protocols snapshot'
        }
        if (index === 3) {
          cell.classList.add('score')
          const weight = document.createElement('small')
          weight.className = 'score-weight muted'
          weight.textContent = ` · ${row.weightUsed}%`
          cell.append(weight)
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

if (globalThis.sealedRadar) renderSealedBoard(globalThis.sealedRadar)

function renderSealedBoard({ rows, as_of, watchlist_size }) {
  const id = name => document.getElementById('sealed-' + name)
  const money = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2 })
  const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  const change = value => value == null ? 'Unreported' : `${value > 0 ? '+' : ''}${value.toFixed(2)}%`
  const filter = id('filter')
  const sort = id('sort')
  id('view').hidden = false
  id('date').dateTime = as_of
  id('date').textContent = `Sealed snapshot · ${as_of} UTC`
  id('count').textContent = rows.length
  id('watch').textContent = `${rows.filter(row => row.watchlist).length} / ${watchlist_size}`
  id('peers').textContent = rows.filter(row => row.peer).length
  id('peak').textContent = money.format(rows[0].implied_value_usd)
  id('leader').textContent = rows[0].name

  function showRows() {
    const term = filter.value.trim().toLowerCase()
    const visible = rows.filter(row => [row.name, row.slug, row.category].some(value => value?.toLowerCase().includes(term)))
    if (sort.value !== 'rank') visible.sort((a, b) => (b[sort.value] ?? -Infinity) - (a[sort.value] ?? -Infinity) || a.rank - b.rank)
    id('results').textContent = `${visible.length} of ${rows.length} protocols`
    id('rows').replaceChildren(...visible.map(row => {
      const tr = document.createElement('tr')
      tr.dataset.slug = row.slug
      tr.insertCell().textContent = row.rank
      const link = document.createElement('a')
      link.href = '#protocol/' + encodeURIComponent(row.slug)
      link.textContent = row.name
      tr.insertCell().append(link)
      tr.insertCell().textContent = row.category ?? 'Unclassified'
      for (const value of [money.format(row.tvl_usd), change(row.change_7d), dollars.format(row.implied_value_usd)]) {
        const td = tr.insertCell()
        td.className = 'numeric'
        td.textContent = value
      }
      return tr
    }))
  }

  function showDetail() {
    const row = rows.find(item => location.hash === '#protocol/' + encodeURIComponent(item.slug))
    const previous = id('detail').dataset.slug
    id('detail').hidden = !row
    id('list').hidden = Boolean(row)
    if (!row) {
      if (previous) id('rows').querySelector(`tr[data-slug="${CSS.escape(previous)}"] a`)?.focus()
      delete id('detail').dataset.slug
      return
    }
    id('detail').dataset.slug = row.slug
    id('title').textContent = row.name
    id('metrics').textContent = `Rank #${row.rank} · Implied value ${dollars.format(row.implied_value_usd)} · TVL ${dollars.format(row.tvl_usd)} · 7-day TVL ${change(row.change_7d)} · Listed ${row.listed_at ?? 'date unreported'}`
    id('method').textContent = row.peer
      ? `Valuation uses ${row.peer.slug}, the same-sector peer closest in log TVL. Multiply candidate TVL by its circulating market cap (${dollars.format(row.peer.mcap)}) divided by its TVL (${dollars.format(row.peer.tvl)}). The sealed snapshot provides no FDV.`
      : 'No eligible peer anchor. The kit’s radar-1 fallback multiplies TVL by 0.25, a growth factor (1 + seven-day percentage clamped to −60…120 ÷ 200), and a maturity factor (0.6 + 0.4 × days listed, capped at 1,095, ÷ 1,095). Missing inputs use 0% growth and 365 days.'
    id('steps').replaceChildren(...row.farm_steps.map(text => {
      const li = document.createElement('li')
      li.textContent = text
      return li
    }))
    id('title').focus()
  }
  filter.addEventListener('input', showRows)
  sort.addEventListener('change', showRows)
  window.addEventListener('hashchange', showDetail)
  showRows()
  showDetail()
}
