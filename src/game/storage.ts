import { roomTierFromLifestyle } from '../data/shop'
import type { LifestyleId, MetaState, StoryEventId, ToolId } from '../types'
import { clampHandle } from './format'

const KEY = 'trench-story-v2'
const LEGACY_KEY = 'trench-story-v1'

export const DEFAULT_META: MetaState = {
  handle: '@degen_anon',
  tradingWallet: 1,
  lifestyle: [],
  tools: [],
  roomTier: 1,
  lifetimeBestRoi: 0,
  careerDay: 1,
  introSeen: false,
  seenEvents: [],
  hasSave: false,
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

function isEvent(value: unknown): value is StoryEventId {
  return (
    value === 'first2x' ||
    value === 'firstRug' ||
    value === 'firstFlex' ||
    value === 'studio' ||
    value === 'lambo' ||
    value === 'penthouse' ||
    value === 'jet' ||
    value === 'wendys'
  )
}

function parseMeta(parsed: Partial<MetaState>, hasSave: boolean): MetaState {
  const lifestyle = Array.isArray(parsed.lifestyle)
    ? parsed.lifestyle.filter(isLifestyle)
    : []
  const tools = Array.isArray(parsed.tools) ? parsed.tools.filter(isTool) : []
  const seenEvents = Array.isArray(parsed.seenEvents)
    ? parsed.seenEvents.filter(isEvent)
    : []
  const tradingWallet =
    typeof parsed.tradingWallet === 'number' && Number.isFinite(parsed.tradingWallet)
      ? Math.max(0, parsed.tradingWallet)
      : 1
  const lifetimeBestRoi =
    typeof parsed.lifetimeBestRoi === 'number' && Number.isFinite(parsed.lifetimeBestRoi)
      ? parsed.lifetimeBestRoi
      : 0
  const careerDay =
    typeof parsed.careerDay === 'number' && Number.isFinite(parsed.careerDay)
      ? Math.max(1, Math.floor(parsed.careerDay))
      : 1
  return {
    handle: clampHandle(typeof parsed.handle === 'string' ? parsed.handle : '@degen_anon'),
    tradingWallet,
    lifestyle,
    tools,
    roomTier: roomTierFromLifestyle(lifestyle),
    lifetimeBestRoi,
    careerDay,
    introSeen: Boolean(parsed.introSeen),
    seenEvents,
    hasSave,
  }
}

export function loadMeta(): MetaState {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return parseMeta(JSON.parse(raw) as Partial<MetaState>, true)
    const legacy = localStorage.getItem(LEGACY_KEY)
    if (legacy) {
      const migrated = parseMeta(JSON.parse(legacy) as Partial<MetaState>, true)
      return { ...migrated, introSeen: true }
    }
    return { ...DEFAULT_META }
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
        hasSave: true,
        roomTier: roomTierFromLifestyle(meta.lifestyle),
      }),
    )
  } catch {
    // Private mode / quota: keep playing in memory.
  }
}

export function clearCareer(): void {
  try {
    localStorage.removeItem(KEY)
    localStorage.removeItem(LEGACY_KEY)
  } catch {
    // ignore
  }
}
