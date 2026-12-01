const snapshot = globalThis.tokenRadar
if (snapshot) {
  const money = new Intl.NumberFormat('en-US', {
    style: 'currency', currency: 'USD', notation: 'compact', maximumFractionDigits: 2
  })
  const integer = new Intl.NumberFormat('en-US')
  const { top50 } = snapshot
  const byTvl = top50.map(row => row.tvl).sort((a, b) => a - b)
  const midpoint = Math.floor(byTvl.length / 2)
  const median = byTvl.length % 2 ? byTvl[midpoint] : (byTvl[midpoint - 1] + byTvl[midpoint]) / 2
  const setText = (id, value) => { document.getElementById(id).textContent = value }

  setText('trust', `DefiLlama snapshot · ${new Date(snapshot.fetchedAt).toISOString()} · No token signal in snapshot · Offline data`)
  setText('scanned', integer.format(snapshot.snapshotCount))
  setText('ranked', integer.format(snapshot.rankedCount))
  setText('board', integer.format(snapshot.boardCount))
  setText('median', byTvl.length ? money.format(median) : '—')

  const buttons = Array.from(document.querySelectorAll('th button'))
  const body = document.getElementById('rows')
  let sortKey = 'rank'
  let direction = 1

  function render() {
    const sorted = [...top50].sort((a, b) => {
      const key = sortKey === 'fdv' ? 'fdvLow' : sortKey
      const left = a[key]
      const right = b[key]
      const comparison = typeof left === 'number' ? left - right : left.localeCompare(right, 'en')
      return direction * comparison || a.rank - b.rank
    })

    body.replaceChildren(...sorted.map(row => {
      const tr = document.createElement('tr')
      const values = [
        row.rank, row.name, row.category, row.score.toFixed(2), money.format(row.tvl), row.twin,
        `${money.format(row.fdvLow)} – ${money.format(row.fdvHigh)}`
      ]
      for (const [index, value] of values.entries()) {
        const cell = tr.insertCell()
        cell.textContent = value
        if ([3, 4, 6].includes(index)) cell.className = 'numeric'
        if (index === 3) {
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
      direction = key === sortKey ? -direction : ['score', 'tvl', 'fdv'].includes(key) ? -1 : 1
      sortKey = key
      render()
    })
  }
  render()
}
