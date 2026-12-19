import { useEffect, useState } from 'react'
import { RoomCanvas } from './RoomCanvas'
import type { RoomViewModel } from '../types'

const PREVIEW_VM: RoomViewModel = {
  roomTier: 1,
  lifestyle: [],
  tools: [],
  mood: 'type',
  popups: [],
  speech: { text: 'gm trenches', life: 99 },
  holding: false,
  coinTicker: '$TRENCH',
  wallet: 1,
  timerLabel: '2:00',
  dayLabel: 'DAY 1',
  handle: '@degen_anon',
  preview: true,
}

export function StartMenu({
  hasSave,
  savedHandle,
  onStart,
  onContinue,
}: {
  hasSave: boolean
  savedHandle: string
  onStart: (handle: string) => void
  onContinue: () => void
}) {
  const [handle, setHandle] = useState(savedHandle || '@degen_anon')
  const [blink, setBlink] = useState(true)

  useEffect(() => {
    const id = window.setInterval(() => setBlink((value) => !value), 520)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#070b14]">
      <div className="absolute inset-0 opacity-80">
        <RoomCanvas vm={PREVIEW_VM} fit="cover" />
      </div>
      <div className="absolute inset-0 bg-gradient-to-b from-[#070b14]/25 via-[#070b14]/40 to-[#070b14]/80" />
      <div className="relative z-10 flex h-full flex-col items-center justify-center px-4">
        <div className="pixel-font text-center text-[22px] leading-tight text-[#f0c14a] drop-shadow-[3px_3px_0_#10182c] sm:text-[28px]">
          TRENCH
          <br />
          STORY
        </div>
        <p className="mt-3 text-center text-xl text-[#d7ecff]">
          Kairosoft basement. GMGN trenches. One SOL.
        </p>
        <div className={`mt-2 text-lg text-[#5dffb0] ${blink ? 'opacity-100' : 'opacity-40'}`}>
          PRESS START
        </div>
        <label className="mt-5 w-full max-w-[320px] text-lg text-[#9bb0d3]">
          Handle
          <input
            value={handle}
            onChange={(event) => setHandle(event.target.value)}
            className="bevel mt-1 w-full bg-[#d7ecff] px-3 py-2 text-2xl text-[#1a2744] outline-none"
            maxLength={18}
            spellCheck={false}
          />
        </label>
        <div className="mt-4 flex w-full max-w-[320px] flex-col gap-2">
          <button
            type="button"
            className="bevel-btn bg-[#f0c14a] py-3 text-2xl text-[#10182c]"
            onClick={() => onStart(handle)}
          >
            Start New Career
          </button>
          {hasSave ? (
            <button
              type="button"
              className="bevel-btn bg-[#3d6cb3] py-3 text-2xl text-white"
              onClick={onContinue}
            >
              Continue Career
            </button>
          ) : null}
        </div>
      </div>
    </div>
  )
}
