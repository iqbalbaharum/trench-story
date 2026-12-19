import type { DialogueBeat } from '../types'
import { PortraitCanvas } from './PortraitCanvas'

export function DialogueBox({
  beat,
  index,
  total,
  title,
  onNext,
  onSkip,
}: {
  beat: DialogueBeat
  index: number
  total: number
  title?: string
  onNext: () => void
  onSkip: () => void
}) {
  return (
    <div className="absolute inset-0 z-[60] flex items-end bg-black/45 p-2 sm:items-center sm:justify-center">
      <div className="bevel w-full max-w-[640px] bg-[#1c2b48] p-3">
        {title ? (
          <div className="pixel-font mb-2 text-[10px] text-[#5dffb0]">{title}</div>
        ) : null}
        <div className="flex gap-3">
          <PortraitCanvas kind={beat.portrait} />
          <div className="min-w-0 flex-1">
            <div className="pixel-font text-[10px] text-[#f0c14a]">{beat.speaker}</div>
            <p className="mt-2 text-xl leading-tight text-[#e8eefc]">{beat.text}</p>
          </div>
        </div>
        <div className="mt-3 flex items-center justify-between gap-2">
          <div className="text-lg text-[#9bb0d3]">
            {index + 1}/{total}
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="bevel-btn bg-[#d7ecff] px-3 py-2 text-lg text-[#1a2744]"
              onClick={onSkip}
            >
              Skip
            </button>
            <button
              type="button"
              className="bevel-btn bg-[#f0c14a] px-4 py-2 text-lg text-[#10182c]"
              onClick={onNext}
            >
              {index + 1 >= total ? 'Scan' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
