import type { LiveCoin, Position } from '../types'
import { fmtMcValue } from '../game/format'

export function drawChart(
  canvas: HTMLCanvasElement,
  coin: LiveCoin,
  position: Position | null,
): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const dpr = Math.max(1, Math.floor(window.devicePixelRatio || 1))
  const cssW = canvas.clientWidth || 320
  const cssH = canvas.clientHeight || 120
  if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
    canvas.width = cssW * dpr
    canvas.height = cssH * dpr
  }
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.imageSmoothingEnabled = false

  ctx.fillStyle = '#0c1424'
  ctx.fillRect(0, 0, cssW, cssH)

  ctx.strokeStyle = '#1d2d4d'
  ctx.lineWidth = 1
  for (let i = 1; i < 4; i += 1) {
    const y = (cssH / 4) * i
    ctx.beginPath()
    ctx.moveTo(0, y)
    ctx.lineTo(cssW, y)
    ctx.stroke()
  }

  const hist = coin.history.length > 1 ? coin.history : [coin.mult, coin.mult]
  const min = Math.min(...hist) * 0.92
  const max = Math.max(...hist) * 1.08
  const span = Math.max(0.05, max - min)
  const xAt = (i: number) => (i / Math.max(1, hist.length - 1)) * (cssW - 8) + 4
  const yAt = (v: number) => cssH - 8 - ((v - min) / span) * (cssH - 18)

  if (position && position.coinId === coin.id) {
    const ey = yAt(position.entryMult)
    ctx.strokeStyle = '#f0c14a'
    ctx.setLineDash([3, 3])
    ctx.beginPath()
    ctx.moveTo(0, ey)
    ctx.lineTo(cssW, ey)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = '#f0c14a'
    ctx.font = '12px VT323, monospace'
    ctx.fillText('ENTRY', 6, Math.max(12, ey - 3))
  }

  const up = hist[hist.length - 1]! >= hist[0]!
  ctx.strokeStyle = up ? '#5dffb0' : '#ff5d73'
  ctx.lineWidth = 2
  ctx.beginPath()
  hist.forEach((value, i) => {
    const x = xAt(i)
    const y = yAt(value)
    if (i === 0) ctx.moveTo(x, y)
    else ctx.lineTo(x, y)
  })
  ctx.stroke()

  const lastX = xAt(hist.length - 1)
  const lastY = yAt(hist[hist.length - 1]!)
  ctx.fillStyle = up ? '#5dffb0' : '#ff5d73'
  ctx.fillRect(lastX - 2, lastY - 2, 4, 4)

  ctx.fillStyle = '#9bb0d3'
  ctx.font = '12px VT323, monospace'
  ctx.fillText(fmtMcValue(coin.mc), cssW - 62, 12)

  if (coin.banner) {
    ctx.fillStyle = coin.rugged ? '#ff5d73' : '#f0c14a'
    ctx.fillRect(8, cssH / 2 - 12, cssW - 16, 22)
    ctx.fillStyle = '#10182c'
    ctx.font = 'bold 16px VT323, monospace'
    ctx.textAlign = 'center'
    ctx.fillText(coin.banner, cssW / 2, cssH / 2 + 4)
    ctx.textAlign = 'left'
  }
}
