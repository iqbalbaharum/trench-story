import type { LifestyleId, RoomTier, ShopItem, ShopItemId, ToolId } from '../types'

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'matcha',
    kind: 'lifestyle',
    name: 'Iced Matcha & AirPods',
    price: 2,
    blurb: 'Desk flex. Safe asset. Shows up next to the laptop.',
  },
  {
    id: 'rolex',
    kind: 'lifestyle',
    name: 'Rolex Submariner',
    price: 15,
    blurb: 'Display stand by the desk. Immune to rugs.',
  },
  {
    id: 'studio',
    kind: 'lifestyle',
    name: 'Modern Studio',
    price: 50,
    blurb: 'Room Tier 2. Wood floors, dual monitors, sports car outside.',
    roomTier: 2,
  },
  {
    id: 'lambo',
    kind: 'lifestyle',
    name: 'Lamborghini Huracán',
    price: 250,
    blurb: 'Parked in view. Loud, yellow, and untradeable.',
  },
  {
    id: 'penthouse',
    kind: 'lifestyle',
    name: 'Skyline Penthouse',
    price: 500,
    blurb: 'Room Tier 3. Glass walls, war-room monitors, gold shelf.',
    roomTier: 3,
  },
  {
    id: 'jet',
    kind: 'lifestyle',
    name: 'Private Jet Charter',
    price: 1000,
    blurb: 'Skyline flex. A tiny jet model and a contrail outside.',
  },
  {
    id: 'radar',
    kind: 'tool',
    name: 'Rug Radar',
    price: 5,
    blurb: 'Paints bundler / prior-rug / whale DD flags in red.',
  },
  {
    id: 'rpc',
    kind: 'tool',
    name: 'Fast RPC',
    price: 12,
    blurb: 'Cuts simulated buy/sell slippage by 60%.',
  },
  {
    id: 'alpha',
    kind: 'tool',
    name: 'Alpha Chat Invite',
    price: 35,
    blurb: '2-second early warning before KOL pumps or migrations.',
  },
]

export const LIFESTYLE_IDS: LifestyleId[] = [
  'matcha',
  'rolex',
  'studio',
  'lambo',
  'penthouse',
  'jet',
]

export const TOOL_IDS: ToolId[] = ['radar', 'rpc', 'alpha']

export function shopItem(id: ShopItemId): ShopItem {
  const item = SHOP_ITEMS.find((entry) => entry.id === id)
  if (!item) throw new Error(`Unknown shop item ${id}`)
  return item
}

export function lifestyleValue(ids: LifestyleId[]): number {
  return ids.reduce((sum, id) => sum + shopItem(id).price, 0)
}

export function pawnValue(id: LifestyleId): number {
  return Math.round(shopItem(id).price * 0.7 * 100) / 100
}

export function roomTierFromLifestyle(ids: LifestyleId[]): RoomTier {
  if (ids.includes('penthouse')) return 3
  if (ids.includes('studio')) return 2
  return 1
}

export const ROOM_NAMES: Record<RoomTier, string> = {
  1: "Parents' Basement",
  2: 'Modern Studio',
  3: 'Skyline Penthouse',
}
