import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { getRestReasonMeta } from './RestReasonSheet.jsx'

const DAY_PREFIX_RE = /^((?:روز|جلسهٔ?|بخش)\s+[\u0600-\u06FF\d]+|(?:day|session|workout)\s+[a-z0-9]+)\s*(?:[:：]|[-–—]\s+|\s+[-–—]\s+)/i

function splitDayPrefix(name) {
  const raw = typeof name === 'string' ? name.trim() : ''
  if (!raw) return { prefix: null, title: '' }
  const m = raw.match(DAY_PREFIX_RE)
  if (!m) return { prefix: null, title: raw }
  const rest = raw.slice(m[0].length).trim()
  return rest ? { prefix: m[1].trim(), title: rest } : { prefix: null, title: raw }
}

export default function HeroHeader({
  isFa,
  iconName,
  isActive,
  isDone,
  hasPlanned,
  isSubstituted,
  isWeekComplete,
  todayName,
  isSelectedToday = true,
  isSelectedPast = false,
  isSelectedFrozen = false,
  isOffRoutineDone = false,
  isOverridden = false,
  reasonTag = null,
}) {
  const reason = getRestReasonMeta(reasonTag)
  const { title: cleanTitle } = splitDayPrefix(todayName)

  const heading = isWeekComplete
    ? (isFa ? 'همه جلسات این هفته انجام شد' : t('All sessions this week completed'))
    : reason && !isDone && !isActive && !isSubstituted
      ? (isFa ? `استراحت · ${reason.fa}` : `Rest · ${reason.en}`)
      : cleanTitle || (
          isDone
            ? (isFa
                ? (isSelectedToday ? 'تمرین امروز انجام شد' : 'تمرین تکمیل‌شده')
                : (isSelectedToday ? t("Today's Workout") : t('Completed workout')))
            : isSubstituted
              ? (isFa ? 'جلسه جایگزین‌شده' : t('Substituted Session'))
              : (isFa ? 'روز استراحت و ریکاوری' : t('Rest day'))
        )

  // Short, focused status badge — date & day prefix sit quietly beside it
  const statusTag = isWeekComplete
    ? (isFa ? 'هفته تکمیل شد' : 'Week complete')
    : isActive
      ? (isFa ? 'در حال اجرا' : 'In progress')
      : isDone
        ? (isOffRoutineDone
            ? (isFa ? 'جایگزین' : 'Off-routine')
            : (isFa ? 'تکمیل‌شده' : 'Completed'))
        : isSubstituted
          ? (isFa ? 'جایگزین‌شده' : 'Substituted')
          : reason
            ? (isFa ? 'استراحت ثبت‌شده' : 'Excused rest')
            : isSelectedFrozen && hasPlanned
              ? (isFa ? 'پوشش فریز' : 'Frozen')
              : isSelectedPast && hasPlanned
                ? (isFa ? 'انجام‌نشده' : 'Missed')
                : hasPlanned
                  ? (isOverridden
                      ? (isFa ? 'تغییر موقت' : 'Rescheduled')
                      : (isFa ? (isSelectedToday ? 'برنامهٔ امروز' : 'برنامهٔ تمرین') : (isSelectedToday ? "TODAY'S ROUTINE" : 'PLANNED')))
                  : (isFa ? 'روز استراحت' : 'REST DAY')

  const badgeTone = isActive || (isDone && !isOffRoutineDone) || isWeekComplete
    ? 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
    : isSubstituted || (isDone && isOffRoutineDone)
      ? 'bg-purple-500/12 text-purple-700 dark:text-purple-300'
      : reason || (hasPlanned && isOverridden)
        ? 'bg-amber-500/14 text-amber-700 dark:text-amber-300'
        : isSelectedFrozen && hasPlanned
          ? 'bg-sky-500/12 text-sky-700 dark:text-sky-300'
          : isSelectedPast && hasPlanned
            ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400'
            : hasPlanned
              ? 'bg-blue-500/10 text-blue-700 dark:text-blue-300'
              : 'bg-black/[0.05] text-[var(--label-2)] dark:bg-white/[0.08]'

  return (
    <div className="mb-3 flex items-start justify-between gap-2 text-start">
      <h3
        title={todayName || undefined}
        className="m-0 min-w-0 flex-1 line-clamp-2 text-base font-black leading-snug tracking-tight text-[var(--label)] sm:text-lg"
      >
        {heading}
      </h3>

      <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold leading-snug ${badgeTone}`}>
        <Icon name={reason && !isDone && !isActive && !isSubstituted ? reason.icon : iconName} style={{ fontSize: 11 }} />
        <span>{statusTag}</span>
      </span>
    </div>
  )
}
