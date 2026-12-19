# Trench Story

Mobile-first, zero-backend arcade prototype: a Kairosoft-style isometric pixel room plus a 2-minute Solana meme-coin trench.

No login. No wallet popup. Pure client-side React + TypeScript + Tailwind.

## Play

```bash
npm install
npm run dev
```

Open the local URL. You drop straight into a 2-minute run.

## Loop

- Start with **1.00 SOL** in the Trading Wallet on a fresh save.
- Trade one parody pump.fun coin at a time: Buy 0.5, Buy All-In, Sell 50%, Sell 100%, Next Coin.
- Read the 3-clue DD strip: Top 10 %, Dev Tag, Hype.
- Coin archetypes: Clean Runner (~30%), Dev Rug (~35%), Slow Bleed (~35%).
- Spend Trading SOL in the **Flex Shop** on lifestyle flex (visible in the room, safe from rugs) or trencher tools.
- Pawn lifestyle items at 70% if the trench goes cold.
- When the timer hits 0:00, or the wallet busts under 0.05 SOL with no bag, the PnL card appears. Download a PNG or share to X.

## Persistence

`localStorage` key `trench-story-v1` stores Trading Wallet, lifestyle items, tools, room tier, and lifetime best ROI. Wallet SOL carries across runs so studio / penthouse flex stays reachable. A bust can be recovered with a free 1.00 SOL Wendy's Paycheck or by pawning flex.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS 4
- HTML5 canvas room (`image-rendering: pixelated`) and 1-second live chart
- Client-side canvas PnL card
