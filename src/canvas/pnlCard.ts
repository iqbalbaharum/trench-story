import { ROOM_NAMES, shopItem } from '../data/shop'
import { fmtPct, fmtSignedSol, fmtSol } from '../game/format'
import type { PnlReport } from '../types'

export function renderPnlCard(report: PnlReport): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  canvas.width = 1080
  canvas.height = 1350
  const ctx = canvas.getContext('2d')
  if (!ctx) return canvas

  ctx.fillStyle = '#10182c'
  ctx.fillRect(0, 0, 1080, 1350)
  ctx.fillStyle = '#1a2744'
  ctx.fillRect(36, 36, 1008, 1278)
  ctx.strokeStyle = '#f0c14a'
  ctx.lineWidth = 8
  ctx.strokeRect(48, 48, 984, 1254)

  ctx.fillStyle = '#f0c14a'
  ctx.font = 'bold 42px "Press Start 2P", monospace'
  ctx.fillText('TRENCH STORY', 90, 140)
  ctx.fillStyle = '#9bb0d3'
  ctx.font = '36px VT323, monospace'
  ctx.fillText(`DAY ${report.careerDay}  ·  ${report.handle}  ·  2-MINUTE RUN`, 90, 190)

  ctx.fillStyle = report.roiPct >= 0 ? '#5dffb0' : '#ff5d73'
  ctx.font = 'bold 54px "Press Start 2P", monospace'
  ctx.fillText(report.roast.toUpperCase(), 90, 280)

  const rows: Array<[string, string, string]> = [
    ['STARTING SOL', fmtSol(report.startingSol), '#e8eefc'],
    ['ENDING SOL', fmtSol(report.endingSol), '#e8eefc'],
    ['RUN ROI', fmtPct(report.roiPct), report.roiPct >= 0 ? '#5dffb0' : '#ff5d73'],
    ['BEST TRADE', fmtSignedSol(report.bestTrade), '#5dffb0'],
    ['WORST RUG', fmtSignedSol(report.worstRug), '#ff5d73'],
    ['SAFE FLEX', `${fmtSol(report.safeNetWorth)} SOL`, '#f0c14a'],
    ['ROOM', ROOM_NAMES[report.roomTier].toUpperCase(), '#e8eefc'],
  ]

  rows.forEach((row, i) => {
    const y = 360 + i * 78
    ctx.fillStyle = '#243656'
    ctx.fillRect(90, y - 42, 900, 64)
    ctx.fillStyle = '#9bb0d3'
    ctx.font = '32px VT323, monospace'
    ctx.fillText(row[0], 114, y)
    ctx.fillStyle = row[2]
    ctx.font = 'bold 40px VT323, monospace'
    ctx.fillText(row[1], 560, y)
  })

  ctx.fillStyle = '#9bb0d3'
  ctx.font = '32px VT323, monospace'
  ctx.fillText('LIFESTYLE FLEX', 90, 940)

  if (report.lifestyle.length === 0) {
    ctx.fillStyle = '#e8eefc'
    ctx.fillText('NO FLEX YET  ·  STILL IN THE TRENCHES', 90, 990)
  } else {
    report.lifestyle.forEach((id, i) => {
      const item = shopItem(id)
      const x = 90 + (i % 2) * 450
      const y = 980 + Math.floor(i / 2) * 70
      ctx.fillStyle = '#f0c14a'
      ctx.fillRect(x, y - 28, 420, 52)
      ctx.fillStyle = '#10182c'
      ctx.font = '28px VT323, monospace'
      ctx.fillText(item.name.toUpperCase(), x + 16, y + 6)
    })
  }

  ctx.fillStyle = '#9bb0d3'
  ctx.font = '28px VT323, monospace'
  ctx.fillText('PLAY TRENCH STORY  ·  NO WALLET  ·  PURE TRENCHES', 90, 1260)
  return canvas
}

export function downloadPnlPng(report: PnlReport): void {
  const canvas = renderPnlCard(report)
  canvas.toBlob((blob) => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `trench-story-${report.roast.replace(/\s+/g, '-').toLowerCase()}.png`
    a.click()
    URL.revokeObjectURL(url)
  }, 'image/png')
}

export function shareText(report: PnlReport, url: string): string {
  const flex =
    report.lifestyle.length === 0
      ? 'no flex yet'
      : report.lifestyle.map((id) => shopItem(id).name).join(', ')
  return `Trench Story: ${fmtPct(report.roiPct)} ROI — ${report.roast}. Flex: ${flex}. ${url}`
}
