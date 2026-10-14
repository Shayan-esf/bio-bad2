import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { loadOfWeeklyPlan, rankOf, MUSCLE_NAME } from '../../../../lib/exercise/muscles.js'
import { t, getLang, baseLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { tappable } from '../../../../lib/hooks/use-sheet-keyboard.js'
import Icon from '../../../../components/ui/Icon.jsx'

const INITIAL_ROWS = 6

export default function WeeklyPlanVolume({ S, nav: navProp }) {
  const navigate = useNavigate()
  const nav = navProp || navigate
  const [all, setAll] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const load = loadOfWeeklyPlan(S)
  const muscles = rankOf(load).worked
  const shownMuscles = all ? muscles : muscles.slice(0, INITIAL_ROWS)
  const totalSets = Math.round(Object.values(load).reduce((sum, v) => sum + v, 0) * 10) / 10
  const hasData = muscles.length > 0 && totalSets > 0

  const SPLIT_DEFS = useMemo(() => ({
    push: {
      key: 'push',
      name: isFa ? 'فشاری' : 'Push',
      sub: isFa ? 'سینه / سرشانه' : 'Chest & Delts',
      color: '#3b82f6',
      muscles: ['chest', 'deltoids', 'triceps', 'serratus'],
    },
    pull: {
      key: 'pull',
      name: isFa ? 'کششی' : 'Pull',
      sub: isFa ? 'پشت / زیربغل' : 'Back & Biceps',
      color: '#6366f1',
      muscles: ['upper-back', 'trapezius', 'biceps', 'forearm'],
    },
    legs: {
      key: 'legs',
      name: isFa ? 'پا' : 'Legs',
      sub: isFa ? 'ران / سرینی' : 'Quads & Glutes',
      color: '#10b981',
      muscles: ['gluteal', 'quadriceps', 'hamstring', 'adductors', 'hip-flexors', 'calves', 'tibialis'],
    },
    core: {
      key: 'core',
      name: isFa ? 'شکم و تنه' : 'Core',
      sub: isFa ? 'شکم / فیله' : 'Abs & Lower back',
      color: '#f59e0b',
      muscles: ['abs', 'obliques', 'lower-back'],
    },
  }), [isFa])

  const splitStats = useMemo(() => {
    const stats = { push: 0, pull: 0, legs: 0, core: 0 }
    for (const [m, s] of Object.entries(load)) {
      if (SPLIT_DEFS.push.muscles.includes(m)) stats.push += s
      else if (SPLIT_DEFS.pull.muscles.includes(m)) stats.pull += s
      else if (SPLIT_DEFS.legs.muscles.includes(m)) stats.legs += s
      else if (SPLIT_DEFS.core.muscles.includes(m)) stats.core += s
    }
    const sum = stats.push + stats.pull + stats.legs + stats.core || 1
    return {
      push: { sets: Math.round(stats.push * 10) / 10, pct: Math.round((stats.push / sum) * 100) },
      pull: { sets: Math.round(stats.pull * 10) / 10, pct: Math.round((stats.pull / sum) * 100) },
      legs: { sets: Math.round(stats.legs * 10) / 10, pct: Math.round((stats.legs / sum) * 100) },
      core: { sets: Math.round(stats.core * 10) / 10, pct: Math.round((stats.core / sum) * 100) },
    }
  }, [load, SPLIT_DEFS])

  return (
    <div
      className="card card-activity card-spec"
      id="weekly-volume"
      data-weekly-muscle-volume
      {...tappable(() => nav('/plan'))}
      style={{ cursor: 'pointer' }}
    >
      <div className="card-spec-header">
        <div className="card-spec-header-right">
          <span className="card-icon-squircle mint">
            <Icon name="layers" />
          </span>
          <div>
            <h2 className="card-spec-title" style={{ margin: 0 }}>
              {isFa ? 'برنامه‌ریزی حجم عضلانی هفتگی' : t('Weekly muscle volume')}
            </h2>
            <div className="card-spec-sub">
              {isFa ? 'توزیع هدف‌گذاری ست‌های تمرینی در طول هفته' : t('Sets programmed across all weekday routines and rotations.')}
            </div>
          </div>
        </div>
        <button
          className="card-circle-open-btn"
          onClick={e => { e.stopPropagation(); nav('/plan') }}
          aria-label={t('Plan')}
          type="button"
        >
          <span className="sr-only">{t('Plan')}</span>
          <Icon name="chevronRight" />
        </button>
      </div>

      <div className="card-spec-metric-row">
        <div className="card-spec-metric-val">
          {hasData ? (isFa ? toPersianDigits(totalSets) : totalSets) : '۰'}
          <span className="card-spec-unit"> {isFa ? 'ست در هفته' : t('sets / wk')}</span>
        </div>
        <div className="card-spec-badge green">
          <span className="card-spec-dot" />
          {hasData ? (isFa ? `${toPersianDigits(muscles.length)} عضله هدف` : `${muscles.length} targets`) : (isFa ? 'بدون برنامه' : t('No target'))}
        </div>
      </div>

      <div className="card-spec-metric-desc">
        {hasData
          ? (isFa ? 'سهم حجمی عضلات در روتین‌ها و الگوهای فعال چرخه تمرینی' : t('Programmed in weekday routines and active rotations.'))
          : (isFa ? 'هنوز تمرینی برای روزهای هفته اختصاص داده نشده است.' : t('No routines assigned to your schedule yet.'))}
      </div>

      {hasData ? (
        <div className="flex flex-col gap-3 my-1" onClick={e => e.stopPropagation()}>
          {/* Functional Split Volume Distribution Spectrum Bar */}
          <div className="card-spec-chart" style={{ padding: '12px 14px', margin: 0 }}>
            <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] mb-2.5">
              <span>{isFa ? 'توزیع حجم اسپلیت‌های حرکتی' : t('Movement split distribution')}</span>
              <span className="text-[11px] font-semibold text-[var(--accent)]">
                {isFa ? `${toPersianDigits(totalSets)} ست کل` : `${totalSets} total sets`}
              </span>
            </div>

            {/* Segmented Spectrum Progress Bar */}
            <div className="w-full h-3 rounded-full bg-[var(--surface-3)] overflow-hidden flex gap-0.5 p-0.5">
              {Object.keys(SPLIT_DEFS).map(key => {
                const def = SPLIT_DEFS[key]
                const stat = splitStats[key]
                if (!stat || stat.pct <= 0) return null
                return (
                  <div
                    key={key}
                    className="h-full first:rounded-s-full last:rounded-e-full transition-all duration-300"
                    style={{ width: `${stat.pct}%`, backgroundColor: def.color }}
                    title={`${def.name}: ${stat.sets} ${isFa ? 'ست' : 'sets'} (${stat.pct}%)`}
                  />
                )
              })}
            </div>

            {/* Split Legend Matrix */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mt-3 pt-2 border-t border-[var(--sep)]">
              {Object.keys(SPLIT_DEFS).map(key => {
                const def = SPLIT_DEFS[key]
                const stat = splitStats[key]
                return (
                  <div key={key} className="flex flex-col gap-0.5 p-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full flex-none" style={{ backgroundColor: def.color }} />
                      <span className="text-[11px] font-bold text-[var(--label-1)] truncate">{def.name}</span>
                    </div>
                    <div className="flex items-baseline justify-between mt-0.5">
                      <span className="text-xs font-black text-[var(--label-1)]">
                        {isFa ? toPersianDigits(stat.sets) : stat.sets} <span className="text-[10px] text-[var(--label-3)] font-normal">{isFa ? 'ست' : 'sets'}</span>
                      </span>
                      <span className="text-[10px] font-semibold text-[var(--label-3)]">
                        {isFa ? `${toPersianDigits(stat.pct)}٪` : `${stat.pct}%`}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Muscle Hypertrophy Volume Status Matrix */}
          <div className="card-spec-chart" style={{ padding: '12px 14px', margin: 0 }}>
            <div className="flex items-center justify-between text-xs font-bold text-[var(--label-2)] mb-2.5">
              <span>{isFa ? 'ماتریس حجم عضلانی (ست در هفته)' : t('Muscle volume matrix')}</span>
              <span className="text-[11px] font-normal text-[var(--label-3)]">
                {isFa ? 'کف بهینه: ۱۰+ ست' : 'Optimal: 10+ sets'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {shownMuscles.map(m => {
                const sets = Math.round((load[m] || 0) * 10) / 10
                const isOptimal = sets >= 10
                const isMaintenance = sets >= 6 && sets < 10

                return (
                  <div
                    key={m}
                    className="flex items-center justify-between p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]"
                  >
                    <div className="flex flex-col min-w-0 pr-1">
                      <span className="text-xs font-bold text-[var(--label-1)] truncate">
                        {t(MUSCLE_NAME[m])}
                      </span>
                      <span className="text-[10px] text-[var(--label-3)] font-medium mt-0.5">
                        {isFa ? toPersianDigits(sets) : sets} {isFa ? 'ست' : 'sets'}
                      </span>
                    </div>

                    <span
                      className={`text-[9.5px] font-extrabold px-1.5 py-0.5 rounded-md flex-none border ${
                        isOptimal
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                          : isMaintenance
                          ? 'bg-blue-500/10 text-blue-600 dark:text-blue-400 border-blue-500/20'
                          : 'bg-slate-500/10 text-slate-500 dark:text-slate-400 border-slate-500/20'
                      }`}
                    >
                      {isOptimal
                        ? (isFa ? 'بهینه' : 'Optimal')
                        : isMaintenance
                        ? (isFa ? 'نگه‌دارنده' : 'Maintain')
                        : (isFa ? 'پایه' : 'Base')}
                    </span>
                  </div>
                )
              })}
            </div>

            {muscles.length > INITIAL_ROWS && (
              <div className="text-center pt-2 mt-1">
                <button
                  type="button"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)] hover:opacity-80 transition-opacity bg-transparent border-0 cursor-pointer p-1"
                  onClick={() => setAll(v => !v)}
                >
                  <span>
                    {all
                      ? (isFa ? 'نمایش کمتر' : t('Show less'))
                      : (isFa ? `نمایش همه (${toPersianDigits(muscles.length)} عضله)` : t('Show all ({0})', muscles.length))}
                  </span>
                  <Icon name={all ? 'chevronUp' : 'chevronDown'} style={{ fontSize: 13 }} />
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="card-spec-empty">
          <div className="card-spec-empty-icon">
            <Icon name="layers" />
          </div>
          <div className="card-spec-empty-title">
            {isFa ? 'حجم تمرینی ثبت نشده' : t('No planned volume')}
          </div>
          <div className="card-spec-empty-sub">
            {isFa ? 'با تنظیم روتین‌ها و روزهای تمرینی در صفحه برنامه، توزیع حجم عضلانی شما در اینجا محاسبه و نمایش داده می‌شود.' : t('Assign routines to days in your Plan to see weekly muscle volume distribution.')}
          </div>
          <button className="card-spec-empty-btn" onClick={() => nav('/plan')} type="button">
            <Icon name="calendar" />
            <span>{isFa ? 'رفتن به صفحه برنامه' : t('Go to Plan')}</span>
          </button>
        </div>
      )}

      <div className="card-spec-insight">
        <Icon name="sparkles" />
        <span>
          {hasData
            ? (isFa
                ? 'برای حداکثر رشد هایپرتروفی، بین ۱۰ الی ۲۰ ست مستقیم در هفته برای هر گروه عضلانی اصلی با شدت RIR ۱ الی ۳ توصیه می‌شود.'
                : t('10-20 weekly hard sets per muscle group is the optimal hypertrophy sweet spot.'))
            : (isFa
                ? 'با اختصاص روتین‌ها به روزهای هفته، هوش تحلیلی برنامه تعادل و حجم عضلات را ارزیابی خواهد کرد.'
                : t('Assign routines to days to unlock muscle balance insights.'))}
        </span>
      </div>
    </div>
  )
}
