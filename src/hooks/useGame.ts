import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { lifestyleValue } from '../data/shop'
import { INTRO_BEATS, STORY_EVENTS } from '../data/story'
import {
  QUICK_BUY,
  applyMarketTick,
  applyTimer,
  buildReport,
  buy,
  buyShopItem,
  careerGoals,
  createRun,
  heldCoin,
  markEvent,
  nextGoal,
  pawnLifestyle,
  selectCoin,
  selectedCoin,
  sell,
  syncMetaWallet,
  unrealizedMultiple,
  unrealizedPnl,
  wendysPaycheck,
} from '../game/engine'
import { clampHandle, fmtSignedSol, fmtTimer } from '../game/format'
import { clearCareer, DEFAULT_META, loadMeta, saveMeta } from '../game/storage'
import type {
  DialogueBeat,
  FloatingPopup,
  LifestyleId,
  MetaState,
  PnlReport,
  RoomViewModel,
  RunState,
  Screen,
  ShopItemId,
  StoryEventId,
  TrenchColumn,
} from '../types'

let popupSeq = 1

function makePopup(text: string, color: string): FloatingPopup {
  return {
    id: popupSeq++,
    text,
    x: 330 + Math.random() * 40,
    y: 210 + Math.random() * 14,
    life: 28,
    color,
  }
}

function idleRun(): RunState {
  return createRun(1)
}

export function useGame() {
  const [meta, setMeta] = useState<MetaState>(() => loadMeta())
  const [run, setRun] = useState<RunState>(() => idleRun())
  const [screen, setScreen] = useState<Screen>('title')
  const [popups, setPopups] = useState<FloatingPopup[]>([])
  const [shopOpen, setShopOpen] = useState(false)
  const [trenchesOpen, setTrenchesOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [report, setReport] = useState<PnlReport | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [tradeOpen, setTradeOpen] = useState(false)
  const [mobileTab, setMobileTab] = useState<TrenchColumn>('new')
  const [dialogue, setDialogue] = useState<DialogueBeat[] | null>(null)
  const [dialogueIndex, setDialogueIndex] = useState(0)
  const [storyId, setStoryId] = useState<StoryEventId | null>(null)
  const metaRef = useRef(meta)
  const runRef = useRef(run)
  const screenRef = useRef(screen)
  const pausedRef = useRef(false)

  useEffect(() => {
    metaRef.current = meta
    runRef.current = run
    screenRef.current = screen
    pausedRef.current = Boolean(dialogue) || shopOpen || menuOpen || Boolean(report)
  }, [dialogue, menuOpen, meta, report, run, screen, shopOpen])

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

  const openStory = useCallback((id: StoryEventId, nextMeta: MetaState) => {
    if (nextMeta.seenEvents.includes(id)) return nextMeta
    const marked = markEvent(nextMeta, id)
    setStoryId(id)
    setDialogue(STORY_EVENTS[id].beats)
    setDialogueIndex(0)
    return marked
  }, [])

  const finishRun = useCallback((nextRun: RunState, nextMeta: MetaState) => {
    const pnl = buildReport(nextMeta, nextRun)
    const synced = {
      ...syncMetaWallet(nextMeta, nextRun, pnl),
      careerDay: nextMeta.careerDay + 1,
    }
    setMeta(synced)
    setRun(nextRun)
    saveMeta(synced)
    setReport(pnl)
    setShopOpen(false)
    setTradeOpen(false)
    setTrenchesOpen(false)
    setMenuOpen(false)
  }, [])

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (screenRef.current !== 'play') return
      if (pausedRef.current) return
      const current = runRef.current
      if (current.ended) return
      const now = Date.now()
      let next = applyTimer(current, now)
      if (now - current.lastTickAt >= 1000) {
        next = applyMarketTick(next, metaRef.current.tools.includes('alpha'), now)
        const held = heldCoin(next)
        const prevHeld = heldCoin(current)
        if (held?.rugged && prevHeld && !prevHeld.rugged && current.position) {
          pushPopup('RUGGED!', '#ff5d73')
          const marked = openStory('firstRug', metaRef.current)
          if (marked !== metaRef.current) {
            setMeta(marked)
            saveMeta(marked)
          }
        } else if (held?.banner === 'MIGRATED!' && current.position) {
          pushPopup('10x?', '#f0c14a')
        }
      }
      if (next.speech && current.speech && next.speech.life <= 0) {
        next = { ...next, speech: null }
      }
      if (next.ended && !current.ended) {
        finishRun(next, metaRef.current)
        return
      }
      setRun(next)
    }, 100)
    return () => window.clearInterval(timer)
  }, [finishRun, openStory, pushPopup])

  useEffect(() => {
    const anim = window.setInterval(() => {
      setPopups((prev) =>
        prev
          .map((popup) => ({ ...popup, y: popup.y - 1.1, life: popup.life - 1 }))
          .filter((popup) => popup.life > 0),
      )
      setRun((current) => {
        if (!current.speech) return current
        const life = current.speech.life - 1
        return { ...current, speech: life > 0 ? { ...current.speech, life } : null }
      })
    }, 50)
    return () => window.clearInterval(anim)
  }, [])

  const hasRpc = meta.tools.includes('rpc')

  const beginCareer = useCallback((nextMeta: MetaState, playIntro: boolean) => {
    const wallet = nextMeta.tradingWallet >= 0.05 ? nextMeta.tradingWallet : 1
    const nextRun = createRun(wallet)
    const synced = { ...nextMeta, tradingWallet: wallet, hasSave: true }
    setMeta(synced)
    setRun(nextRun)
    saveMeta(synced)
    setReport(null)
    setPopups([])
    setShopOpen(false)
    setTradeOpen(false)
    setTrenchesOpen(false)
    setMenuOpen(false)
    setStoryId(null)
    if (playIntro) {
      setScreen('intro')
      setDialogue(INTRO_BEATS)
      setDialogueIndex(0)
    } else {
      setScreen('play')
      setDialogue(null)
    }
  }, [])

  const onStartNew = useCallback(
    (handle: string) => {
      clearCareer()
      const next: MetaState = {
        ...DEFAULT_META,
        handle: clampHandle(handle),
        hasSave: true,
      }
      beginCareer(next, true)
    },
    [beginCareer],
  )

  const onContinue = useCallback(() => {
    const saved = loadMeta()
    beginCareer(saved, !saved.introSeen)
  }, [beginCareer])

  const advanceDialogue = useCallback(() => {
    if (!dialogue) return
    if (dialogueIndex + 1 < dialogue.length) {
      setDialogueIndex((value) => value + 1)
      return
    }
    if (screen === 'intro') {
      const nextMeta = { ...meta, introSeen: true, hasSave: true }
      setMeta(nextMeta)
      saveMeta(nextMeta)
      setScreen('play')
      setRun(createRun(nextMeta.tradingWallet >= 0.05 ? nextMeta.tradingWallet : 1))
    }
    setDialogue(null)
    setStoryId(null)
  }, [dialogue, dialogueIndex, meta, screen])

  const skipDialogue = useCallback(() => {
    if (screen === 'intro') {
      const nextMeta = { ...meta, introSeen: true, hasSave: true }
      setMeta(nextMeta)
      saveMeta(nextMeta)
      setScreen('play')
      setRun(createRun(nextMeta.tradingWallet >= 0.05 ? nextMeta.tradingWallet : 1))
    }
    setDialogue(null)
    setStoryId(null)
  }, [meta, screen])

  const onSelect = useCallback((coinId: string) => {
    setRun((current) => selectCoin(current, coinId))
    setTradeOpen(true)
  }, [])

  const onQuickBuy = useCallback(
    (coinId: string) => {
      const result = buy(run, coinId, Math.min(QUICK_BUY, run.wallet), hasRpc, Date.now())
      if (result.error) {
        flash(result.error)
        return
      }
      persist(meta, result.run)
      pushPopup('APE', '#7ec8ff')
      setTradeOpen(true)
    },
    [flash, hasRpc, meta, persist, pushPopup, run],
  )

  const onBuy = useCallback(
    (amount: number | 'max') => {
      const coin = selectedCoin(run)
      if (!coin) return
      const spend = amount === 'max' ? run.wallet : Math.min(amount, run.wallet)
      const result = buy(run, coin.id, spend, hasRpc, Date.now())
      if (result.error) {
        flash(result.error)
        return
      }
      persist(meta, result.run)
      pushPopup(amount === 'max' ? 'ALL IN' : 'APE', '#7ec8ff')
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
      if (result.run.coins.find((coin) => coin.id === run.position?.coinId)?.rugged || result.pnl < -0.2) {
        pushPopup('RUGGED!', '#ff5d73')
        const marked = openStory('firstRug', meta)
        if (marked !== meta) {
          setMeta(syncMetaWallet(marked, result.run))
          saveMeta(syncMetaWallet(marked, result.run))
        }
      } else if (result.pnl > 0) {
        const held = run.position
        const coin = held ? run.coins.find((entry) => entry.id === held.coinId) : null
        const mult = held && coin ? coin.mult / held.entryMult : 1
        pushPopup(mult >= 3 ? `${mult.toFixed(1)}x!` : `${fmtSignedSol(result.pnl)} SOL`, '#5dffb0')
        if (mult >= 2) {
          pushPopup('NICE!', '#f0c14a')
          const marked = openStory('first2x', meta)
          if (marked !== meta) {
            setMeta(syncMetaWallet(marked, result.run))
            saveMeta(syncMetaWallet(marked, result.run))
          }
        }
      } else {
        pushPopup(fmtSignedSol(result.pnl), '#ffb347')
      }
      if (result.run.ended) finishRun(result.run, meta)
    },
    [finishRun, flash, hasRpc, meta, openStory, persist, pushPopup, run],
  )

  const onBuyItem = useCallback(
    (id: ShopItemId) => {
      const result = buyShopItem(meta, run, id)
      if (result.error) {
        flash(result.error)
        return
      }
      let nextMeta = result.meta
      persist(nextMeta, result.run)
      flash('FLEX UNLOCKED')
      pushPopup('FLEX!', '#f0c14a')
      setShopOpen(false)
      if (id === 'matcha' || id === 'rolex') nextMeta = openStory('firstFlex', nextMeta)
      if (id === 'studio') {
        nextMeta = openStory('studio', nextMeta)
        setRun((current) => ({ ...current, speech: { text: 'MOM I MADE IT', life: 40 } }))
      }
      if (id === 'lambo') nextMeta = openStory('lambo', nextMeta)
      if (id === 'penthouse') nextMeta = openStory('penthouse', nextMeta)
      if (id === 'jet') nextMeta = openStory('jet', nextMeta)
      if (nextMeta !== result.meta) {
        setMeta(nextMeta)
        saveMeta(nextMeta)
      }
      if (result.run.ended) finishRun(result.run, nextMeta)
    },
    [finishRun, flash, meta, openStory, persist, pushPopup, run],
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

  const startFresh = useCallback((wallet: number, nextMeta: MetaState) => {
    const nextRun = createRun(wallet)
    const synced = { ...nextMeta, tradingWallet: wallet, hasSave: true }
    setMeta(synced)
    setRun(nextRun)
    saveMeta(synced)
    setReport(null)
    setPopups([])
    setShopOpen(false)
    setTradeOpen(false)
    setTrenchesOpen(false)
    setMenuOpen(false)
    setScreen('play')
  }, [])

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
      const marked = openStory('wendys', paid.meta)
      startFresh(1, marked)
      return
    }
    if (run.wallet < 0.05) {
      setReport(null)
      setShopOpen(true)
      return
    }
    startFresh(run.wallet, meta)
  }, [meta, openStory, run.wallet, startFresh])

  const onWendys = useCallback(() => {
    const paid = wendysPaycheck(meta)
    const marked = openStory('wendys', paid.meta)
    startFresh(1, marked)
  }, [meta, openStory, startFresh])

  const onQuitToTitle = useCallback(() => {
    const synced = syncMetaWallet(meta, run)
    setMeta(synced)
    saveMeta(synced)
    setShopOpen(false)
    setTradeOpen(false)
    setTrenchesOpen(false)
    setMenuOpen(false)
    setReport(null)
    setDialogue(null)
    setStoryId(null)
    setScreen('title')
  }, [meta, run])

  const onNewGameFromMenu = useCallback(() => {
    clearCareer()
    setMeta({ ...DEFAULT_META })
    setRun(idleRun())
    setReport(null)
    setPopups([])
    setShopOpen(false)
    setTradeOpen(false)
    setTrenchesOpen(false)
    setMenuOpen(false)
    setDialogue(null)
    setStoryId(null)
    setToast(null)
    setScreen('title')
  }, [])

  const selected = selectedCoin(run)
  const held = heldCoin(run)

  const roomVm: RoomViewModel = useMemo(
    () => ({
      roomTier: meta.roomTier,
      lifestyle: meta.lifestyle,
      tools: meta.tools,
      mood: run.mood,
      popups,
      speech: run.speech,
      holding: Boolean(run.position),
      coinTicker: held?.ticker ?? selected?.ticker ?? '',
      wallet: run.wallet,
      timerLabel: fmtTimer(run.remainingMs),
      dayLabel: `DAY ${meta.careerDay}`,
      handle: meta.handle,
    }),
    [held?.ticker, meta.careerDay, meta.handle, meta.lifestyle, meta.roomTier, meta.tools, popups, run, selected?.ticker],
  )

  return {
    meta,
    run,
    screen,
    report,
    shopOpen,
    trenchesOpen,
    menuOpen,
    toast,
    tradeOpen,
    mobileTab,
    dialogue,
    dialogueIndex,
    storyId,
    roomVm,
    selected,
    held,
    goals: careerGoals(meta),
    goal: nextGoal(meta),
    safeNetWorth: lifestyleValue(meta.lifestyle),
    multiple: unrealizedMultiple(run),
    pnl: unrealizedPnl(run),
    bag: run.position ? unrealizedPnl(run) + run.position.solCost : 0,
    setShopOpen,
    setTrenchesOpen,
    setMenuOpen,
    setTradeOpen,
    setMobileTab,
    onQuitToTitle,
    onNewGameFromMenu,
    onStartNew,
    onContinue,
    advanceDialogue,
    skipDialogue,
    onSelect,
    onQuickBuy,
    onBuy,
    onSell,
    onBuyItem,
    onPawn,
    onPawnAndResume,
    onRunItBack,
    onWendys,
    closeReport: () => setReport(null),
  }
}
