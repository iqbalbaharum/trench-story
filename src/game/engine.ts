import {
  lifestyleValue,
  pawnValue,
  roomTierFromLifestyle,
  shopItem,
} from '../data/shop'
import type {
  CareerGoal,
  CharacterMood,
  ClosedTrade,
  LifestyleId,
  LiveCoin,
  MetaState,
  PnlReport,
  Position,
  RunState,
  ShopItemId,
  ToolId,
} from '../types'
import { roastTitle } from './format'
import {
  findCoin,
  positionValue,
  slippageRate,
  tickCoin,
} from './simulation'
import { refreshBoard, seedBoard } from './trenches'

export const RUN_MS = 120_000
export const BUST_THRESHOLD = 0.05
export const BUY_CLIP = 0.5
export const QUICK_BUY = 0.25

export function createRun(wallet: number, now = Date.now()): RunState {
  const startingSol = Math.max(wallet, 0)
  const coins = seedBoard()
  return {
    startedAt: now,
    remainingMs: RUN_MS,
    startingSol,
    wallet: startingSol,
    coins,
    selectedId: coins[0]?.id ?? null,
    position: null,
    mood: 'idle',
    moodUntil: 0,
    winStreak: 0,
    bestTrade: 0,
    worstRug: 0,
    trades: [],
    ended: false,
    endReason: null,
    lastTickAt: now,
    lastSpawnAt: now,
    speech: null,
  }
}

export function heldCoin(run: RunState): LiveCoin | null {
  return findCoin(run.coins, run.position?.coinId ?? null)
}

export function selectedCoin(run: RunState): LiveCoin | null {
  return findCoin(run.coins, run.selectedId) ?? run.coins[0] ?? null
}

export function markToMarket(run: RunState): number {
  if (!run.position) return 0
  const coin = heldCoin(run)
  if (!coin) return 0
  return positionValue(run.position.tokens, coin.mult)
}

export function equity(run: RunState): number {
  return run.wallet + markToMarket(run)
}

export function unrealizedMultiple(run: RunState): number {
  if (!run.position) return 1
  const coin = heldCoin(run)
  if (!coin) return 1
  return coin.mult / run.position.entryMult
}

export function unrealizedPnl(run: RunState): number {
  if (!run.position) return 0
  return markToMarket(run) - run.position.solCost
}

function setMood(run: RunState, mood: CharacterMood, now: number, ms: number): RunState {
  return { ...run, mood, moodUntil: now + ms }
}

function maybeBust(run: RunState): RunState {
  if (run.ended) return run
  if (!run.position && run.wallet < BUST_THRESHOLD) {
    return { ...run, ended: true, endReason: 'bust' }
  }
  return run
}

export function applyTimer(run: RunState, now: number): RunState {
  if (run.ended) return run
  const remainingMs = Math.max(0, RUN_MS - (now - run.startedAt))
  let next = { ...run, remainingMs }
  if (remainingMs <= 0) {
    next = forceClose(next, now)
    next = { ...next, ended: true, endReason: 'timer', remainingMs: 0 }
  }
  if (next.mood !== 'idle' && now > next.moodUntil) {
    next = { ...next, mood: next.position ? 'type' : 'idle' }
  }
  if (next.speech && next.speech.life <= 0) next = { ...next, speech: null }
  return maybeBust(next)
}

export function applyMarketTick(
  run: RunState,
  hasAlpha: boolean,
  now: number,
): RunState {
  if (run.ended) return run
  const ticked = run.coins.map((coin) => tickCoin(coin, hasAlpha))
  const refreshed = refreshBoard(
    ticked,
    run.position?.coinId ?? null,
    now,
    run.lastSpawnAt,
  )
  let next: RunState = {
    ...run,
    coins: refreshed.coins,
    lastTickAt: now,
    lastSpawnAt: refreshed.lastSpawnAt,
  }
  if (next.selectedId && !findCoin(next.coins, next.selectedId)) {
    next = { ...next, selectedId: next.coins[0]?.id ?? null }
  }

  const held = heldCoin(next)
  const prevHeld = heldCoin(run)
  if (run.position && held && prevHeld && held.rugged && !prevHeld.rugged) {
    next = setMood(next, 'slam', now, 1800)
    next = { ...next, speech: { text: 'DEV IS SELLING?!', life: 36 } }
  } else if (run.position && held) {
    const multiple = held.mult / run.position.entryMult
    const peak = Math.max(...held.history.slice(-8), held.mult)
    const dipped = peak > 0 && held.mult / peak < 0.72
    if (multiple >= 2) {
      next = setMood(next, 'fire', now, 1400)
      if (!next.speech) next = { ...next, speech: { text: 'LFG!', life: 28 } }
    } else if (dipped && multiple < 0.85) {
      next = setMood(next, 'sweat', now, 1200)
      if (!next.speech) next = { ...next, speech: { text: 'NOT A RUG...', life: 28 } }
    } else if (held.banner === 'MIGRATED!' && prevHeld && !prevHeld.migrated) {
      next = { ...next, speech: { text: 'MIGRATED!', life: 30 } }
    }
  } else if (!next.speech && now % 7000 < 1100) {
    const lines = ['scan.', 'gm trenches', 'next launch?']
    next = {
      ...next,
      speech: { text: lines[Math.floor(now / 7000) % lines.length]!, life: 26 },
    }
  }

  return next
}

function forceClose(run: RunState, now: number): RunState {
  if (!run.position) return run
  return sell(run, 1, false, now).run
}

export function selectCoin(run: RunState, coinId: string): RunState {
  if (!findCoin(run.coins, coinId)) return run
  return { ...run, selectedId: coinId }
}

export function buy(
  run: RunState,
  coinId: string,
  amount: number,
  hasFastRpc: boolean,
  now: number,
): { run: RunState; error?: string } {
  if (run.ended) return { run, error: 'Run over' }
  if (run.position) return { run, error: 'One bag at a time' }
  const coin = findCoin(run.coins, coinId)
  if (!coin) return { run, error: 'Coin gone' }
  if (coin.rugged) return { run, error: 'Already rugged' }
  const spend = Math.min(amount, run.wallet)
  if (spend < 0.01) return { run, error: 'Need more SOL' }
  const slip = slippageRate(hasFastRpc)
  const filled = spend * (1 - slip)
  const position: Position = {
    coinId: coin.id,
    ticker: coin.ticker,
    name: coin.name,
    solCost: spend,
    tokens: filled / coin.mult,
    entryMult: coin.mult,
    entryMc: coin.mc,
  }
  return {
    run: {
      ...run,
      wallet: Math.round((run.wallet - spend) * 1000) / 1000,
      position,
      selectedId: coin.id,
      mood: run.mood === 'slam' ? run.mood : 'type',
      moodUntil: run.mood === 'slam' ? run.moodUntil : now + 800,
      speech: { text: spend >= run.wallet - 0.001 ? 'ALL IN' : 'APE', life: 22 },
    },
  }
}

export function sell(
  run: RunState,
  fraction: number,
  hasFastRpc: boolean,
  now: number,
): { run: RunState; pnl: number; error?: string } {
  if (run.ended) return { run, pnl: 0, error: 'Run over' }
  if (!run.position) return { run, pnl: 0, error: 'No bag' }
  const coin = heldCoin(run)
  if (!coin) return { run, pnl: 0, error: 'Coin gone' }
  const frac = Math.min(1, Math.max(0, fraction))
  const slip = slippageRate(hasFastRpc)
  const tokensSold = run.position.tokens * frac
  const gross = positionValue(tokensSold, coin.mult)
  const proceeds = gross * (1 - slip)
  const cost = run.position.solCost * frac
  const pnl = proceeds - cost
  const multiple = cost > 0 ? proceeds / cost : 1
  const remainingTokens = run.position.tokens - tokensSold
  const remainingCost = run.position.solCost - cost
  const closed = remainingTokens < 1e-8
  const rugged = coin.rugged || multiple <= 0.25

  const trade: ClosedTrade = {
    ticker: run.position.ticker,
    pnl,
    multiple,
    rugged,
  }

  let next: RunState = {
    ...run,
    wallet: Math.round((run.wallet + proceeds) * 1000) / 1000,
    position: closed
      ? null
      : {
          ...run.position,
          tokens: remainingTokens,
          solCost: remainingCost,
        },
    trades: [...run.trades, trade],
    bestTrade: Math.max(run.bestTrade, pnl),
    worstRug: rugged ? Math.min(run.worstRug, pnl) : run.worstRug,
    winStreak: pnl > 0 ? run.winStreak + 1 : 0,
  }

  if (rugged) {
    next = setMood(next, 'slam', now, 1800)
    next = { ...next, speech: { text: 'rugged.', life: 32 } }
  } else if (multiple >= 2 || next.winStreak >= 2) {
    next = setMood(next, 'fire', now, 1800)
    next = { ...next, speech: { text: multiple >= 2 ? 'LFG!' : 'NICE.', life: 30 } }
  } else if (pnl < 0) {
    next = setMood(next, 'sweat', now, 1000)
  }

  return { run: maybeBust(next), pnl }
}

export function buyShopItem(
  meta: MetaState,
  run: RunState,
  id: ShopItemId,
): { meta: MetaState; run: RunState; error?: string } {
  const item = shopItem(id)
  if (item.kind === 'lifestyle' && meta.lifestyle.includes(id as LifestyleId)) {
    return { meta, run, error: 'Already owned' }
  }
  if (item.kind === 'tool' && meta.tools.includes(id as ToolId)) {
    return { meta, run, error: 'Already owned' }
  }
  if (run.wallet < item.price) return { meta, run, error: 'Not enough SOL' }

  const wallet = Math.round((run.wallet - item.price) * 1000) / 1000
  const lifestyle =
    item.kind === 'lifestyle'
      ? [...meta.lifestyle, id as LifestyleId]
      : meta.lifestyle
  const tools = item.kind === 'tool' ? [...meta.tools, id as ToolId] : meta.tools
  const nextMeta: MetaState = {
    ...meta,
    tradingWallet: wallet,
    lifestyle,
    tools,
    roomTier: roomTierFromLifestyle(lifestyle),
    hasSave: true,
  }
  return {
    meta: nextMeta,
    run: maybeBust({ ...run, wallet }),
  }
}

export function pawnLifestyle(
  meta: MetaState,
  run: RunState,
  id: LifestyleId,
): { meta: MetaState; run: RunState; error?: string } {
  if (!meta.lifestyle.includes(id)) return { meta, run, error: 'Not owned' }
  const credit = pawnValue(id)
  const lifestyle = meta.lifestyle.filter((item) => item !== id)
  const wallet = Math.round((run.wallet + credit) * 1000) / 1000
  return {
    meta: {
      ...meta,
      tradingWallet: wallet,
      lifestyle,
      roomTier: roomTierFromLifestyle(lifestyle),
    },
    run: { ...run, wallet, ended: run.ended, endReason: run.endReason },
  }
}

export function wendysPaycheck(meta: MetaState): { meta: MetaState; run: RunState } {
  const wallet = 1
  return {
    meta: { ...meta, tradingWallet: wallet },
    run: createRun(wallet),
  }
}

export function buildReport(meta: MetaState, run: RunState): PnlReport {
  const endingSol = equity(run)
  const roiPct =
    run.startingSol > 0 ? ((endingSol - run.startingSol) / run.startingSol) * 100 : 0
  const busted = run.endReason === 'bust' || endingSol < BUST_THRESHOLD
  return {
    startingSol: run.startingSol,
    endingSol,
    safeNetWorth: lifestyleValue(meta.lifestyle),
    roiPct,
    bestTrade: run.bestTrade,
    worstRug: run.worstRug,
    lifestyle: meta.lifestyle,
    roast: roastTitle(roiPct, busted && run.endReason === 'bust'),
    busted: run.endReason === 'bust',
    roomTier: meta.roomTier,
    careerDay: meta.careerDay,
    handle: meta.handle,
  }
}

export function syncMetaWallet(meta: MetaState, run: RunState, report?: PnlReport): MetaState {
  return {
    ...meta,
    tradingWallet: run.wallet,
    lifetimeBestRoi: report
      ? Math.max(meta.lifetimeBestRoi, report.roiPct)
      : meta.lifetimeBestRoi,
    hasSave: true,
  }
}

export function careerGoals(meta: MetaState): CareerGoal[] {
  const net = meta.tradingWallet + lifestyleValue(meta.lifestyle)
  return [
    { id: 'basement', label: 'Basement', targetSol: 0, done: true },
    {
      id: 'studio',
      label: 'Modern Studio',
      targetSol: 50,
      done: meta.lifestyle.includes('studio') || net >= 50,
    },
    {
      id: 'lambo',
      label: 'Lambo',
      targetSol: 250,
      done: meta.lifestyle.includes('lambo') || net >= 250,
    },
    {
      id: 'penthouse',
      label: 'Skyline Penthouse',
      targetSol: 500,
      done: meta.lifestyle.includes('penthouse') || net >= 500,
    },
    {
      id: 'jet',
      label: 'Private Jet',
      targetSol: 1000,
      done: meta.lifestyle.includes('jet') || net >= 1000,
    },
  ]
}

export function nextGoal(meta: MetaState): CareerGoal {
  const goals = careerGoals(meta)
  return goals.find((goal) => !goal.done) ?? goals[goals.length - 1]!
}

export function markEvent(meta: MetaState, id: MetaState['seenEvents'][number]): MetaState {
  if (meta.seenEvents.includes(id)) return meta
  return { ...meta, seenEvents: [...meta.seenEvents, id] }
}
