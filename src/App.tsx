import { ActivePositionBar } from './components/ActivePositionBar'
import { DialogueBox } from './components/DialogueBox'
import { FlexShop } from './components/FlexShop'
import { PnlModal } from './components/PnlModal'
import { RoomCanvas } from './components/RoomCanvas'
import { StartMenu } from './components/StartMenu'
import { TradePanel } from './components/TradePanel'
import { TrenchesBoard } from './components/TrenchesBoard'
import { downloadPnlPng, shareText } from './canvas/pnlCard'
import { ROOM_NAMES } from './data/shop'
import { STORY_EVENTS } from './data/story'
import { fmtSol, fmtTimer } from './game/format'
import { useGame } from './hooks/useGame'

export default function App() {
  const game = useGame()
  const { meta, run, report } = game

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

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070b14] text-[#e8eefc]">
      <header className="bevel shrink-0 bg-[#d7ecff] px-2 py-1 text-[#1a2744]">
        <div className="flex items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="pixel-font truncate text-[9px] sm:text-[11px]">
              DAY {meta.careerDay} · {ROOM_NAMES[meta.roomTier].toUpperCase()}
            </div>
            <div className="truncate text-sm sm:text-lg">
              {meta.handle} · {game.goal.label}
              {game.goal.targetSol > 0 ? ` ${game.goal.targetSol}` : ''}
            </div>
          </div>
          <div className="hidden items-center gap-3 sm:flex">
            <Hud label="Wallet" value={fmtSol(run.wallet)} />
            <Hud label="Safe" value={fmtSol(game.safeNetWorth)} />
            <Hud label="Time" value={fmtTimer(run.remainingMs)} alert={run.remainingMs < 15000} />
          </div>
          <button
            type="button"
            className="bevel-btn shrink-0 bg-[#f0c14a] px-2 py-1 text-base text-[#10182c] sm:text-lg"
            onClick={() => game.setShopOpen(true)}
          >
            Flex Shop
          </button>
        </div>
        <div className="mt-1 grid grid-cols-3 gap-2 sm:hidden">
          <Hud label="Wallet" value={fmtSol(run.wallet)} />
          <Hud label="Safe" value={fmtSol(game.safeNetWorth)} />
          <Hud label="Time" value={fmtTimer(run.remainingMs)} alert={run.remainingMs < 15000} />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <section className="relative h-[28%] min-h-[148px] shrink-0 overflow-hidden border-b-4 border-[#0b1220] bg-[#3a4658] lg:h-auto lg:w-[46%] lg:border-b-0 lg:border-r-4">
          <RoomCanvas vm={game.roomVm} />
        </section>

        <section className="flex min-h-0 flex-1 flex-col">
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
        </section>
      </div>

      {game.toast ? (
        <div className="pointer-events-none absolute left-1/2 top-[42%] z-20 -translate-x-1/2 bg-[#10182c] px-3 py-1 text-xl text-[#f0c14a]">
          {game.toast}
        </div>
      ) : null}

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
}: {
  label: string
  value: string
  alert?: boolean
}) {
  return (
    <div className="leading-none">
      <div className="text-xs text-[#4a6288] sm:text-sm">{label}</div>
      <div className={`text-lg sm:text-xl ${alert ? 'text-[#8a2438]' : 'text-[#1a2744]'}`}>{value}</div>
    </div>
  )
}
