// Goal-aware delta semantics for the weight domain: moving toward the target reads
// as success, moving away as a gentle warning (never alarm red), no target = neutral.
export function weightDeltaTone(delta, targetW, currentW) {
  if (delta == null || delta === 0 || !targetW || currentW == null) return 'neutral'
  const wantsGain = Number(targetW) > Number(currentW)
  return (delta > 0) === wantsGain ? 'good' : 'warn'
}

export const DELTA_TONE_CLASS = {
  good: 'bg-[var(--status-good-bg)] text-[var(--status-good-text)]',
  warn: 'bg-[var(--status-medium-bg)] text-[var(--status-medium-text)]',
  neutral: 'bg-[var(--surface-3)] text-[var(--label-2)]',
}
