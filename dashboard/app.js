const scoreView = document.getElementById('score-view')
const showScores = scoreView && new URLSearchParams(location.search).get('view') === 'score'
const snapshot = showScores ? globalThis.tokenRadar : undefined
if (snapshot) {
  scoreView.hidden = false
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

  const { boardChange, detailPoints: historyBySlug, format: growthPercent } =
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

  const { heatmap } = snapshot
  const sectorName = sector => sector.category ?? '未分类/缺失'
  const missing = heatmap.find(sector => sector.category === null)
  const classified = heatmap.filter(sector => sector.category !== null)
  const scores = heatmap.map(sector => sector.meanScore)
  const scoreLow = Math.min(...scores)
  const scoreHigh = Math.max(...scores)
  const map = byId('heatmap-sectors')
  const select = byId('heatmap-sector')
  const tiles = []
  const bySlug = new Map(entries.map(row => [row.slug, row]))
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
  let selectedIndex = 0

  setText('heatmap-coverage', `${integer.format(entries.length)} protocols · ${integer.format(classified.length)} sectors · ${integer.format(missing?.slugs.length ?? 0)} with missing sector · Frozen snapshot`)
  function inspectSector(index) {
    const sector = heatmap[index]
    tiles[selectedIndex].setAttribute('aria-pressed', 'false')
    tiles[index].setAttribute('aria-pressed', 'true')
    selectedIndex = index
    select.value = index
    setText('sector-count', integer.format(sector.slugs.length))
    setText('sector-tvl', usd.format(sector.tvl))
    setText('sector-score', `${sector.meanScore.toFixed(2)} / 100`)
    const leaders = sector.slugs.map(slug => bySlug.get(slug))
      .sort((a, b) => b.tvl - a.tvl || a.rank - b.rank).slice(0, 5)
    byId('sector-leaders-list').replaceChildren(...leaders.map(row => {
      const item = document.createElement('li')
      const amount = document.createElement('span')
      amount.className = 'numeric'
      amount.textContent = usd.format(row.tvl)
      item.append(row.name, amount)
      return item
    }))
  }

  for (const [index, sector] of heatmap.entries()) {
    const name = sectorName(sector)
    const option = new Option(name, index)
    const tile = document.createElement('button')
    tile.type = 'button'
    tile.className = 'heatmap-tile'
    tile.setAttribute('aria-pressed', 'false')
    tile.setAttribute('aria-controls', 'sector-stats sector-leaders')
    const protocolCount = `${sector.slugs.length} ${sector.slugs.length === 1 ? 'protocol' : 'protocols'}`
    tile.title = `${name} · ${protocolCount} · ${usd.format(sector.tvl)} TVL · Mean score ${sector.meanScore.toFixed(2)}`
    tile.setAttribute('aria-label', tile.title)
    const shade = scoreHigh === scoreLow ? 0.5 : (sector.meanScore - scoreLow) / (scoreHigh - scoreLow)
    tile.style.setProperty('--shade', `${shade * 100}%`)
    const label = document.createElement('span')
    const amount = document.createElement('span')
    label.className = 'heatmap-tile-name'
    amount.className = 'heatmap-tile-tvl'
    label.textContent = name
    amount.textContent = money.format(sector.tvl)
    tile.append(label, amount)
    tile.addEventListener('click', () => inspectSector(index))
    select.add(option)
    tiles.push(tile)
    map.append(tile)
  }

  // Split the longer side near the midpoint of cumulative TVL. Each split preserves area ratios.
  const mapWidth = 2.2
  function layoutSectors(start, end, tvl, x, y, width, height) {
    if (end - start === 1) {
      const tile = tiles[start]
      tile.style.left = `${100 * x / mapWidth}%`
      tile.style.top = `${100 * y}%`
      tile.style.width = `${100 * width / mapWidth}%`
      tile.style.height = `${100 * height}%`
      return
    }
    let split = start + 1
    let firstTvl = heatmap[start].tvl
    while (split < end - 1 && firstTvl + heatmap[split].tvl / 2 < tvl / 2) {
      firstTvl += heatmap[split].tvl
      split += 1
    }
    const share = firstTvl / tvl
    if (width >= height) {
      const cut = width * share
      layoutSectors(start, split, firstTvl, x, y, cut, height)
      layoutSectors(split, end, tvl - firstTvl, x + cut, y, width - cut, height)
    } else {
      const cut = height * share
      layoutSectors(start, split, firstTvl, x, y, width, cut)
      layoutSectors(split, end, tvl - firstTvl, x, y + cut, width, height - cut)
    }
  }

  if (heatmap.length) {
    setText('heatmap-score-low', scoreLow.toFixed(2))
    setText('heatmap-score-high', scoreHigh.toFixed(2))
    layoutSectors(0, heatmap.length, sum(heatmap, 'tvl'), 0, 0, mapWidth, 1)
    inspectSector(0)
    select.addEventListener('change', () => inspectSector(Number(select.value)))
  }
  select.disabled = !heatmap.length

  const sectors = classified.map(sector => [sectorName(sector), sector.slugs.length])
    .sort(([a, countA], [b, countB]) => countB - countA || a.localeCompare(b, 'en'))
  const leadingSectors = sectors.slice(0, 6)
  const otherCount = sectors.slice(6).reduce((total, [, count]) => total + count, 0)
  if (otherCount) leadingSectors.push(['Other sectors', otherCount])
  if (missing) leadingSectors.push([sectorName(missing), missing.slugs.length])
  const colors = ['#00D1A9', '#FFB800', '#5B91FF', '#AF8FFF', '#4CD4EA', '#EB82A3', '#66758B', '#BAC7D8']
  let offset = 0
  const stops = leadingSectors.map(([category, count], index) => {
    const color = missing && index === leadingSectors.length - 1 ? colors.at(-1) : colors[index]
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
      if (snapshot.verifiedTokenProducts?.[row.slug]) {
        const status = document.createElement('small')
        status.className = 'score-weight muted'
        status.textContent = ' · Verified token product'
        name.append(status)
      }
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

if (globalThis.sealedRadarStories) {
  const { asOf, candidates, missingTvl, totalTvl, tvl, trend, growth, sectors } = globalThis.sealedRadarStories
  const missing = '未分类/缺失'
  const moneyFormat = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2
  })
  const percent = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 1 })
  const growthPercent = new Intl.NumberFormat('en-US', {
    style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 2
  })
  const money = value => value == null ? missing : moneyFormat.format(value)
  const share = value => value == null ? missing : percent.format(value)
  const change = value => value == null ? missing : growthPercent.format(value / 100)
  const reportedTvl = candidates - missingTvl
  document.getElementById('sealed-concentration-summary').textContent = tvl.share == null
    ? 'TVL share unavailable.'
    : `The ${tvl.count} largest protocols hold ${share(tvl.share)} of the board’s ${money(totalTvl)} in TVL.`
  document.getElementById('sealed-concentration-sample').textContent = tvl.leader
    ? `${tvl.leader} leads at ${money(tvl.leaderTvl)} · ${reportedTvl}/${candidates} report TVL`
    : `${reportedTvl}/${candidates} report TVL`
  renderSealedTrends(trend, asOf, money, growthPercent)

  const cards = [
    {
      label: 'Protocol TVL',
      count: tvl.count,
      headline: tvl.leader ? `${tvl.leader} leads protocol TVL at ${money(tvl.leaderTvl)}.` : missing,
      subtitle: `Total pre-token board TVL ${money(totalTvl)} · Top ${tvl.count} share ${share(tvl.share)}`
    },
    {
      label: '7-day TVL growth',
      count: growth.count,
      headline: growth.leader ? `${growth.leader} leads weekly TVL gains at ${change(growth.change)}.` : missing,
      subtitle: `Top ${growth.count} threshold ${change(growth.lastChange)} · Growth ${missing} ${growth.missing}`,
      sealedSubtitle: `Cutoff ${change(growth.lastChange)} · ${candidates - growth.missing}/${candidates} report 7-day change`
    },
    {
      label: 'Sector TVL',
      count: sectors.count,
      headline: sectors.leader ? `${sectors.leader} holds the most TVL at ${money(sectors.leaderTvl)}.` : missing,
      subtitle: `Top ${sectors.count} share of board TVL ${share(sectors.share)} · Sector ${missing} ${sectors.missing}`,
      sealedSubtitle: `${share(sectors.share)} of board TVL · ${reportedTvl - sectors.missing}/${reportedTvl} TVL reporters classified`
    }
  ]
  for (const section of document.querySelectorAll('.sealed-stories')) {
    const isSealedHome = section.id === 'sealed-stories'
    if (!isSealedHome) {
      section.querySelector('.story-source').textContent =
        `Sealed snapshot · ${asOf} UTC · ${candidates} pre-token board entries · TVL ${missing} ${missingTvl}`
    }
    const stories = isSealedHome ? cards.slice(1) : cards
    section.querySelector('.story-grid').replaceChildren(...stories.map(({ label, count, headline, subtitle, sealedSubtitle }) => {
      const card = document.createElement('article')
      card.className = 'panel story-card'
      const title = document.createElement('h3')
      title.textContent = count ? `${label} · Top ${count}` : label
      const hook = document.createElement('p')
      hook.className = 'story-hook'
      hook.textContent = headline
      const caption = document.createElement('small')
      caption.textContent = isSealedHome ? sealedSubtitle : subtitle
      card.append(title, hook, caption)
      return card
    }))
  }
}

function renderSealedTrends({ start, protocols }, end, money, percent) {
  const series = protocols.map(({ name, points }) => ({
    name, points, changes: points?.[0] > 0 ? points.map(value => value / points[0] - 1) : []
  }))
  const measured = series.filter(({ changes }) => changes.length).length
  document.getElementById('sealed-trend-sample').textContent =
    `${start} to ${end} UTC · ${measured}/${protocols.length} largest by board TVL have 30-day history`
  const changes = series.flatMap(row => row.changes)
  const low = Math.min(0, ...changes)
  const range = Math.max(0, ...changes) - low || 1
  const y = value => 30 - (value - low) / range * 26

  document.getElementById('sealed-trend-cards').replaceChildren(...series.map(({ name, points, changes }) => {
    const item = document.createElement('li')
    const label = document.createElement('strong')
    const change = document.createElement('span')
    label.textContent = name
    const last = changes.at(-1)
    change.textContent = last === undefined ? 'History unavailable' : percent.format(last)
    change.className = last === undefined ? '' : last < 0 ? 'trend-loss' : 'trend-gain'
    item.append(label, change)
    if (last === undefined) return item

    const chart = document.createElement('canvas')
    chart.width = 240
    chart.height = 34
    chart.setAttribute('role', 'img')
    chart.setAttribute('aria-label', `${name} TVL from ${money(points[0])} on ${start} to ${money(points.at(-1))} on ${end} UTC`)
    chart.title = chart.getAttribute('aria-label')
    const context = chart.getContext('2d')
    context.strokeStyle = '#7a626d'
    context.beginPath()
    context.moveTo(2, y(0))
    context.lineTo(238, y(0))
    context.stroke()
    context.beginPath()
    context.moveTo(2, y(0))
    for (let i = 1; i < changes.length; i++) {
      context.lineTo(2 + i / (changes.length - 1) * 236, y(changes[i]))
    }
    context.strokeStyle = last < 0 ? '#ffb7be' : '#b5e2c9'
    context.lineWidth = 2
    context.stroke()
    item.append(chart)
    return item
  }))
}

if (globalThis.sealedRadar && !snapshot) renderSealedBoard(globalThis.sealedRadar)

function renderSealedBoard({ rows, as_of, watchlist_size, weights }) {
  const { missing, categoryLabel, drawRadar, renderPeer, formatValuationFactors } = protocolDetail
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
  id('peak').textContent = rows.length ? money.format(rows[0].implied_value_usd) : '—'
  id('leader').textContent = rows[0]?.name ?? ''
  const fallbackReasons = new Map([...id('fallbacks').children].map(item => [item.dataset.slug, item.textContent]))
  id('fallbacks').replaceChildren(...rows.filter(row => !row.peer).map(row => {
    const item = document.createElement('li')
    const reason = fallbackReasons.get(row.slug) ?? 'No eligible peer match.'
    item.textContent = `${row.name} (#${row.rank}) — ${reason}`
    return item
  }))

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
      tr.insertCell().textContent = categoryLabel(row.category)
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
    id('overview').hidden = Boolean(row)
    document.title = row ? `${row.name} · Token Radar` : 'Token Radar · Protocol Dashboard'
    if (!row) {
      if (previous) id('rows').querySelector(`tr[data-slug="${CSS.escape(previous)}"] a`)?.focus()
      delete id('detail').dataset.slug
      return
    }
    id('detail').dataset.slug = row.slug
    id('title').textContent = row.name
    id('category').textContent = categoryLabel(row.category)
    id('score').textContent = row.score == null ? `Total ${missing} · Outside the scoring cohort`
      : `Total ${row.score.toFixed(2)} / 100 · Missing dimensions omitted`
    drawRadar(id('radar'), row.radar, weights)
    id('peer-panel').hidden = !row.valuation
    if (row.valuation) renderPeer(id('peer'), row.valuation, row.tvl_usd, row.valuation_factors)
    id('metrics').textContent = `Rank #${row.rank} · Implied value ${dollars.format(row.implied_value_usd)} · TVL ${dollars.format(row.tvl_usd)} · 7-day TVL ${change(row.change_7d)} · Listed ${row.listed_at ?? 'date unreported'}`
    id('method').hidden = Boolean(row.valuation?.peer)
    const factors = formatValuationFactors(row.valuation_factors)
    id('method').textContent = row.peer
      ? `Candidate TVL × peer circulating market cap ÷ peer TVL × G × M. The same-sector peer ${row.peer.slug} was selected by nearest log TVL. ${factors}. Implied value is rounded to whole USD with a $1 floor.`
      : `The kit’s radar-1 fallback uses TVL × 0.25 × G × M. ${factors}. Signed seven-day growth is clamped to −60…120 percentage points. Listing age is capped at 1,095 days. Missing inputs use 0% growth and 365 days. Implied value is rounded to whole USD with a $1 floor.`
    id('steps').replaceChildren(...row.farm_steps.map(text => {
      const li = document.createElement('li')
      li.textContent = text
      return li
    }))
    id('title').focus({ preventScroll: true })
    window.scrollTo(0, 0)
  }
  filter.addEventListener('input', showRows)
  sort.addEventListener('change', showRows)
  window.addEventListener('hashchange', showDetail)
  showRows()
  showDetail()
}
