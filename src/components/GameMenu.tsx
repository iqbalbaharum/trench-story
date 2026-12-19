import { useState } from 'react'

export function GameMenu({
  open,
  hasReport,
  onResume,
  onNewGame,
  onQuit,
  onReport,
}: {
  open: boolean
  hasReport: boolean
  onResume: () => void
  onNewGame: () => void
  onQuit: () => void
  onReport: () => void
}) {
  const [confirmNew, setConfirmNew] = useState(false)
  if (!open) return null

  return (
    <div className="absolute inset-0 z-[45] flex items-center justify-center bg-black/60 p-3">
      <div className="bevel w-full max-w-[360px] bg-[#1c2b48] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="pixel-font text-[12px] text-[#f0c14a]">MENU</h2>
          <button
            type="button"
            className="bevel-btn bg-[#d7ecff] px-3 py-1 text-lg text-[#1a2744]"
            onClick={() => {
              setConfirmNew(false)
              onResume()
            }}
          >
            X
          </button>
        </div>

        {confirmNew ? (
          <div className="grid gap-2">
            <p className="text-xl text-[#e8eefc]">Wipe this career and start a fresh run?</p>
            <button
              type="button"
              className="bevel-btn bg-[#8a2438] py-3 text-xl text-white"
              onClick={() => {
                setConfirmNew(false)
                onNewGame()
              }}
            >
              Yes, New Game
            </button>
            <button
              type="button"
              className="bevel-btn bg-[#d7ecff] py-3 text-xl text-[#1a2744]"
              onClick={() => setConfirmNew(false)}
            >
              Cancel
            </button>
          </div>
        ) : (
          <div className="grid gap-2">
            <button
              type="button"
              className="bevel-btn bg-[#f0c14a] py-3 text-2xl text-[#10182c]"
              onClick={onResume}
            >
              Resume
            </button>
            <button
              type="button"
              className="bevel-btn bg-[#3d6cb3] py-3 text-2xl text-white"
              onClick={() => setConfirmNew(true)}
            >
              New Game
            </button>
            <button
              type="button"
              className="bevel-btn bg-[#8a2438] py-3 text-2xl text-white"
              onClick={onQuit}
            >
              Quit
            </button>
            {hasReport ? (
              <button
                type="button"
                className="bevel-btn bg-[#243656] py-2 text-xl text-[#e8eefc]"
                onClick={onReport}
              >
                PnL Report Card
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
