import { glyphOf } from '@app/lib/glyphs.js'

// Color themes mapped to icon colors so card background gradient & accents dynamically track the icon
export const COLOR_THEMES = {
  emerald: {
    border: 'border-emerald-500/25 dark:border-emerald-400/20',
    bg: 'bg-gradient-to-br from-emerald-500/12 via-emerald-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-emerald-500 text-white shadow-emerald-500/25',
    pillBg: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    dotBg: 'bg-emerald-500',
    accentText: 'text-emerald-600 dark:text-emerald-400',
  },
  blue: {
    border: 'border-blue-500/25 dark:border-blue-400/20',
    bg: 'bg-gradient-to-br from-blue-500/12 via-blue-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-blue-600 text-white shadow-blue-500/25',
    pillBg: 'bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20',
    dotBg: 'bg-blue-500',
    accentText: 'text-blue-600 dark:text-blue-400',
  },
  indigo: {
    border: 'border-indigo-500/25 dark:border-indigo-400/20',
    bg: 'bg-gradient-to-br from-indigo-500/12 via-indigo-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-indigo-600 text-white shadow-indigo-500/25',
    pillBg: 'bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    dotBg: 'bg-indigo-500',
    accentText: 'text-indigo-600 dark:text-indigo-400',
  },
  purple: {
    border: 'border-purple-500/20 dark:border-purple-400/15',
    bg: 'bg-gradient-to-br from-purple-500/12 via-purple-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-purple-600 text-white shadow-purple-500/25',
    pillBg: 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/20',
    dotBg: 'bg-purple-500',
    accentText: 'text-purple-600 dark:text-purple-400',
  },
  peach: {
    border: 'border-orange-500/25 dark:border-orange-400/20',
    bg: 'bg-gradient-to-br from-orange-500/12 via-orange-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-orange-500 text-white shadow-orange-500/25',
    pillBg: 'bg-orange-500/15 text-orange-600 dark:text-orange-400 border-orange-500/20',
    dotBg: 'bg-orange-500',
    accentText: 'text-orange-600 dark:text-orange-400',
  },
  mint: {
    border: 'border-teal-500/25 dark:border-teal-400/20',
    bg: 'bg-gradient-to-br from-teal-500/12 via-teal-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-teal-600 text-white shadow-teal-500/25',
    pillBg: 'bg-teal-500/15 text-teal-600 dark:text-teal-400 border-teal-500/20',
    dotBg: 'bg-teal-500',
    accentText: 'text-teal-600 dark:text-teal-400',
  },
  cyan: {
    border: 'border-cyan-500/25 dark:border-cyan-400/20',
    bg: 'bg-gradient-to-br from-cyan-500/12 via-cyan-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-cyan-600 text-white shadow-cyan-500/25',
    pillBg: 'bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    dotBg: 'bg-cyan-500',
    accentText: 'text-cyan-600 dark:text-cyan-400',
  },
  slate: {
    border: 'border-slate-500/25 dark:border-slate-400/20',
    bg: 'bg-gradient-to-br from-slate-500/10 via-slate-500/[0.02] to-[var(--surface-1)]',
    iconBg: 'bg-slate-600 text-white shadow-slate-500/25',
    pillBg: 'bg-slate-500/15 text-slate-700 dark:text-slate-300 border-slate-500/20',
    dotBg: 'bg-slate-400',
    accentText: 'text-slate-600 dark:text-slate-400',
  },
}

// The icon and tone follow what the card is showing: a running session, a finished week, a
// finished workout, a substituted routine done elsewhere, the planned routine's own emoji/name,
// or the calm rest-day slate.
export function heroVisual({ isActive, isDone, hasPlanned, isSubstituted, isWeekComplete, currentRoutine }) {
  if (isActive) {
    return { iconName: 'bolt', colorKey: 'emerald' }
  }
  if (isWeekComplete) {
    return { iconName: 'trophy', colorKey: 'emerald' }
  }
  if (isDone) {
    return { iconName: 'trophy', colorKey: 'blue' }
  }
  if (isSubstituted) {
    return { iconName: 'sparkles', colorKey: 'purple' }
  }
  if (hasPlanned) {
    const glyph = currentRoutine?.emoji ? glyphOf(currentRoutine.emoji) : 'dumbbell'
    if (currentRoutine?.type === 'warmup' || currentRoutine?.category === 'warmup' || glyph === 'flame') {
      return { iconName: glyph, colorKey: 'peach' }
    }
    if (currentRoutine?.type === 'cardio' || currentRoutine?.category === 'cardio' || ['figureRun', 'bike', 'swim', 'boxing'].includes(glyph)) {
      return { iconName: glyph, colorKey: 'cyan' }
    }
    const n = (currentRoutine?.name || '').toLowerCase()
    if (n.includes('فشاری') || n.includes('push') || n.includes('chest') || n.includes('سینه') || glyph === 'arm') {
      return { iconName: glyph, colorKey: 'blue' }
    }
    if (n.includes('کششی') || n.includes('pull') || n.includes('back') || n.includes('پشت') || glyph === 'pullup') {
      return { iconName: glyph, colorKey: 'peach' }
    }
    if (n.includes('پا') || n.includes('leg') || n.includes('squat') || glyph === 'legs') {
      return { iconName: glyph, colorKey: 'mint' }
    }
    if (glyph === 'kettlebell' || glyph === 'barbell') {
      return { iconName: glyph, colorKey: 'indigo' }
    }
    return { iconName: glyph, colorKey: 'indigo' }
  }
  return { iconName: 'batteryCharging', colorKey: 'slate' }
}
