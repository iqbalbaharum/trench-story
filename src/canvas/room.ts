import type { CharacterMood, LifestyleId, RoomTier, RoomViewModel, ToolId } from '../types'
import { iso, isoBox, poly, px, rect, sprite, type Ctx } from './pixel'

export const ROOM_W = 640
export const ROOM_H = 420

const OX = 318
const OY = 148
const TILES = 8

const CHAR_PAL: Record<string, string> = {
  H: '#2c1a12',
  F: '#f0c8a0',
  E: '#1a1420',
  S: '#3d6cb3',
  P: '#2a3144',
  B: '#1a1a22',
  W: '#f4f7ff',
}

const CHAR_IDLE = [
  '......HHHH......',
  '.....HHHHHH.....',
  '.....HFFFFH.....',
  '.....FEFFEF.....',
  '.....FFFFFF.....',
  '......FFFF......',
  '.....SSSSSS.....',
  '....SSSSSSSS....',
  '....S.SSSS.S....',
  '.....SSSSSS.....',
  '......P..P......',
  '......P..P......',
  '.....BB..BB.....',
]

const CHAR_TYPE_A = [
  '......HHHH......',
  '.....HHHHHH.....',
  '.....HFFFFH.....',
  '.....FEFFEF.....',
  '.....FFFFFF.....',
  '......FFFF......',
  '.....SSSSSS.....',
  '...SSSSSSSSSS...',
  '....S.SSSS.SS...',
  '.....SSSSSS.....',
  '......P..P......',
  '......P..P......',
  '.....BB..BB.....',
]

const CHAR_TYPE_B = [
  '......HHHH......',
  '.....HHHHHH.....',
  '.....HFFFFH.....',
  '.....FEFFEF.....',
  '.....FFFFFF.....',
  '......FFFF......',
  '.....SSSSSS.....',
  '...SSSSSSSSSS...',
  '...SS.SSSS.S....',
  '.....SSSSSS.....',
  '......P..P......',
  '......P..P......',
  '.....BB..BB.....',
]

const CHAR_FIRE = [
  '......HHHH......',
  '.....HHHHHH.....',
  '.....HFFFFH.....',
  '.....FEFFEF.....',
  '.....FFFFFF.....',
  '......FFFF......',
  '...W.SSSSSS.W...',
  '..W.SSSSSSSS.W..',
  '....S.SSSS.S....',
  '.....SSSSSS.....',
  '......P..P......',
  '.....P....P.....',
  '....BB....BB....',
]

const CHAR_SWEAT = [
  '......HHHH......',
  '.....HHHHHH.....',
  '.....HFFFFH.....',
  '.....FEFFEF.....',
  '.....FFFFFF.....',
  '......FFFF......',
  '.....SSSSSS.....',
  '....SSSSSSSS....',
  '....SSSSSS.S....',
  '.....SSSSSS.....',
  '......P..P......',
  '......P..P......',
  '.....BB..BB.....',
]

const CHAR_SLAM = [
  '................',
  '................',
  '......HHHH......',
  '.....HHHHHH.....',
  '.....HFFFFH.....',
  '.....FEFFEF.....',
  '....FFFFFFFF....',
  '...SSSSSSSSSS...',
  '..SS.SSSSSS.SS..',
  '.....SSSSSS.....',
  '......P..P......',
  '.....P....P.....',
  '....BB....BB....',
]

function floorColors(tier: RoomTier): { a: string; b: string; grout: string; shine: string } {
  if (tier === 1) return { a: '#7a6858', b: '#655446', grout: '#3a3028', shine: '#8c7a68' }
  if (tier === 2) return { a: '#e0bc82', b: '#c9a066', grout: '#8a6234', shine: '#f0d09a' }
  return { a: '#534c70', b: '#433c5c', grout: '#262238', shine: '#746c94' }
}

function wallColors(tier: RoomTier): { left: string; right: string; trim: string; base: string } {
  if (tier === 1) return { left: '#6a6158', right: '#524a42', trim: '#8a7460', base: '#3e3832' }
  if (tier === 2) return { left: '#f0dcb8', right: '#dcc49c', trim: '#8a6234', base: '#b08958' }
  return { left: '#2a3e66', right: '#1c2c4c', trim: '#f0c14a', base: '#12182c' }
}

function drawSky(ctx: Ctx, tier: RoomTier, t: number): void {
  if (tier === 1) {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#3a4658')
    rect(ctx, 0, 0, ROOM_W, 110, '#4a5a70')
    rect(ctx, 0, 96, ROOM_W, 36, '#5a6a80')
    rect(ctx, 40, 22, 48, 14, '#7a8aa0')
    rect(ctx, 56, 14, 36, 14, '#8a9ab0')
    rect(ctx, 500, 28, 54, 14, '#7a8aa0')
    rect(ctx, 18, 118, 70, 46, '#4a5564')
    rect(ctx, 26, 108, 54, 14, '#3e4856')
    rect(ctx, 34, 128, 14, 14, '#f0c14a')
    rect(ctx, 548, 112, 74, 52, '#44505e')
    rect(ctx, 558, 102, 54, 14, '#384250')
    rect(ctx, 572, 126, 16, 16, '#7ec8ff')
  } else if (tier === 2) {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#8ec8f0')
    rect(ctx, 0, 0, ROOM_W, 100, '#b7e0ff')
    rect(ctx, 48, 24, 52, 14, '#f4f7ff')
    rect(ctx, 66, 16, 38, 14, '#f4f7ff')
    rect(ctx, 520, 30, 58, 14, '#f4f7ff')
    rect(ctx, 0, 118, ROOM_W, 50, '#7cbc6a')
    rect(ctx, 16, 108, 64, 48, '#d8c4a0')
    rect(ctx, 24, 98, 48, 14, '#c45a3a')
    rect(ctx, 560, 104, 62, 52, '#e0ccaa')
    rect(ctx, 570, 94, 42, 14, '#8a6234')
  } else {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#070b16')
    rect(ctx, 0, 0, ROOM_W, 130, '#0d1428')
    for (let i = 0; i < 56; i += 1) {
      const x = (i * 41 + 11) % ROOM_W
      const y = (i * 17 + 8) % 108
      px(ctx, x, y, i % 4 === 0 ? '#f0c14a' : '#dce6ff')
    }
    for (let i = 0; i < 26; i += 1) {
      const x = 4 + i * 24
      const h = 34 + ((i * 19) % 48)
      rect(ctx, x, 138 - h, 18, h, i % 2 === 0 ? '#152038' : '#1c2b48')
      if ((Math.floor(t / 380) + i) % 3 !== 0) {
        px(ctx, x + 5, 138 - h + 10, '#f0c14a')
        px(ctx, x + 11, 138 - h + 20, '#7ec8ff')
      }
    }
  }
}

function drawStreet(ctx: Ctx, tier: RoomTier): void {
  if (tier === 1) {
    rect(ctx, 0, 348, ROOM_W, 72, '#3a3e48')
    rect(ctx, 0, 332, ROOM_W, 18, '#5a5e68')
    for (let i = 0; i < 18; i += 1) rect(ctx, 10 + i * 36, 378, 18, 4, '#c8b44a')
    rect(ctx, 22, 300, 28, 36, '#3d6a3a')
    rect(ctx, 18, 292, 36, 12, '#4caf62')
  } else if (tier === 2) {
    rect(ctx, 0, 346, ROOM_W, 74, '#4a4e58')
    rect(ctx, 0, 328, ROOM_W, 20, '#8a8e78')
    rect(ctx, 0, 322, ROOM_W, 8, '#6aaa5a')
    for (let i = 0; i < 12; i += 1) {
      rect(ctx, 20 + i * 52, 300, 12, 24, '#3d8a4a')
      rect(ctx, 14 + i * 52, 290, 24, 12, '#4caf62')
    }
  } else {
    rect(ctx, 0, 350, ROOM_W, 70, '#12182a')
    rect(ctx, 0, 334, ROOM_W, 18, '#1c2438')
    rect(ctx, 400, 300, 210, 40, '#1a2234')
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
      if (tier !== 1) px(ctx, a.sx - 2, a.sy + 3, colors.shine, 10, 1)
      if (tier === 1 && (x * 3 + y) % 4 === 0) px(ctx, c.sx - 8, c.sy - 5, colors.grout, 3, 2)
      if (tier === 3 && (x + y) % 2 === 0) px(ctx, b.sx - 6, b.sy + 4, colors.shine, 2, 2)
    }
  }
}

function drawWalls(ctx: Ctx, tier: RoomTier, t: number): void {
  const wallH = tier === 3 ? 86 : 74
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
  poly(
    ctx,
    [
      [left.sx, left.sy - 10],
      [back.sx, back.sy - 10],
      [back.sx, back.sy],
      [left.sx, left.sy],
    ],
    colors.base,
  )
  poly(
    ctx,
    [
      [back.sx, back.sy - 10],
      [right.sx, right.sy - 10],
      [right.sx, right.sy],
      [back.sx, back.sy],
    ],
    colors.base,
  )
  rect(ctx, back.sx - 2, back.sy - wallH, 4, wallH, colors.trim)

  if (tier === 1) {
    for (let i = 1; i < 8; i += 1) {
      const p = iso(0, i, OX, OY)
      rect(ctx, p.sx + 8, p.sy - 54, 22, 4, '#7a8078')
      rect(ctx, p.sx + 10, p.sy - 40, 18, 3, '#6a7068')
      if (i % 2 === 0) px(ctx, p.sx + 14, p.sy - 32, '#8a4a32', 4, 4)
      if (i % 3 === 0) {
        rect(ctx, p.sx + 6, p.sy - 62, 16, 10, '#5a4030')
        rect(ctx, p.sx + 8, p.sy - 60, 12, 6, '#c45a3a')
      }
    }
    for (let i = 1; i < 7; i += 1) {
      const p = iso(i, 0, OX, OY)
      rect(ctx, p.sx - 12, p.sy - 60, 22, 16, '#3a342e')
      rect(ctx, p.sx - 10, p.sy - 58, 18, 12, i % 2 ? '#c45a3a' : '#3d6cb3')
    }
  }
  if (tier === 2) {
    for (let i = 1; i < 7; i += 1) {
      const p = iso(i, 0, OX, OY)
      rect(ctx, p.sx - 12, p.sy - 64, 22, 16, '#8a6234')
      rect(ctx, p.sx - 10, p.sy - 62, 18, 12, i % 2 ? '#7ec8ff' : '#f0c14a')
    }
  }
  if (tier === 3) {
    for (let i = 1; i < 8; i += 1) {
      const p = iso(i, 0, OX, OY)
      rect(ctx, p.sx - 14, p.sy - wallH + 12, 26, 44, '#0d1830')
      rect(ctx, p.sx - 12, p.sy - wallH + 14, 22, 40, '#163056')
      for (let k = 0; k < 5; k += 1) {
        px(
          ctx,
          p.sx - 8 + (k % 2) * 10,
          p.sy - wallH + 20 + k * 7,
          (Math.floor(t / 320) + i + k) % 2 ? '#f0c14a' : '#7ec8ff',
        )
      }
      const q = iso(0, i, OX, OY)
      rect(ctx, q.sx + 6, q.sy - wallH + 14, 20, 38, '#122848')
    }
  }
}

function drawWindow(ctx: Ctx, tier: RoomTier, lifestyle: LifestyleId[], t: number): void {
  const wallH = tier === 3 ? 86 : 74
  const p = iso(5.5, 0, OX, OY)
  const x = p.sx - 20
  const y = p.sy - wallH + 14
  rect(ctx, x, y, 58, 36, '#1a1420')
  if (tier === 1) {
    rect(ctx, x + 3, y + 3, 52, 30, '#2a3348')
    rect(ctx, x + 10, y + 18, 16, 12, '#3a3a48')
    px(ctx, x + 34, y + 22, '#6a6a78', 4, 4)
    rect(ctx, x + 28, y + 3, 2, 30, '#1a1420')
  } else if (tier === 2) {
    rect(ctx, x + 3, y + 3, 52, 30, '#8fd0ff')
    rect(ctx, x + 3, y + 22, 52, 11, '#6aaa5a')
    rect(ctx, x + 28, y + 3, 2, 30, '#e0ccaa')
  } else {
    rect(ctx, x + 3, y + 3, 52, 30, '#0b1220')
    for (let i = 0; i < 8; i += 1) {
      rect(ctx, x + 5 + i * 6, y + 14, 4, 16, '#243656')
      px(ctx, x + 6 + i * 6, y + 16, (Math.floor(t / 280) + i) % 2 ? '#f0c14a' : '#7ec8ff')
    }
  }
  if (lifestyle.includes('jet')) {
    const jx = x + 4 + ((t / 28) % 36)
    rect(ctx, jx, y + 8, 16, 4, '#f4f7ff')
    rect(ctx, jx + 5, y + 5, 5, 9, '#dce6ff')
    px(ctx, jx + 16, y + 9, '#ff5d73')
    px(ctx, jx - 5, y + 9, '#9bb0d3')
  }
}

function drawCar(ctx: Ctx, x: number, y: number, body: string, cabin: string): void {
  rect(ctx, x, y, 52, 14, body)
  rect(ctx, x + 12, y - 11, 28, 12, cabin)
  rect(ctx, x + 15, y - 8, 22, 7, '#dce6ff')
  rect(ctx, x + 5, y + 12, 10, 7, '#1a1420')
  rect(ctx, x + 37, y + 12, 10, 7, '#1a1420')
  px(ctx, x + 48, y + 5, '#ff5d73', 3, 3)
  px(ctx, x + 2, y + 5, '#f0c14a', 3, 3)
}

function drawBike(ctx: Ctx, x: number, y: number): void {
  rect(ctx, x, y, 32, 4, '#8a6a4a')
  rect(ctx, x + 12, y - 18, 4, 20, '#9a7a58')
  rect(ctx, x - 3, y + 1, 10, 10, '#2a2a34')
  rect(ctx, x + 25, y + 1, 10, 10, '#2a2a34')
  rect(ctx, x + 14, y - 22, 14, 4, '#6a5644')
}

function drawOutsideFlex(ctx: Ctx, tier: RoomTier, lifestyle: LifestyleId[]): void {
  if (tier === 1 && !lifestyle.includes('lambo')) {
    const p = iso(0.15, 7.6, OX, OY)
    drawBike(ctx, p.sx - 10, p.sy - 22)
  }
  if (lifestyle.includes('lambo')) {
    const p = iso(7.9, 1.2, OX, OY)
    drawCar(ctx, p.sx - 26, p.sy - 22, '#f0c14a', '#f4d56a')
  } else if (tier === 2) {
    const p = iso(7.9, 1.2, OX, OY)
    drawCar(ctx, p.sx - 26, p.sy - 22, '#e85d4c', '#ff7a68')
  } else if (tier === 3) {
    const p = iso(7.9, 1.2, OX, OY)
    drawCar(ctx, p.sx - 26, p.sy - 22, '#d0d4dc', '#e8eefc')
  }
}

function drawBasementProps(ctx: Ctx, t: number): void {
  isoBox(ctx, 0.25, 5.2, 2.4, 1.9, 6, OX, OY, '#6a5a78', '#4e425c', '#3c3448')
  isoBox(ctx, 0.4, 5.35, 2.1, 0.6, 3, OX, OY, '#e0ccaa', '#c0ac88', '#a89470')
  isoBox(ctx, 0.5, 5.45, 0.8, 0.45, 2, OX, OY, '#c45a7a', '#9a3a58', '#7a2a44')
  isoBox(ctx, 6.05, 5.05, 1.5, 1.3, 12, OX, OY, '#c4a06a', '#8a6a3e', '#6e542e')
  isoBox(ctx, 6.3, 6.35, 1.2, 1.05, 9, OX, OY, '#b08c58', '#7a5a32', '#5e4424')
  isoBox(ctx, 5.4, 6.55, 0.95, 0.8, 7, OX, OY, '#a88858', '#7a6038', '#5c4828')
  isoBox(ctx, 0.3, 3.4, 1.25, 1.05, 16, OX, OY, '#d0d4dc', '#9aa0ac', '#7a808c')
  const fridge = iso(0.85, 3.8, OX, OY)
  rect(ctx, fridge.sx - 8, fridge.sy - 34, 16, 20, '#e8eefc')
  px(ctx, fridge.sx + 4, fridge.sy - 26, '#3d6cb3', 2, 5)
  isoBox(ctx, 0.35, 6.7, 1.45, 0.95, 8, OX, OY, '#8a8a98', '#6a6a78', '#4a4a58')
  const laundry = iso(1.0, 7.1, OX, OY)
  rect(ctx, laundry.sx - 8, laundry.sy - 18, 14, 7, '#c45a7a')
  rect(ctx, laundry.sx - 5, laundry.sy - 23, 10, 6, '#7ec8ff')
  const noodle = iso(5.05, 3.2, OX, OY)
  rect(ctx, noodle.sx - 6, noodle.sy - 26, 12, 12, '#e85d4c')
  rect(ctx, noodle.sx - 5, noodle.sy - 29, 10, 4, '#f4f7ff')
  if (Math.floor(t / 240) % 2 === 0) {
    px(ctx, noodle.sx - 1, noodle.sy - 34, '#f4f7ff', 2, 4)
    px(ctx, noodle.sx + 3, noodle.sy - 35, '#f4f7ff', 2, 4)
  }
}

function drawStudioProps(ctx: Ctx): void {
  isoBox(ctx, 2.2, 4.45, 3.6, 2.5, 1, OX, OY, '#c45a3a', '#9a3a28', '#7a2a1c')
  isoBox(ctx, 0.35, 5.45, 1.6, 1.35, 7, OX, OY, '#3d8a4a', '#2a6a34', '#1e5228')
  const plant = iso(1.05, 6.0, OX, OY)
  rect(ctx, plant.sx - 3, plant.sy - 26, 5, 14, '#2a6a34')
  rect(ctx, plant.sx - 10, plant.sy - 32, 20, 9, '#4caf62')
  rect(ctx, plant.sx - 6, plant.sy - 37, 12, 7, '#5dffb0')
  isoBox(ctx, 6.05, 5.25, 1.85, 1.25, 11, OX, OY, '#3d6cb3', '#2a4d86', '#1e3a68')
  isoBox(ctx, 6.15, 6.5, 1.5, 0.95, 7, OX, OY, '#e0ccaa', '#c0ac88', '#a89470')
  const winPlant = iso(6.9, 0.45, OX, OY)
  rect(ctx, winPlant.sx, winPlant.sy - 28, 6, 12, '#3d8a4a')
  rect(ctx, winPlant.sx - 5, winPlant.sy - 35, 16, 9, '#5dffb0')
}

function drawPenthouseProps(ctx: Ctx): void {
  isoBox(ctx, 1.9, 4.45, 4.2, 2.7, 1, OX, OY, '#9a2a40', '#742030', '#581824')
  isoBox(ctx, 0.25, 5.15, 1.85, 0.85, 20, OX, OY, '#f0c14a', '#c49a2a', '#a07a18')
  const trophy = iso(0.95, 5.5, OX, OY)
  rect(ctx, trophy.sx - 5, trophy.sy - 38, 10, 12, '#f0c14a')
  rect(ctx, trophy.sx - 3, trophy.sy - 26, 6, 5, '#c49a2a')
  rect(ctx, trophy.sx + 8, trophy.sy - 34, 7, 9, '#dce6ff')
  isoBox(ctx, 6.15, 5.05, 1.7, 1.3, 11, OX, OY, '#2a3144', '#1a2030', '#121824')
  isoBox(ctx, 6.25, 6.4, 1.5, 0.9, 8, OX, OY, '#3a2a22', '#2a1e18', '#1c1410')
  const bar = iso(6.9, 6.75, OX, OY)
  rect(ctx, bar.sx - 5, bar.sy - 22, 5, 10, '#5dffb0')
  rect(ctx, bar.sx + 3, bar.sy - 24, 5, 12, '#f0c14a')
}

function drawMonitor(ctx: Ctx, x: number, y: number, t: number, glow: string): void {
  const p = iso(x, y, OX, OY)
  rect(ctx, p.sx - 11, p.sy - 34, 23, 17, '#1a1420')
  rect(ctx, p.sx - 10, p.sy - 33, 21, 15, glow)
  rect(ctx, p.sx - 2, p.sy - 17, 5, 5, '#2a3144')
  if (Math.floor(t / 350) % 2 === 0) px(ctx, p.sx - 6, p.sy - 29, '#10182c', 3, 2)
}

function drawDesk(
  ctx: Ctx,
  tier: RoomTier,
  tools: ToolId[],
  lifestyle: LifestyleId[],
  t: number,
): void {
  if (tier === 1) {
    isoBox(ctx, 2.4, 2.45, 3.3, 1.9, 11, OX, OY, '#9a7644', '#745428', '#5c401c')
    const lap = iso(3.75, 3.0, OX, OY)
    rect(ctx, lap.sx - 18, lap.sy - 36, 36, 20, '#2a3144')
    const flicker =
      Math.floor(t / 180) % 5 === 0 ? '#1a3058' : Math.floor(t / 500) % 2 ? '#3d6cb3' : '#2a4d86'
    rect(ctx, lap.sx - 16, lap.sy - 34, 32, 16, flicker)
    rect(ctx, lap.sx - 18, lap.sy - 16, 36, 5, '#1a2030')
    px(ctx, lap.sx - 10, lap.sy - 28, '#5dffb0', 5, 2)
    px(ctx, lap.sx + 3, lap.sy - 26, '#f0c14a', 6, 2)
    isoBox(ctx, 3.4, 4.5, 1.25, 1.1, 8, OX, OY, '#4a3a2a', '#3a2c1e', '#2a2016')
  } else if (tier === 2) {
    isoBox(ctx, 2.1, 2.3, 3.85, 2.1, 12, OX, OY, '#e0ccaa', '#bc985e', '#8a6a3e')
    drawMonitor(ctx, 3.0, 2.8, t, '#5dffb0')
    drawMonitor(ctx, 4.45, 2.8, t + 200, '#7ec8ff')
    const led = iso(3.7, 2.4, OX, OY)
    rect(ctx, led.sx - 34, led.sy - 18, 68, 3, Math.floor(t / 200) % 2 ? '#7ec8ff' : '#5dffb0')
    isoBox(ctx, 3.4, 4.55, 1.3, 1.15, 10, OX, OY, '#2a3144', '#1a2030', '#121824')
  } else {
    isoBox(ctx, 1.8, 2.1, 4.5, 2.3, 13, OX, OY, '#2a3144', '#1a2030', '#121824')
    drawMonitor(ctx, 2.45, 2.55, t, '#5dffb0')
    drawMonitor(ctx, 3.7, 2.55, t + 120, '#f0c14a')
    drawMonitor(ctx, 4.95, 2.55, t + 240, '#ff5d73')
    isoBox(ctx, 3.4, 4.55, 1.35, 1.2, 11, OX, OY, '#f0c14a', '#c49a2a', '#a07a18')
  }

  if (tools.includes('radar')) {
    const r = iso(5.55, 3.0, OX, OY)
    rect(ctx, r.sx - 8, r.sy - 30, 17, 15, '#1a1420')
    rect(ctx, r.sx - 7, r.sy - 29, 15, 13, Math.floor(t / 280) % 2 ? '#ff5d73' : '#8a2438')
  }
  if (tools.includes('rpc')) {
    const r = iso(2.35, 3.5, OX, OY)
    rect(ctx, r.sx - 5, r.sy - 20, 12, 7, '#1a2030')
    px(ctx, r.sx - 2, r.sy - 18, Math.floor(t / 180) % 2 ? '#5dffb0' : '#1a6a44', 3, 3)
  }
  if (tools.includes('alpha')) {
    const r = iso(2.55, 2.7, OX, OY)
    rect(ctx, r.sx - 4, r.sy - 21, 8, 10, '#1a1420')
    px(ctx, r.sx - 1, r.sy - 18, Math.floor(t / 220) % 2 ? '#5dffb0' : '#f0c14a', 3, 3)
  }
  if (lifestyle.includes('matcha')) {
    const m = iso(5.05, 3.45, OX, OY)
    rect(ctx, m.sx - 4, m.sy - 21, 8, 9, '#5dffb0')
    rect(ctx, m.sx - 4, m.sy - 22, 8, 2, '#f4f7ff')
    rect(ctx, m.sx + 6, m.sy - 18, 9, 4, '#f4f7ff')
  }
  if (lifestyle.includes('rolex')) {
    isoBox(ctx, 5.75, 4.35, 1.0, 0.85, 9, OX, OY, '#e0ccaa', '#bc985e', '#8a6a3e')
    const w = iso(6.15, 4.7, OX, OY)
    rect(ctx, w.sx - 5, w.sy - 22, 10, 10, '#f0c14a')
    px(ctx, w.sx, w.sy - 17, '#1a1420', 3, 3)
  }
  if (lifestyle.includes('jet')) {
    const j = iso(6.8, 4.75, OX, OY)
    rect(ctx, j.sx - 11, j.sy - 20, 22, 5, '#f4f7ff')
    rect(ctx, j.sx - 2, j.sy - 25, 5, 10, '#dce6ff')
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
    y - 18,
    false,
    4,
  )
}

function drawSweat(ctx: Ctx, x: number, y: number, t: number): void {
  const drop = Math.floor(t / 120) % 4
  px(ctx, x + 52, y + 10 + drop * 2, '#7ec8ff', 4, 4)
  px(ctx, x - 6, y + 14 + ((drop + 2) % 4) * 2, '#7ec8ff', 4, 4)
}

function characterRows(mood: CharacterMood, t: number, holding: boolean): string[] {
  if (mood === 'slam') return CHAR_SLAM
  if (mood === 'fire') return CHAR_FIRE
  if (mood === 'sweat') return CHAR_SWEAT
  const typing = mood === 'type' || holding || Math.floor(t / 180) % 2 === 0
  if (typing) return Math.floor(t / 160) % 2 === 0 ? CHAR_TYPE_A : CHAR_TYPE_B
  return CHAR_IDLE
}

function drawCharacter(ctx: Ctx, mood: CharacterMood, t: number, holding: boolean): void {
  const desk = iso(3.55, 3.05, OX, OY)
  let x = desk.sx - 30
  let y = desk.sy - 58
  if (mood === 'idle') y += Math.floor(t / 400) % 2
  if (mood === 'sweat') x += Math.floor(t / 50) % 2 === 0 ? -2 : 2
  if (mood === 'slam') y += 10
  if (mood === 'fire') y -= Math.floor(t / 90) % 2
  if (mood === 'fire') drawFlames(ctx, x + 8, y, t)
  sprite(ctx, characterRows(mood, t, holding), CHAR_PAL, x, y, false, 4)
  if (mood === 'sweat') drawSweat(ctx, x, y, t)
  if (mood === 'fire') drawFlames(ctx, x + 8, y + 8, t + 40)
}

function drawSpeech(ctx: Ctx, vm: RoomViewModel): void {
  if (!vm.speech || vm.speech.life <= 0) return
  const desk = iso(3.55, 3.05, OX, OY)
  const text = vm.speech.text
  ctx.font = 'bold 14px VT323, monospace'
  const w = Math.max(52, ctx.measureText(text).width + 16)
  const x = desk.sx - w / 2 + 6
  const y = desk.sy - 112
  rect(ctx, x, y, w, 20, '#f4f7ff')
  rect(ctx, x, y, w, 2, '#1a2744')
  rect(ctx, x, y + 18, w, 2, '#1a2744')
  rect(ctx, x, y, 2, 20, '#1a2744')
  rect(ctx, x + w - 2, y, 2, 20, '#1a2744')
  rect(ctx, x + w / 2 - 3, y + 18, 6, 6, '#f4f7ff')
  ctx.fillStyle = '#1a2744'
  ctx.textAlign = 'center'
  ctx.fillText(text, x + w / 2, y + 14)
  ctx.textAlign = 'left'
}

function drawPopups(ctx: Ctx, vm: RoomViewModel): void {
  ctx.font = 'bold 14px VT323, monospace'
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
  drawStreet(ctx, vm.roomTier)
  drawFloor(ctx, vm.roomTier)
  drawWalls(ctx, vm.roomTier, t)
  drawWindow(ctx, vm.roomTier, vm.lifestyle, t)
  drawOutsideFlex(ctx, vm.roomTier, vm.lifestyle)

  if (vm.roomTier === 1) drawBasementProps(ctx, t)
  if (vm.roomTier === 2) drawStudioProps(ctx)
  if (vm.roomTier === 3) drawPenthouseProps(ctx)

  drawCharacter(ctx, vm.mood, t, vm.holding)
  drawDesk(ctx, vm.roomTier, vm.tools, vm.lifestyle, t)
  drawSpeech(ctx, vm)
  drawPopups(ctx, vm)
}
