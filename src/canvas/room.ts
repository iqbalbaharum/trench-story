import { ROOM_NAMES } from '../data/shop'
import type { CharacterMood, LifestyleId, RoomTier, RoomViewModel, ToolId } from '../types'
import { iso, isoBox, poly, px, rect, sprite, type Ctx } from './pixel'

export const ROOM_W = 360
export const ROOM_H = 280

const OX = 180
const OY = 108
const TILES = 8

const CHAR_IDLE = [
  '....HHHH....',
  '...HHHHHH...',
  '...HFFFFH...',
  '...FEFFEF...',
  '...FFFFFF...',
  '....FFFF....',
  '...SSSSSS...',
  '..SSSSSSSS..',
  '..S.SSSS.S..',
  '....SSSS....',
  '....P..P....',
  '....P..P....',
  '...BB..BB...',
]

const CHAR_TYPE = [
  '....HHHH....',
  '...HHHHHH...',
  '...HFFFFH...',
  '...FEFFEF...',
  '...FFFFFF...',
  '....FFFF....',
  '...SSSSSS...',
  '.SSSSSSSSS..',
  '..S.SSSS.SS.',
  '....SSSS....',
  '....P..P....',
  '....P..P....',
  '...BB..BB...',
]

const CHAR_SLAM = [
  '....HHHH....',
  '...HHHHHH...',
  '...HFFFFH...',
  '...FEFFEF...',
  '...FFFFFF...',
  '....FFFF....',
  '..SSSSSSSS..',
  '.SS.SSSS.SS.',
  '....SSSS....',
  '....SSSS....',
  '....P..P....',
  '...P....P...',
  '...BB..BB...',
]

const CHAR_PAL: Record<string, string> = {
  H: '#2c1a12',
  F: '#f0c8a0',
  E: '#1a1420',
  S: '#3d6cb3',
  P: '#2a3144',
  B: '#1a1a22',
}

function floorColors(tier: RoomTier): { a: string; b: string; grout: string } {
  if (tier === 1) return { a: '#5a4c40', b: '#4a3e34', grout: '#2c2622' }
  if (tier === 2) return { a: '#d0ae74', b: '#bc985e', grout: '#8a6a3e' }
  return { a: '#433c5c', b: '#342e4a', grout: '#1e1a2c' }
}

function wallColors(tier: RoomTier): { left: string; right: string; trim: string } {
  if (tier === 1) return { left: '#4a4a5a', right: '#383844', trim: '#6a5644' }
  if (tier === 2) return { left: '#e0ccaa', right: '#ccb690', trim: '#8a6a3e' }
  return { left: '#2a3e66', right: '#1c2c4c', trim: '#f0c14a' }
}

function drawSky(ctx: Ctx, tier: RoomTier, t: number): void {
  if (tier === 1) {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#1c1e28')
    rect(ctx, 0, 0, ROOM_W, 78, '#161820')
  } else if (tier === 2) {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#7eb6e8')
    rect(ctx, 0, 0, ROOM_W, 62, '#a6d6f8')
    rect(ctx, 22, 22, 28, 10, '#f4f7ff')
    rect(ctx, 32, 16, 22, 10, '#f4f7ff')
    rect(ctx, 286, 26, 34, 10, '#f4f7ff')
  } else {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#0b1020')
    rect(ctx, 0, 0, ROOM_W, 92, '#12182c')
    for (let i = 0; i < 34; i += 1) {
      const x = (i * 41 + 11) % ROOM_W
      const y = (i * 17 + 8) % 78
      px(ctx, x, y, i % 3 === 0 ? '#f0c14a' : '#dce6ff')
    }
    for (let i = 0; i < 20; i += 1) {
      const x = 6 + i * 18
      const h = 22 + ((i * 13) % 32)
      rect(ctx, x, 92 - h, 14, h, i % 2 === 0 ? '#1c2b48' : '#243656')
      if ((Math.floor(t / 400) + i) % 3 !== 0) {
        px(ctx, x + 4, 92 - h + 7, '#f0c14a')
        px(ctx, x + 8, 92 - h + 14, '#7ec8ff')
      }
    }
  }
}

function drawFloor(ctx: Ctx, tier: RoomTier): void {
  const colors = floorColors(tier)
  for (let y = 0; y < TILES; y += 1) {
    for (let x = 0; x < TILES; x += 1) {
      const a = iso(x, y, OX, OY)
      const b = iso(x + 1, y, OX, OY)
      const c = iso(x + 1, y + 1, OX, OY)
      const d = iso(x, y + 1, OX, OY)
      poly(
        ctx,
        [
          [a.sx, a.sy],
          [b.sx, b.sy],
          [c.sx, c.sy],
          [d.sx, d.sy],
        ],
        (x + y) % 2 === 0 ? colors.a : colors.b,
      )
    }
  }
}

function drawWalls(ctx: Ctx, tier: RoomTier): void {
  const wallH = tier === 3 ? 64 : 56
  const colors = wallColors(tier)
  const back = iso(0, 0, OX, OY)
  const left = iso(0, TILES, OX, OY)
  const right = iso(TILES, 0, OX, OY)

  poly(
    ctx,
    [
      [back.sx, back.sy - wallH],
      [left.sx, left.sy - wallH],
      [left.sx, left.sy],
      [back.sx, back.sy],
    ],
    colors.left,
  )
  poly(
    ctx,
    [
      [back.sx, back.sy - wallH],
      [right.sx, right.sy - wallH],
      [right.sx, right.sy],
      [back.sx, back.sy],
    ],
    colors.right,
  )
  rect(ctx, back.sx - 1, back.sy - wallH, 3, wallH, colors.trim)

  if (tier === 1) {
    for (let i = 1; i < 7; i += 1) {
      const p = iso(0, i, OX, OY)
      rect(ctx, p.sx + 8, p.sy - 28, 10, 2, '#3a3a48')
    }
  }
  if (tier === 3) {
    for (let i = 1; i < 7; i += 1) {
      const p = iso(i, 0, OX, OY)
      rect(ctx, p.sx, p.sy - wallH + 8, 1, wallH - 12, '#7ec8ff')
      const q = iso(0, i, OX, OY)
      rect(ctx, q.sx, q.sy - wallH + 8, 1, wallH - 12, '#5aa0d8')
    }
  }
}

function drawWindow(ctx: Ctx, tier: RoomTier, lifestyle: LifestyleId[], t: number): void {
  const wallH = tier === 3 ? 64 : 56
  const p = iso(5.2, 0, OX, OY)
  const x = p.sx - 14
  const y = p.sy - wallH + 12
  rect(ctx, x, y, 42, 26, '#1a1420')
  if (tier === 1) {
    rect(ctx, x + 2, y + 2, 38, 22, '#2a3348')
    rect(ctx, x + 6, y + 14, 12, 8, '#3a3a48')
    px(ctx, x + 22, y + 16, '#6a6a78')
  } else if (tier === 2) {
    rect(ctx, x + 2, y + 2, 38, 22, '#8fd0ff')
    rect(ctx, x + 2, y + 16, 38, 8, '#6aaa5a')
    rect(ctx, x + 10, y + 12, 18, 7, '#e85d4c')
    rect(ctx, x + 13, y + 9, 12, 4, '#f4f7ff')
  } else {
    rect(ctx, x + 2, y + 2, 38, 22, '#12182c')
    for (let i = 0; i < 6; i += 1) {
      rect(ctx, x + 4 + i * 6, y + 10, 4, 12, '#243656')
      px(ctx, x + 5 + i * 6, y + 12, (Math.floor(t / 300) + i) % 2 ? '#f0c14a' : '#7ec8ff')
    }
  }
  if (lifestyle.includes('jet')) {
    const jx = x + 4 + ((t / 35) % 24)
    rect(ctx, jx, y + 6, 12, 3, '#f4f7ff')
    px(ctx, jx + 12, y + 7, '#ff5d73')
    px(ctx, jx - 3, y + 7, '#9bb0d3')
  }
}

function drawCar(ctx: Ctx, x: number, y: number, body: string, cabin: string): void {
  rect(ctx, x, y, 36, 10, body)
  rect(ctx, x + 8, y - 8, 20, 9, cabin)
  rect(ctx, x + 10, y - 6, 16, 5, '#dce6ff')
  rect(ctx, x + 3, y + 8, 7, 5, '#1a1420')
  rect(ctx, x + 26, y + 8, 7, 5, '#1a1420')
  px(ctx, x + 33, y + 3, '#ff5d73')
}

function drawOutsideFlex(ctx: Ctx, tier: RoomTier, lifestyle: LifestyleId[]): void {
  if (tier === 1 && !lifestyle.includes('lambo')) {
    const p = iso(0.15, 7.35, OX, OY)
    rect(ctx, p.sx - 10, p.sy - 16, 22, 3, '#8a8a98')
    rect(ctx, p.sx - 2, p.sy - 28, 3, 14, '#b0b0bc')
    rect(ctx, p.sx - 12, p.sy - 14, 6, 6, '#2a2a34')
    rect(ctx, p.sx + 10, p.sy - 14, 6, 6, '#2a2a34')
    rect(ctx, p.sx + 1, p.sy - 32, 10, 3, '#6a5644')
    px(ctx, p.sx - 10, p.sy - 12, '#1a1420', 2, 2)
    px(ctx, p.sx + 12, p.sy - 12, '#1a1420', 2, 2)
  }
  if (lifestyle.includes('lambo') || tier === 3) {
    const p = iso(7.7, 1.1, OX, OY)
    drawCar(ctx, p.sx - 20, p.sy - 16, '#f0c14a', '#f4d56a')
  } else if (tier === 2) {
    const p = iso(7.7, 1.1, OX, OY)
    drawCar(ctx, p.sx - 20, p.sy - 16, '#e85d4c', '#ff7a68')
  }
}

function drawBasementProps(ctx: Ctx): void {
  isoBox(ctx, 0.35, 5.5, 2.1, 1.5, 6, OX, OY, '#7a6888', '#564860', '#43384c')
  isoBox(ctx, 0.45, 5.6, 1.9, 0.45, 3, OX, OY, '#e0ccaa', '#c0ac88', '#a89470')
  isoBox(ctx, 6.2, 5.3, 1.3, 1.15, 10, OX, OY, '#c4a06a', '#8a6a3e', '#6e542e')
  isoBox(ctx, 6.45, 6.5, 1.05, 0.9, 7, OX, OY, '#b08c58', '#7a5a32', '#5e4424')
  const noodle = iso(5.15, 3.35, OX, OY)
  rect(ctx, noodle.sx - 5, noodle.sy - 22, 10, 10, '#e85d4c')
  rect(ctx, noodle.sx - 4, noodle.sy - 25, 8, 4, '#f4f7ff')
  px(ctx, noodle.sx - 1, noodle.sy - 28, '#f4f7ff', 2, 3)
  px(ctx, noodle.sx + 2, noodle.sy - 29, '#f4f7ff', 2, 3)
}

function drawStudioProps(ctx: Ctx): void {
  isoBox(ctx, 0.45, 5.7, 1.4, 1.2, 5, OX, OY, '#3d8a4a', '#2a6a34', '#1e5228')
  const plant = iso(1.05, 6.15, OX, OY)
  rect(ctx, plant.sx - 2, plant.sy - 20, 4, 10, '#2a6a34')
  rect(ctx, plant.sx - 7, plant.sy - 24, 14, 6, '#4caf62')
  isoBox(ctx, 6.3, 5.5, 1.4, 1.15, 12, OX, OY, '#e0ccaa', '#c0ac88', '#a89470')
  const winPlant = iso(6.9, 0.55, OX, OY)
  rect(ctx, winPlant.sx, winPlant.sy - 22, 5, 8, '#3d8a4a')
  rect(ctx, winPlant.sx - 3, winPlant.sy - 28, 11, 7, '#5dffb0')
}

function drawPenthouseProps(ctx: Ctx): void {
  isoBox(ctx, 2.1, 4.7, 3.8, 2.4, 1, OX, OY, '#9a2a40', '#742030', '#581824')
  isoBox(ctx, 0.35, 5.4, 1.6, 0.7, 16, OX, OY, '#f0c14a', '#c49a2a', '#a07a18')
  const trophy = iso(0.95, 5.65, OX, OY)
  rect(ctx, trophy.sx - 3, trophy.sy - 28, 7, 8, '#f0c14a')
  rect(ctx, trophy.sx - 2, trophy.sy - 20, 5, 4, '#c49a2a')
  isoBox(ctx, 6.4, 5.3, 1.35, 1.15, 7, OX, OY, '#2a3144', '#1a2030', '#121824')
}

function drawMonitor(ctx: Ctx, x: number, y: number, t: number, glow: string): void {
  const p = iso(x, y, OX, OY)
  rect(ctx, p.sx - 8, p.sy - 26, 17, 13, '#1a1420')
  rect(ctx, p.sx - 7, p.sy - 25, 15, 11, glow)
  rect(ctx, p.sx - 2, p.sy - 13, 4, 4, '#2a3144')
  if (Math.floor(t / 350) % 2 === 0) px(ctx, p.sx - 4, p.sy - 22, '#10182c', 2, 2)
}

function drawDesk(
  ctx: Ctx,
  tier: RoomTier,
  tools: ToolId[],
  lifestyle: LifestyleId[],
  t: number,
): void {
  if (tier === 1) {
    isoBox(ctx, 2.5, 2.7, 3.0, 1.7, 10, OX, OY, '#9a7644', '#745428', '#5c401c')
    const lap = iso(3.7, 3.15, OX, OY)
    rect(ctx, lap.sx - 14, lap.sy - 28, 28, 16, '#2a3144')
    rect(ctx, lap.sx - 12, lap.sy - 26, 24, 12, Math.floor(t / 500) % 2 ? '#3d6cb3' : '#2a4d86')
    rect(ctx, lap.sx - 14, lap.sy - 12, 28, 4, '#1a2030')
    px(ctx, lap.sx - 8, lap.sy - 22, '#5dffb0', 3, 2)
    px(ctx, lap.sx + 2, lap.sy - 20, '#f0c14a', 4, 2)
  } else if (tier === 2) {
    isoBox(ctx, 2.2, 2.5, 3.6, 1.9, 11, OX, OY, '#e0ccaa', '#bc985e', '#8a6a3e')
    drawMonitor(ctx, 3.05, 2.95, t, '#5dffb0')
    drawMonitor(ctx, 4.35, 2.95, t + 200, '#7ec8ff')
    isoBox(ctx, 3.5, 4.55, 1.15, 1.0, 8, OX, OY, '#2a3144', '#1a2030', '#121824')
  } else {
    isoBox(ctx, 1.9, 2.3, 4.2, 2.15, 12, OX, OY, '#2a3144', '#1a2030', '#121824')
    drawMonitor(ctx, 2.55, 2.75, t, '#5dffb0')
    drawMonitor(ctx, 3.7, 2.75, t + 120, '#f0c14a')
    drawMonitor(ctx, 4.85, 2.75, t + 240, '#ff5d73')
    isoBox(ctx, 3.5, 4.65, 1.2, 1.05, 9, OX, OY, '#f0c14a', '#c49a2a', '#a07a18')
  }

  if (tools.includes('radar')) {
    const r = iso(5.45, 3.15, OX, OY)
    rect(ctx, r.sx - 7, r.sy - 24, 14, 12, '#1a1420')
    rect(ctx, r.sx - 6, r.sy - 23, 12, 10, Math.floor(t / 280) % 2 ? '#ff5d73' : '#8a2438')
    px(ctx, r.sx, r.sy - 18, '#f0c14a', 2, 2)
  }
  if (tools.includes('rpc')) {
    const r = iso(2.45, 3.65, OX, OY)
    rect(ctx, r.sx - 4, r.sy - 16, 9, 5, '#1a2030')
    px(ctx, r.sx - 2, r.sy - 14, Math.floor(t / 180) % 2 ? '#5dffb0' : '#1a6a44', 2, 2)
    px(ctx, r.sx + 2, r.sy - 14, '#7ec8ff', 2, 2)
  }
  if (tools.includes('alpha')) {
    const r = iso(2.65, 2.85, OX, OY)
    rect(ctx, r.sx - 3, r.sy - 17, 6, 8, '#1a1420')
    px(ctx, r.sx - 1, r.sy - 15, Math.floor(t / 220) % 2 ? '#5dffb0' : '#f0c14a', 2, 2)
  }
  if (lifestyle.includes('matcha')) {
    const m = iso(5.0, 3.55, OX, OY)
    rect(ctx, m.sx - 3, m.sy - 17, 6, 7, '#5dffb0')
    rect(ctx, m.sx - 3, m.sy - 18, 6, 2, '#f4f7ff')
    rect(ctx, m.sx + 5, m.sy - 15, 7, 3, '#f4f7ff')
    px(ctx, m.sx + 5, m.sy - 16, '#dce6ff')
    px(ctx, m.sx + 11, m.sy - 16, '#dce6ff')
  }
  if (lifestyle.includes('rolex')) {
    isoBox(ctx, 5.7, 4.45, 0.85, 0.7, 7, OX, OY, '#e0ccaa', '#bc985e', '#8a6a3e')
    const w = iso(6.05, 4.7, OX, OY)
    rect(ctx, w.sx - 3, w.sy - 16, 7, 7, '#f0c14a')
    px(ctx, w.sx, w.sy - 13, '#1a1420', 2, 2)
  }
  if (lifestyle.includes('jet')) {
    const j = iso(6.7, 4.85, OX, OY)
    rect(ctx, j.sx - 8, j.sy - 16, 16, 4, '#f4f7ff')
    rect(ctx, j.sx - 2, j.sy - 20, 4, 8, '#dce6ff')
    px(ctx, j.sx + 8, j.sy - 14, '#ff5d73', 2, 2)
  }
}

function drawFlames(ctx: Ctx, x: number, y: number, t: number): void {
  const frame = Math.floor(t / 80) % 3
  const flames = [
    ['....YY....', '...YOOY...', '..YORROY..', '.YORRRROY.', 'YORRWRRROY', '.ORRWRRO..'],
    ['...Y..Y...', '..YOYYOY..', '.YORRROY..', 'YORRRRROY.', '.ORRWRROY.', '..ORRRO...'],
    ['.....Y....', '...YYOY...', '..YORROY..', '.YORRRROY.', 'YORRWRRROY', '..ORRRRO..'],
  ]
  sprite(
    ctx,
    flames[frame] ?? flames[0]!,
    { Y: '#ffe566', O: '#ff9a2a', R: '#ff4d2a', W: '#fff4c2' },
    x - 10,
    y - 14,
    false,
    3,
  )
}

function drawSweat(ctx: Ctx, x: number, y: number, t: number): void {
  const drop = Math.floor(t / 120) % 4
  px(ctx, x + 32, y + 6 + drop * 2, '#7ec8ff', 3, 3)
  px(ctx, x + 32, y + 9 + drop * 2, '#dce6ff', 3, 3)
  px(ctx, x - 6, y + 10 + ((drop + 2) % 4) * 2, '#7ec8ff', 3, 3)
}

function drawCharacter(ctx: Ctx, mood: CharacterMood, t: number, holding: boolean): void {
  const desk = iso(3.7, 2.45, OX, OY)
  let x = desk.sx - 18
  let y = desk.sy - 62
  if (mood === 'sweat') x += Math.floor(t / 50) % 2 === 0 ? -2 : 2
  if (mood === 'slam') y += 3

  const typing = Math.floor(t / 180) % 2 === 0
  const rows = mood === 'slam' ? CHAR_SLAM : typing || holding ? CHAR_TYPE : CHAR_IDLE
  if (mood === 'fire') drawFlames(ctx, x, y, t)
  sprite(ctx, rows, CHAR_PAL, x, y, false, 3)
  if (mood === 'sweat') drawSweat(ctx, x, y, t)
  if (mood === 'fire') drawFlames(ctx, x, y + 4, t + 40)
}

function drawPopups(ctx: Ctx, vm: RoomViewModel): void {
  ctx.font = 'bold 12px VT323, monospace'
  ctx.textAlign = 'center'
  for (const popup of vm.popups) {
    const alpha = Math.max(0, Math.min(1, popup.life / 18))
    ctx.globalAlpha = alpha
    ctx.fillStyle = '#10182c'
    ctx.fillText(popup.text, popup.x + 1, popup.y + 1)
    ctx.fillStyle = popup.color
    ctx.fillText(popup.text, popup.x, popup.y)
  }
  ctx.globalAlpha = 1
  ctx.textAlign = 'left'
}

function drawHudBar(ctx: Ctx, vm: RoomViewModel): void {
  rect(ctx, 0, 0, ROOM_W, 18, '#d7ecff')
  rect(ctx, 0, 17, ROOM_W, 1, '#7aa0c8')
  ctx.fillStyle = '#1a2744'
  ctx.font = 'bold 12px VT323, monospace'
  ctx.fillText(ROOM_NAMES[vm.roomTier].toUpperCase(), 8, 13)
  ctx.fillStyle = '#1a6a44'
  ctx.fillText(`${vm.wallet.toFixed(2)} SOL`, 188, 13)
  ctx.fillStyle = '#8a2438'
  ctx.fillText(vm.timerLabel, 304, 13)
}

export function drawRoom(canvas: HTMLCanvasElement, vm: RoomViewModel, t: number): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  if (canvas.width !== ROOM_W || canvas.height !== ROOM_H) {
    canvas.width = ROOM_W
    canvas.height = ROOM_H
  }
  ctx.imageSmoothingEnabled = false
  ctx.clearRect(0, 0, ROOM_W, ROOM_H)

  drawSky(ctx, vm.roomTier, t)
  drawFloor(ctx, vm.roomTier)
  drawWalls(ctx, vm.roomTier)
  drawWindow(ctx, vm.roomTier, vm.lifestyle, t)
  drawOutsideFlex(ctx, vm.roomTier, vm.lifestyle)

  if (vm.roomTier === 1) drawBasementProps(ctx)
  if (vm.roomTier === 2) drawStudioProps(ctx)
  if (vm.roomTier === 3) drawPenthouseProps(ctx)

  drawCharacter(ctx, vm.mood, t, vm.holding)
  drawDesk(ctx, vm.roomTier, vm.tools, vm.lifestyle, t)
  drawPopups(ctx, vm)
  drawHudBar(ctx, vm)

  if (vm.roomTier === 1) {
    ctx.fillStyle = 'rgba(8, 10, 18, 0.12)'
    ctx.fillRect(0, 18, ROOM_W, ROOM_H - 18)
  }
}
