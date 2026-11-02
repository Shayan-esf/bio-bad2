// The six-state dot behind each day of the week strip. Kept out of the JSX so the colour table is
// readable on its own — the order of the branches is the priority of the states.
export function stripDotClass({ done, eff, isPast, ovr, note, substituted }) {
  // 1. Scheduled & Completed -> Emerald green
  // 2. Unscheduled & Completed -> Cyan / Sky (Bonus / Extra)
  // 3. Substituted Session (done on another day) -> Purple
  // 4. Scheduled & Missed (past date without workout) -> Rose / Red
  // 5. Scheduled & Upcoming/Today -> Blue (or Amber if rescheduled)
  // 6. Day note on off-day -> Purple
  // 7. Rest day -> Transparent
  if (done && eff) return 'bg-emerald-500 shadow-[0_0_6px_rgba(16,185,129,0.7)]'
  if (done && !eff) return 'bg-cyan-500 shadow-[0_0_6px_rgba(6,182,212,0.85)] ring-1 ring-cyan-400/50'
  if (substituted) return 'bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.7)] ring-1 ring-purple-400/40'
  if (!done && eff && isPast) return 'bg-rose-500 shadow-[0_0_6px_rgba(244,63,94,0.8)]'
  if (!done && eff && !isPast) {
    return ovr
      ? 'bg-amber-500 shadow-[0_0_6px_rgba(245,158,11,0.7)]'
      : 'bg-[#155dfc] shadow-[0_0_6px_rgba(21,93,252,0.6)]'
  }
  if (note) return 'bg-purple-500 shadow-[0_0_6px_rgba(168,85,247,0.7)]'
  return 'bg-transparent'
}
