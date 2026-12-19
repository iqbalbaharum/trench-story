export type Ctx = CanvasRenderingContext2D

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

export const ISO_TW = 20
export const ISO_TH = 10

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
): void {
  const a = iso(x, y, ox, oy)
  const b = iso(x + w, y, ox, oy)
  const c = iso(x + w, y + d, ox, oy)
  const e = iso(x, y + d, ox, oy)
  poly(
    ctx,
    [
      [a.sx, a.sy - h],
      [b.sx, b.sy - h],
      [c.sx, c.sy - h],
      [e.sx, e.sy - h],
    ],
    top,
  )
  poly(
    ctx,
    [
      [e.sx, e.sy - h],
      [c.sx, c.sy - h],
      [c.sx, c.sy],
      [e.sx, e.sy],
    ],
    left,
  )
  poly(
    ctx,
    [
      [b.sx, b.sy - h],
      [c.sx, c.sy - h],
      [c.sx, c.sy],
      [b.sx, b.sy],
    ],
    right,
  )
}
