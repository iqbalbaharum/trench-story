import { fmtMcValue, fmtSignedSol, fmtSol } from '../game/format'
import type { LiveCoin, Position } from '../types'

export function ActivePositionBar({
  coin,
  position,
  bag,
  multiple,
  pnl,
  onOpen,
}: {
  coin: LiveCoin
  position: Position
  bag: number
  multiple: number
  pnl: number
  onOpen: () => void
}) {
  return (
    <button
      type="button"
      className="flex w-full items-center justify-between gap-2 border-t-2 border-[#0b1220] bg-[#16202c] px-2 py-1.5 text-left"
      onClick={onOpen}
    >
      <div>
        <div className="text-lg text-[#f0c14a]">
          BAG {position.ticker} · {fmtMcValue(coin.mc)}
        </div>
        <div className="text-sm text-[#8aa0b8]">
          In {fmtSol(position.solCost)} · Now {fmtSol(bag)} · {multiple.toFixed(2)}x
        </div>
      </div>
      <div className={`text-xl ${pnl >= 0 ? 'text-[#5dffb0]' : 'text-[#ff5d73]'}`}>
        {fmtSignedSol(pnl)} SOL
      </div>
    </button>
  )
}
