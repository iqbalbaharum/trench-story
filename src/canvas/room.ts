import type { CharacterMood, LifestyleId, RoomTier, RoomViewModel, ToolId } from '../types'
import {
  contactShadow,
  fillDiamond,
  iso,
  isoBox,
  OUTLINE,
  pointInPoly,
  poly,
  px,
  rect,
  sprite,
  strokeDiamond,
  strokePoly,
  type Ctx,
} from './pixel'

export const ROOM_W = 720
export const ROOM_H = 520

const OX = 360
const OY = 168
const TILES = 9
const TW = 28
const TH = 14

export const ROOM_VIEW = {
  x: 92,
  y: 42,
  w: 536,
  h: 430,
}

export type RoomHotspot = 'pc' | 'vending'

export interface RoomInteractState {
  hover: RoomHotspot | null
  pnlLabel: string | null
  pnlUp: boolean
  interactive: boolean
}

const CHAR_PAL: Record<string, string> = {
  K: OUTLINE,
  H: '#2c1a12',
  h: '#4a2c1c',
  F: '#f0c8a0',
  f: '#d4a078',
  E: '#1a1420',
  S: '#3d6cb3',
  s: '#2a4d86',
  T: '#5b8ad4',
  P: '#2a3144',
  p: '#1a2030',
  B: '#1a1a22',
  W: '#f4f7ff',
  C: '#7ec8ff',
}

const CHAR_IDLE = [
  '......KKKKKK......',
  '.....KHHHHHHK.....',
  '....KHhFFFFhHK....',
  '....KHFFFFFFHK....',
  '....KFEFFFFEFK....',
  '....KFFFFFFFFK....',
  '.....KFFFFFFK.....',
  '.....KFFFFFFK.....',
  '....KSSSSSSSSK....',
  '...KSTSSSSSSTSK...',
  '...KSS.SSSS.SSK...',
  '....KSSSSSSSSK....',
  '.....KPP..PPK.....',
  '.....KPP..PPK.....',
  '.....KBB..BBK.....',
  '......KK..KK......',
]

const CHAR_TYPE_A = [
  '......KKKKKK......',
  '.....KHHHHHHK.....',
  '....KHhFFFFhHK....',
  '....KHFFFFFFHK....',
  '....KFEFFFFEFK....',
  '....KFFFFFFFFK....',
  '.....KFFFFFFK.....',
  '.....KFFFFFFK.....',
  '...KKSSSSSSSSKK...',
  '..KSTSSSSSSSSTSK..',
  '..KSS.SSSS.SSSK...',
  '....KSSSSSSSSK....',
  '.....KPP..PPK.....',
  '.....KPP..PPK.....',
  '.....KBB..BBK.....',
  '......KK..KK......',
]

const CHAR_TYPE_B = [
  '......KKKKKK......',
  '.....KHHHHHHK.....',
  '....KHhFFFFhHK....',
  '....KHFFFFFFHK....',
  '....KFEFFFFEFK....',
  '....KFFFFFFFFK....',
  '.....KFFFFFFK.....',
  '.....KFFFFFFK.....',
  '...KKSSSSSSSSKK...',
  '..KSTSSSSSSSSTSK..',
  '...KSSS.SSSS.SK...',
  '....KSSSSSSSSK....',
  '.....KPP..PPK.....',
  '.....KPP..PPK.....',
  '.....KBB..BBK.....',
  '......KK..KK......',
]

const CHAR_FIRE = [
  '......KKKKKK......',
  '.....KHHHHHHK.....',
  '....KHhFFFFhHK....',
  '....KHFFFFFFHK....',
  '....KFEFFFFEFK....',
  '....KFFFFFFFFK....',
  '.....KFFFFFFK.....',
  '..W.KSSSSSSSSK.W..',
  '.W.KSTSSSSSSTSK.W.',
  '...KSS.SSSS.SSK...',
  '....KSSSSSSSSK....',
  '.....KPP..PPK.....',
  '....KPP....PPK....',
  '...KBB......BBK...',
  '....KK......KK....',
]

const CHAR_SWEAT = [
  '......KKKKKK......',
  '.....KHHHHHHK.....',
  '....KHhFFFFhHK....',
  '....KHFFFFFFHK....',
  '....KFEFFFFEFK....',
  '....KFFFFFFFFK....',
  '.....KFFFFFFK.....',
  '.....KFFFFFFK.....',
  '....KSSSSSSSSK....',
  '...KSTSSSSSSTSK...',
  '...KSSSSSSS.SSK...',
  '....KSSSSSSSSK....',
  '.....KPP..PPK.....',
  '.....KPP..PPK.....',
  '.....KBB..BBK.....',
  '......KK..KK......',
]

const CHAR_SLAM = [
  '..................',
  '......KKKKKK......',
  '.....KHHHHHHK.....',
  '....KHhFFFFhHK....',
  '....KHFFFFFFHK....',
  '....KFEFFFFEFK....',
  '...KFFFFFFFFFFK...',
  '..KSTSSSSSSSSTSK..',
  '.KSS.SSSSSSSS.SSK.',
  '....KSSSSSSSSK....',
  '.....KPP..PPK.....',
  '....KPP....PPK....',
  '...KBB......BBK...',
  '....KK......KK....',
]

function floorPalette(tier: RoomTier): {
  a: string
  b: string
  hi: string
  lo: string
  grout: string
  corner: string
} {
  if (tier === 1) {
    return { a: '#8a7460', b: '#746050', hi: '#a89078', lo: '#5a4838', grout: '#3a3028', corner: '#c4b09a' }
  }
  if (tier === 2) {
    return { a: '#d8c4a4', b: '#c8b08c', hi: '#f0dcb8', lo: '#a88860', grout: '#8a7050', corner: '#fff0d0' }
  }
  return { a: '#6a7a94', b: '#5a6a84', hi: '#8aa0bc', lo: '#3e4c64', grout: '#2a3448', corner: '#c8d8f0' }
}

function wallPalette(tier: RoomTier): {
  left: string
  leftLo: string
  right: string
  rightLo: string
  cap: string
  capHi: string
  trim: string
  base: string
  led: string
} {
  if (tier === 1) {
    return {
      left: '#7a7068',
      leftLo: '#5e564e',
      right: '#625850',
      rightLo: '#4a423c',
      cap: '#9a8c80',
      capHi: '#b8aa9c',
      trim: '#c4a070',
      base: '#3e3832',
      led: '#f0c14a',
    }
  }
  if (tier === 2) {
    return {
      left: '#f0e0c4',
      leftLo: '#d8c4a0',
      right: '#e0ccaa',
      rightLo: '#c4ae88',
      cap: '#f8ecd4',
      capHi: '#fff6e8',
      trim: '#8a6234',
      base: '#b08958',
      led: '#7ec8ff',
    }
  }
  return {
    left: '#3a5278',
    leftLo: '#2a3e5c',
    right: '#2a3e62',
    rightLo: '#1c2c48',
    cap: '#4a6490',
    capHi: '#6a84b0',
    trim: '#f0c14a',
    base: '#12182c',
    led: '#5dffb0',
  }
}

function drawSky(ctx: Ctx, tier: RoomTier, t: number): void {
  if (tier === 1) {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#2a3444')
    rect(ctx, 0, 0, ROOM_W, 120, '#3a4a60')
    rect(ctx, 0, 100, ROOM_W, 40, '#4a5a70')
    rect(ctx, 48, 24, 56, 16, '#6a7a90')
    rect(ctx, 68, 14, 40, 16, '#7a8aa0')
    rect(ctx, 560, 30, 62, 16, '#6a7a90')
    rect(ctx, 22, 128, 78, 52, '#3e4a5a')
    rect(ctx, 32, 116, 58, 16, '#343e4c')
    rect(ctx, 44, 140, 16, 16, '#f0c14a')
    rect(ctx, 612, 122, 82, 58, '#3a4654')
    rect(ctx, 624, 110, 58, 16, '#303a48')
    rect(ctx, 640, 138, 18, 18, '#7ec8ff')
  } else if (tier === 2) {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#7eb8e0')
    rect(ctx, 0, 0, ROOM_W, 110, '#b7e0ff')
    rect(ctx, 56, 26, 58, 16, '#f4f7ff')
    rect(ctx, 76, 16, 42, 16, '#f4f7ff')
    rect(ctx, 548, 32, 64, 16, '#f4f7ff')
    rect(ctx, 0, 128, ROOM_W, 56, '#6aaa5a')
    rect(ctx, 18, 116, 70, 52, '#d8c4a0')
    rect(ctx, 28, 104, 50, 16, '#c45a3a')
    rect(ctx, 620, 112, 70, 56, '#e0ccaa')
    rect(ctx, 632, 100, 46, 16, '#8a6234')
  } else {
    rect(ctx, 0, 0, ROOM_W, ROOM_H, '#070b16')
    rect(ctx, 0, 0, ROOM_W, 140, '#0d1428')
    for (let i = 0; i < 64; i += 1) {
      const x = (i * 41 + 11) % ROOM_W
      const y = (i * 17 + 8) % 118
      px(ctx, x, y, i % 4 === 0 ? '#f0c14a' : '#dce6ff')
    }
    for (let i = 0; i < 28; i += 1) {
      const x = 6 + i * 26
      const h = 36 + ((i * 19) % 52)
      rect(ctx, x, 148 - h, 20, h, i % 2 === 0 ? '#152038' : '#1c2b48')
      rect(ctx, x, 148 - h, 20, 2, OUTLINE)
      if ((Math.floor(t / 380) + i) % 3 !== 0) {
        px(ctx, x + 5, 148 - h + 10, '#f0c14a', 2, 2)
        px(ctx, x + 12, 148 - h + 22, '#7ec8ff', 2, 2)
      }
    }
  }
}

function drawStreet(ctx: Ctx, tier: RoomTier): void {
  if (tier === 1) {
    rect(ctx, 0, 448, ROOM_W, 72, '#3a3e48')
    rect(ctx, 0, 430, ROOM_W, 20, '#5a5e68')
    rect(ctx, 0, 430, ROOM_W, 2, OUTLINE)
    for (let i = 0; i < 20; i += 1) rect(ctx, 12 + i * 36, 478, 18, 4, '#c8b44a')
  } else if (tier === 2) {
    rect(ctx, 0, 446, ROOM_W, 74, '#4a4e58')
    rect(ctx, 0, 426, ROOM_W, 22, '#8a8e78')
    rect(ctx, 0, 420, ROOM_W, 8, '#6aaa5a')
    for (let i = 0; i < 14; i += 1) {
      rect(ctx, 18 + i * 52, 396, 12, 26, '#3d8a4a')
      rect(ctx, 12 + i * 52, 386, 24, 12, '#4caf62')
    }
  } else {
    rect(ctx, 0, 450, ROOM_W, 70, '#12182a')
    rect(ctx, 0, 432, ROOM_W, 20, '#1c2438')
    rect(ctx, 0, 432, ROOM_W, 2, '#f0c14a')
  }
}

function drawFloor(ctx: Ctx, tier: RoomTier): void {
  const colors = floorPalette(tier)
  for (let y = 0; y < TILES; y += 1) {
    for (let x = 0; x < TILES; x += 1) {
      const top = iso(x, y, OX, OY)
      const fill = (x + y) % 2 === 0 ? colors.a : colors.b
      fillDiamond(ctx, top.sx, top.sy + 2, TW, TH, colors.lo)
      fillDiamond(ctx, top.sx, top.sy, TW, TH, fill)
      const nearWall = x === 0 || y === 0
      if (nearWall) {
        ctx.globalAlpha = 0.22
        fillDiamond(ctx, top.sx, top.sy, TW, TH, '#141824')
        ctx.globalAlpha = 1
      }
      strokeDiamond(ctx, top.sx, top.sy, TW, TH, colors.grout)
      px(ctx, top.sx - 10, top.sy + 5, colors.hi, 12, 1)
      px(ctx, top.sx - 6, top.sy + 7, colors.hi, 6, 1)
      px(ctx, top.sx + 5, top.sy + 17, colors.lo, 10, 1)
      px(ctx, top.sx - 1, top.sy + 1, colors.corner, 2, 2)
      px(ctx, top.sx - TW + 2, top.sy + TH, colors.corner, 2, 2)
      if ((x * 3 + y) % 5 === 0) px(ctx, top.sx + 4, top.sy + 12, colors.lo, 2, 2)
    }
  }
  const back = iso(0, 0, OX, OY)
  const left = iso(0, TILES, OX, OY)
  const right = iso(TILES, 0, OX, OY)
  const front = iso(TILES, TILES, OX, OY)
  strokePoly(
    ctx,
    [
      [back.sx, back.sy],
      [right.sx, right.sy],
      [front.sx, front.sy],
      [left.sx, left.sy],
    ],
    OUTLINE,
  )
}

function drawWalls(ctx: Ctx, tier: RoomTier, t: number): void {
  const wallH = tier === 3 ? 96 : 82
  const thick = 14
  const colors = wallPalette(tier)
  const back = iso(0, 0, OX, OY)
  const left = iso(0, TILES, OX, OY)
  const right = iso(TILES, 0, OX, OY)

  const leftFace: Array<[number, number]> = [
    [back.sx, back.sy - wallH],
    [left.sx, left.sy - wallH],
    [left.sx, left.sy],
    [back.sx, back.sy],
  ]
  const rightFace: Array<[number, number]> = [
    [back.sx, back.sy - wallH],
    [right.sx, right.sy - wallH],
    [right.sx, right.sy],
    [back.sx, back.sy],
  ]
  poly(ctx, leftFace, colors.left)
  poly(ctx, rightFace, colors.right)
  poly(
    ctx,
    [
      [back.sx, back.sy - wallH],
      [left.sx, left.sy - wallH],
      [left.sx, left.sy - wallH + 18],
      [back.sx, back.sy - wallH + 18],
    ],
    colors.leftLo,
  )
  poly(
    ctx,
    [
      [back.sx, back.sy - wallH],
      [right.sx, right.sy - wallH],
      [right.sx, right.sy - wallH + 18],
      [back.sx, back.sy - wallH + 18],
    ],
    colors.rightLo,
  )

  const leftCap: Array<[number, number]> = [
    [back.sx, back.sy - wallH - thick],
    [left.sx, left.sy - wallH - thick],
    [left.sx, left.sy - wallH],
    [back.sx, back.sy - wallH],
  ]
  const rightCap: Array<[number, number]> = [
    [back.sx, back.sy - wallH - thick],
    [right.sx, right.sy - wallH - thick],
    [right.sx, right.sy - wallH],
    [back.sx, back.sy - wallH],
  ]
  poly(ctx, leftCap, colors.cap)
  poly(ctx, rightCap, colors.capHi)

  poly(
    ctx,
    [
      [left.sx, left.sy - 12],
      [back.sx, back.sy - 12],
      [back.sx, back.sy],
      [left.sx, left.sy],
    ],
    colors.base,
  )
  poly(
    ctx,
    [
      [back.sx, back.sy - 12],
      [right.sx, right.sy - 12],
      [right.sx, right.sy],
      [back.sx, back.sy],
    ],
    colors.base,
  )

  const ledPulse = Math.floor(t / 240) % 2 === 0
  for (let i = 0; i < TILES; i += 1) {
    const lp = iso(0, i + 0.15, OX, OY)
    const rp = iso(i + 0.15, 0, OX, OY)
    px(ctx, lp.sx + 4, lp.sy - wallH + 22, ledPulse ? colors.led : colors.trim, 16, 2)
    px(ctx, rp.sx - 18, rp.sy - wallH + 22, ledPulse ? colors.led : colors.trim, 16, 2)
  }

  strokePoly(ctx, leftFace)
  strokePoly(ctx, rightFace)
  strokePoly(ctx, leftCap)
  strokePoly(ctx, rightCap)
  rect(ctx, back.sx - 3, back.sy - wallH - thick, 6, wallH + thick, colors.trim)
  rect(ctx, back.sx - 3, back.sy - wallH - thick, 6, wallH + thick, OUTLINE)

  if (tier === 1) {
    for (let i = 1; i < 8; i += 1) {
      const p = iso(0, i, OX, OY)
      rect(ctx, p.sx + 10, p.sy - 58, 24, 5, '#8a9088')
      rect(ctx, p.sx + 10, p.sy - 58, 24, 5, OUTLINE)
      rect(ctx, p.sx + 12, p.sy - 42, 20, 4, '#6a7068')
      if (i % 2 === 0) {
        rect(ctx, p.sx + 16, p.sy - 34, 6, 6, '#8a4a32')
        px(ctx, p.sx + 17, p.sy - 33, '#c45a3a', 4, 4)
      }
      if (i % 3 === 0) {
        rect(ctx, p.sx + 8, p.sy - 70, 18, 12, OUTLINE)
        rect(ctx, p.sx + 9, p.sy - 69, 16, 10, '#5a4030')
        rect(ctx, p.sx + 11, p.sy - 67, 12, 6, '#c45a3a')
      }
    }
    for (let i = 1; i < 8; i += 1) {
      const p = iso(i, 0, OX, OY)
      rect(ctx, p.sx - 14, p.sy - 66, 26, 18, OUTLINE)
      rect(ctx, p.sx - 13, p.sy - 65, 24, 16, '#3a342e')
      rect(ctx, p.sx - 11, p.sy - 63, 20, 12, i % 2 ? '#c45a3a' : '#3d6cb3')
    }
  }
  if (tier === 2) {
    for (let i = 1; i < 8; i += 1) {
      const p = iso(i, 0, OX, OY)
      rect(ctx, p.sx - 14, p.sy - 70, 26, 18, OUTLINE)
      rect(ctx, p.sx - 13, p.sy - 69, 24, 16, '#8a6234')
      rect(ctx, p.sx - 11, p.sy - 67, 20, 12, i % 2 ? '#7ec8ff' : '#f0c14a')
    }
    for (let i = 1; i < 8; i += 1) {
      const p = iso(0, i, OX, OY)
      rect(ctx, p.sx + 8, p.sy - 64, 22, 14, OUTLINE)
      rect(ctx, p.sx + 9, p.sy - 63, 20, 12, '#8a6234')
      rect(ctx, p.sx + 11, p.sy - 61, 16, 8, i % 2 ? '#7ec8ff' : '#f0c14a')
    }
  }
  if (tier === 3) {
    for (let i = 1; i < 9; i += 1) {
      const p = iso(i, 0, OX, OY)
      rect(ctx, p.sx - 16, p.sy - wallH + 14, 30, 50, OUTLINE)
      rect(ctx, p.sx - 15, p.sy - wallH + 15, 28, 48, '#0d1830')
      rect(ctx, p.sx - 13, p.sy - wallH + 17, 24, 44, '#163056')
      for (let k = 0; k < 6; k += 1) {
        px(
          ctx,
          p.sx - 8 + (k % 2) * 10,
          p.sy - wallH + 22 + k * 7,
          (Math.floor(t / 320) + i + k) % 2 ? '#f0c14a' : '#7ec8ff',
          2,
          2,
        )
      }
      const q = iso(0, i, OX, OY)
      rect(ctx, q.sx + 6, q.sy - wallH + 16, 22, 42, OUTLINE)
      rect(ctx, q.sx + 7, q.sy - wallH + 17, 20, 40, '#122848')
    }
  }
}

function drawWindow(ctx: Ctx, tier: RoomTier, lifestyle: LifestyleId[], t: number): void {
  const wallH = tier === 3 ? 96 : 82
  const p = iso(5.6, 0, OX, OY)
  const x = p.sx - 24
  const y = p.sy - wallH + 16
  rect(ctx, x, y, 64, 40, OUTLINE)
  rect(ctx, x + 2, y + 2, 60, 36, '#2a3144')
  if (tier === 1) {
    rect(ctx, x + 4, y + 4, 56, 32, '#2a3348')
    rect(ctx, x + 12, y + 20, 18, 12, '#3a3a48')
    px(ctx, x + 38, y + 24, '#6a6a78', 5, 5)
    rect(ctx, x + 32, y + 4, 2, 32, '#1a1420')
  } else if (tier === 2) {
    rect(ctx, x + 4, y + 4, 56, 32, '#8fd0ff')
    rect(ctx, x + 4, y + 24, 56, 12, '#6aaa5a')
    rect(ctx, x + 32, y + 4, 2, 32, '#e0ccaa')
    px(ctx, x + 10, y + 10, '#f4f7ff', 8, 3)
  } else {
    rect(ctx, x + 4, y + 4, 56, 32, '#0b1220')
    for (let i = 0; i < 8; i += 1) {
      rect(ctx, x + 6 + i * 7, y + 16, 5, 16, '#243656')
      px(ctx, x + 7 + i * 7, y + 18, (Math.floor(t / 280) + i) % 2 ? '#f0c14a' : '#7ec8ff', 2, 2)
    }
  }
  if (lifestyle.includes('jet')) {
    const jx = x + 6 + ((t / 28) % 40)
    rect(ctx, jx, y + 10, 18, 4, '#f4f7ff')
    rect(ctx, jx + 6, y + 6, 6, 10, '#dce6ff')
    px(ctx, jx + 18, y + 11, '#ff5d73', 2, 2)
    px(ctx, jx - 6, y + 11, '#9bb0d3', 3, 2)
  }
}

function drawCar(ctx: Ctx, x: number, y: number, body: string, cabin: string): void {
  rect(ctx, x, y, 56, 16, OUTLINE)
  rect(ctx, x + 1, y + 1, 54, 14, body)
  rect(ctx, x + 14, y - 12, 30, 13, OUTLINE)
  rect(ctx, x + 15, y - 11, 28, 11, cabin)
  rect(ctx, x + 18, y - 8, 22, 7, '#dce6ff')
  rect(ctx, x + 6, y + 14, 12, 8, OUTLINE)
  rect(ctx, x + 7, y + 15, 10, 6, '#1a1420')
  rect(ctx, x + 38, y + 14, 12, 8, OUTLINE)
  rect(ctx, x + 39, y + 15, 10, 6, '#1a1420')
  px(ctx, x + 50, y + 6, '#ff5d73', 3, 3)
  px(ctx, x + 3, y + 6, '#f0c14a', 3, 3)
}

function drawBike(ctx: Ctx, x: number, y: number): void {
  rect(ctx, x, y, 34, 5, OUTLINE)
  rect(ctx, x + 1, y + 1, 32, 3, '#8a6a4a')
  rect(ctx, x + 13, y - 20, 5, 22, '#9a7a58')
  rect(ctx, x - 4, y, 12, 12, OUTLINE)
  rect(ctx, x - 3, y + 1, 10, 10, '#2a2a34')
  rect(ctx, x + 26, y, 12, 12, OUTLINE)
  rect(ctx, x + 27, y + 1, 10, 10, '#2a2a34')
  rect(ctx, x + 15, y - 24, 16, 5, '#6a5644')
}

function drawOutsideFlex(ctx: Ctx, tier: RoomTier, lifestyle: LifestyleId[]): void {
  if (tier === 1 && !lifestyle.includes('lambo')) {
    const p = iso(0.2, 8.4, OX, OY)
    drawBike(ctx, p.sx - 12, p.sy - 24)
  }
  if (lifestyle.includes('lambo')) {
    const p = iso(8.7, 1.3, OX, OY)
    drawCar(ctx, p.sx - 28, p.sy - 24, '#f0c14a', '#f4d56a')
  } else if (tier === 2) {
    const p = iso(8.7, 1.3, OX, OY)
    drawCar(ctx, p.sx - 28, p.sy - 24, '#e85d4c', '#ff7a68')
  } else if (tier === 3) {
    const p = iso(8.7, 1.3, OX, OY)
    drawCar(ctx, p.sx - 28, p.sy - 24, '#d0d4dc', '#e8eefc')
  }
}

function drawPlanter(
  ctx: Ctx,
  x: number,
  y: number,
  w: number,
  d: number,
  foliage: 'round' | 'bush' | 'tree',
): void {
  contactShadow(ctx, x, y, w, d, OX, OY)
  isoBox(ctx, x, y, w, d, 8, OX, OY, '#c8c4bc', '#9a968c', '#7a766c')
  isoBox(ctx, x + 0.08, y + 0.08, w - 0.16, d - 0.16, 3, OX, OY, '#2f6a38', '#245830', '#1c4424')
  const c = iso(x + w / 2, y + d / 2, OX, OY)
  if (foliage === 'tree') {
    rect(ctx, c.sx - 4, c.sy - 34, 8, 24, OUTLINE)
    rect(ctx, c.sx - 3, c.sy - 33, 6, 22, '#8a5430')
    rect(ctx, c.sx - 2, c.sy - 33, 2, 22, '#c4844a')
    fillDiamond(ctx, c.sx, c.sy - 62, 20, 13, '#1f6a30')
    fillDiamond(ctx, c.sx - 8, c.sy - 54, 14, 9, '#2f8a40')
    fillDiamond(ctx, c.sx + 8, c.sy - 54, 14, 9, '#3eae52')
    fillDiamond(ctx, c.sx, c.sy - 58, 14, 9, '#4caf62')
    fillDiamond(ctx, c.sx - 2, c.sy - 60, 8, 5, '#7ee08a')
    strokeDiamond(ctx, c.sx, c.sy - 62, 20, 13, OUTLINE)
    px(ctx, c.sx - 8, c.sy - 56, '#b6f0b0', 3, 2)
    px(ctx, c.sx + 6, c.sy - 52, '#8ae08a', 3, 2)
  } else if (foliage === 'round') {
    fillDiamond(ctx, c.sx, c.sy - 34, 15, 10, '#1f6a30')
    fillDiamond(ctx, c.sx, c.sy - 32, 12, 8, '#3eae52')
    fillDiamond(ctx, c.sx - 2, c.sy - 34, 7, 4, '#7ee08a')
    strokeDiamond(ctx, c.sx, c.sy - 34, 15, 10, OUTLINE)
    px(ctx, c.sx - 4, c.sy - 30, '#b6f0b0', 3, 2)
  } else {
    fillDiamond(ctx, c.sx - 8, c.sy - 26, 10, 6, '#1f6a30')
    fillDiamond(ctx, c.sx + 8, c.sy - 26, 10, 6, '#2f8a40')
    fillDiamond(ctx, c.sx, c.sy - 30, 12, 8, '#4caf62')
    fillDiamond(ctx, c.sx - 1, c.sy - 32, 6, 4, '#7ee08a')
    strokeDiamond(ctx, c.sx, c.sy - 30, 12, 8, OUTLINE)
    px(ctx, c.sx - 3, c.sy - 28, '#b6f0b0', 2, 2)
  }
}

function drawBasementProps(ctx: Ctx, t: number): void {
  contactShadow(ctx, 0.25, 5.4, 2.3, 1.8, OX, OY)
  isoBox(ctx, 0.25, 5.4, 2.3, 1.8, 8, OX, OY, '#7a6a88', '#5a4c6c', '#463c56')
  isoBox(ctx, 0.4, 5.55, 2.0, 0.55, 3, OX, OY, '#e0ccaa', '#c0ac88', '#a89470')
  isoBox(ctx, 0.5, 5.65, 0.75, 0.4, 2, OX, OY, '#c45a7a', '#9a3a58', '#7a2a44')

  contactShadow(ctx, 6.15, 5.15, 1.45, 1.25, OX, OY)
  isoBox(ctx, 6.15, 5.15, 1.45, 1.25, 14, OX, OY, '#d0ac74', '#9a7648', '#7a5a34')
  isoBox(ctx, 6.4, 6.4, 1.15, 1.0, 10, OX, OY, '#c09864', '#8a6438', '#6a4c28')
  isoBox(ctx, 5.5, 6.6, 0.9, 0.75, 8, OX, OY, '#b89460', '#866840', '#664c2c')

  contactShadow(ctx, 0.3, 3.3, 1.2, 1.0, OX, OY)
  isoBox(ctx, 0.3, 3.3, 1.2, 1.0, 18, OX, OY, '#d8dce4', '#a4aab6', '#848a96')
  const fridge = iso(0.85, 3.75, OX, OY)
  rect(ctx, fridge.sx - 9, fridge.sy - 38, 18, 22, OUTLINE)
  rect(ctx, fridge.sx - 8, fridge.sy - 37, 16, 20, '#e8eefc')
  px(ctx, fridge.sx + 4, fridge.sy - 28, '#3d6cb3', 2, 6)
  px(ctx, fridge.sx - 4, fridge.sy - 32, '#7ec8ff', 6, 2)

  contactShadow(ctx, 0.35, 6.85, 1.4, 0.9, OX, OY)
  isoBox(ctx, 0.35, 6.85, 1.4, 0.9, 10, OX, OY, '#9a9aa8', '#747484', '#545464')
  const laundry = iso(1.0, 7.25, OX, OY)
  rect(ctx, laundry.sx - 9, laundry.sy - 22, 16, 8, '#c45a7a')
  rect(ctx, laundry.sx - 6, laundry.sy - 27, 12, 6, '#7ec8ff')

  const noodle = iso(5.15, 3.15, OX, OY)
  rect(ctx, noodle.sx - 7, noodle.sy - 28, 14, 14, OUTLINE)
  rect(ctx, noodle.sx - 6, noodle.sy - 27, 12, 12, '#e85d4c')
  rect(ctx, noodle.sx - 5, noodle.sy - 31, 10, 5, '#f4f7ff')
  if (Math.floor(t / 240) % 2 === 0) {
    px(ctx, noodle.sx - 1, noodle.sy - 36, '#f4f7ff', 2, 4)
    px(ctx, noodle.sx + 3, noodle.sy - 37, '#f4f7ff', 2, 4)
  }

  drawPlanter(ctx, 0.25, 1.55, 1.35, 1.15, 'bush')
  drawPlanter(ctx, 7.35, 0.35, 1.3, 1.1, 'round')
}

function drawStudioProps(ctx: Ctx): void {
  contactShadow(ctx, 2.15, 4.55, 3.5, 2.4, OX, OY)
  isoBox(ctx, 2.15, 4.55, 3.5, 2.4, 2, OX, OY, '#d46a48', '#a84430', '#843424')
  drawPlanter(ctx, 0.3, 5.5, 1.55, 1.3, 'tree')
  drawPlanter(ctx, 7.3, 0.3, 1.35, 1.15, 'round')
  contactShadow(ctx, 6.15, 5.3, 1.8, 1.2, OX, OY)
  isoBox(ctx, 6.15, 5.3, 1.8, 1.2, 12, OX, OY, '#4a7cc4', '#345a96', '#264878')
  isoBox(ctx, 6.25, 6.55, 1.45, 0.9, 8, OX, OY, '#e0ccaa', '#c0ac88', '#a89470')
}

function drawPenthouseProps(ctx: Ctx): void {
  contactShadow(ctx, 1.85, 4.55, 4.1, 2.6, OX, OY)
  isoBox(ctx, 1.85, 4.55, 4.1, 2.6, 2, OX, OY, '#b0344c', '#842438', '#641828')
  contactShadow(ctx, 0.25, 5.2, 1.8, 0.85, OX, OY)
  isoBox(ctx, 0.25, 5.2, 1.8, 0.85, 22, OX, OY, '#f0c14a', '#c49a2a', '#a07a18')
  const trophy = iso(0.95, 5.55, OX, OY)
  rect(ctx, trophy.sx - 6, trophy.sy - 42, 12, 14, OUTLINE)
  rect(ctx, trophy.sx - 5, trophy.sy - 41, 10, 12, '#f0c14a')
  rect(ctx, trophy.sx - 3, trophy.sy - 28, 6, 5, '#c49a2a')
  rect(ctx, trophy.sx + 8, trophy.sy - 36, 8, 10, '#dce6ff')
  contactShadow(ctx, 6.2, 5.1, 1.65, 1.25, OX, OY)
  isoBox(ctx, 6.2, 5.1, 1.65, 1.25, 12, OX, OY, '#343c52', '#222838', '#161c28')
  isoBox(ctx, 6.3, 6.45, 1.45, 0.85, 9, OX, OY, '#4a3428', '#34241c', '#241810')
  const bar = iso(6.95, 6.8, OX, OY)
  rect(ctx, bar.sx - 6, bar.sy - 24, 6, 12, '#5dffb0')
  rect(ctx, bar.sx + 3, bar.sy - 26, 6, 14, '#f0c14a')
  drawPlanter(ctx, 0.3, 1.5, 1.4, 1.2, 'tree')
  drawPlanter(ctx, 7.25, 0.28, 1.4, 1.15, 'bush')
  drawPlanter(ctx, 7.35, 3.55, 1.25, 1.05, 'round')
}

function drawMonitor(ctx: Ctx, x: number, y: number, t: number, glow: string): void {
  const p = iso(x, y, OX, OY)
  rect(ctx, p.sx - 13, p.sy - 38, 27, 20, OUTLINE)
  rect(ctx, p.sx - 12, p.sy - 37, 25, 18, '#1a2030')
  rect(ctx, p.sx - 11, p.sy - 36, 23, 16, glow)
  rect(ctx, p.sx - 9, p.sy - 34, 8, 2, '#10182c')
  rect(ctx, p.sx - 9, p.sy - 30, 14, 2, '#10182c')
  rect(ctx, p.sx - 9, p.sy - 26, 10, 2, '#f0c14a')
  rect(ctx, p.sx - 3, p.sy - 18, 6, 6, '#2a3144')
  if (Math.floor(t / 350) % 2 === 0) px(ctx, p.sx - 7, p.sy - 32, '#10182c', 3, 2)
}

function pcBounds(): Array<[number, number]> {
  const a = iso(2.0, 2.05, OX, OY)
  const b = iso(6.15, 2.05, OX, OY)
  const c = iso(6.15, 5.05, OX, OY)
  const d = iso(2.0, 5.05, OX, OY)
  return [
    [a.sx, a.sy - 52],
    [b.sx, b.sy - 52],
    [c.sx, c.sy + 8],
    [d.sx, d.sy + 8],
  ]
}

function vendingBounds(): Array<[number, number]> {
  const a = iso(7.1, 6.3, OX, OY)
  const b = iso(8.6, 6.3, OX, OY)
  const c = iso(8.6, 7.9, OX, OY)
  const d = iso(7.1, 7.9, OX, OY)
  return [
    [a.sx, a.sy - 58],
    [b.sx, b.sy - 58],
    [c.sx, c.sy + 6],
    [d.sx, d.sy + 6],
  ]
}

export function roomHotspotAt(sx: number, sy: number): RoomHotspot | null {
  if (pointInPoly(sx, sy, vendingBounds())) return 'vending'
  if (pointInPoly(sx, sy, pcBounds())) return 'pc'
  return null
}

export function hotspotAnchor(kind: RoomHotspot): { sx: number; sy: number } {
  if (kind === 'vending') {
    const p = iso(7.85, 7.1, OX, OY)
    return { sx: p.sx, sy: p.sy - 64 }
  }
  const p = iso(4.05, 3.2, OX, OY)
  return { sx: p.sx, sy: p.sy - 70 }
}

function drawDesk(
  ctx: Ctx,
  tier: RoomTier,
  tools: ToolId[],
  lifestyle: LifestyleId[],
  t: number,
  hover: boolean,
): void {
  contactShadow(ctx, 2.15, 2.2, 3.9, 2.15, OX, OY)
  if (tier === 1) {
    isoBox(ctx, 2.25, 2.3, 3.55, 1.95, 13, OX, OY, '#b08650', '#846030', '#684820')
    const lap = iso(3.9, 3.05, OX, OY)
    rect(ctx, lap.sx - 20, lap.sy - 40, 40, 22, OUTLINE)
    rect(ctx, lap.sx - 19, lap.sy - 39, 38, 20, '#2a3144')
    const flicker =
      Math.floor(t / 180) % 5 === 0 ? '#1a3058' : Math.floor(t / 500) % 2 ? '#3d6cb3' : '#2a4d86'
    rect(ctx, lap.sx - 17, lap.sy - 37, 34, 16, flicker)
    rect(ctx, lap.sx - 14, lap.sy - 34, 10, 2, '#5dffb0')
    rect(ctx, lap.sx - 14, lap.sy - 30, 16, 2, '#f0c14a')
    rect(ctx, lap.sx - 19, lap.sy - 18, 38, 6, '#1a2030')
    isoBox(ctx, 3.45, 4.45, 1.2, 1.05, 9, OX, OY, '#5a4634', '#463628', '#32261c')
  } else if (tier === 2) {
    isoBox(ctx, 2.05, 2.15, 4.05, 2.15, 14, OX, OY, '#ead4b0', '#c8a46a', '#9a7848')
    drawMonitor(ctx, 3.05, 2.7, t, '#5dffb0')
    drawMonitor(ctx, 4.55, 2.7, t + 200, '#7ec8ff')
    const led = iso(3.8, 2.25, OX, OY)
    rect(ctx, led.sx - 38, led.sy - 20, 76, 3, Math.floor(t / 200) % 2 ? '#7ec8ff' : '#5dffb0')
    isoBox(ctx, 3.45, 4.5, 1.25, 1.1, 11, OX, OY, '#343c52', '#222838', '#161c28')
  } else {
    isoBox(ctx, 1.75, 1.95, 4.7, 2.35, 15, OX, OY, '#343c52', '#222838', '#161c28')
    drawMonitor(ctx, 2.4, 2.45, t, '#5dffb0')
    drawMonitor(ctx, 3.7, 2.45, t + 120, '#f0c14a')
    drawMonitor(ctx, 5.0, 2.45, t + 240, '#ff5d73')
    isoBox(ctx, 3.45, 4.5, 1.3, 1.15, 12, OX, OY, '#f0c14a', '#c49a2a', '#a07a18')
  }

  const glow = iso(3.9, 2.55, OX, OY)
  if (Math.floor(t / 280) % 2 === 0 || hover) {
    ctx.globalAlpha = hover ? 0.35 : 0.18
    fillDiamond(ctx, glow.sx, glow.sy - 8, 46, 16, '#5dffb0')
    ctx.globalAlpha = 1
  }

  if (tools.includes('radar')) {
    const r = iso(5.7, 3.05, OX, OY)
    rect(ctx, r.sx - 9, r.sy - 32, 19, 17, OUTLINE)
    rect(ctx, r.sx - 8, r.sy - 31, 17, 15, '#1a1420')
    rect(ctx, r.sx - 7, r.sy - 30, 15, 13, Math.floor(t / 280) % 2 ? '#ff5d73' : '#8a2438')
  }
  if (tools.includes('rpc')) {
    const r = iso(2.4, 3.45, OX, OY)
    rect(ctx, r.sx - 6, r.sy - 22, 14, 9, OUTLINE)
    rect(ctx, r.sx - 5, r.sy - 21, 12, 7, '#1a2030')
    px(ctx, r.sx - 2, r.sy - 19, Math.floor(t / 180) % 2 ? '#5dffb0' : '#1a6a44', 3, 3)
  }
  if (tools.includes('alpha')) {
    const r = iso(2.6, 2.65, OX, OY)
    rect(ctx, r.sx - 5, r.sy - 23, 10, 12, OUTLINE)
    rect(ctx, r.sx - 4, r.sy - 22, 8, 10, '#1a1420')
    px(ctx, r.sx - 1, r.sy - 19, Math.floor(t / 220) % 2 ? '#5dffb0' : '#f0c14a', 3, 3)
  }
  if (lifestyle.includes('matcha')) {
    const m = iso(5.15, 3.4, OX, OY)
    rect(ctx, m.sx - 5, m.sy - 23, 10, 11, OUTLINE)
    rect(ctx, m.sx - 4, m.sy - 22, 8, 9, '#5dffb0')
    rect(ctx, m.sx - 4, m.sy - 23, 8, 2, '#f4f7ff')
    rect(ctx, m.sx + 6, m.sy - 19, 10, 4, '#f4f7ff')
  }
  if (lifestyle.includes('rolex')) {
    isoBox(ctx, 5.85, 4.3, 1.0, 0.85, 10, OX, OY, '#ead4b0', '#c8a46a', '#9a7848')
    const w = iso(6.25, 4.65, OX, OY)
    rect(ctx, w.sx - 6, w.sy - 24, 12, 12, OUTLINE)
    rect(ctx, w.sx - 5, w.sy - 23, 10, 10, '#f0c14a')
    px(ctx, w.sx, w.sy - 18, '#1a1420', 3, 3)
  }
  if (lifestyle.includes('jet')) {
    const j = iso(6.9, 4.7, OX, OY)
    rect(ctx, j.sx - 12, j.sy - 22, 24, 6, OUTLINE)
    rect(ctx, j.sx - 11, j.sy - 21, 22, 4, '#f4f7ff')
    rect(ctx, j.sx - 2, j.sy - 26, 5, 10, '#dce6ff')
  }

  if (hover) {
    strokePoly(ctx, pcBounds(), '#f0c14a')
  }
}

function drawVending(ctx: Ctx, t: number, hover: boolean): void {
  contactShadow(ctx, 7.15, 6.4, 1.4, 1.45, OX, OY)
  isoBox(ctx, 7.15, 6.4, 1.4, 1.45, 52, OX, OY, '#e05060', '#b03444', '#842838')
  const leftA = iso(7.15, 7.85, OX, OY)
  const leftB = iso(8.55, 7.85, OX, OY)
  const glass: Array<[number, number]> = [
    [leftA.sx + 6, leftA.sy - 46],
    [leftB.sx - 6, leftB.sy - 46],
    [leftB.sx - 6, leftB.sy - 12],
    [leftA.sx + 6, leftA.sy - 12],
  ]
  poly(ctx, glass, hover || Math.floor(t / 260) % 2 === 0 ? '#8fd4ff' : '#5aa0cc')
  strokePoly(ctx, glass, OUTLINE)
  const snacks = ['#f0c14a', '#5dffb0', '#ff5d73', '#7ec8ff', '#ffb347', '#c45a7a', '#f4f7ff', '#3d6cb3', '#e85d4c']
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 3; col += 1) {
      const sx = leftA.sx + 10 + col * 9
      const sy = leftA.sy - 42 + row * 9 + col
      rect(ctx, sx, sy, 7, 7, OUTLINE)
      rect(ctx, sx + 1, sy + 1, 5, 5, snacks[row * 3 + col]!)
    }
  }
  rect(ctx, leftA.sx + 8, leftA.sy - 10, 22, 5, '#10182c')
  px(ctx, leftB.sx - 14, leftB.sy - 9, '#f0c14a', 3, 3)
  const top = iso(7.85, 6.45, OX, OY)
  rect(ctx, top.sx - 20, top.sy - 68, 40, 12, OUTLINE)
  rect(ctx, top.sx - 19, top.sy - 67, 38, 10, Math.floor(t / 200) % 2 ? '#f0c14a' : '#ff5d73')
  ctx.font = 'bold 9px VT323, monospace'
  ctx.fillStyle = '#10182c'
  ctx.textAlign = 'center'
  ctx.fillText('FLEX VEND', top.sx, top.sy - 59)
  ctx.textAlign = 'left'
  if (hover) strokePoly(ctx, vendingBounds(), '#f0c14a')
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
  px(ctx, x + 58, y + 12 + drop * 2, '#7ec8ff', 4, 4)
  px(ctx, x - 6, y + 16 + ((drop + 2) % 4) * 2, '#7ec8ff', 4, 4)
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
  const desk = iso(3.65, 3.45, OX, OY)
  let x = desk.sx - 36
  let y = desk.sy - 88
  if (mood === 'idle') y += Math.floor(t / 400) % 2
  if (mood === 'sweat') x += Math.floor(t / 50) % 2 === 0 ? -2 : 2
  if (mood === 'slam') y += 10
  if (mood === 'fire') y -= Math.floor(t / 90) % 2
  if (mood === 'fire') drawFlames(ctx, x + 10, y, t)
  sprite(ctx, characterRows(mood, t, holding), CHAR_PAL, x, y, false, 4)
  if (mood === 'sweat') drawSweat(ctx, x, y, t)
  if (mood === 'fire') drawFlames(ctx, x + 10, y + 8, t + 40)
}

function drawLabel(
  ctx: Ctx,
  text: string,
  x: number,
  y: number,
  fill: string,
  ink: string,
): void {
  ctx.font = 'bold 13px VT323, monospace'
  const w = Math.max(48, ctx.measureText(text).width + 12)
  const left = (x - w / 2) | 0
  const top = y | 0
  rect(ctx, left, top, w, 16, OUTLINE)
  rect(ctx, left + 1, top + 1, w - 2, 14, fill)
  ctx.fillStyle = ink
  ctx.textAlign = 'center'
  ctx.fillText(text, x, top + 12)
  ctx.textAlign = 'left'
}

function drawInteractCues(ctx: Ctx, interact: RoomInteractState, t: number): void {
  if (!interact.interactive) return
  const pc = hotspotAnchor('pc')
  const vend = hotspotAnchor('vending')
  const pulse = Math.floor(t / 280) % 2 === 0
  drawLabel(ctx, 'PC · TRENCHES', pc.sx, pc.sy - (pulse ? 2 : 0), '#f0c14a', '#10182c')
  drawLabel(ctx, 'SHOP · VENDING', vend.sx, vend.sy - (pulse ? 0 : 2), '#5dffb0', '#10182c')
  if (interact.pnlLabel) {
    drawLabel(
      ctx,
      interact.pnlLabel,
      pc.sx,
      pc.sy + 16,
      interact.pnlUp ? '#5dffb0' : '#ff5d73',
      '#10182c',
    )
  }
  if (interact.hover === 'pc') {
    px(ctx, pc.sx - 4, pc.sy + 34, '#f0c14a', 8, 3)
  }
  if (interact.hover === 'vending') {
    px(ctx, vend.sx - 4, vend.sy + 34, '#5dffb0', 8, 3)
  }
}

function drawSpeech(ctx: Ctx, vm: RoomViewModel): void {
  if (!vm.speech || vm.speech.life <= 0) return
  const desk = iso(3.7, 3.15, OX, OY)
  const text = vm.speech.text
  ctx.font = 'bold 14px VT323, monospace'
  const w = Math.max(52, ctx.measureText(text).width + 16)
  const x = desk.sx - w / 2 + 6
  const y = desk.sy - 128
  rect(ctx, x, y, w, 20, '#f4f7ff')
  rect(ctx, x, y, w, 2, OUTLINE)
  rect(ctx, x, y + 18, w, 2, OUTLINE)
  rect(ctx, x, y, 2, 20, OUTLINE)
  rect(ctx, x + w - 2, y, 2, 20, OUTLINE)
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
    ctx.fillStyle = OUTLINE
    ctx.fillText(popup.text, popup.x + 1, popup.y + 1)
    ctx.fillStyle = popup.color
    ctx.fillText(popup.text, popup.x, popup.y)
  }
  ctx.globalAlpha = 1
  ctx.textAlign = 'left'
}

export function drawRoom(
  canvas: HTMLCanvasElement,
  vm: RoomViewModel,
  t: number,
  interact: RoomInteractState = {
    hover: null,
    pnlLabel: null,
    pnlUp: true,
    interactive: false,
  },
): void {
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

  drawDesk(ctx, vm.roomTier, vm.tools, vm.lifestyle, t, interact.hover === 'pc')
  drawCharacter(ctx, vm.mood, t, vm.holding)
  drawVending(ctx, t, interact.hover === 'vending')
  drawInteractCues(ctx, interact, t)
  drawSpeech(ctx, vm)
  drawPopups(ctx, vm)
}
