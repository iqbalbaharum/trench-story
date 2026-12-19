import { useEffect, useRef } from 'react'
import { drawChart } from '../canvas/chart'
import type { LiveCoin, Position } from '../types'

export function ChartCanvas({
  coin,
  position,
}: {
  coin: LiveCoin
  position: Position | null
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    drawChart(canvas, coin, position)
  }, [coin, position])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    const onResize = () => drawChart(canvas, coin, position)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [coin, position])

  return (
    <canvas
      ref={ref}
      className="h-[78px] w-full rounded-sm border-2 border-[#0b1220] bg-[#0c1424] md:h-[110px]"
      aria-label="Live coin chart"
    />
  )
}
