import { t } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { dayOverrideSheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import HeroStatusPill from './HeroStatusPill.jsx'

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

  return (
    <div className={`flex items-start justify-between gap-3 ${isRest ? 'mb-2' : 'mb-3.5'}`}>
      <div className="flex items-start gap-3 min-w-0">
        <CardIcon name={iconName} tone={colorKey} size="md" />

        <div className="min-w-0 text-start">
          <HeroStatusPill
            isFa={isFa}
            isActive={isActive}
            isDone={isDone}
            hasPlanned={hasPlanned}
            isSubstituted={isSubstituted}
            isWeekComplete={isWeekComplete}
            stateTheme={stateTheme}
          />

          <h3 className="m-0 line-clamp-2 text-sm font-extrabold leading-tight text-[var(--label)] sm:text-base">
            {isWeekComplete
              ? (isFa ? 'همه جلسات این هفته انجام شد' : t('All sessions this week completed'))
              : todayName || (isDone ? (isFa ? 'تمرین تکمیل‌شده امروز' : t("Today's Workout")) : isSubstituted ? (isFa ? 'جلسه جایگزین‌شده' : t('Substituted Session')) : (isFa ? 'روز استراحت و ریکاوری' : t('Rest day')))}
          </h3>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--label-2)]">
            {isWeekComplete
              ? (isFa ? 'جلسه‌های ثبت‌شده را در تقویم ببین' : 'Review your logged sessions in the calendar')
              : isActive
                ? (isFa ? 'جلسهٔ تمرین در حال اجراست' : 'Your workout is in progress')
                : isDone
                  ? (isFa ? 'جلسهٔ امروز در تاریخچهٔ تمرین ثبت شده' : 'Today’s session is saved in your workout history')
                  : isSubstituted
                    ? (isFa ? 'برنامهٔ امروز با یک جلسهٔ دیگر جایگزین شده' : 'Today’s plan has been replaced with another session')
                    : hasPlanned
                      ? (isFa ? 'جلسهٔ برنامه‌ریزی‌شده برای امروز' : 'Your scheduled session for today')
                      : (isFa ? 'برای امروز جلسهٔ تمرینی برنامه‌ریزی نشده' : 'No workout is scheduled for today')}
          </p>
        </div>
      </div>

      {/* Quick Edit/Change Plan Button */}
      <button
        type="button"
        onClick={() => dayOverrideSheet(todayISO())}
        className="shrink-0 w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-2xs"
        title={isFa ? 'تغییر یا تنظیم برنامه امروز' : t('Edit')}
        aria-label={t('Edit')}
      >
        <Icon name="pencil" style={{ fontSize: 13 }} />
      </button>
    </div>
  )
}
