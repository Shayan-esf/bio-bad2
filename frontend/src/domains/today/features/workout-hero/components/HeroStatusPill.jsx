import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function HeroStatusPill({ isFa, isActive, isDone, hasPlanned, isSubstituted, stateTheme }) {
  return (
    <div className="flex items-center gap-2 mb-1">
      {isActive ? (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${stateTheme.dotBg} animate-pulse`} />
          {isFa ? 'جلسه فعال در حال اجرا' : t('Workout in progress')}
        </span>
      ) : isDone ? (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
          <Icon name="check" style={{ fontSize: 10.5 }} />
          {isFa ? 'تمرین امروز تکمیل شد' : t('Workout completed')}
        </span>
      ) : isSubstituted ? (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
          <Icon name="sparkles" style={{ fontSize: 10.5 }} />
          {isFa ? 'جلسه قبلاً در روز دیگر انجام شده' : t('Session completed elsewhere')}
        </span>
      ) : hasPlanned ? (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${stateTheme.dotBg}`} />
          {isFa ? 'برنامه امروز شما' : t("Today's Plan")}
        </span>
      ) : (
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold border ${stateTheme.pillBg}`}>
          <Icon name="batteryCharging" style={{ fontSize: 10 }} />
          {isFa ? 'روز استراحت و ریکاوری' : t('Rest day')}
        </span>
      )}
    </div>
  )
}
