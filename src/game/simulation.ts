import { COIN_POOL } from '../data/coins'
import type { Archetype, DevTag, Hype, LiveCoin, TrenchColumn } from '../types'
import { chance, mulberry32, pick, randInt, uid } from './rng'

const BASE_SLIPPAGE = 0.05
export const BOND_MC = 69_000

export function slippageRate(hasFastRpc: boolean): number {
  return hasFastRpc ? BASE_SLIPPAGE * 0.4 : BASE_SLIPPAGE
}

function rollArchetype(rng: () => number, column: TrenchColumn): Archetype {
  const roll = rng()
  if (column === 'new') {
    if (roll < 0.22) return 'runner'
    if (roll < 0.62) return 'rug'
    return 'bleed'
  }
  if (column === 'bonded') {
    if (roll < 0.38) return 'runner'
    if (roll < 0.62) return 'rug'
    return 'bleed'
  }
  if (roll < 0.34) return 'runner'
  if (roll < 0.52) return 'rug'
  return 'bleed'
}

function ddFor(archetype: Archetype, rng: () => number): {
  top10: number
  devPct: number
  bundlerPct: number
  sniperPct: number
  xFollowers: number
  devTag: DevTag
  hype: Hype
} {
  if (archetype === 'runner') {
    return {
      top10: chance(rng, 0.15) ? randInt(rng, 28, 44) : randInt(rng, 8, 22),
      devPct: chance(rng, 0.2) ? randInt(rng, 4, 9) : randInt(rng, 0, 3),
      bundlerPct: chance(rng, 0.18) ? randInt(rng, 8, 16) : randInt(rng, 0, 6),
      sniperPct: randInt(rng, 2, 14),
      xFollowers: randInt(rng, 80, 4200),
      devTag: chance(rng, 0.18) ? '1 Migration' : 'Clean',
      hype: chance(rng, 0.55) ? 'Viral' : 'Warming',
    }
  }
  if (archetype === 'rug') {
    return {
      top10: chance(rng, 0.12) ? randInt(rng, 18, 32) : randInt(rng, 42, 72),
      devPct: chance(rng, 0.45) ? randInt(rng, 12, 28) : randInt(rng, 6, 14),
      bundlerPct: chance(rng, 0.55) ? randInt(rng, 18, 41) : randInt(rng, 9, 20),
      sniperPct: randInt(rng, 12, 38),
      xFollowers: randInt(rng, 12, 900),
      devTag: chance(rng, 0.5) ? 'Bundled' : '3 Prior Rugs',
      hype: chance(rng, 0.45) ? 'Viral' : 'Warming',
    }
  }
  return {
    top10: randInt(rng, 24, 51),
    devPct: randInt(rng, 2, 11),
    bundlerPct: randInt(rng, 4, 18),
    sniperPct: randInt(rng, 4, 20),
    xFollowers: randInt(rng, 20, 1800),
    devTag: pick(rng, ['Clean', '1 Migration', '3 Prior Rugs'] as DevTag[]),
    hype: chance(rng, 0.6) ? 'Dead' : 'Warming',
  }
}

function startMcFor(column: TrenchColumn, rng: () => number): number {
  if (column === 'new') return randInt(rng, 1_500, 12_000)
  if (column === 'bonded') return randInt(rng, 15_000, 58_000)
  return randInt(rng, 32_000, 180_000)
}

function ageFor(column: TrenchColumn, rng: () => number): number {
  if (column === 'new') return randInt(rng, 5, 90)
  if (column === 'bonded') return randInt(rng, 120, 900)
  return randInt(rng, 600, 14_400)
}

export function bondingPctFor(mc: number, migrated: boolean): number {
  if (migrated) return 100
  return Math.max(0, Math.min(99, (mc / BOND_MC) * 100))
}

export function spawnCoin(
  column: TrenchColumn = 'new',
  avoidTickers: string[] = [],
): LiveCoin {
  const seed = (Math.random() * 0xffffffff) >>> 0
  const rng = mulberry32(seed)
  const pool = COIN_POOL.filter((coin) => !avoidTickers.includes(coin.ticker))
  const def = pick(rng, pool.length > 0 ? pool : COIN_POOL)
  const archetype = rollArchetype(rng, column)
  const dd = ddFor(archetype, rng)
  const startMc = startMcFor(column, rng)
  const migrateTick = column === 'new' ? randInt(rng, 14, 28) : randInt(rng, 8, 18)
  const kolTick = randInt(rng, 4, 10)
  const rugTick = column === 'new' ? randInt(rng, 6, 16) : randInt(rng, 8, 18)
  const ctoTick = randInt(rng, 7, 14)
  const volume = Math.round(startMc * (0.4 + rng() * 1.8))
  const txCount = randInt(rng, column === 'new' ? 4 : 40, column === 'migrated' ? 420 : 180)

  return {
    id: uid('coin'),
    ticker: def.ticker,
    name: def.name,
    handle: def.handle,
    archetype,
    column,
    top10: dd.top10,
    devPct: dd.devPct,
    bundlerPct: dd.bundlerPct,
    sniperPct: dd.sniperPct,
    xFollowers: dd.xFollowers,
    devTag: dd.devTag,
    hype: dd.hype,
    mult: 1,
    startMc,
    mc: startMc,
    volume,
    txCount,
    ageSec: ageFor(column, rng),
    bondingPct: bondingPctFor(startMc, column === 'migrated'),
    history: [1],
    tick: 0,
    rugged: false,
    migrated: column === 'migrated',
    crashed: false,
    crashLife: 0,
    banner: null,
    bannerLife: 0,
    warning: null,
    migrateTick,
    kolTick,
    rugTick,
    ctoTick,
    seed,
    avatarHue: randInt(rng, 0, 359),
  }
}

function noise(coin: LiveCoin, scale: number): number {
  const rng = mulberry32((coin.seed + coin.tick * 9973) >>> 0)
  return (rng() - 0.5) * scale
}

function columnFor(coin: LiveCoin): TrenchColumn {
  if (coin.migrated || coin.mc >= BOND_MC) return 'migrated'
  if (coin.mc >= 15_000 || coin.column === 'bonded') return 'bonded'
  return 'new'
}

export function tickCoin(coin: LiveCoin, hasAlpha: boolean): LiveCoin {
  const ageSec = coin.ageSec + 1
  if (coin.rugged) {
    const nextMult = Math.max(0.04, coin.mult * (0.97 + noise(coin, 0.01)))
    const mc = Math.max(400, coin.startMc * nextMult)
    return {
      ...coin,
      tick: coin.tick + 1,
      ageSec,
      bannerLife: Math.max(0, coin.bannerLife - 1),
      warning: null,
      banner: coin.bannerLife > 1 ? coin.banner : null,
      mult: nextMult,
      mc,
      volume: coin.volume + Math.round(80 + Math.random() * 220),
      txCount: coin.txCount + randInt(mulberry32((coin.seed + coin.tick) >>> 0), 1, 6),
      history: [...coin.history, nextMult].slice(-72),
      crashed: true,
      crashLife: coin.crashLife > 0 ? coin.crashLife - 1 : 6,
      bondingPct: bondingPctFor(mc, coin.migrated),
    }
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
      mult *= 1.28 + Math.abs(noise(coin, 0.18))
      banner = 'KOL QUOTED IT!'
      bannerLife = 3
    } else if (tick === coin.migrateTick && !migrated) {
      const jump = 1.6 + mulberry32((coin.seed + 42) >>> 0)() * 2.4
      mult *= jump
      migrated = true
      banner = 'MIGRATED!'
      bannerLife = 3
    } else if (tick === coin.ctoTick && coin.mult < 1.15) {
      mult *= 1.45
      banner = 'CTO REVIVAL!'
      bannerLife = 3
    } else {
      const drift = migrated ? 0.01 : coin.column === 'bonded' ? 0.022 : 0.03
      const dip = tick % 6 === 0 ? -0.07 : 0
      mult *= 1 + drift + dip + noise(coin, migrated ? 0.05 : 0.045)
    }
  } else if (coin.archetype === 'rug') {
    if (tick === coin.kolTick) {
      mult *= 1.38
      banner = 'KOL QUOTED IT!'
      bannerLife = 3
    } else if (tick === coin.rugTick) {
      mult *= 0.1
      rugged = true
      banner = 'DEV DUMPED!'
      bannerLife = 4
    } else {
      mult *= 1.055 + noise(coin, 0.04)
    }
  } else if (tick === coin.ctoTick && chance(mulberry32((coin.seed + 7) >>> 0), 0.35)) {
    mult *= 1.22
    banner = 'CTO REVIVAL!'
    bannerLife = 3
  } else {
    const chop = tick % 2 === 0 ? 0.028 : -0.04
    mult *= 1 + chop + noise(coin, 0.045) - 0.01
    const cap = coin.column === 'migrated' ? 1.8 : 1.45
    mult = Math.max(0.28, Math.min(mult, cap))
  }

  mult = Math.max(0.03, mult)
  if (bannerLife === 0) banner = null
  let mc = Math.max(400, coin.startMc * mult)
  if (!migrated && mc >= BOND_MC && coin.archetype === 'runner') {
    migrated = true
    banner = banner ?? 'MIGRATED!'
    bannerLife = Math.max(bannerLife, 3)
  }
  if (migrated) mc = Math.max(mc, BOND_MC * 0.92)

  const volumeBump =
    (banner ? 1800 : 220) + Math.round(mc * (coin.hype === 'Viral' ? 0.04 : 0.015))
  const next: LiveCoin = {
    ...coin,
    tick,
    ageSec,
    mult,
    mc,
    volume: coin.volume + volumeBump,
    txCount: coin.txCount + (banner ? 18 : 2 + (tick % 4)),
    history: [...coin.history, mult].slice(-72),
    banner,
    bannerLife,
    warning,
    migrated,
    rugged,
    crashed: rugged,
    crashLife: rugged ? 7 : 0,
    bondingPct: bondingPctFor(mc, migrated),
    column: 'new',
  }
  next.column = columnFor(next)
  return next
}

export function isHighRiskDd(coin: LiveCoin): boolean {
  return (
    coin.top10 >= 40 ||
    coin.devPct >= 10 ||
    coin.bundlerPct >= 16 ||
    coin.devTag === 'Bundled' ||
    coin.devTag === '3 Prior Rugs' ||
    coin.hype === 'Dead'
  )
}

export function positionValue(tokens: number, mult: number): number {
  return tokens * mult
}

export function findCoin(coins: LiveCoin[], id: string | null): LiveCoin | null {
  if (!id) return null
  return coins.find((coin) => coin.id === id) ?? null
}
