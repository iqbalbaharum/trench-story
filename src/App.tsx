import { useEffect } from 'react'
import { ActivePositionBar } from './components/ActivePositionBar'
import { DialogueBox } from './components/DialogueBox'
import { FlexShop } from './components/FlexShop'
import { GameMenu } from './components/GameMenu'
import { PnlModal } from './components/PnlModal'
import { RoomCanvas } from './components/RoomCanvas'
import { StartMenu } from './components/StartMenu'
import { TradePanel } from './components/TradePanel'
import { TrenchesBoard } from './components/TrenchesBoard'
import { TrenchesOverlay } from './components/TrenchesOverlay'
import { downloadPnlPng, shareText } from './canvas/pnlCard'
import { ROOM_NAMES } from './data/shop'
import { STORY_EVENTS } from './data/story'
import { fmtSignedSol, fmtSol, fmtTimer } from './game/format'
import { useGame } from './hooks/useGame'

export default function App() {
  const game = useGame()
  const { meta, run, report } = game
  const { dialogue, menuOpen, shopOpen, tradeOpen, trenchesOpen, setMenuOpen, setShopOpen, setTradeOpen, setTrenchesOpen } =
    game

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      if (dialogue) return
      if (menuOpen) {
        setMenuOpen(false)
        return
      }
      if (shopOpen) {
        setShopOpen(false)
        return
      }
      if (trenchesOpen) {
        if (tradeOpen) {
          setTradeOpen(false)
          return
        }
        setTrenchesOpen(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [dialogue, menuOpen, setMenuOpen, setShopOpen, setTradeOpen, setTrenchesOpen, shopOpen, tradeOpen, trenchesOpen])

  if (game.screen === 'title') {
    return (
      <StartMenu
        hasSave={meta.hasSave}
        savedHandle={meta.handle}
        onStart={game.onStartNew}
        onContinue={game.onContinue}
      />
    )
  }

  const holding = Boolean(run.position)
  const pnlLabel = holding ? `${fmtSignedSol(game.pnl)} SOL` : null

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070b14] text-[#e8eefc]">
      <header className="bevel z-20 shrink-0 bg-[#d7ecff] px-2 py-1 text-[#1a2744]">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="pixel-font truncate text-[8px] sm:text-[10px]">
              TIER {meta.roomTier} · {ROOM_NAMES[meta.roomTier].toUpperCase()}
            </div>
            <div className="truncate text-sm sm:text-base">
              DAY {meta.careerDay} · {meta.handle}
            </div>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <Hud label="SOL" value={fmtSol(run.wallet)} />
            <Hud
              label="PnL"
              value={holding ? fmtSignedSol(game.pnl) : '0.00'}
              alert={holding && game.pnl < 0}
              hot={holding && game.pnl > 0}
            />
            <Hud label="Net" value={fmtSol(run.wallet + game.safeNetWorth)} />
            <Hud label="Time" value={fmtTimer(run.remainingMs)} alert={run.remainingMs < 15000} />
          </div>
          <button
            type="button"
            className="bevel-btn shrink-0 bg-[#f0c14a] px-2 py-1 text-base text-[#10182c] sm:px-3 sm:text-lg"
            onClick={() => game.setMenuOpen(true)}
          >
            Menu
          </button>
        </div>
        <div className="mt-1 grid grid-cols-4 gap-2 sm:hidden">
          <Hud label="SOL" value={fmtSol(run.wallet)} />
          <Hud
            label="PnL"
            value={holding ? fmtSignedSol(game.pnl) : '0.00'}
            alert={holding && game.pnl < 0}
            hot={holding && game.pnl > 0}
          />
          <Hud label="Net" value={fmtSol(run.wallet + game.safeNetWorth)} />
          <Hud label="Time" value={fmtTimer(run.remainingMs)} alert={run.remainingMs < 15000} />
        </div>
      </header>

      <main className="relative min-h-0 flex-1">
        <RoomCanvas
          vm={game.roomVm}
          interactive={!game.dialogue && !game.shopOpen && !game.menuOpen && !report}
          pnlLabel={pnlLabel}
          pnlUp={game.pnl >= 0}
          onOpenPc={() => game.setTrenchesOpen(true)}
          onOpenShop={() => game.setShopOpen(true)}
        />
      </main>

      {game.toast ? (
        <div className="pointer-events-none absolute left-1/2 top-[42%] z-20 -translate-x-1/2 bg-[#10182c] px-3 py-1 text-xl text-[#f0c14a]">
          {game.toast}
        </div>
      ) : null}

      <TrenchesOverlay
        open={game.trenchesOpen}
        onExit={() => {
          game.setTradeOpen(false)
          game.setTrenchesOpen(false)
        }}
      >
        {game.tradeOpen && game.selected ? (
          <TradePanel
            coin={game.selected}
            position={run.position}
            bag={game.bag}
            multiple={game.multiple}
            pnl={game.pnl}
            radar={meta.tools.includes('radar')}
            wallet={run.wallet}
            ended={run.ended}
            onBack={() => game.setTradeOpen(false)}
            onBuy={game.onBuy}
            onSell={game.onSell}
          />
        ) : (
          <TrenchesBoard
            coins={run.coins}
            selectedId={run.selectedId}
            heldId={run.position?.coinId ?? null}
            radar={meta.tools.includes('radar')}
            mobileTab={game.mobileTab}
            onTab={game.setMobileTab}
            onSelect={game.onSelect}
            onQuickBuy={game.onQuickBuy}
            canBuy={!run.position && run.wallet >= 0.05 && !run.ended}
          />
        )}
        {run.position && game.held ? (
          <ActivePositionBar
            coin={game.held}
            position={run.position}
            bag={game.bag}
            multiple={game.multiple}
            pnl={game.pnl}
            onOpen={() => {
              game.onSelect(run.position!.coinId)
            }}
          />
        ) : null}
      </TrenchesOverlay>

      {game.dialogue ? (
        <DialogueBox
          beat={game.dialogue[game.dialogueIndex]!}
          index={game.dialogueIndex}
          total={game.dialogue.length}
          title={game.storyId ? STORY_EVENTS[game.storyId].title : 'BASEMENT BRIEFING'}
          onNext={game.advanceDialogue}
          onSkip={game.skipDialogue}
        />
      ) : null}

      <FlexShop
        open={game.shopOpen}
        meta={meta}
        wallet={run.wallet}
        onClose={() => game.setShopOpen(false)}
        onBuy={game.onBuyItem}
        onPawn={game.onPawn}
      />

      <GameMenu
        open={game.menuOpen}
        hasReport={Boolean(report)}
        onResume={() => game.setMenuOpen(false)}
        onNewGame={game.onNewGameFromMenu}
        onQuit={game.onQuitToTitle}
        onReport={() => game.setMenuOpen(false)}
      />

      {report ? (
        <PnlModal
          report={report}
          canPawn={meta.lifestyle.length > 0}
          onDownload={() => downloadPnlPng(report)}
          onShare={() => {
            const text = shareText(report, window.location.href)
            window.open(
              `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`,
              '_blank',
              'noopener,noreferrer',
            )
          }}
          onShop={() => game.setShopOpen(true)}
          onRunItBack={game.onRunItBack}
          onWendys={game.onWendys}
          onPawn={game.onPawnAndResume}
        />
      ) : null}
    </div>
  )
}

function Hud({
  label,
  value,
  alert,
  hot,
}: {
  label: string
  value: string
  alert?: boolean
  hot?: boolean
}) {
  return (
    <div className="leading-none">
      <div className="text-xs text-[#4a6288] sm:text-sm">{label}</div>
      <div
        className={`text-base sm:text-lg ${
          alert ? 'text-[#8a2438]' : hot ? 'text-[#1a6a44]' : 'text-[#1a2744]'
        }`}
      >
        {value}
      </div>
    </div>
  )
}
