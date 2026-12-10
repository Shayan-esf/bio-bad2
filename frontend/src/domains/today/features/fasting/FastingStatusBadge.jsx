const BADGE = {
  idle: 'bg-black/5 dark:bg-white/5 text-[var(--label-3)]',
  fasting: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  goal: 'bg-blue-500/15 text-blue-600 dark:text-blue-300',
  eating: 'bg-blue-500/15 text-blue-600 dark:text-blue-400',
  eatingOver: 'bg-blue-500/20 text-blue-700 dark:text-blue-300',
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
  if (key === 'fasting') return null
  return (
    <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black whitespace-nowrap ${BADGE[key]} ${className}`}>
      {isFa ? LABEL_FA[key] : LABEL_EN[key]}
    </span>
  )
}
