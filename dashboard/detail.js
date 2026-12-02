{
  const data = globalThis.tokenRadar
  const byId = id => document.getElementById(id)
  const setText = (id, value) => { byId(id).textContent = value }
  const compact = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2
  })
  const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  const number = new Intl.NumberFormat('en-US')
  const percent = new Intl.NumberFormat('en-US', {
    style: 'percent', maximumFractionDigits: 2, signDisplay: 'exceptZero'
  })
  const effectiveWeight = new Intl.NumberFormat('en-US', { style: 'percent', maximumFractionDigits: 2 })
  const ratio = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 5 })
  const time = date => new Date(date).toISOString().slice(0, 16).replace('T', ' ')
  const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })
  const keys = Object.keys(data?.scoring.dimensions ?? {})
  const details = new Map(data?.details.map(row => [encodeURIComponent(row.slug), row]))
  const detail = byId('detail')
  const board = ['board-intro', 'board-kpis', 'board-trends', 'board-stories', 'board-panels'].map(byId)
  let selected

  function node(tag, value, className) {
    const element = document.createElement(tag)
    if (value != null) element.textContent = value
    if (className) element.className = className
    return element
  }

  function link(label, href) {
    const element = node('a', label)
    element.href = href
    return element
  }

  function row(label, ...values) {
    const tr = node('tr')
    const th = node('th')
    th.append(label)
    th.scope = 'row'
    tr.append(th, ...values.map(value => {
      const td = node('td')
      td.append(value)
      return td
    }))
    return tr
  }

  function drawRadar(components) {
    const canvas = byId('detail-radar')
    const chart = canvas.getContext('2d')
    if (!chart) return
    const x = canvas.width / 2
    const y = canvas.height / 2 + 5
    const radius = 152
    const point = (index, fraction) => {
      const angle = index * Math.PI * 2 / keys.length - Math.PI / 2
      return [x + Math.cos(angle) * radius * fraction, y + Math.sin(angle) * radius * fraction]
    }
    const polygon = values => {
      chart.beginPath()
      values.forEach((value, index) => chart[index ? 'lineTo' : 'moveTo'](...point(index, value)))
      chart.closePath()
    }
    chart.clearRect(0, 0, canvas.width, canvas.height)
    chart.strokeStyle = '#34465a'
    chart.lineWidth = 2
    for (const fraction of [0.25, 0.5, 0.75, 1]) {
      polygon(keys.map(() => fraction))
      chart.stroke()
    }
    keys.forEach((_, index) => {
      chart.beginPath()
      chart.moveTo(x, y)
      chart.lineTo(...point(index, 1))
      chart.stroke()
    })
    const values = keys.map(key => components[key].normalized)
    chart.strokeStyle = '#00d1a9'
    const complete = values.every(value => value !== null)
    if (complete) {
      polygon(values)
      chart.fillStyle = '#00d1a93c'
      chart.fill()
      chart.stroke()
    }
    chart.textAlign = 'center'
    chart.textBaseline = 'middle'
    chart.font = '600 22px system-ui'
    keys.forEach((key, index) => {
      const value = values[index]
      chart.fillStyle = value == null ? '#a3b1c4' : '#eff5fc'
      chart.fillText(data.scoring.dimensions[key].label, ...point(index, key === 'monetization' ? 1.25 : 1.4))
      if (value == null) return
      const next = (index + 1) % keys.length
      if (!complete && values[next] != null) {
        chart.beginPath()
        chart.moveTo(...point(index, value))
        chart.lineTo(...point(next, values[next]))
        chart.stroke()
      }
      chart.beginPath()
      chart.arc(...point(index, value), 6, 0, Math.PI * 2)
      chart.fillStyle = '#00d1a9'
      chart.fill()
    })
  }

  function render(rowData) {
    const { valuation, timeline, farming, components, weightUsed } = rowData
    const { peer } = valuation
    const { snapshot, changes } = timeline
    const { dimensions, maxima, normalization, aggregation } = data.scoring
    setText('detail-category', rowData.category)
    setText('detail-title', rowData.name)
    setText('detail-positioning', rowData.positioning)
    setText('detail-rank', `#${rowData.rank}`)
    setText('detail-score', rowData.score.toFixed(2))
    setText('detail-fdv', `${compact.format(rowData.fdvLow)} – ${compact.format(rowData.fdvHigh)}`)
    byId('jump-to-farming').href = `#protocol/${encodeURIComponent(rowData.slug)}/farming`
    setText('detail-weight', `0–100 per axis · ${weightUsed}% observed weight${weightUsed < 100 ? ' · missing dimensions omitted and weights rescaled' : ''}`)
    setText('score-method', `${normalization} ${aggregation}`)
    drawRadar(components)

    byId('detail-components').replaceChildren(...keys.map(key => {
      const { label, rule, rawUnit, proxy } = dimensions[key]
      const { raw, normalized, weight } = components[key]
      const rawValue = raw == null ? 'Unavailable' : rawUnit === 'USD' ? dollars.format(raw) :
        key === 'monetization' ? `${raw} · ${rowData.signals.feesAdapter}` : `${number.format(raw)} ${rawUnit}`
      const dimension = node('span', label, 'dimension-label')
      if (proxy) {
        const proxyLabel = node('span', proxy, 'dimension-proxy')
        proxyLabel.lang = 'zh-CN'
        dimension.append(proxyLabel)
      }
      const effective = normalized == null ? 0 : weight / weightUsed
      const tr = row(dimension, rawValue, `${weight}%`, effectiveWeight.format(effective),
        normalized == null ? '—' : (normalized * 100).toFixed(2))
      tr.firstElementChild.append(node('small', `${rule}. Max ${number.format(maxima[key])}.`))
      return tr
    }))

    setText('peer-selection', valuation.peerSelection)
    const distance = Math.max(rowData.tvl, peer.tvl) / Math.min(rowData.tvl, peer.tvl)
    const largerSide = rowData.tvl >= peer.tvl ? 'Candidate / peer' : 'Peer / candidate'
    const quoteTime = date => `${time(date)} UTC`
    const metric = (value, context) => {
      const cell = node('span', value)
      if (context) cell.append(node('small', context))
      return cell
    }
    const candidateRow = row(rowData.name,
      `${compact.format(rowData.fdvLow)} – ${compact.format(rowData.fdvHigh)} (est.)`,
      metric(compact.format(rowData.tvl), `${quoteTime(snapshot.date)} · ${largerSide} ${ratio.format(distance)}×`),
      '—', '—')
    const peerRow = row(peer.name,
      peer.fdv == null ? 'Unavailable' : metric(compact.format(peer.fdv), peer.fdvAsOf ? quoteTime(peer.fdvAsOf) : 'Quote time unavailable'),
      metric(compact.format(peer.tvl), quoteTime(peer.tvlAsOf)),
      peer.fdvToTvl == null ? '—' : `${ratio.format(peer.fdvToTvl)}×`,
      metric(`${ratio.format(peer.marketCapToTvl)}×`, `${compact.format(peer.mcap)} cap · ${quoteTime(peer.tvlAsOf)}`))
    byId('detail-peer').replaceChildren(peerRow, candidateRow)
    setText('peer-method', `Board anchor = candidate TVL × (peer circulating market cap / peer TVL) = ${compact.format(valuation.anchor)}. Potential FDV is 1–3× that anchor.`)
    const confidence = ['One matched peer supplies the valuation anchor, so the range has limited confidence.']
    if (distance >= 10) confidence.push('The TVLs differ by at least 10×, further limiting comparability.')
    if (peer.fdv == null) confidence.push('The frozen peer FDV quote is unavailable.')
    setText('peer-confidence', confidence.join(' '))
    byId('peer-source').replaceChildren(
      link('DefiLlama TVL and circulating market cap', peer.tvlSource), ` · ${time(peer.tvlAsOf)} UTC. `,
      link('CoinGecko peer FDV', peer.coinGeckoId ? `https://www.coingecko.com/en/coins/${encodeURIComponent(peer.coinGeckoId)}` : peer.fdvSource),
      peer.fdvAsOf ? ` · ${time(peer.fdvAsOf)} UTC.` : ' · quote unavailable.'
    )

    setText('timeline-method', timeline.method)
    byId('detail-timeline').replaceChildren(...[...changes].reverse().map(change => {
      const value = change.changeFraction == null ? '—' : percent.format(change.changeFraction)
      const tr = row(`${change.days}d ago`, change.date ? time(change.date) : '—',
        change.tvl == null ? 'Unavailable' : compact.format(change.tvl),
        node('span', value, change.changeFraction > 0 ? 'score' : change.changeFraction < 0 ? 'negative' : 'muted'))
      if (change.missingReason) tr.firstElementChild.append(node('small', change.missingReason))
      return tr
    }), row('Board snapshot', time(snapshot.date), compact.format(snapshot.tvl), '—'))
    byId('timeline-source').replaceChildren(
      link('DefiLlama history', timeline.source),
      timeline.retrievedAt ? ` · retrieved ${time(timeline.retrievedAt)} UTC. ` : '. ',
      link('Board snapshot source', snapshot.source)
    )

    const { low, high, scope, peerFdv, fractions } = farming.airdropScenario
    const allocation = fractions.map(value => `${value * 100}`).join('–') + '%'
    setText('farming-heading', `${rowData.name} · Farming checklist`)
    setText('airdrop-scenario', low == null ? '对标 FDV 未公开/待核实，无法估算'
      : `${usd.format(low)}–${usd.format(high)}`)
    const basis = peerFdv == null ? 'Uses the matched peer’s frozen FDV when available.'
      : `Calculation: ${peer.name} FDV ${usd.format(peerFdv)} × ${allocation}, rounded to USD cents.`
    setText('airdrop-scope', `${basis} ${scope}`)
    byId('farming-guide').replaceChildren(...(farming.guide ? [
      link('Protocol guide ↗', farming.guide),
      ' · Amounts are examples for a preview. Check the live quote before signing.'
    ] : []))
    byId('farming-tiers').replaceChildren(...(farming.steps ? Object.entries(farming.tiers).map(([tier, { label, description }]) => {
      const group = node('section', null, 'farming-tier')
      const list = node('ol')
      for (const step of farming.steps.filter(step => step.tier === tier)) {
        const item = node('li')
        const facts = node('dl')
        const fields = step.optionalAction ? [
          ['Unsigned preview', `${step.action} You can stop here before signing or committing funds.`],
          ['Optional submission', step.optionalAction],
          ['Cost if signed', step.cost],
          ['Verify if submitted', step.verification],
          ['Risk', step.risk]
        ] : [
          ['Action', step.action], ['Cost', step.cost], ['Verify', step.verification], ['Risk', step.risk]
        ]
        for (const [label, value] of fields) {
          facts.append(node('dt', label), node('dd', value))
        }
        item.append(facts)
        list.append(item)
      }
      group.append(node('h3', `${tier} · ${label}`), node('p', description, 'tier-description'), list)
      return group
    }) : [node('p', 'No protocol-specific checklist is available for this snapshot.')]))
  }

  function route() {
    const [, slug, section] = location.hash.match(/^#protocol\/([^/]+)(?:\/(farming))?$/) ?? []
    const next = details.get(slug)
    const wasSelected = selected
    const focus = section ? byId('farming-heading') : byId('detail-title')
    detail.hidden = !next
    board.forEach(element => { element.hidden = Boolean(next) })
    selected = next
    document.title = next ? `${next.name} · Token Radar` : 'Token Radar · Protocol Dashboard'
    if (next) {
      if (next !== wasSelected) render(next)
      focus.focus({ preventScroll: true })
      if (section) byId('farming').scrollIntoView()
      else window.scrollTo(0, 0)
    } else if (wasSelected) {
      const previous = Array.from(byId('rows').querySelectorAll('a'))
        .find(anchor => anchor.hash === `#protocol/${encodeURIComponent(wasSelected.slug)}`)
      previous?.focus()
    }
  }
  window.addEventListener('hashchange', route)
  route()
}
