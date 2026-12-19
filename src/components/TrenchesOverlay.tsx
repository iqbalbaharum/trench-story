import type { ReactNode } from 'react'

export function TrenchesOverlay({
  open,
  onExit,
  children,
}: {
  open: boolean
  onExit: () => void
  children: ReactNode
}) {
  if (!open) return null
  return (
    <div className="absolute inset-0 z-30 flex flex-col bg-[#070b14]">
      <div className="bevel flex shrink-0 items-center justify-between bg-[#d7ecff] px-2 py-1 text-[#1a2744]">
        <button
          type="button"
          className="bevel-btn bg-[#f0c14a] px-3 py-1 text-lg text-[#10182c]"
          onClick={onExit}
        >
          ← Room
        </button>
        <div className="pixel-font text-[10px] sm:text-[12px]">TRENCHES</div>
        <button
          type="button"
          aria-label="Exit trenches"
          className="bevel-btn bg-[#8a2438] px-3 py-1 text-lg text-white"
          onClick={onExit}
        >
          X
        </button>
      </div>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
    </div>
  )
}
