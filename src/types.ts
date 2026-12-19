export type RoomTier = 1 | 2 | 3

export type Archetype = 'runner' | 'rug' | 'bleed'

export type DevTag = 'Clean' | '1 Migration' | '3 Prior Rugs' | 'Bundled'

export type Hype = 'Dead' | 'Warming' | 'Viral'

export type CharacterMood = 'idle' | 'type' | 'fire' | 'sweat' | 'slam'

export type TrenchColumn = 'new' | 'bonded' | 'migrated'

export type Screen = 'title' | 'intro' | 'play'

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

export type StoryEventId =
  | 'first2x'
  | 'firstRug'
  | 'firstFlex'
  | 'studio'
  | 'lambo'
  | 'penthouse'
  | 'jet'
  | 'wendys'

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
  handle: string
}

export interface Position {
  coinId: string
  ticker: string
  name: string
  solCost: number
  tokens: number
  entryMult: number
  entryMc: number
}

export interface LiveCoin {
  id: string
  ticker: string
  name: string
  handle: string
  archetype: Archetype
  column: TrenchColumn
  top10: number
  devPct: number
  bundlerPct: number
  sniperPct: number
  xFollowers: number
  devTag: DevTag
  hype: Hype
  mult: number
  startMc: number
  mc: number
  volume: number
  txCount: number
  ageSec: number
  bondingPct: number
  history: number[]
  tick: number
  rugged: boolean
  migrated: boolean
  crashed: boolean
  crashLife: number
  banner: string | null
  bannerLife: number
  warning: string | null
  migrateTick: number
  kolTick: number
  rugTick: number
  ctoTick: number
  seed: number
  avatarHue: number
}

export interface FloatingPopup {
  id: number
  text: string
  x: number
  y: number
  life: number
  color: string
}

export interface SpeechBubble {
  text: string
  life: number
}

export interface ClosedTrade {
  ticker: string
  pnl: number
  multiple: number
  rugged: boolean
}

export interface DialogueBeat {
  speaker: string
  portrait: 'mom' | 'player' | 'wendys' | 'narrator'
  text: string
}

export interface StoryEvent {
  id: StoryEventId
  title: string
  beats: DialogueBeat[]
}

export interface MetaState {
  handle: string
  tradingWallet: number
  lifestyle: LifestyleId[]
  tools: ToolId[]
  roomTier: RoomTier
  lifetimeBestRoi: number
  careerDay: number
  introSeen: boolean
  seenEvents: StoryEventId[]
  hasSave: boolean
}

export interface RunState {
  startedAt: number
  remainingMs: number
  startingSol: number
  wallet: number
  coins: LiveCoin[]
  selectedId: string | null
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
  lastSpawnAt: number
  speech: SpeechBubble | null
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
  careerDay: number
  handle: string
}

export interface RoomViewModel {
  roomTier: RoomTier
  lifestyle: LifestyleId[]
  tools: ToolId[]
  mood: CharacterMood
  popups: FloatingPopup[]
  speech: SpeechBubble | null
  holding: boolean
  coinTicker: string
  wallet: number
  timerLabel: string
  dayLabel: string
  handle: string
  preview?: boolean
}

export interface CareerGoal {
  id: string
  label: string
  targetSol: number
  done: boolean
}
