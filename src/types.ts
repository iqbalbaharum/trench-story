export type RoomTier = 1 | 2 | 3

export type Archetype = 'runner' | 'rug' | 'bleed'

export type DevTag = 'Clean' | '1 Migration' | '3 Prior Rugs' | 'Bundled'

export type Hype = 'Dead' | 'Warming' | 'Viral'

export type CharacterMood = 'idle' | 'fire' | 'sweat' | 'slam'

export type LifestyleId =
  | 'matcha'
  | 'rolex'
  | 'studio'
  | 'lambo'
  | 'penthouse'
  | 'jet'

export type ToolId = 'radar' | 'rpc' | 'alpha'

export type ShopItemId = LifestyleId | ToolId

export type ShopKind = 'lifestyle' | 'tool'

export interface ShopItem {
  id: ShopItemId
  kind: ShopKind
  name: string
  price: number
  blurb: string
  roomTier?: RoomTier
}

export interface CoinDef {
  ticker: string
  name: string
}

export interface Position {
  ticker: string
  name: string
  solCost: number
  tokens: number
  entryMult: number
}

export interface LiveCoin {
  id: string
  ticker: string
  name: string
  archetype: Archetype
  top10: number
  devTag: DevTag
  hype: Hype
  mult: number
  startMc: number
  history: number[]
  tick: number
  rugged: boolean
  migrated: boolean
  banner: string | null
  bannerLife: number
  warning: string | null
  migrateTick: number
  kolTick: number
  rugTick: number
  ctoTick: number
  seed: number
}

export interface FloatingPopup {
  id: number
  text: string
  x: number
  y: number
  life: number
  color: string
}

export interface ClosedTrade {
  ticker: string
  pnl: number
  multiple: number
  rugged: boolean
}

export interface MetaState {
  tradingWallet: number
  lifestyle: LifestyleId[]
  tools: ToolId[]
  roomTier: RoomTier
  lifetimeBestRoi: number
}

export interface RunState {
  startedAt: number
  remainingMs: number
  startingSol: number
  wallet: number
  coin: LiveCoin
  position: Position | null
  mood: CharacterMood
  moodUntil: number
  winStreak: number
  bestTrade: number
  worstRug: number
  trades: ClosedTrade[]
  ended: boolean
  endReason: 'timer' | 'bust' | null
  lastTickAt: number
}

export interface PnlReport {
  startingSol: number
  endingSol: number
  safeNetWorth: number
  roiPct: number
  bestTrade: number
  worstRug: number
  lifestyle: LifestyleId[]
  roast: string
  busted: boolean
  roomTier: RoomTier
}

export interface RoomViewModel {
  roomTier: RoomTier
  lifestyle: LifestyleId[]
  tools: ToolId[]
  mood: CharacterMood
  popups: FloatingPopup[]
  holding: boolean
  coinTicker: string
  wallet: number
  timerLabel: string
}
