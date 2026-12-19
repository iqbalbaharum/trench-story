import { rect, sprite } from './pixel'

export type PortraitKind = 'mom' | 'player' | 'wendys' | 'narrator'

const MOM = [
  '......HHHHHH......',
  '.....HHHHHHHH.....',
  '....HHFFFFFFHH....',
  '....HFFEFFFFEH....',
  '....HFFFFFFFFH....',
  '.....FFFFFFFF.....',
  '......FFFFFF......',
  '.....PPPPPPPP.....',
  '....PPPPPPPPPP....',
  '...PPP.PPPP.PPP...',
  '...PP..PPPP..PP...',
  '.......PPPP.......',
  '......PP..PP......',
]

const PLAYER = [
  '......HHHHHH......',
  '.....HHHHHHHH.....',
  '.....HFFFFFFH.....',
  '.....FEFFFFEF.....',
  '.....FFFFFFFF.....',
  '......FFFFFF......',
  '.....SSSSSSSS.....',
  '....SSSSSSSSSS....',
  '....SS.SSSS.SS....',
  '.....SSSSSSSS.....',
  '......PP..PP......',
  '......PP..PP......',
  '.....BB....BB.....',
]

const WENDYS = [
  '......RRRRRR......',
  '.....RRRRRRRR.....',
  '.....RFFFFFFR.....',
  '.....FEFFFFEF.....',
  '.....FFFFFFFF.....',
  '......FFFFFF......',
  '.....WWWWWWWW.....',
  '....WWWWWWWWWW....',
  '....WW.WWWW.WW....',
  '.....WWWWWWWW.....',
  '......PP..PP......',
  '......PP..PP......',
  '.....BB....BB.....',
]

const NARRATOR = [
  '......YYYYYY......',
  '.....YYYYYYYY.....',
  '.....YFFFFFFY.....',
  '.....FEFFFFEF.....',
  '.....FFFFFFFF.....',
  '......FFFFFF......',
  '.....GGGGGGGG.....',
  '....GGGGGGGGGG....',
  '....GG.GGGG.GG....',
  '.....GGGGGGGG.....',
  '......PP..PP......',
  '......PP..PP......',
  '.....BB....BB.....',
]

const PAL: Record<PortraitKind, Record<string, string>> = {
  mom: { H: '#6a3a28', F: '#f0c8a0', E: '#1a1420', P: '#c45a7a' },
  player: {
    H: '#2c1a12',
    F: '#f0c8a0',
    E: '#1a1420',
    S: '#3d6cb3',
    P: '#2a3144',
    B: '#1a1a22',
  },
  wendys: {
    R: '#c42828',
    F: '#f0c8a0',
    E: '#1a1420',
    W: '#f4f7ff',
    P: '#2a3144',
    B: '#1a1a22',
  },
  narrator: {
    Y: '#f0c14a',
    F: '#f0c8a0',
    E: '#1a1420',
    G: '#3d6cb3',
    P: '#2a3144',
    B: '#1a1a22',
  },
}

export function drawPortrait(canvas: HTMLCanvasElement, kind: PortraitKind): void {
  const ctx = canvas.getContext('2d')
  if (!ctx) return
  const size = 72
  if (canvas.width !== size || canvas.height !== size) {
    canvas.width = size
    canvas.height = size
  }
  ctx.imageSmoothingEnabled = false
  rect(ctx, 0, 0, size, size, '#10182c')
  rect(ctx, 3, 3, 66, 66, '#243656')
  const rows =
    kind === 'mom' ? MOM : kind === 'wendys' ? WENDYS : kind === 'narrator' ? NARRATOR : PLAYER
  sprite(ctx, rows, PAL[kind], 10, 12, false, 3)
}
