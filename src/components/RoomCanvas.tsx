import { useEffect, useRef } from 'react'
import { drawRoom, ROOM_H, ROOM_W } from '../canvas/room'
import type { RoomViewModel } from '../types'

export function RoomCanvas({
  vm,
  fit = 'contain',
}: {
  vm: RoomViewModel
  fit?: 'contain' | 'cover'
}) {
  const ref = useRef<HTMLCanvasElement>(null)
  const vmRef = useRef(vm)

  useEffect(() => {
    vmRef.current = vm
  }, [vm])

  useEffect(() => {
    const canvas = ref.current
    if (!canvas) return
    let raf = 0
    const loop = (t: number) => {
      drawRoom(canvas, vmRef.current, t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  return (
    <canvas
      ref={ref}
      width={ROOM_W}
      height={ROOM_H}
      className={`pixelated h-full w-full bg-[#10182c] ${
        fit === 'cover' ? 'object-cover' : 'object-contain'
      }`}
      aria-label="Isometric trencher room"
    />
  )
}
