import { useEffect, useRef } from 'react'
import { renderPnlCard } from '../canvas/pnlCard'
import { shopItem } from '../data/shop'
import { fmtPct, fmtSignedSol, fmtSol } from '../game/format'
import type { LifestyleId, PnlReport } from '../types'

export function PnlModal({
  report,
  canPawn,
  onDownload,
  onShare,
  onShop,
  onRunItBack,
  onWendys,
  onPawn,
}: {
  report: PnlReport
  canPawn: boolean
  onDownload: () => void
  onShare: () => void
  onShop: () => void
  onRunItBack: () => void
  onWendys: () => void
  onPawn: (id: LifestyleId) => void
}) {
  const preview = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = preview.current
    if (!canvas) return
    const card = renderPnlCard(report)
    canvas.width = card.width
    canvas.height = card.height
    const ctx = canvas.getContext('2d')
    ctx?.drawImage(card, 0, 0)
  }, [report])

  return (
    <div className="absolute inset-0 z-40 flex items-end bg-black/70 p-2 sm:items-center">
      <div className="bevel max-h-[96%] w-full overflow-y-auto bg-[#1c2b48] p-3">
        <div className="pixel-font text-[10px] text-[#f0c14a]">
          DAY {report.careerDay} REPORT
        </div>
        <div
          className={`mt-1 text-3xl ${report.roiPct >= 0 ? 'text-[#5dffb0]' : 'text-[#ff5d73]'}`}
        >
          {report.roast}
        </div>
        <div className="mt-2 grid grid-cols-2 gap-2 text-xl">
          <Stat label="Start" value={`${fmtSol(report.startingSol)} SOL`} />
          <Stat label="End" value={`${fmtSol(report.endingSol)} SOL`} />
          <Stat label="ROI" value={fmtPct(report.roiPct)} hot={report.roiPct >= 0} />
          <Stat label="Best" value={`${fmtSignedSol(report.bestTrade)} SOL`} hot />
          <Stat label="Worst rug" value={`${fmtSignedSol(report.worstRug)} SOL`} />
          <Stat label="Safe flex" value={`${fmtSol(report.safeNetWorth)} SOL`} />
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {report.lifestyle.length === 0 ? (
            <span className="text-lg text-[#9bb0d3]">No lifestyle flex yet</span>
          ) : (
            report.lifestyle.map((id) => (
              <span key={id} className="bg-[#f0c14a] px-2 py-1 text-base text-[#10182c]">
                {shopItem(id).name}
              </span>
            ))
          )}
        </div>
        <canvas
          ref={preview}
          className="pixelated mt-3 h-40 w-full border-2 border-[#0b1220] object-contain"
        />
        {report.busted ? (
          <div className="mt-3 bevel bg-[#243656] p-2">
            <div className="text-xl text-[#ffb347]">BUSTED — wallet under 0.05 SOL</div>
            <button
              type="button"
              className="bevel-btn mt-2 w-full bg-[#c47a2a] py-2 text-xl text-white"
              onClick={onWendys}
            >
              Wendy&apos;s Paycheck · 1.00 SOL
            </button>
            {canPawn
              ? report.lifestyle.map((id) => (
                  <button
                    key={id}
                    type="button"
                    className="bevel-btn mt-2 w-full bg-[#8a2438] py-2 text-lg text-white"
                    onClick={() => onPawn(id)}
                  >
                    Pawn {shopItem(id).name}
                  </button>
                ))
              : null}
          </div>
        ) : null}
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            className="bevel-btn bg-[#3d6cb3] py-3 text-xl text-white"
            onClick={onDownload}
          >
            Download PNG
          </button>
          <button
            type="button"
            className="bevel-btn bg-[#1a1a22] py-3 text-xl text-white"
            onClick={onShare}
          >
            Share to X
          </button>
          <button
            type="button"
            className="bevel-btn bg-[#f0c14a] py-3 text-xl text-[#10182c]"
            onClick={onShop}
          >
            Flex Shop
          </button>
          <button
            type="button"
            className="bevel-btn bg-[#2a6a34] py-3 text-xl text-white"
            onClick={onRunItBack}
          >
            Run It Back
          </button>
        </div>
      </div>
    </div>
  )
}

function Stat({
  label,
  value,
  hot,
}: {
  label: string
  value: string
  hot?: boolean
}) {
  return (
    <div className="bevel bg-[#243656] px-2 py-1">
      <div className="text-base text-[#9bb0d3]">{label}</div>
      <div className={hot ? 'text-[#5dffb0]' : 'text-[#e8eefc]'}>{value}</div>
    </div>
  )
}

