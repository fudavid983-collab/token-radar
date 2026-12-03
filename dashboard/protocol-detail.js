const protocolDetail = (() => {
  const missing = '未分类/缺失'
  const axes = [['scale', 'Scale'], ['monetization', 'Monetization'], ['users', 'Users'],
    ['category', 'Category'], ['readiness', 'Readiness']]
  const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })
  const ratio = new Intl.NumberFormat('en-US', { maximumSignificantDigits: 5 })
  const categoryLabel = category =>
    /^(?:|-|n\/a|none|null|unknown|unclassified|未分类\/缺失)$/i.test(category?.trim() ?? '') ? missing : category
  const utc = date => `${new Date(date).toISOString().slice(0, 16).replace('T', ' ')} UTC`

  function textElement(tag, value, className) {
    const element = document.createElement(tag)
    element.textContent = value
    if (value === missing) element.lang = 'zh-CN'
    if (className) element.className = className
    return element
  }

  function drawRadar(canvas, components, weights) {
    const values = axes.map(([key]) => components?.[key]?.score ?? null)
    const captions = axes.map(([key, label], i) => [`${label} · ${weights[key]}%`, values[i]?.toFixed(2) ?? missing])
    canvas.setAttribute('aria-label', `Five-dimensional radar (0–100). ${captions.map(caption => caption.join(', ')).join('. ')}.`)
    const chart = canvas.getContext('2d')
    if (!chart) return

    const center = [canvas.width / 2, canvas.height / 2 - 3]
    const point = (index, fraction) => {
      const angle = index * 2 * Math.PI / axes.length - Math.PI / 2
      return [center[0] + Math.cos(angle) * 102 * fraction, center[1] + Math.sin(angle) * 102 * fraction]
    }
    const polygon = fractions => {
      chart.beginPath()
      fractions.forEach((fraction, index) => chart[index ? 'lineTo' : 'moveTo'](...point(index, fraction)))
      chart.closePath()
    }
    chart.clearRect(0, 0, canvas.width, canvas.height)
    chart.strokeStyle = '#34465a'
    chart.lineWidth = 1.5
    for (const fraction of [0.25, 0.5, 0.75, 1]) {
      polygon(axes.map(() => fraction))
      chart.stroke()
    }
    axes.forEach((_, index) => {
      chart.beginPath()
      chart.moveTo(...center)
      chart.lineTo(...point(index, 1))
      chart.stroke()
    })

    chart.strokeStyle = '#00d1a9'
    chart.lineWidth = 2.5
    const complete = values.every(value => value !== null)
    if (complete) {
      polygon(values.map(value => value / 100))
      chart.fillStyle = '#00d1a939'
      chart.fill()
      chart.stroke()
    }
    for (const [index, value] of values.entries()) {
      if (value === null) continue
      const position = point(index, value / 100)
      const next = (index + 1) % axes.length
      if (!complete && values[next] !== null) {
        chart.beginPath()
        chart.moveTo(...position)
        chart.lineTo(...point(next, values[next] / 100))
        chart.stroke()
      }
      chart.beginPath()
      chart.arc(...position, 4, 0, Math.PI * 2)
      chart.fillStyle = '#00d1a9'
      chart.fill()
    }

    chart.textAlign = 'center'
    chart.textBaseline = 'middle'
    const labelPositions = [[240, 21], [395, 104], [340, 278], [140, 278], [79, 104]]
    captions.forEach(([label, value], i) => {
      const [x, y] = labelPositions[i]
      chart.font = '650 16px system-ui'
      chart.fillStyle = '#eff5fc'
      chart.fillText(label, x, y)
      chart.font = '600 18px system-ui'
      chart.fillStyle = values[i] === null ? '#a3b1c4' : '#00d1a9'
      chart.fillText(value, x, y + 22)
    })
  }

  function addFact(list, label, value, context) {
    const group = document.createElement('div')
    const amount = textElement('dd', value)
    if (context) amount.append(textElement('small', context))
    group.append(textElement('dt', label), amount)
    list.append(group)
  }

  function formatValuationFactors({ growth, maturity }) {
    return `G (seven-day TVL growth) = ${growth.toFixed(4)} and M (maturity discount) = ${maturity.toFixed(4)}`
  }

  function renderPeer(card, valuation, candidateTvl, factors) {
    const { peer, anchor, potentialFdvUsd } = valuation
    const name = textElement('h3', peer?.name ?? missing, 'peer-name')
    const category = textElement('p', peer ? categoryLabel(peer.category) : 'No eligible same-category tokenized peer in this snapshot.', 'peer-category')

    const facts = document.createElement('dl')
    facts.className = 'peer-facts'
    if (peer) {
      addFact(facts, 'Peer TVL', dollars.format(peer.tvl), peer.tvlAsOf && utc(peer.tvlAsOf))
      addFact(facts, 'Peer FDV', peer.fdv == null ? missing : dollars.format(peer.fdv), peer.fdvAsOf && utc(peer.fdvAsOf))
      addFact(facts, 'FDV / TVL', peer.fdvToTvl == null ? missing : `${ratio.format(peer.fdvToTvl)}×`)
      addFact(facts, 'Circulating market cap / TVL', `${ratio.format(peer.marketCapToTvl)}×`, dollars.format(peer.mcap))
    }

    const heading = textElement('h3', 'Potential FDV', 'peer-scenario-heading')
    const scenarios = document.createElement('dl')
    scenarios.className = 'peer-scenarios'
    for (const [key, label] of [['low', 'Low · 1×'], ['mid', 'Mid · 2×'], ['high', 'High · 3×']]) {
      addFact(scenarios, label, potentialFdvUsd?.[key] == null ? missing : dollars.format(potentialFdvUsd[key]))
    }

    card.replaceChildren(name, category, facts, heading, scenarios)
    if (!peer) return
    const distance = Math.max(candidateTvl, peer.tvl) / Math.min(candidateTvl, peer.tvl)
    const method = factors
      ? `A ≈ ${dollars.format(anchor)} from candidate TVL × peer circulating market cap ÷ peer TVL. ${formatValuationFactors(factors)}. Scenarios use 1×, 2× and 3× unrounded A × G × M, each rounded to whole USD with a $1 floor.`
      : `Candidate TVL × peer circulating market cap / TVL = ${dollars.format(anchor)} at 1×. The estimates use one same-category peer, selected by nearest log TVL.`
    const confidence = distance >= 10 ? ` Candidate and peer TVL differ by ${ratio.format(distance)}×.` : ''
    card.append(textElement('p', method + confidence, 'peer-note'))

    if (peer.tvlSource) {
      const source = textElement('a', 'DefiLlama TVL and market cap')
      source.href = peer.tvlSource
      const fdvSource = textElement('a', 'CoinGecko FDV')
      fdvSource.href = peer.coinGeckoId ? `https://www.coingecko.com/en/coins/${encodeURIComponent(peer.coinGeckoId)}` : peer.fdvSource
      const links = textElement('p', 'Frozen sources · ', 'peer-note detail-source')
      links.append(source, ' · ', fdvSource)
      card.append(links)
    }
  }

  return { missing, categoryLabel, drawRadar, renderPeer, formatValuationFactors }
})()
