import { ChartCanvas } from './ChartCanvas'
import { TokenAvatar } from './TokenAvatar'
import { isHighRiskDd } from '../game/simulation'
import { fmtAge, fmtFollowers, fmtMcValue, fmtPct, fmtSol, fmtVol } from '../game/format'
import type { LiveCoin, Position } from '../types'

export function TradePanel({
  coin,
  position,
  bag,
  multiple,
  pnl,
  radar,
  wallet,
  ended,
  onBack,
  onBuy,
  onSell,
}: {
  coin: LiveCoin
  position: Position | null
  bag: number
  multiple: number
  pnl: number
  radar: boolean
  wallet: number
  ended: boolean
  onBack: () => void
  onBuy: (amount: number | 'max') => void
  onSell: (fraction: number) => void
}) {
  const holdingThis = position?.coinId === coin.id
  const holdingOther = Boolean(position) && !holdingThis
  const change = (coin.mult - 1) * 100
  const highRisk = isHighRiskDd(coin)

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#10182c]">
      <div className="flex min-h-0 flex-1 flex-col gap-1.5 overflow-y-auto p-2">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="bevel-btn bg-[#d7ecff] px-3 py-1 text-lg text-[#1a2744]"
          onClick={onBack}
        >
          Trenches
        </button>
        <div className="text-lg text-[#9bb0d3]">{coin.column === 'new' ? 'New' : coin.column === 'bonded' ? 'Almost Bonded' : 'Migrated'}</div>
      </div>

      {coin.warning ? (
        <div className="bevel bg-[#f0c14a] px-2 py-1 text-center text-lg text-[#10182c]">
          {coin.warning}
        </div>
      ) : null}

      <div className="bevel bg-[#243656] p-2">
        <div className="flex items-start gap-2">
          <TokenAvatar ticker={coin.ticker} hue={coin.avatarHue} rugged={coin.rugged} />
          <div className="min-w-0 flex-1">
            <div className="pixel-font text-[11px] text-[#f0c14a]">{coin.ticker}</div>
            <div className="text-lg text-[#9bb0d3]">
              {coin.name} · {fmtAge(coin.ageSec)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-2xl text-[#e8eefc]">{fmtMcValue(coin.mc)}</div>
            <div className={change >= 0 ? 'text-xl text-[#5dffb0]' : 'text-xl text-[#ff5d73]'}>
              {fmtPct(change)}
            </div>
          </div>
        </div>
        <div className="mt-1">
          <ChartCanvas coin={coin} position={position} />
        </div>
        <div className="mt-1 flex flex-wrap gap-x-3 text-base text-[#9bb0d3]">
          <span>V {fmtVol(coin.volume)}</span>
          <span>TX {coin.txCount}</span>
          <span>
            {coin.handle} {fmtFollowers(coin.xFollowers)}
          </span>
        </div>
        {holdingThis ? (
          <div className="mt-1 flex justify-between text-lg text-[#9bb0d3]">
            <span>
              Bag {fmtSol(bag)} SOL · {multiple.toFixed(2)}x
            </span>
            <span className={pnl >= 0 ? 'text-[#5dffb0]' : 'text-[#ff5d73]'}>
              {pnl >= 0 ? '+' : ''}
              {fmtSol(pnl)} SOL
            </span>
          </div>
        ) : (
          <div className="mt-1 text-lg text-[#9bb0d3]">
            {holdingOther ? 'Holding another bag' : 'Flat · one bag at a time'}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-1 sm:grid-cols-4">
        <Clue label="Top 10 %" value={`${coin.top10}%`} danger={radar && coin.top10 >= 40} />
        <Clue label="Dev %" value={`${coin.devPct}%`} danger={radar && coin.devPct >= 10} />
        <Clue
          label="Bundler %"
          value={`${coin.bundlerPct}%`}
          danger={radar && coin.bundlerPct >= 16}
        />
        <Clue label="Hype" value={coin.hype} danger={radar && (coin.hype === 'Dead' || highRisk)} />
      </div>
      <div className="hidden grid-cols-2 gap-1 sm:grid">
        <Clue label="Dev Tag" value={coin.devTag} danger={radar && (coin.devTag === 'Bundled' || coin.devTag === '3 Prior Rugs')} />
        <Clue
          label="Bonding"
          value={coin.migrated ? 'Migrated' : `${coin.bondingPct.toFixed(0)}%`}
          danger={false}
        />
      </div>

      </div>
      <div className="shrink-0 border-t-2 border-[#0b1220] p-2">
        <div className="grid grid-cols-4 gap-1">
          <TradeBtn label="0.25" tone="buy" disabled={Boolean(position) || wallet < 0.05 || ended || coin.rugged} onClick={() => onBuy(0.25)} />
          <TradeBtn label="0.5" tone="buy" disabled={Boolean(position) || wallet < 0.05 || ended || coin.rugged} onClick={() => onBuy(0.5)} />
          <TradeBtn label="1 SOL" tone="buy" disabled={Boolean(position) || wallet < 0.05 || ended || coin.rugged} onClick={() => onBuy(1)} />
          <TradeBtn label="Max" tone="buy" disabled={Boolean(position) || wallet < 0.05 || ended || coin.rugged} onClick={() => onBuy('max')} />
        </div>
        <div className="mt-1 grid grid-cols-3 gap-1">
          <TradeBtn label="Sell 25%" tone="sell" disabled={!holdingThis || ended} onClick={() => onSell(0.25)} />
          <TradeBtn label="Sell 50%" tone="sell" disabled={!holdingThis || ended} onClick={() => onSell(0.5)} />
          <TradeBtn label="Sell 100%" tone="sell" disabled={!holdingThis || ended} onClick={() => onSell(1)} />
        </div>
      </div>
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
      className={`bevel-btn py-2 text-lg text-white disabled:opacity-40 ${
        tone === 'buy' ? 'bg-[#2a6a34]' : 'bg-[#8a2438]'
      }`}
    >
      {label}
    </button>
  )
}
