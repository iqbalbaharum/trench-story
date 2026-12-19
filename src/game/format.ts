export function fmtSol(value: number, digits = 2): string {
  const sign = value < 0 ? '-' : ''
  return `${sign}${Math.abs(value).toFixed(digits)}`
}

export function fmtSignedSol(value: number): string {
  const sign = value > 0 ? '+' : value < 0 ? '-' : ''
  return `${sign}${Math.abs(value).toFixed(2)}`
}

export function fmtMc(mult: number, startMc: number): string {
  const mc = Math.max(800, startMc * mult)
  if (mc >= 1_000_000) return `$${(mc / 1_000_000).toFixed(2)}M`
  if (mc >= 1_000) return `$${(mc / 1_000).toFixed(1)}K`
  return `$${Math.round(mc)}`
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
