import {
  lifestyleValue,
  pawnValue,
  roomTierFromLifestyle,
  shopItem,
} from '../data/shop'
import type {
  CharacterMood,
  ClosedTrade,
  LifestyleId,
  MetaState,
  PnlReport,
  Position,
  RunState,
  ShopItemId,
  ToolId,
} from '../types'
import { roastTitle } from './format'
import { positionValue, slippageRate, spawnCoin, tickCoin } from './simulation'

export const RUN_MS = 120_000
export const BUST_THRESHOLD = 0.05
export const BUY_CLIP = 0.5

export function createRun(wallet: number, now = Date.now()): RunState {
  const startingSol = Math.max(wallet, 0)
  return {
    startedAt: now,
    remainingMs: RUN_MS,
    startingSol,
    wallet: startingSol,
    coin: spawnCoin(),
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
  }
}

export function markToMarket(run: RunState): number {
  if (!run.position) return 0
  return positionValue(run.position.tokens, run.coin.mult)
}

export function equity(run: RunState): number {
  return run.wallet + markToMarket(run)
}

export function unrealizedMultiple(run: RunState): number {
  if (!run.position) return 1
  return run.coin.mult / run.position.entryMult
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
    next = { ...next, mood: 'idle' }
  }
  return maybeBust(next)
}

export function applyMarketTick(run: RunState, hasAlpha: boolean, now: number): RunState {
  if (run.ended) return run
  const coin = tickCoin(run.coin, hasAlpha)
  let next: RunState = { ...run, coin, lastTickAt: now }

  if (run.position && coin.rugged && !run.coin.rugged) {
    next = setMood(next, 'slam', now, 1600)
  } else if (run.position) {
    const multiple = coin.mult / run.position.entryMult
    const peak = Math.max(...coin.history.slice(-8), coin.mult)
    const dipped = peak > 0 && coin.mult / peak < 0.72
    if (multiple >= 2) next = setMood(next, 'fire', now, 1400)
    else if (dipped && multiple < 0.85) next = setMood(next, 'sweat', now, 1200)
  }

  return next
}

function forceClose(run: RunState, now: number): RunState {
  if (!run.position) return run
  return sell(run, 1, false, now).run
}

export function buy(
  run: RunState,
  amount: number,
  hasFastRpc: boolean,
  now: number,
): { run: RunState; error?: string } {
  if (run.ended) return { run, error: 'Run over' }
  if (run.position) return { run, error: 'One bag at a time' }
  const spend = Math.min(amount, run.wallet)
  if (spend < 0.01) return { run, error: 'Need more SOL' }
  const slip = slippageRate(hasFastRpc)
  const filled = spend * (1 - slip)
  const position: Position = {
    ticker: run.coin.ticker,
    name: run.coin.name,
    solCost: spend,
    tokens: filled / run.coin.mult,
    entryMult: run.coin.mult,
  }
  return {
    run: {
      ...run,
      wallet: Math.round((run.wallet - spend) * 1000) / 1000,
      position,
      mood: run.mood === 'slam' ? run.mood : 'idle',
      moodUntil: run.mood === 'slam' ? run.moodUntil : now,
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
  const frac = Math.min(1, Math.max(0, fraction))
  const slip = slippageRate(hasFastRpc)
  const tokensSold = run.position.tokens * frac
  const gross = positionValue(tokensSold, run.coin.mult)
  const proceeds = gross * (1 - slip)
  const cost = run.position.solCost * frac
  const pnl = proceeds - cost
  const multiple = cost > 0 ? proceeds / cost : 1
  const remainingTokens = run.position.tokens - tokensSold
  const remainingCost = run.position.solCost - cost
  const closed = remainingTokens < 1e-8
  const rugged = run.coin.rugged || multiple <= 0.25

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

  if (rugged) next = setMood(next, 'slam', now, 1600)
  else if (multiple >= 2 || next.winStreak >= 2) next = setMood(next, 'fire', now, 1800)
  else if (pnl < 0) next = setMood(next, 'sweat', now, 1000)

  return { run: maybeBust(next), pnl }
}

export function rotateCoin(run: RunState): { run: RunState; error?: string } {
  if (run.ended) return { run, error: 'Run over' }
  if (run.position) return { run, error: 'Sell first' }
  return { run: { ...run, coin: spawnCoin(run.coin.ticker) } }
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
  }
}

export function syncMetaWallet(meta: MetaState, run: RunState, report?: PnlReport): MetaState {
  return {
    ...meta,
    tradingWallet: run.wallet,
    lifetimeBestRoi: report
      ? Math.max(meta.lifetimeBestRoi, report.roiPct)
      : meta.lifetimeBestRoi,
  }
}
