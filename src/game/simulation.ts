import { COIN_POOL } from '../data/coins'
import type { Archetype, DevTag, Hype, LiveCoin } from '../types'
import { chance, mulberry32, pick, randInt, uid } from './rng'

const BASE_SLIPPAGE = 0.05

export function slippageRate(hasFastRpc: boolean): number {
  return hasFastRpc ? BASE_SLIPPAGE * 0.4 : BASE_SLIPPAGE
}

function rollArchetype(rng: () => number): Archetype {
  const roll = rng()
  if (roll < 0.3) return 'runner'
  if (roll < 0.65) return 'rug'
  return 'bleed'
}

function ddFor(archetype: Archetype, rng: () => number): {
  top10: number
  devTag: DevTag
  hype: Hype
} {
  if (archetype === 'runner') {
    return {
      top10: chance(rng, 0.15) ? randInt(rng, 28, 44) : randInt(rng, 8, 22),
      devTag: chance(rng, 0.18) ? '1 Migration' : 'Clean',
      hype: chance(rng, 0.55) ? 'Viral' : 'Warming',
    }
  }
  if (archetype === 'rug') {
    return {
      top10: chance(rng, 0.12) ? randInt(rng, 18, 32) : randInt(rng, 42, 72),
      devTag: chance(rng, 0.5) ? 'Bundled' : '3 Prior Rugs',
      hype: chance(rng, 0.45) ? 'Viral' : 'Warming',
    }
  }
  return {
    top10: randInt(rng, 24, 51),
    devTag: pick(rng, ['Clean', '1 Migration', '3 Prior Rugs'] as DevTag[]),
    hype: chance(rng, 0.6) ? 'Dead' : 'Warming',
  }
}

export function spawnCoin(avoidTicker?: string): LiveCoin {
  const seed = (Math.random() * 0xffffffff) >>> 0
  const rng = mulberry32(seed)
  const pool = avoidTicker
    ? COIN_POOL.filter((coin) => coin.ticker !== avoidTicker)
    : COIN_POOL
  const def = pick(rng, pool)
  const archetype = rollArchetype(rng)
  const dd = ddFor(archetype, rng)
  const startMc = randInt(rng, 9_000, 42_000)
  const migrateTick = randInt(rng, 11, 18)
  const kolTick = randInt(rng, 5, 9)
  const rugTick = randInt(rng, 7, 14)
  const ctoTick = randInt(rng, 8, 13)

  return {
    id: uid('coin'),
    ticker: def.ticker,
    name: def.name,
    archetype,
    top10: dd.top10,
    devTag: dd.devTag,
    hype: dd.hype,
    mult: 1,
    startMc,
    history: [1],
    tick: 0,
    rugged: false,
    migrated: false,
    banner: null,
    bannerLife: 0,
    warning: null,
    migrateTick,
    kolTick,
    rugTick,
    ctoTick,
    seed,
  }
}

function noise(coin: LiveCoin, scale: number): number {
  const rng = mulberry32((coin.seed + coin.tick * 9973) >>> 0)
  return (rng() - 0.5) * scale
}

export function tickCoin(coin: LiveCoin, hasAlpha: boolean): LiveCoin {
  if (coin.rugged) {
    const next: LiveCoin = {
      ...coin,
      tick: coin.tick + 1,
      bannerLife: Math.max(0, coin.bannerLife - 1),
      warning: null,
    }
    if (next.bannerLife === 0) next.banner = null
    next.mult = Math.max(0.04, coin.mult * (0.985 + noise(coin, 0.01)))
    next.history = [...coin.history, next.mult].slice(-60)
    return next
  }

  const tick = coin.tick + 1
  let mult = coin.mult
  let banner: string | null = coin.bannerLife > 1 ? coin.banner : null
  let bannerLife = Math.max(0, coin.bannerLife - 1)
  let migrated = coin.migrated
  let rugged = false
  let warning: string | null = null

  if (hasAlpha) {
    if (coin.archetype === 'runner' && tick === coin.kolTick - 2) {
      warning = 'ALPHA: KOL ABOUT TO QUOTE'
    }
    if (coin.archetype === 'runner' && tick === coin.migrateTick - 2) {
      warning = 'ALPHA: MIGRATION INCOMING'
    }
    if (coin.archetype === 'rug' && tick === coin.kolTick - 2) {
      warning = 'ALPHA: KOL BAIT PUMP'
    }
  }

  if (coin.archetype === 'runner') {
    if (tick === coin.kolTick) {
      mult *= 1.35 + Math.abs(noise(coin, 0.2))
      banner = 'KOL QUOTED IT!'
      bannerLife = 3
    } else if (tick === coin.migrateTick) {
      const jump = 3 + mulberry32((coin.seed + 42) >>> 0)() * 12
      mult *= jump
      migrated = true
      banner = 'MIGRATED!'
      bannerLife = 3
    } else if (tick === coin.ctoTick && coin.mult < 1.15) {
      mult *= 1.55
      banner = 'CTO REVIVAL!'
      bannerLife = 3
    } else {
      const drift = migrated ? 0.012 : 0.028
      const dip = tick % 5 === 0 ? -0.08 : 0
      mult *= 1 + drift + dip + noise(coin, migrated ? 0.06 : 0.05)
    }
  } else if (coin.archetype === 'rug') {
    if (tick === coin.kolTick) {
      mult *= 1.45
      banner = 'KOL QUOTED IT!'
      bannerLife = 3
    } else if (tick === coin.rugTick) {
      mult *= 0.1
      rugged = true
      banner = 'DEV DUMPED!'
      bannerLife = 4
    } else {
      mult *= 1.07 + noise(coin, 0.04)
    }
  } else if (tick === coin.ctoTick && chance(mulberry32((coin.seed + 7) >>> 0), 0.35)) {
    mult *= 1.28
    banner = 'CTO REVIVAL!'
    bannerLife = 3
  } else {
    const chop = tick % 2 === 0 ? 0.03 : -0.045
    mult *= 1 + chop + noise(coin, 0.05) - 0.012
    mult = Math.max(0.28, Math.min(mult, 1.35))
  }

  mult = Math.max(0.03, mult)
  if (bannerLife === 0) banner = null

  return {
    ...coin,
    tick,
    mult,
    history: [...coin.history, mult].slice(-60),
    banner,
    bannerLife,
    warning,
    migrated,
    rugged,
  }
}

export function isHighRiskDd(coin: LiveCoin): boolean {
  return (
    coin.top10 >= 40 ||
    coin.devTag === 'Bundled' ||
    coin.devTag === '3 Prior Rugs' ||
    coin.hype === 'Dead'
  )
}

export function positionValue(tokens: number, mult: number): number {
  return tokens * mult
}
