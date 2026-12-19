import type { DialogueBeat, StoryEvent, StoryEventId } from '../types'

export const INTRO_BEATS: DialogueBeat[] = [
  {
    speaker: 'Mom',
    portrait: 'mom',
    text: "You have 1 SOL left and rent is due. Either make it in the trenches or fill out this Wendy's application!",
  },
  {
    speaker: 'You',
    portrait: 'player',
    text: 'Fine. Laptop, basement Wi-Fi, one last clip. Time to scan the trenches and make it to the Penthouse.',
  },
  {
    speaker: 'Narrator',
    portrait: 'narrator',
    text: 'Day 1. Parents\' basement. Scan New, Almost Bonded, and Migrated. One bag at a time. Don\'t get rugged.',
  },
]

export const STORY_EVENTS: Record<StoryEventId, StoryEvent> = {
  first2x: {
    id: 'first2x',
    title: 'FIRST 2X',
    beats: [
      {
        speaker: 'You',
        portrait: 'player',
        text: 'Wait. That actually doubled? The chart went up and I sold? Who am I?',
      },
      {
        speaker: 'Mom',
        portrait: 'mom',
        text: 'If you can 2x a cartoon frog you can 2x the rent. Do not get cocky.',
      },
    ],
  },
  firstRug: {
    id: 'firstRug',
    title: 'FIRST RUG',
    beats: [
      {
        speaker: 'You',
        portrait: 'player',
        text: 'DEV IS SELLING?! The candle just fell off a cliff. That was not a dip.',
      },
      {
        speaker: 'Narrator',
        portrait: 'narrator',
        text: 'Welcome to the trenches. High Top 10, bundled supply, and a smiling ticker. Read the badges next time.',
      },
    ],
  },
  firstFlex: {
    id: 'firstFlex',
    title: 'FIRST FLEX',
    beats: [
      {
        speaker: 'You',
        portrait: 'player',
        text: 'Iced matcha on the desk. AirPods in. The basement suddenly feels like a career.',
      },
      {
        speaker: 'Mom',
        portrait: 'mom',
        text: 'Cute. Flex is safe from rugs. The wallet is not. Buy the studio before you buy another watch.',
      },
    ],
  },
  studio: {
    id: 'studio',
    title: 'MOVED OUT',
    beats: [
      {
        speaker: 'You',
        portrait: 'player',
        text: 'MOM I MADE IT. Hardwood floors. Dual monitors. A real chair. No more laundry mountain.',
      },
      {
        speaker: 'Mom',
        portrait: 'mom',
        text: 'Call me when the Lambo is in the driveway. And eat something that is not instant ramen.',
      },
    ],
  },
  lambo: {
    id: 'lambo',
    title: 'LAMBO',
    beats: [
      {
        speaker: 'You',
        portrait: 'player',
        text: 'Yellow. Loud. Parked where the rusty bike used to lean. The neighbors are staring.',
      },
      {
        speaker: 'Narrator',
        portrait: 'narrator',
        text: '250 SOL of untradeable horsepower. Next stop: skyline glass and a war-room of monitors.',
      },
    ],
  },
  penthouse: {
    id: 'penthouse',
    title: 'PENTHOUSE',
    beats: [
      {
        speaker: 'You',
        portrait: 'player',
        text: 'City lights. Marble floor. Three monitors. The basement kid is gone.',
      },
      {
        speaker: 'Mom',
        portrait: 'mom',
        text: 'I always knew the trenches would either make you or send you back to Wendy\'s. Proud of you.',
      },
    ],
  },
  jet: {
    id: 'jet',
    title: 'PRIVATE JET',
    beats: [
      {
        speaker: 'You',
        portrait: 'player',
        text: 'There is a jet in the night sky with my name on the charter. This is the last flex.',
      },
      {
        speaker: 'Narrator',
        portrait: 'narrator',
        text: 'Basement to penthouse to contrail. The trenches paid. Keep scanning anyway.',
      },
    ],
  },
  wendys: {
    id: 'wendys',
    title: "WENDY'S PAYCHECK",
    beats: [
      {
        speaker: "Wendy's Manager",
        portrait: 'wendys',
        text: 'Back already? Apron is in the locker. 1.00 SOL advance. Try not to all-in the first bundled ticker.',
      },
      {
        speaker: 'You',
        portrait: 'player',
        text: 'One more career. Scan the list. Read the badges. Make it out of the basement.',
      },
    ],
  },
}

export const AMBIENT_LINES = {
  idle: ['scan.', 'next launch?', 'gm trenches'],
  type: ['charting...', 'one more clip'],
  fire: ['LFG!', 'NICE.', 'SEND IT'],
  sweat: ['DEV IS SELLING?!', 'NOT A RUG...', 'hold??'],
  slam: ['rugged.', 'why.', 'F'],
  win: ['LFG!', 'NICE.', 'clean exit'],
  migrate: ['MIGRATED!', 'LFG!'],
} as const
