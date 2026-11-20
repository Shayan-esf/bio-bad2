// One accent per tab of the first-run tour. The class strings are written out in full on
// purpose: Tailwind scans this file, and an interpolated `bg-${tone}-500` would never be emitted.
const BLUE = {
  pill: 'border-sky-500/20 bg-sky-500/10 text-sky-700 dark:border-sky-400/25 dark:bg-sky-400/10 dark:text-sky-300',
  halo: 'bg-sky-400/25 dark:bg-sky-400/20',
  icon: 'bg-sky-500/10 text-sky-600 dark:bg-sky-400/15 dark:text-sky-300',
  bar: 'bg-sky-500 dark:bg-sky-400',
}

const EMERALD = {
  pill: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 dark:border-emerald-400/25 dark:bg-emerald-400/10 dark:text-emerald-300',
  halo: 'bg-emerald-400/25 dark:bg-emerald-400/20',
  icon: 'bg-emerald-500/10 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-300',
  bar: 'bg-emerald-500 dark:bg-emerald-400',
}

const VIOLET = {
  pill: 'border-violet-500/20 bg-violet-500/10 text-violet-700 dark:border-violet-400/25 dark:bg-violet-400/10 dark:text-violet-300',
  halo: 'bg-violet-400/25 dark:bg-violet-400/20',
  icon: 'bg-violet-500/10 text-violet-600 dark:bg-violet-400/15 dark:text-violet-300',
  bar: 'bg-violet-500 dark:bg-violet-400',
}

const AMBER = {
  pill: 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:border-amber-400/25 dark:bg-amber-400/10 dark:text-amber-300',
  halo: 'bg-amber-400/25 dark:bg-amber-400/20',
  icon: 'bg-amber-500/10 text-amber-600 dark:bg-amber-400/15 dark:text-amber-300',
  bar: 'bg-amber-500 dark:bg-amber-400',
}

const INTRO_TONES = { blue: BLUE, emerald: EMERALD, violet: VIOLET, amber: AMBER }

export function introTone(tone) {
  return INTRO_TONES[tone] || BLUE
}
