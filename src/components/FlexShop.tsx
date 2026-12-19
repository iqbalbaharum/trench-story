import { pawnValue, SHOP_ITEMS } from '../data/shop'
import { fmtSol } from '../game/format'
import type { LifestyleId, MetaState, ShopItemId } from '../types'

export function FlexShop({
  open,
  meta,
  wallet,
  onClose,
  onBuy,
  onPawn,
}: {
  open: boolean
  meta: MetaState
  wallet: number
  onClose: () => void
  onBuy: (id: ShopItemId) => void
  onPawn: (id: LifestyleId) => void
}) {
  if (!open) return null
  const lifestyle = SHOP_ITEMS.filter((item) => item.kind === 'lifestyle')
  const tools = SHOP_ITEMS.filter((item) => item.kind === 'tool')

  return (
    <div className="absolute inset-0 z-50 flex items-stretch justify-center bg-black/60 p-2 sm:items-center">
      <div className="bevel flex max-h-full w-full max-w-[720px] flex-col overflow-hidden bg-[#1c2b48] p-3">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="pixel-font text-[11px] text-[#f0c14a]">FLEX & GEAR VENDING</h2>
          <button
            type="button"
            aria-label="Close shop"
            className="bevel-btn bg-[#8a2438] px-3 py-1 text-lg text-white"
            onClick={onClose}
          >
            X
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
        <p className="mb-3 text-lg text-[#9bb0d3]">
          Wallet {fmtSol(wallet)} SOL · Safe assets shrug off rugs
        </p>

        <h3 className="pixel-font mb-2 text-[9px] text-[#5dffb0]">LIFESTYLE FLEX</h3>
        <div className="mb-3 grid gap-2">
          {lifestyle.map((item) => {
            const owned = meta.lifestyle.includes(item.id as LifestyleId)
            return (
              <div key={item.id} className="bevel bg-[#243656] p-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xl text-[#e8eefc]">{item.name}</div>
                    <div className="text-base text-[#9bb0d3]">{item.blurb}</div>
                  </div>
                  <div className="text-xl text-[#f0c14a]">{item.price} SOL</div>
                </div>
                <div className="mt-2 flex gap-2">
                  <button
                    type="button"
                    disabled={owned || wallet < item.price}
                    className="bevel-btn flex-1 bg-[#3d6cb3] py-2 text-lg text-white disabled:opacity-40"
                    onClick={() => onBuy(item.id)}
                  >
                    {owned ? 'Owned' : 'Buy'}
                  </button>
                  {owned ? (
                    <button
                      type="button"
                      className="bevel-btn flex-1 bg-[#8a2438] py-2 text-lg text-white"
                      onClick={() => onPawn(item.id as LifestyleId)}
                    >
                      Pawn {fmtSol(pawnValue(item.id as LifestyleId))}
                    </button>
                  ) : null}
                </div>
              </div>
            )
          })}
        </div>

        <h3 className="pixel-font mb-2 text-[9px] text-[#7ec8ff]">TRENCHER TOOLS</h3>
        <div className="mb-3 grid gap-2">
          {tools.map((item) => {
            const owned = meta.tools.includes(item.id as MetaState['tools'][number])
            return (
              <div key={item.id} className="bevel bg-[#243656] p-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xl text-[#e8eefc]">{item.name}</div>
                    <div className="text-base text-[#9bb0d3]">{item.blurb}</div>
                  </div>
                  <div className="text-xl text-[#f0c14a]">{item.price} SOL</div>
                </div>
                <button
                  type="button"
                  disabled={owned || wallet < item.price}
                  className="bevel-btn mt-2 w-full bg-[#2a6a34] py-2 text-lg text-white disabled:opacity-40"
                  onClick={() => onBuy(item.id)}
                >
                  {owned ? 'Unlocked' : 'Unlock'}
                </button>
              </div>
            )
          })}
        </div>

        <h3 className="pixel-font mb-2 text-[9px] text-[#ffb347]">PAWN DESK</h3>
        <p className="text-lg text-[#9bb0d3]">
          Lifestyle items pawn back at 70% value. Room tier drops if you sell the lease.
        </p>
        </div>
      </div>
    </div>
  )
}
