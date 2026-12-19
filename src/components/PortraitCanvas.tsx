import { useEffect, useRef } from 'react'
import { drawPortrait, type PortraitKind } from '../canvas/portraits'

export function PortraitCanvas({ kind }: { kind: PortraitKind }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    drawPortrait(canvas, kind)
  }, [kind])

  return (
    <canvas
      ref={ref}
      width={72}
      height={72}
      className="pixelated h-[72px] w-[72px] shrink-0 border-2 border-[#0b1220] bg-[#1a2744]"
      aria-hidden
    />
  )
}
