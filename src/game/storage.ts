import { roomTierFromLifestyle } from '../data/shop'
import type { LifestyleId, MetaState, ToolId } from '../types'

const KEY = 'trench-story-v1'

export const DEFAULT_META: MetaState = {
  tradingWallet: 1,
  lifestyle: [],
  tools: [],
  roomTier: 1,
  lifetimeBestRoi: 0,
}

function isLifestyle(value: unknown): value is LifestyleId {
  return (
    value === 'matcha' ||
    value === 'rolex' ||
    value === 'studio' ||
    value === 'lambo' ||
    value === 'penthouse' ||
    value === 'jet'
  )
}

function isTool(value: unknown): value is ToolId {
  return value === 'radar' || value === 'rpc' || value === 'alpha'
}

export function loadMeta(): MetaState {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULT_META }
    const parsed = JSON.parse(raw) as Partial<MetaState>
    const lifestyle = Array.isArray(parsed.lifestyle)
      ? parsed.lifestyle.filter(isLifestyle)
      : []
    const tools = Array.isArray(parsed.tools) ? parsed.tools.filter(isTool) : []
    const tradingWallet =
      typeof parsed.tradingWallet === 'number' && Number.isFinite(parsed.tradingWallet)
        ? Math.max(0, parsed.tradingWallet)
        : 1
    const lifetimeBestRoi =
      typeof parsed.lifetimeBestRoi === 'number' && Number.isFinite(parsed.lifetimeBestRoi)
        ? parsed.lifetimeBestRoi
        : 0
    return {
      tradingWallet,
      lifestyle,
      tools,
      roomTier: roomTierFromLifestyle(lifestyle),
      lifetimeBestRoi,
    }
  } catch {
    return { ...DEFAULT_META }
  }
}

export function saveMeta(meta: MetaState): void {
  try {
    localStorage.setItem(
      KEY,
      JSON.stringify({
        ...meta,
        roomTier: roomTierFromLifestyle(meta.lifestyle),
      }),
    )
  } catch {
    // Private mode / quota: keep playing in memory.
  }
}
