const BADGE = {
  idle: 'bg-black/5 dark:bg-white/5 text-[var(--label-3)]',
  fasting: 'bg-purple-500/15 text-purple-600 dark:text-purple-400',
  goal: 'bg-amber-500/15 text-amber-600 dark:text-amber-300',
  eating: 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400',
  eatingOver: 'bg-emerald-500/20 text-emerald-700 dark:text-emerald-300',
  stale: 'bg-rose-500/15 text-rose-600 dark:text-rose-400',
}

const LABEL_FA = {
  idle: 'آماده شروع',
  fasting: 'درحال ناشتایی',
  goal: 'هدف تکمیل شد',
  eating: 'پنجره تغذیه',
  eatingOver: 'پنجره غذا تمام شد',
  stale: 'بیش از ۲۶ ساعت',
}

const LABEL_EN = {
  idle: 'Idle',
  fasting: 'Fasting',
  goal: 'Goal reached',
  eating: 'Eating window',
  eatingOver: 'Eating window over',
  stale: 'Over 26 hours',
}

export default function FastingStatusBadge({ status, isFa, className = '' }) {
  const key = BADGE[status] ? status : 'idle'
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black whitespace-nowrap ${BADGE[key]} ${className}`}>
      {isFa ? LABEL_FA[key] : LABEL_EN[key]}
    </span>
  )
}
