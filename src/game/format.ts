export function fmtSol(value: number, digits = 2): string {
  const sign = value < 0 ? '-' : ''
  return `${sign}${Math.abs(value).toFixed(digits)}`
}

export function fmtSignedSol(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : ''
  return `${sign}${Math.abs(value).toFixed(2)}`
}

export function fmtMcValue(mc: number): string {
  const value = Math.max(0, mc)
  if (value >= 1_000_000) return `$${(value / 1_000_000).toFixed(2)}M`
  if (value >= 1_000) return `$${(value / 1_000).toFixed(1)}K`
  return `$${Math.round(value)}`
}

export function fmtMc(mult: number, startMc: number): string {
  return fmtMcValue(Math.max(800, startMc * mult))
}

export function fmtVol(volume: number): string {
  if (volume >= 1_000_000) return `${(volume / 1_000_000).toFixed(1)}M`
  if (volume >= 1_000) return `${(volume / 1_000).toFixed(1)}K`
  return `${Math.round(volume)}`
}

export function fmtAge(ageSec: number): string {
  const sec = Math.max(0, Math.floor(ageSec))
  if (sec < 60) return `${sec}s`
  if (sec < 3600) return `${Math.floor(sec / 60)}m`
  return `${Math.floor(sec / 3600)}h`
}

export function fmtFollowers(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(count >= 10_000 ? 0 : 1)}K`
  return `${count}`
}

export function fmtTimer(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000))
  const m = Math.floor(total / 60)
  const s = total % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

export function fmtPct(value: number): string {
  const sign = value > 0 ? '+' : ''
  return `${sign}${value.toFixed(1)}%`
}

export function roastTitle(roiPct: number, busted: boolean): string {
  if (busted || roiPct <= -50) return "Back to Wendy's"
  if (roiPct < 0) return 'Exit Liquidity'
  if (roiPct < 40) return 'Trench Survivor'
  if (roiPct < 150) return 'Certified Degen'
  return 'Generational Wealth'
}

export function clampHandle(raw: string): string {
  const trimmed = raw.trim().replace(/\s+/g, '')
  if (!trimmed) return '@degen_anon'
  const withAt = trimmed.startsWith('@') ? trimmed : `@${trimmed}`
  return withAt.slice(0, 18)
}
