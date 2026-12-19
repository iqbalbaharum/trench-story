export type Ctx = CanvasRenderingContext2D

export const OUTLINE = '#141824'

export function px(ctx: Ctx, x: number, y: number, color: string, w = 1, h = 1): void {
  ctx.fillStyle = color
  ctx.fillRect(x | 0, y | 0, w, h)
}

export function rect(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  color: string,
): void {
  ctx.fillStyle = color
  ctx.fillRect(x | 0, y | 0, w, h)
}

export function poly(ctx: Ctx, points: Array<[number, number]>, color: string): void {
  if (points.length === 0) return
  ctx.fillStyle = color
  ctx.beginPath()
  ctx.moveTo(points[0][0], points[0][1])
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo(points[i][0], points[i][1])
  }
  ctx.closePath()
  ctx.fill()
}

export function strokePoly(
  ctx: Ctx,
  points: Array<[number, number]>,
  color = OUTLINE,
): void {
  if (points.length < 2) return
  ctx.strokeStyle = color
  ctx.lineWidth = 1
  ctx.beginPath()
  ctx.moveTo((points[0]![0] | 0) + 0.5, (points[0]![1] | 0) + 0.5)
  for (let i = 1; i < points.length; i += 1) {
    ctx.lineTo((points[i]![0] | 0) + 0.5, (points[i]![1] | 0) + 0.5)
  }
  ctx.closePath()
  ctx.stroke()
}

export function fillDiamond(
  ctx: Ctx,
  topX: number,
  topY: number,
  hw: number,
  hh: number,
  color: string,
): void {
  const x0 = topX | 0
  const y0 = topY | 0
  const halfW = Math.max(1, hw | 0)
  const halfH = Math.max(1, hh | 0)
  ctx.fillStyle = color
  for (let row = 0; row <= halfH * 2; row += 1) {
    const span =
      row <= halfH
        ? Math.round((halfW * row) / halfH)
        : Math.round((halfW * (halfH * 2 - row)) / halfH)
    if (span <= 0) {
      ctx.fillRect(x0, y0 + row, 1, 1)
    } else {
      ctx.fillRect(x0 - span, y0 + row, span * 2, 1)
    }
  }
}

export function strokeDiamond(
  ctx: Ctx,
  topX: number,
  topY: number,
  hw: number,
  hh: number,
  color = OUTLINE,
): void {
  const x0 = topX | 0
  const y0 = topY | 0
  const halfW = Math.max(1, hw | 0)
  const halfH = Math.max(1, hh | 0)
  ctx.fillStyle = color
  for (let row = 0; row <= halfH * 2; row += 1) {
    const span =
      row <= halfH
        ? Math.round((halfW * row) / halfH)
        : Math.round((halfW * (halfH * 2 - row)) / halfH)
    ctx.fillRect(x0 - span, y0 + row, 1, 1)
    ctx.fillRect(x0 + span, y0 + row, 1, 1)
  }
}

export function sprite(
  ctx: Ctx,
  rows: string[],
  palette: Record<string, string>,
  x: number,
  y: number,
  flip = false,
  scale = 1,
): void {
  for (let row = 0; row < rows.length; row += 1) {
    const line = rows[row] ?? ''
    for (let col = 0; col < line.length; col += 1) {
      const ch = flip ? line[line.length - 1 - col] : line[col]
      if (!ch || ch === '.' || ch === ' ') continue
      const color = palette[ch]
      if (!color) continue
      px(ctx, x + col * scale, y + row * scale, color, scale, scale)
    }
  }
}

export const ISO_TW = 28
export const ISO_TH = 14

export function iso(
  x: number,
  y: number,
  ox: number,
  oy: number,
): { sx: number; sy: number } {
  return {
    sx: ox + (x - y) * ISO_TW,
    sy: oy + (x + y) * ISO_TH,
  }
}

export function isoBox(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  h: number,
  ox: number,
  oy: number,
  top: string,
  left: string,
  right: string,
  outlined = true,
): void {
  const a = iso(x, y, ox, oy)
  const b = iso(x + w, y, ox, oy)
  const c = iso(x + w, y + d, ox, oy)
  const e = iso(x, y + d, ox, oy)
  const topPts: Array<[number, number]> = [
    [a.sx, a.sy - h],
    [b.sx, b.sy - h],
    [c.sx, c.sy - h],
    [e.sx, e.sy - h],
  ]
  const leftPts: Array<[number, number]> = [
    [e.sx, e.sy - h],
    [c.sx, c.sy - h],
    [c.sx, c.sy],
    [e.sx, e.sy],
  ]
  const rightPts: Array<[number, number]> = [
    [b.sx, b.sy - h],
    [c.sx, c.sy - h],
    [c.sx, c.sy],
    [b.sx, b.sy],
  ]
  poly(ctx, topPts, top)
  poly(ctx, leftPts, left)
  poly(ctx, rightPts, right)
  if (outlined) {
    strokePoly(ctx, topPts)
    strokePoly(ctx, leftPts)
    strokePoly(ctx, rightPts)
  }
}

export function contactShadow(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  ox: number,
  oy: number,
): void {
  const a = iso(x, y, ox, oy)
  const b = iso(x + w, y, ox, oy)
  const c = iso(x + w, y + d, ox, oy)
  const e = iso(x, y + d, ox, oy)
  ctx.globalAlpha = 0.28
  poly(
    ctx,
    [
      [a.sx, a.sy + 2],
      [b.sx, b.sy + 2],
      [c.sx, c.sy + 2],
      [e.sx, e.sy + 2],
    ],
    '#141824',
  )
  ctx.globalAlpha = 1
}

export function pointInPoly(x: number, y: number, points: Array<[number, number]>): boolean {
  let inside = false
  for (let i = 0, j = points.length - 1; i < points.length; j = i, i += 1) {
    const xi = points[i]![0]
    const yi = points[i]![1]
    const xj = points[j]![0]
    const yj = points[j]![1]
    const intersect = yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 0.0001) + xi
    if (intersect) inside = !inside
  }
  return inside
}
