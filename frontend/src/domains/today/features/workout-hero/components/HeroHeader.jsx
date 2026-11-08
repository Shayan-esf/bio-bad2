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

          <h2 className="text-lg sm:text-[19px] font-black text-[var(--label)] m-0 tracking-tight leading-snug line-clamp-2">
            {isWeekComplete
              ? (isFa ? 'همه جلسات این هفته انجام شد' : t('All sessions this week completed'))
              : todayName || (isDone ? (isFa ? 'تمرین تکمیل‌شده امروز' : t("Today's Workout")) : isSubstituted ? (isFa ? 'جلسه جایگزین‌شده' : t('Substituted Session')) : (isFa ? 'روز استراحت و ریکاوری' : t('Rest day')))}
          </h2>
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
