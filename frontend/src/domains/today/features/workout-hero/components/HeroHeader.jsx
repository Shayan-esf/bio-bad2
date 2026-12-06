import { t } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { dayOverrideSheet } from '@app/sheets.jsx'
import { CardOpenButton } from '@shared/ui'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { compactHeroTitle } from '../lib/hero-title.js'

export default function HeroHeader({
  isFa,
  iconName,
  colorKey,
  stateTheme,
  isActive,
  isDone,
  hasPlanned,
  isSubstituted,
  isWeekComplete,
  todayName,
}) {
  const isRest = !isActive && !isDone && !hasPlanned && !isSubstituted && !isWeekComplete
  const { title: compactName, prefix: dayPrefix } = compactHeroTitle(todayName, isFa)

  const heading = isWeekComplete
    ? (isFa ? 'همه جلسات این هفته انجام شد' : t('All sessions this week completed'))
    : compactName || (isDone ? (isFa ? 'تمرین تکمیل‌شده امروز' : t("Today's Workout")) : isSubstituted ? (isFa ? 'جلسه جایگزین‌شده' : t('Substituted Session')) : (isFa ? 'روز استراحت و ریکاوری' : t('Rest day')))

  const statusText = isWeekComplete
    ? (isFa ? 'جلسه‌های ثبت‌شده را در تقویم ببین' : 'Review your logged sessions in the calendar')
    : isActive
      ? (isFa ? 'در حال اجرا' : 'Workout in progress')
      : isDone
        ? (isFa ? 'در تاریخچه ثبت شد' : 'Saved in workout history')
        : isSubstituted
          ? (isFa ? 'جایگزین‌شده برای امروز' : 'Replaced with another session')
          : hasPlanned
            ? (isFa ? 'برنامهٔ امروز' : "Today's plan")
            : (isFa ? 'برای امروز جلسهٔ تمرینی برنامه‌ریزی نشده' : 'No workout is scheduled for today')

  const subtitle = !isWeekComplete && dayPrefix ? `${dayPrefix} · ${statusText}` : statusText

  return (
    <div className={`flex items-center justify-between gap-3 ${isRest ? 'mb-2' : 'mb-3.5'}`}>
      <div className="flex items-center gap-3 min-w-0">
        <CardIcon name={iconName} tone={colorKey} size="md" />

        <div className="min-w-0 text-start">
          <h3
            title={todayName || undefined}
            className="m-0 truncate text-sm font-extrabold leading-tight text-[var(--label)] sm:text-base"
          >
            {heading}
          </h3>
          <p className="mt-0.5 truncate text-xs leading-snug text-[var(--label-2)]">
            {subtitle}
          </p>
        </div>
      </div>

      {/* Quick Edit/Change Plan Button */}
      <CardOpenButton
        size="sm"
        iconName="pencil"
        iconSize={15}
        label={t('Edit')}
        onClick={() => dayOverrideSheet(todayISO())}
        className="shrink-0"
      />
    </div>
  )
}
