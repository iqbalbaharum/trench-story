import type { LiveCoin, TrenchColumn } from '../types'
import { spawnCoin } from './simulation'

export const COLUMN_CAPS: Record<TrenchColumn, number> = {
  new: 7,
  bonded: 6,
  migrated: 6,
}

export function coinsIn(coins: LiveCoin[], column: TrenchColumn): LiveCoin[] {
  return coins
    .filter((coin) => coin.column === column)
    .sort((a, b) => {
      if (a.crashed !== b.crashed) return a.crashed ? 1 : -1
      return a.ageSec - b.ageSec
    })
}

export function seedBoard(): LiveCoin[] {
  const used: string[] = []
  const coins: LiveCoin[] = []
  const add = (column: TrenchColumn, count: number) => {
    for (let i = 0; i < count; i += 1) {
      const coin = spawnCoin(column, used)
      used.push(coin.ticker)
      coins.push(coin)
    }
  }
  add('new', 6)
  add('bonded', 5)
  add('migrated', 5)
  return coins
}

export function refreshBoard(
  coins: LiveCoin[],
  heldId: string | null,
  now: number,
  lastSpawnAt: number,
): { coins: LiveCoin[]; lastSpawnAt: number } {
  let next = coins.filter((coin) => {
    if (heldId && coin.id === heldId) return true
    if (coin.crashed && coin.crashLife <= 0) return false
    if (coin.column === 'new' && coin.ageSec > 180 && !coin.migrated) return false
    if (coin.column === 'bonded' && coin.ageSec > 1800 && coin.archetype === 'bleed') return false
    return true
  })

  const used = next.map((coin) => coin.ticker)
  const fill = (column: TrenchColumn) => {
    const count = next.filter((coin) => coin.column === column).length
    const need = Math.max(0, Math.min(2, COLUMN_CAPS[column] - count))
    for (let i = 0; i < need; i += 1) {
      const coin = spawnCoin(column === 'new' ? 'new' : column, used)
      used.push(coin.ticker)
      next = [coin, ...next]
    }
  }

  let spawnAt = lastSpawnAt
  if (now - lastSpawnAt >= 2200) {
    fill('new')
    spawnAt = now
  }
  fill('bonded')
  fill('migrated')

  const trimmed: LiveCoin[] = []
  for (const column of ['new', 'bonded', 'migrated'] as TrenchColumn[]) {
    const group = coinsIn(next, column)
    const keep = group.slice(0, COLUMN_CAPS[column] + 1)
    const held = group.find((coin) => coin.id === heldId)
    if (held && !keep.some((coin) => coin.id === held.id)) keep.push(held)
    trimmed.push(...keep)
  }
  const held = next.find((coin) => coin.id === heldId)
  if (held && !trimmed.some((coin) => coin.id === held.id)) trimmed.push(held)

  return { coins: trimmed, lastSpawnAt: spawnAt }
}
