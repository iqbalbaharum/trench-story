import { useEffect, useRef, useState } from 'react'
import {
  drawRoom,
  hotspotAnchor,
  ROOM_H,
  ROOM_VIEW,
  ROOM_W,
  roomHotspotAt,
  type RoomHotspot,
} from '../canvas/room'
import type { RoomViewModel } from '../types'

export function RoomCanvas({
  vm,
  fit = 'contain',
  interactive = false,
  pnlLabel = null,
  pnlUp = true,
  onOpenPc,
  onOpenShop,
}: {
  vm: RoomViewModel
  fit?: 'contain' | 'cover'
  interactive?: boolean
  pnlLabel?: string | null
  pnlUp?: boolean
  onOpenPc?: () => void
  onOpenShop?: () => void
}) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const vmRef = useRef(vm)
  const hoverRef = useRef<RoomHotspot | null>(null)
  const pnlRef = useRef({ pnlLabel, pnlUp, interactive })
  const dragRef = useRef<{ x: number; y: number; panX: number; panY: number; moved: boolean } | null>(
    null,
  )
  const [hover, setHover] = useState<RoomHotspot | null>(null)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [layout, setLayout] = useState({
    scale: 1,
    left: 0,
    top: 0,
    width: ROOM_W,
    height: ROOM_H,
    maxPanX: 0,
    maxPanY: 0,
  })

  useEffect(() => {
    vmRef.current = vm
  }, [vm])

  useEffect(() => {
    hoverRef.current = hover
  }, [hover])

  useEffect(() => {
    pnlRef.current = { pnlLabel, pnlUp, interactive }
  }, [interactive, pnlLabel, pnlUp])

  useEffect(() => {
    const wrap = wrapRef.current
    if (!wrap) return
    const measure = () => {
      const vw = wrap.clientWidth
      const vh = wrap.clientHeight
      if (vw <= 0 || vh <= 0) return
      const viewScale = Math.min(vw / ROOM_VIEW.w, vh / ROOM_VIEW.h)
      const contain = Math.min(vw / ROOM_W, vh / ROOM_H)
      const cover = Math.max(vw / ROOM_W, vh / ROOM_H)
      const raw = fit === 'cover' ? cover : Math.max(contain, viewScale * 0.98)
      const integer = Math.max(1, Math.floor(raw))
      const scale = raw >= 1 && integer / raw >= 0.92 ? integer : raw
      const width = ROOM_W * scale
      const height = ROOM_H * scale
      const left = (vw - ROOM_VIEW.w * scale) / 2 - ROOM_VIEW.x * scale
      const top = (vh - ROOM_VIEW.h * scale) / 2 - ROOM_VIEW.y * scale
      setLayout({
        scale,
        left,
        top,
        width,
        height,
        maxPanX: Math.max(0, (width - vw) / 2 + 12),
        maxPanY: Math.max(0, (height - vh) / 2 + 12),
      })
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(wrap)
    return () => observer.disconnect()
  }, [fit])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    let raf = 0
    const loop = (t: number) => {
      const state = pnlRef.current
      drawRoom(canvas, vmRef.current, t, {
        hover: hoverRef.current,
        pnlLabel: state.pnlLabel,
        pnlUp: state.pnlUp,
        interactive: state.interactive,
      })
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
  }, [])

  const toRoom = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current
    if (!canvas) return null
    const rect = canvas.getBoundingClientRect()
    if (rect.width <= 0 || rect.height <= 0) return null
    return {
      x: ((clientX - rect.left) / rect.width) * ROOM_W,
      y: ((clientY - rect.top) / rect.height) * ROOM_H,
    }
  }

  const clampPan = (x: number, y: number) => ({
    x: Math.max(-layout.maxPanX, Math.min(layout.maxPanX, x)),
    y: Math.max(-layout.maxPanY, Math.min(layout.maxPanY, y)),
  })

  const pc = hotspotAnchor('pc')
  const vend = hotspotAnchor('vending')
  const left = layout.left + pan.x
  const top = layout.top + pan.y

  return (
    <div
      ref={wrapRef}
      className="relative h-full w-full overflow-hidden"
      style={{
        background:
          vm.roomTier === 2
            ? 'linear-gradient(#b7e0ff 0 28%, #7eb8e0 28% 62%, #6aaa5a 62% 70%, #4a4e58 70%)'
            : vm.roomTier === 3
              ? 'linear-gradient(#0d1428 0 36%, #070b16 36% 78%, #12182a 78%)'
              : 'linear-gradient(#3a4a60 0 30%, #2a3444 30% 74%, #3a3e48 74%)',
      }}
    >
      <canvas
        ref={canvasRef}
        width={ROOM_W}
        height={ROOM_H}
        className="pixelated absolute bg-[#10182c]"
        style={{
          left,
          top,
          width: layout.width,
          height: layout.height,
          cursor: interactive && hover ? 'pointer' : interactive ? 'grab' : 'default',
        }}
        aria-label="Isometric trencher room"
        onPointerDown={(event) => {
          if (!interactive) return
          dragRef.current = {
            x: event.clientX,
            y: event.clientY,
            panX: pan.x,
            panY: pan.y,
            moved: false,
          }
          event.currentTarget.setPointerCapture(event.pointerId)
        }}
        onPointerMove={(event) => {
          if (!interactive) return
          const drag = dragRef.current
          if (drag) {
            const dx = event.clientX - drag.x
            const dy = event.clientY - drag.y
            if (Math.abs(dx) + Math.abs(dy) > 6) drag.moved = true
            if (drag.moved) setPan(clampPan(drag.panX + dx, drag.panY + dy))
          }
          const point = toRoom(event.clientX, event.clientY)
          setHover(point ? roomHotspotAt(point.x, point.y) : null)
        }}
        onPointerUp={(event) => {
          if (!interactive) return
          const drag = dragRef.current
          dragRef.current = null
          if (drag?.moved) return
          const point = toRoom(event.clientX, event.clientY)
          const hit = point ? roomHotspotAt(point.x, point.y) : null
          if (hit === 'pc') onOpenPc?.()
          if (hit === 'vending') onOpenShop?.()
        }}
        onPointerLeave={() => setHover(null)}
      />
      {interactive ? (
        <>
          <button
            type="button"
            aria-label="Open Trenches PC"
            className="absolute z-10 min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 bg-transparent"
            style={{
              left: left + pc.sx * layout.scale,
              top: top + (pc.sy + 36) * layout.scale,
              width: Math.max(72, 120 * layout.scale),
              height: Math.max(56, 90 * layout.scale),
            }}
            onClick={onOpenPc}
          />
          <button
            type="button"
            aria-label="Open vending shop"
            className="absolute z-10 min-h-11 min-w-11 -translate-x-1/2 -translate-y-1/2 bg-transparent"
            style={{
              left: left + vend.sx * layout.scale,
              top: top + (vend.sy + 40) * layout.scale,
              width: Math.max(64, 90 * layout.scale),
              height: Math.max(72, 110 * layout.scale),
            }}
            onClick={onOpenShop}
          />
        </>
      ) : null}
    </div>
  )
}
