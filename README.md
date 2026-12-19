# Trench Story

Kairosoft-style isometric career sim meets a GMGN-style Solana trenches scanner.

No login. No wallet popup. Pure client-side React + TypeScript + Tailwind.

## Play

```bash
npm install
npm run dev
```

The title screen waits for **Start New Career** or **Continue Career**. A new career plays a short skippable intro, then drops you into Day 1 in your parents' basement.

## Loop

- Start with **1.00 SOL**. Scan the live **New / Almost Bonded / Migrated** board.
- Read dense token rows: age, MC, volume, TX, Top 10 %, Dev %, Bundler %, X followers.
- **Quick Buy** from a row, or open the chart drawer for presets (`0.25`, `0.5`, `1 SOL`, `Max` / `25%`, `50%`, `100%`).
- One bag at a time. Active positions stay visible in the ticker bar.
- Spend Trading SOL in the **Flex Shop**. Lifestyle flex is safe from rugs and upgrades the isometric room.
- Career goals: Basement → Modern Studio (50 SOL) → Lambo (250 SOL) → Skyline Penthouse (500 SOL) → Private Jet (1,000 SOL).
- Story popups fire on first 2x, first rug, first flex, move-out, Lambo, Penthouse, Jet, and Wendy's Paycheck.
- Each run lasts 2:00. The PnL card appears when the timer ends or the wallet busts.

## Persistence

`localStorage` key `trench-story-v2` stores handle, wallet, lifestyle, tools, room tier, career day, and seen story beats. Legacy `trench-story-v1` saves still continue.

## Stack

- Vite + React 19 + TypeScript
- Tailwind CSS 4
- HTML5 canvas isometric rooms and 1-second live charts
- Client-side canvas PnL card
