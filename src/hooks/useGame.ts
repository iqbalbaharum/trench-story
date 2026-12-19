import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { lifestyleValue } from '../data/shop'
import {
  BUY_CLIP,
  applyMarketTick,
  applyTimer,
  buildReport,
  buy,
  buyShopItem,
  createRun,
  pawnLifestyle,
  rotateCoin,
  sell,
  syncMetaWallet,
  unrealizedMultiple,
  wendysPaycheck,
} from '../game/engine'
import { fmtSignedSol, fmtTimer } from '../game/format'
import { loadMeta, saveMeta } from '../game/storage'
import type {
  FloatingPopup,
  LifestyleId,
  MetaState,
  PnlReport,
  RoomViewModel,
  RunState,
  ShopItemId,
} from '../types'

let popupSeq = 1

function makePopup(text: string, color: string): FloatingPopup {
  return {
    id: popupSeq++,
    text,
    x: 168 + Math.random() * 28,
    y: 108 + Math.random() * 10,
    life: 28,
    color,
  }
}

export function useGame() {
  const [meta, setMeta] = useState<MetaState>(() => loadMeta())
  const [run, setRun] = useState<RunState>(() => {
    const saved = loadMeta()
    const start = saved.tradingWallet >= 0.05 ? saved.tradingWallet : 1
    return createRun(start)
  })
  const [popups, setPopups] = useState<FloatingPopup[]>([])
  const [shopOpen, setShopOpen] = useState(false)
  const [report, setReport] = useState<PnlReport | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const metaRef = useRef(meta)
  const runRef = useRef(run)

  useEffect(() => {
    metaRef.current = meta
    runRef.current = run
  }, [meta, run])

  const persist = useCallback((nextMeta: MetaState, nextRun: RunState) => {
    const synced = syncMetaWallet(nextMeta, nextRun)
    setMeta(synced)
    setRun(nextRun)
    saveMeta(synced)
  }, [])

  const flash = useCallback((text: string) => {
    setToast(text)
    window.setTimeout(() => setToast(null), 1400)
  }, [])

  const pushPopup = useCallback((text: string, color: string) => {
    setPopups((prev) => [...prev.slice(-7), makePopup(text, color)])
  }, [])

  const finishRun = useCallback(
    (nextRun: RunState, nextMeta: MetaState) => {
      const pnl = buildReport(nextMeta, nextRun)
      const synced = syncMetaWallet(nextMeta, nextRun, pnl)
      setMeta(synced)
      setRun(nextRun)
      saveMeta(synced)
      setReport(pnl)
      setShopOpen(false)
    },
    [],
  )

  useEffect(() => {
    const timer = window.setInterval(() => {
      const current = runRef.current
      if (current.ended) return
      const now = Date.now()
      let next = applyTimer(current, now)
      if (now - current.lastTickAt >= 1000) {
        next = applyMarketTick(next, metaRef.current.tools.includes('alpha'), now)
        if (next.coin.rugged && !current.coin.rugged && current.position) {
          pushPopup('RUGGED!', '#ff5d73')
        } else if (next.coin.banner === 'MIGRATED!' && current.position) {
          pushPopup('10x?', '#f0c14a')
        }
      }
      if (next.ended && !current.ended) {
        finishRun(next, metaRef.current)
        return
      }
      setRun(next)
    }, 100)
    return () => window.clearInterval(timer)
  }, [finishRun, pushPopup])

  useEffect(() => {
    const anim = window.setInterval(() => {
      setPopups((prev) =>
        prev
          .map((popup) => ({ ...popup, y: popup.y - 1.1, life: popup.life - 1 }))
          .filter((popup) => popup.life > 0),
      )
    }, 50)
    return () => window.clearInterval(anim)
  }, [])

  const hasRpc = meta.tools.includes('rpc')

  const onBuy = useCallback(
    (allIn: boolean) => {
      const amount = allIn ? run.wallet : Math.min(BUY_CLIP, run.wallet)
      const result = buy(run, amount, hasRpc, Date.now())
      if (result.error) {
        flash(result.error)
        return
      }
      persist(meta, result.run)
      pushPopup(allIn ? 'ALL IN' : 'APE', '#7ec8ff')
    },
    [flash, hasRpc, meta, persist, pushPopup, run],
  )

  const onSell = useCallback(
    (fraction: number) => {
      const result = sell(run, fraction, hasRpc, Date.now())
      if (result.error) {
        flash(result.error)
        return
      }
      persist(meta, result.run)
      if (result.run.coin.rugged || result.pnl < -0.2) {
        pushPopup('RUGGED!', '#ff5d73')
      } else if (result.pnl > 0) {
        const mult = run.position ? run.coin.mult / run.position.entryMult : 1
        pushPopup(mult >= 3 ? `${mult.toFixed(1)}x!` : `${fmtSignedSol(result.pnl)} SOL`, '#5dffb0')
        if (mult >= 2) pushPopup('NICE!', '#f0c14a')
      } else {
        pushPopup(fmtSignedSol(result.pnl), '#ffb347')
      }
      if (result.run.ended) finishRun(result.run, meta)
    },
    [finishRun, flash, hasRpc, meta, persist, pushPopup, run],
  )

  const onNext = useCallback(() => {
    const result = rotateCoin(run)
    if (result.error) {
      flash(result.error)
      return
    }
    persist(meta, result.run)
  }, [flash, meta, persist, run])

  const onBuyItem = useCallback(
    (id: ShopItemId) => {
      const result = buyShopItem(meta, run, id)
      if (result.error) {
        flash(result.error)
        return
      }
      persist(result.meta, result.run)
      flash('FLEX UNLOCKED')
      pushPopup('FLEX!', '#f0c14a')
      if (result.run.ended) finishRun(result.run, result.meta)
    },
    [finishRun, flash, meta, persist, pushPopup, run],
  )

  const onPawn = useCallback(
    (id: LifestyleId) => {
      const result = pawnLifestyle(meta, run, id)
      if (result.error) {
        flash(result.error)
        return
      }
      persist(result.meta, result.run)
      flash('PAWNED')
    },
    [flash, meta, persist, run],
  )

  const startFresh = useCallback(
    (wallet: number, nextMeta: MetaState) => {
      const nextRun = createRun(wallet)
      const synced = { ...nextMeta, tradingWallet: wallet }
      setMeta(synced)
      setRun(nextRun)
      saveMeta(synced)
      setReport(null)
      setPopups([])
      setShopOpen(false)
    },
    [],
  )

  const onPawnAndResume = useCallback(
    (id: LifestyleId) => {
      const result = pawnLifestyle(meta, run, id)
      if (result.error) {
        flash(result.error)
        return
      }
      if (result.run.wallet >= 0.05) {
        startFresh(result.run.wallet, result.meta)
        return
      }
      persist(result.meta, result.run)
      flash('PAWNED')
    },
    [flash, meta, persist, run, startFresh],
  )

  const onRunItBack = useCallback(() => {
    if (run.wallet < 0.05 && meta.lifestyle.length === 0) {
      const paid = wendysPaycheck(meta)
      startFresh(1, paid.meta)
      return
    }
    if (run.wallet < 0.05) {
      setReport(null)
      setShopOpen(true)
      return
    }
    startFresh(run.wallet, meta)
  }, [meta, run.wallet, startFresh])

  const onWendys = useCallback(() => {
    const paid = wendysPaycheck(meta)
    startFresh(1, paid.meta)
  }, [meta, startFresh])

  const roomVm: RoomViewModel = useMemo(
    () => ({
      roomTier: meta.roomTier,
      lifestyle: meta.lifestyle,
      tools: meta.tools,
      mood: run.mood,
      popups,
      holding: Boolean(run.position),
      coinTicker: run.coin.ticker,
      wallet: run.wallet,
      timerLabel: fmtTimer(run.remainingMs),
    }),
    [meta.lifestyle, meta.roomTier, meta.tools, popups, run],
  )

  return {
    meta,
    run,
    report,
    shopOpen,
    toast,
    roomVm,
    safeNetWorth: lifestyleValue(meta.lifestyle),
    multiple: unrealizedMultiple(run),
    setShopOpen,
    onBuy,
    onSell,
    onNext,
    onBuyItem,
    onPawn,
    onPawnAndResume,
    onRunItBack,
    onWendys,
    closeReport: () => setReport(null),
  }
}
