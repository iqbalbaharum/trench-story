import { ChartCanvas } from './components/ChartCanvas'
import { FlexShop } from './components/FlexShop'
import { PnlModal } from './components/PnlModal'
import { downloadPnlPng, shareText } from './canvas/pnlCard'
import { RoomCanvas } from './components/RoomCanvas'
import { isHighRiskDd } from './game/simulation'
import { fmtMc, fmtPct, fmtSol, fmtTimer } from './game/format'
import { markToMarket } from './game/engine'
import { useGame } from './hooks/useGame'

export default function App() {
  const game = useGame()
  const { meta, run, report } = game
  const change = (run.coin.mult - 1) * 100
  const radar = meta.tools.includes('radar')
  const highRisk = isHighRiskDd(run.coin)
  const bag = markToMarket(run)
  const holding = Boolean(run.position)

  return (
    <div className="flex h-[100dvh] w-full items-stretch justify-center bg-[#070b14]">
      <div className="relative flex h-full w-full max-w-[480px] flex-col overflow-hidden bg-[#10182c] shadow-[0_0_0_2px_#1a2744]">
        <section className="relative h-[42%] min-h-[196px] shrink-0 overflow-hidden border-b-4 border-[#0b1220] bg-[#10182c]">
          <RoomCanvas vm={game.roomVm} />
        </section>

        <section className="scanlines flex min-h-0 flex-1 flex-col gap-1 overflow-hidden bg-[#1a2744] p-1.5">
          <div className="bevel grid grid-cols-4 gap-1 bg-[#d7ecff] px-2 py-1 text-[#1a2744]">
            <Hud label="Wallet" value={`${fmtSol(run.wallet)}`} />
            <Hud label="Safe" value={`${fmtSol(game.safeNetWorth)}`} />
            <Hud label="Time" value={fmtTimer(run.remainingMs)} alert={run.remainingMs < 15000} />
            <button
              type="button"
              className="bevel-btn bg-[#f0c14a] px-1 py-1 text-base leading-none text-[#10182c]"
              onClick={() => game.setShopOpen(true)}
            >
              Flex Shop
            </button>
          </div>

          {run.coin.warning ? (
            <div className="bevel bg-[#f0c14a] px-2 py-1 text-center text-lg text-[#10182c]">
              {run.coin.warning}
            </div>
          ) : null}

          <div className="bevel bg-[#243656] p-1.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="pixel-font text-[12px] text-[#f0c14a]">{run.coin.ticker}</div>
                <div className="text-lg text-[#9bb0d3]">{run.coin.name}</div>
              </div>
              <div className="text-right">
                <div className="text-2xl text-[#e8eefc]">{fmtMc(run.coin.mult, run.coin.startMc)}</div>
                <div className={change >= 0 ? 'text-xl text-[#5dffb0]' : 'text-xl text-[#ff5d73]'}>
                  {fmtPct(change)}
                </div>
              </div>
            </div>
            <div className="mt-1">
              <ChartCanvas coin={run.coin} position={run.position} />
            </div>
            {run.position ? (
              <div className="mt-1 flex justify-between text-lg text-[#9bb0d3]">
                <span>
                  Bag {fmtSol(bag)} SOL · {game.multiple.toFixed(2)}x
                </span>
                <span>In {fmtSol(run.position.solCost)}</span>
              </div>
            ) : (
              <div className="mt-1 text-lg text-[#9bb0d3]">Flat · one bag at a time</div>
            )}
          </div>

          <div className="grid grid-cols-3 gap-1">
            <Clue
              label="Top 10 %"
              value={`${run.coin.top10}%`}
              danger={radar && run.coin.top10 >= 40}
            />
            <Clue
              label="Dev Tag"
              value={run.coin.devTag}
              danger={
                radar && (run.coin.devTag === 'Bundled' || run.coin.devTag === '3 Prior Rugs')
              }
            />
            <Clue
              label="Hype"
              value={run.coin.hype}
              danger={radar && (run.coin.hype === 'Dead' || highRisk)}
            />
          </div>

          <div className="mt-auto grid grid-cols-2 gap-1.5">
            <TradeBtn
              label="Buy 0.5 SOL"
              tone="buy"
              disabled={holding || run.wallet < 0.05 || run.ended}
              onClick={() => game.onBuy(false)}
            />
            <TradeBtn
              label="Buy All-In"
              tone="buy"
              disabled={holding || run.wallet < 0.05 || run.ended}
              onClick={() => game.onBuy(true)}
            />
            <TradeBtn
              label="Sell 50%"
              tone="sell"
              disabled={!holding || run.ended}
              onClick={() => game.onSell(0.5)}
            />
            <TradeBtn
              label="Sell 100%"
              tone="sell"
              disabled={!holding || run.ended}
              onClick={() => game.onSell(1)}
            />
          </div>
          <button
            type="button"
            disabled={holding || run.ended}
            className="bevel-btn bg-[#d7ecff] py-2 text-xl text-[#1a2744] disabled:opacity-40"
            onClick={game.onNext}
          >
            Next Coin
          </button>
        </section>

        {game.toast ? (
          <div className="pointer-events-none absolute left-1/2 top-[48%] z-20 -translate-x-1/2 bg-[#10182c] px-3 py-1 text-xl text-[#f0c14a]">
            {game.toast}
          </div>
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
      <div className="text-sm text-[#4a6288]">{label}</div>
      <div className={`text-xl ${alert ? 'text-[#8a2438]' : 'text-[#1a2744]'}`}>{value}</div>
    </div>
  )
}

function Clue({
  label,
  value,
  danger,
}: {
  label: string
  value: string
  danger: boolean
}) {
  return (
    <div className={`bevel px-2 py-1 ${danger ? 'bg-[#8a2438]' : 'bg-[#243656]'}`}>
      <div className="text-sm text-[#9bb0d3]">{label}</div>
      <div className={`text-lg ${danger ? 'text-[#ffd0d6]' : 'text-[#e8eefc]'}`}>{value}</div>
    </div>
  )
}

function TradeBtn({
  label,
  tone,
  disabled,
  onClick,
}: {
  label: string
  tone: 'buy' | 'sell'
  disabled: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      className={`bevel-btn py-2.5 text-xl text-white disabled:opacity-40 ${
        tone === 'buy' ? 'bg-[#2a6a34]' : 'bg-[#8a2438]'
      }`}
    >
      {label}
    </button>
  )
}
