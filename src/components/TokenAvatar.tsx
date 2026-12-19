export function TokenAvatar({
  ticker,
  hue,
  rugged,
}: {
  ticker: string
  hue: number
  rugged?: boolean
}) {
  const letter = ticker.replace('$', '').slice(0, 2)
  return (
    <div
      className={`flex h-9 w-9 shrink-0 items-center justify-center border-2 border-[#0b1220] text-sm text-white ${
        rugged ? 'opacity-50' : ''
      }`}
      style={{ background: `hsl(${hue} 55% 38%)` }}
      aria-hidden
    >
      {letter}
    </div>
  )
}
