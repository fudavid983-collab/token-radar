{
  const { entries, details } = globalThis.tokenRadar
  const format = new Intl.NumberFormat('en-US', {
    style: 'percent', signDisplay: 'exceptZero', minimumFractionDigits: 2, maximumFractionDigits: 2
  })
  const boardChange = row => row.tvlGrowth30d?.changeFraction
  const detailPoints = new Map(details.map(row => [
    row.slug, row.timeline.changes.find(point => point.days === 30)
  ]))

  function summarize(rows, change) {
    const comparable = rows.filter(row => Number.isFinite(change(row)))
    const [leader] = comparable.sort((a, b) => change(b) - change(a) || a.rank - b.rank)
    return {
      coverage: `${comparable.length}/${entries.length}`,
      leader: leader ? `${leader.name} ${format.format(change(leader))}` : 'Growth unavailable'
    }
  }

  const board = summarize(entries, boardChange)
  const detail = summarize(details, row => detailPoints.get(row.slug)?.changeFraction)
  globalThis.tokenRadarGrowth = {
    boardChange, detailPoints, format, board, detail,
    boardSummary: `榜单基准 ${board.coverage} · ${board.leader}`,
    detailSummary: `详情比较 ${detail.coverage} · ${detail.leader}`
  }
}
