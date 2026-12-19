import { coinsIn } from '../game/trenches'
import { fmtAge, fmtFollowers, fmtMcValue, fmtVol } from '../game/format'
import type { LiveCoin, TrenchColumn } from '../types'
import { TokenAvatar } from './TokenAvatar'

const TABS: Array<{ id: TrenchColumn; label: string }> = [
  { id: 'new', label: 'New' },
  { id: 'bonded', label: 'Almost Bonded' },
  { id: 'migrated', label: 'Migrated' },
]

export function TrenchesBoard({
  coins,
  selectedId,
  heldId,
  radar,
  mobileTab,
  onTab,
  onSelect,
  onQuickBuy,
  canBuy,
}: {
  coins: LiveCoin[]
  selectedId: string | null
  heldId: string | null
  radar: boolean
  mobileTab: TrenchColumn
  onTab: (tab: TrenchColumn) => void
  onSelect: (id: string) => void
  onQuickBuy: (id: string) => void
  canBuy: boolean
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col bg-[#0b0f14]">
      <div className="flex border-b border-[#1c2430] md:hidden">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`flex-1 py-2 text-lg ${
              mobileTab === tab.id ? 'bg-[#16202c] text-[#5dffb0]' : 'text-[#8aa0b8]'
            }`}
            onClick={() => onTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div className="hidden min-h-0 flex-1 grid-cols-3 gap-px bg-[#1c2430] md:grid">
        {TABS.map((tab) => (
          <Column
            key={tab.id}
            title={tab.label}
            coins={coinsIn(coins, tab.id)}
            selectedId={selectedId}
            heldId={heldId}
            radar={radar}
            onSelect={onSelect}
            onQuickBuy={onQuickBuy}
            canBuy={canBuy}
          />
        ))}
      </div>
      <div className="min-h-0 flex-1 md:hidden">
        <Column
          title={TABS.find((tab) => tab.id === mobileTab)?.label ?? 'New'}
          coins={coinsIn(coins, mobileTab)}
          selectedId={selectedId}
          heldId={heldId}
          radar={radar}
          onSelect={onSelect}
          onQuickBuy={onQuickBuy}
          canBuy={canBuy}
        />
      </div>
    </div>
  )
}

function Column({
  title,
  coins,
  selectedId,
  heldId,
  radar,
  onSelect,
  onQuickBuy,
  canBuy,
}: {
  title: string
  coins: LiveCoin[]
  selectedId: string | null
  heldId: string | null
  radar: boolean
  onSelect: (id: string) => void
  onQuickBuy: (id: string) => void
  canBuy: boolean
}) {
  return (
    <div className="flex min-h-0 flex-col bg-[#0d1218]">
      <div className="hidden items-center justify-between border-b border-[#1c2430] px-2 py-1 md:flex">
        <div className="text-lg text-[#d7ecff]">{title}</div>
        <div className="text-sm text-[#6d8298]">{coins.length}</div>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        {coins.map((coin) => (
          <TokenRow
            key={coin.id}
            coin={coin}
            selected={coin.id === selectedId}
            held={coin.id === heldId}
            radar={radar}
            canBuy={canBuy && !coin.rugged}
            onSelect={() => onSelect(coin.id)}
            onQuickBuy={() => onQuickBuy(coin.id)}
          />
        ))}
      </div>
    </div>
  )
}

function badgeTone(value: number, dangerAt: number, radar: boolean): string {
  if (radar && value >= dangerAt) return 'text-[#ff5d73]'
  if (value >= dangerAt) return 'text-[#ffb347]'
  return 'text-[#5dffb0]'
}

function TokenRow({
  coin,
  selected,
  held,
  radar,
  canBuy,
  onSelect,
  onQuickBuy,
}: {
  coin: LiveCoin
  selected: boolean
  held: boolean
  radar: boolean
  canBuy: boolean
  onSelect: () => void
  onQuickBuy: () => void
}) {
  const change = (coin.mult - 1) * 100
  return (
    <div
      className={`border-b border-[#1a222c] px-2 py-1.5 ${
        coin.crashed ? 'bg-[#3a1218]' : selected ? 'bg-[#162433]' : 'bg-transparent'
      }`}
    >
      <button type="button" className="flex w-full items-start gap-2 text-left" onClick={onSelect}>
        <TokenAvatar ticker={coin.ticker} hue={coin.avatarHue} rugged={coin.rugged} />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <div className="min-w-0 text-lg text-[#f0c14a]">
              {coin.ticker}
              <div className="truncate text-sm text-[#8aa0b8]">{coin.name}</div>
            </div>
            <div className="shrink-0 text-right text-base text-[#d7ecff]">{fmtMcValue(coin.mc)}</div>
          </div>
          <div className="flex flex-wrap items-center gap-x-2 text-sm text-[#8aa0b8]">
            <span>{fmtAge(coin.ageSec)}</span>
            <span>V {fmtVol(coin.volume)}</span>
            <span>TX {coin.txCount}</span>
            <span className={change >= 0 ? 'text-[#5dffb0]' : 'text-[#ff5d73]'}>
              {change >= 0 ? '+' : ''}
              {change.toFixed(0)}%
            </span>
            {held ? <span className="text-[#f0c14a]">BAG</span> : null}
          </div>
          <div className="mt-0.5 flex flex-wrap gap-x-2 text-sm">
            <span className={badgeTone(coin.top10, 40, radar)}>Top10 {coin.top10}%</span>
            <span className={badgeTone(coin.devPct, 10, radar)}>Dev {coin.devPct}%</span>
            <span className={badgeTone(coin.bundlerPct, 16, radar)}>Bund {coin.bundlerPct}%</span>
            <span className="text-[#7ec8ff]">
              {coin.handle} {fmtFollowers(coin.xFollowers)}
            </span>
          </div>
          {coin.column !== 'migrated' ? (
            <div className="mt-1 h-1.5 w-full bg-[#1a222c]">
              <div
                className="h-full bg-[#5dffb0]"
                style={{ width: `${Math.max(4, coin.bondingPct)}%` }}
              />
            </div>
          ) : (
            <div className="mt-1 text-sm text-[#7ec8ff]">Migrated · Raydium live</div>
          )}
        </div>
      </button>
      <div className="mt-1 flex justify-end">
        <button
          type="button"
          disabled={!canBuy}
          className="bg-[#1f7a3a] px-3 py-0.5 text-base text-white disabled:opacity-35"
          onClick={onQuickBuy}
        >
          Buy
        </button>
      </div>
    </div>
  )
}
