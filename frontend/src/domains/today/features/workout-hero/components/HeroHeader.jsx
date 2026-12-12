import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import '@shared/ui/card-header.css'
import { getRestReasonMeta } from './RestReasonSheet.jsx'

const DAY_PREFIX_RE = /^((?:روز|جلسهٔ?|بخش)\s+[\u0600-\u06FF\d]+|(?:day|session|workout)\s+[a-z0-9]+)\s*(?:[:：]|[-–—]\s+|\s+[-–—]\s+)/i
const TRAILING_CARDIO_RE = /\s*(?:[،,]?\s*و\s+هوازی|[،,]\s*هوازی|[-–—]\s*هوازی|,?\s*(?:&|and|\+)\s*cardio|,\s*cardio|[-–—]\s*cardio)\s*$/i

function parseRoutineTitle(name, isFa) {
  const raw = typeof name === 'string' ? name.trim() : ''
  if (!raw) return { sessionLabel: null, title: '' }
  const m = raw.match(DAY_PREFIX_RE)
  const sessionLabel = m ? (isFa ? m[1].trim().replace(/^روز\s+/, 'جلسه ') : m[1].trim()) : null
  const withoutPrefix = m ? (raw.slice(m[0].length).trim() || raw) : raw
  const withoutCardio = withoutPrefix.replace(TRAILING_CARDIO_RE, '').trim()
  return { sessionLabel, title: withoutCardio || withoutPrefix }
}

export default function HeroHeader({
  isFa,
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
  substitutedForDayLabel = '',
  isOverridden = false,
  reasonTag = null,
  iconName = null,
  tone = 'blue',
}) {
  const reason = getRestReasonMeta(reasonTag)
  const { sessionLabel, title: cleanTitle } = parseRoutineTitle(todayName, isFa)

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

  const eyebrow = isWeekComplete
    ? (isFa ? 'هفته تکمیل شد' : 'Week complete')
    : isActive
      ? (isFa ? 'در حال اجرا' : 'In progress')
      : isDone
        ? (isOffRoutineDone
            ? (isFa
                ? (substitutedForDayLabel ? `جایگزین ${substitutedForDayLabel}` : 'جایگزین')
                : (substitutedForDayLabel ? `For ${substitutedForDayLabel}` : 'Off-routine'))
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
                      : (sessionLabel || (isFa ? (isSelectedToday ? 'برنامهٔ امروز' : 'برنامهٔ تمرین') : (isSelectedToday ? "TODAY'S ROUTINE" : 'PLANNED ROUTINE'))))
                  : null

  const headerTone = tone === 'emerald' ? 'mint' : tone

  return (
    <div className="mb-4 text-start">
      <div className="card-header-core !mb-0 !justify-start" data-tone={headerTone}>
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          {!hasPlanned && !isActive && !isDone && !isSubstituted && !isWeekComplete && (
            <span className="card-header-squircle" aria-hidden="true">
              <Icon name={!iconName || iconName === 'calendar' ? 'dumbbell' : iconName} className="card-header-glyph" />
            </span>
          )}
          <div className="min-w-0 flex-1">
            {eyebrow && (
              <span className={`block text-[11px] font-bold tracking-wide text-[var(--label-3)] ${!isFa ? 'uppercase' : ''}`}>
                {eyebrow}
              </span>
            )}
            <h3 title={todayName || undefined} className="card-header-title min-w-0">
              {heading}
            </h3>
          </div>
        </div>
      </div>
    </div>
  )
}
