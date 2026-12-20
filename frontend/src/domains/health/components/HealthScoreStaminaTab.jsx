import { fmtNum } from '@shared/lib/i18n/format.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { HealthCardShell, HealthCardHeader, HealthInsightTip } from './HealthCardPrimitives.jsx'

const STAMINA_DRIVERS = [
  {
    icon: 'calendar',
    tone: 'purple',
    titleFa: 'تداوم هفتگی تمرین',
    titleEn: 'Weekly training consistency',
    noteFa: 'سه تا پنج جلسهٔ منظم در هفته، بیشترین اثر ماندگار را بر ظرفیت کاری و استقامت دارد.',
    noteEn: 'Three to five steady sessions weekly build durable work capacity.',
  },
  {
    icon: 'gauge',
    tone: 'blue',
    titleFa: 'تعادل فشار حرکات (ACWR)',
    titleEn: 'Balanced movement load',
    noteFa: 'نگه‌داشتن نسبت بار بین ۰.۸ تا ۱.۳ مانع فرسودگی می‌شود و اجازهٔ رشد تدریجی می‌دهد.',
    noteEn: 'Keeping acute:chronic load between 0.8 and 1.3 sustains safe adaptation.',
  },
  {
    icon: 'moon',
    tone: 'indigo',
    titleFa: 'کالری کافی و خواب',
    titleEn: 'Fueling and sleep',
    noteFa: 'بدون خواب کافی و جبران کالری‌سوزی، فشار تمرین به استقامت تبدیل نمی‌شود.',
    noteEn: 'Without enough sleep and fueling, training load turns into fatigue.',
  },
]

/** Score-based training endurance tiers (derived strictly from real workout, load & burn data). */
export function StaminaRankCard({ stamina, tr, isFa }) {
  const bands = stamina?.bands || []
  const bandIndex = stamina?.bandIndex
  const gap = stamina?.gapToNextBand

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader
        title={tr('سطح استقامت تمرینی', 'Training endurance tier')}
        subtitle={
          stamina?.score != null
            ? tr(`امتیاز فعلی: ${fmtNum(stamina.score)} از ۱۰۰`, `Current score: ${stamina.score}/100`)
            : tr('بر اساس بار تمرین، کالری و تداوم', 'From load, calories & consistency')
        }
        icon="trophy"
        showOpen={false}
      />
      <div className="mt-3.5 space-y-1.5">
        {bands.map((b, idx) => {
          const active = bandIndex === idx
          return (
            <div
              key={b.id}
              className="flex items-center gap-2.5 px-3 py-2.5 rounded-[14px]"
              style={{
                backgroundColor: active ? `${b.color}18` : 'var(--rscore-soft)',
                border: active ? `1px solid ${b.color}55` : '1px solid transparent',
              }}
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: b.color }} />
              <span className={`text-[12px] ${active ? 'font-black text-[var(--rscore-ink)]' : 'font-semibold text-[var(--rscore-ink)]'}`}>
                {isFa ? b.labelFa : b.labelEn}
              </span>
              <span className="ms-auto text-[10.5px] text-[var(--rscore-muted)] tabular-nums">
                {isFa ? b.rangeFa : b.rangeEn}
              </span>
              {active && (
                <span className="px-2 py-0.5 rounded-[7px] text-[9px] font-black text-white" style={{ backgroundColor: b.color }}>
                  {tr('تو', 'You')}
                </span>
              )}
            </div>
          )
        })}
      </div>
      <HealthInsightTip
        text={
          bandIndex == null
            ? tr('با ثبت تمرین‌ها و کالری‌سوزی روزانه، جایگاه واقعی شما در این سطوح مشخص می‌شود.', 'Log workouts and daily active calories to place your real endurance tier.')
            : bandIndex === 0
              ? tr('در بالاترین سطح استقامت تمرینی هستی؛ تعادل فشار و ریکاوری را حفظ کن.', 'You are in the highest endurance tier; keep load and recovery balanced.')
              : tr(`تا سطح بعدی ${fmtNum(gap)} امتیاز فاصله داری.`, `${gap} points to the next endurance tier.`)
        }
      />
    </HealthCardShell>
  )
}

/** Real 7-day training load curve, ACWR zone gauge, calorie burn bars & weekly snapshot. */
export function StaminaGrowthCard({ stamina, tr, isFa }) {
  const growth = stamina?.growthSeries || { kind: 'load', points: [] }
  const pts = growth.points || []
  const values = pts.map(p => Number(p.value) || 0)
  const minVal = values.length ? Math.min(...values) - 2 : 0
  const maxVal = values.length ? Math.max(...values) + 2 : 10
  const span = Math.max(1, maxVal - minVal)

  const w = 300
  const h = 84
  const padY = 8
  const coords = pts.map((p, i) => ({
    x: pts.length <= 1 ? w / 2 : w - (i / (pts.length - 1)) * w,
    y: h - padY - (((Number(p.value) || 0) - minVal) / span) * (h - padY * 2),
  }))
  const lineD = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x.toFixed(1)} ${c.y.toFixed(1)}`).join(' ')
  const areaD = coords.length ? `${lineD} L ${coords[coords.length - 1].x.toFixed(1)} ${h} L ${coords[0].x.toFixed(1)} ${h} Z` : ''
  const head = coords[coords.length - 1]
  const load = stamina?.load || {}
  const cal = stamina?.calories || {}
  const weekSeries = stamina?.weekSeries || []
  const calGoal = cal.dailyGoal || 600
  const calPeak = Math.max(calGoal, ...weekSeries.map(d => d.activeCalories || 0), 1)

  const acwrPinPct = load.acwr != null
    ? Math.max(4, Math.min(96, ((Number(load.acwr) - 0.4) / 1.4) * 100))
    : null

  const quickStats = [
    { label: tr('جلسات هفته', 'Sessions'), val: load.weeklySessions != null ? fmtNum(load.weeklySessions) : '—' },
    { label: tr('دقیقه تمرین', 'Minutes'), val: load.weeklyMinutes != null ? fmtNum(load.weeklyMinutes) : '—' },
    { label: tr('ست‌های موثر', 'Hard sets'), val: load.weeklyHardSets != null ? fmtNum(load.weeklyHardSets) : '—' },
    { label: tr('روزهای پویا', 'Active days'), val: load.activeDays7 != null ? fmtNum(load.activeDays7) : '—' },
  ]

  return (
    <HealthCardShell variant="scores" toneClass="blue" className="rscore-card">
      <HealthCardHeader
        title={tr('مسیر رشد بار و کالری‌سوزی', 'Load & calorie burn trend')}
        subtitle={tr('بار تمرینی ۷ روز اخیر', 'Last 7 days training load')}
        icon="trendingUp"
        showOpen={false}
      />

      <div className="flex items-baseline justify-between gap-2 mt-3">
        <div className="flex items-baseline gap-1.5">
          <strong className="text-[24px] font-black tabular-nums text-[var(--rscore-ink)]">
            {load.acute != null ? fmtNum(load.acute) : '—'}
          </strong>
          <span className="text-[10.5px] font-semibold text-[var(--rscore-muted)]">
            {tr('میانگین بار روزانه', 'avg daily load')}
          </span>
        </div>
        {growth.delta != null && (
          <span
            className="px-2.5 py-1 rounded-[10px] text-[10px] font-black tabular-nums"
            style={{
              backgroundColor: growth.delta >= 0 ? 'rgba(15, 159, 122, 0.12)' : 'rgba(217, 119, 6, 0.12)',
              color: growth.delta >= 0 ? '#0F9F7A' : '#D97706',
            }}
          >
            <bdi dir="ltr">{growth.delta >= 0 ? '+' : ''}{fmtNum(growth.delta)}</bdi>
          </span>
        )}
      </div>

      {coords.length >= 2 && values.some(v => v > 0) ? (
        <svg viewBox={`0 0 ${w} ${h}`} className="w-full h-[88px] mt-3 overflow-visible" aria-hidden="true">
          <defs>
            <linearGradient id="stamina-growth-fill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5BE8" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#8B5BE8" stopOpacity="0.01" />
            </linearGradient>
          </defs>
          <path d={areaD} fill="url(#stamina-growth-fill)" />
          <path d={lineD} fill="none" stroke="#8B5BE8" strokeWidth="2.4" strokeLinejoin="round" strokeLinecap="round" />
          {head && (
            <>
              <circle cx={head.x} cy={head.y} r="6" fill="var(--rscore-dot-ring, #fff)" />
              <circle cx={head.x} cy={head.y} r="4" fill="#8B5BE8" />
            </>
          )}
        </svg>
      ) : (
        <p className="m-0 mt-3 text-xs text-[var(--rscore-muted)]">
          {tr('با ثبت تمرین‌ها و کالری‌سوزی، منحنی بار نمایش داده می‌شود.', 'Log workouts and active burn to plot your load curve.')}
        </p>
      )}

      {/* 4-tile real-data weekly summary */}
      <div className="grid grid-cols-4 gap-1.5 mt-3">
        {quickStats.map(item => (
          <div key={item.label} className="rounded-[12px] py-2 px-1.5 bg-[var(--rscore-soft)] text-center">
            <div className="text-[14px] font-black tabular-nums text-[var(--rscore-ink)]">{item.val}</div>
            <div className="text-[8.5px] font-bold text-[var(--rscore-muted)] mt-0.5 truncate">{item.label}</div>
          </div>
        ))}
      </div>

      {/* ACWR & Calorie Burn Summary Strip */}
      <div className="grid grid-cols-2 gap-2.5 mt-3">
        <div className="rounded-[15px] p-2.5 bg-[var(--rscore-soft)]">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--rscore-muted)]">
            <Icon name="activity" size={12} />
            <span>{tr('فشار حرکات (ACWR)', 'Load ratio (ACWR)')}</span>
          </div>
          <div className="text-[16px] font-black tabular-nums mt-1" style={{ color: load.color || 'var(--rscore-ink)' }}>
            {load.acwr != null ? fmtNum(load.acwr) : '—'}
          </div>
          <div className="rscore-acwr-track mt-2" aria-hidden="true">
            <span className="rscore-acwr-seg--low" />
            <span className="rscore-acwr-seg--opt" />
            <span className="rscore-acwr-seg--high" />
            {acwrPinPct != null && (
              <span
                className="rscore-acwr-pin"
                style={{ insetInlineStart: `${acwrPinPct}%`, '--pin-color': load.color || '#0F9F7A' }}
              />
            )}
          </div>
          <div className="text-[9.5px] font-bold mt-1.5" style={{ color: load.color || 'var(--rscore-muted)' }}>
            {isFa ? (load.labelFa || 'سابقه ناکافی') : (load.labelEn || 'No history')}
          </div>
        </div>

        <div className="rounded-[15px] p-2.5 bg-[var(--rscore-soft)]">
          <div className="flex items-center gap-1.5 text-[10px] font-bold text-[var(--rscore-muted)]">
            <Icon name="flame" size={12} />
            <span>{tr('کالری فعال (میانگین)', 'Avg active burn')}</span>
          </div>
          <div className="text-[16px] font-black tabular-nums text-[#F97316] mt-1">
            {cal.avgDaily != null ? fmtNum(cal.avgDaily) : '—'}
          </div>
          {weekSeries.length > 0 && (
            <div className="rscore-cal-bars mt-1.5" aria-hidden="true">
              <div
                className="rscore-cal-goal-line"
                style={{ bottom: `${Math.round((calGoal / calPeak) * 100)}%` }}
              />
              {weekSeries.map(d => {
                const pct = d.activeCalories ? Math.max(10, Math.round((d.activeCalories / calPeak) * 100)) : 6
                return (
                  <span
                    key={d.date}
                    className="flex-1 rounded-[3px]"
                    style={{
                      height: `${pct}%`,
                      backgroundColor: d.activeCalories >= calGoal ? '#F97316' : 'rgba(249, 115, 22, 0.35)',
                    }}
                  />
                )
              })}
            </div>
          )}
          <div className="text-[9.5px] font-semibold text-[var(--rscore-muted)] mt-1">
            {tr(`هدف: ${fmtNum(calGoal)} کالری`, `Goal: ${calGoal} kcal`)}
          </div>
        </div>
      </div>

      {/* Practical drivers of training endurance */}
      <div className="mt-4 pt-3.5 border-t border-[var(--rscore-track)]">
        <div className="text-[11.5px] font-extrabold text-[var(--rscore-ink)] mb-2.5">
          {tr('چه چیزی بالا می‌بردش', 'What actually moves it')}
        </div>
        <div className="space-y-2.5">
          {STAMINA_DRIVERS.map(item => (
            <div key={item.icon} className="flex items-start gap-2.5">
              <CardIcon name={item.icon} tone={item.tone || 'purple'} size="sm" />
              <div className="min-w-0 flex-1">
                <strong className="block text-[11px] font-extrabold text-[var(--rscore-ink)]">
                  {isFa ? item.titleFa : item.titleEn}
                </strong>
                <p className="m-0 mt-0.5 text-[10px] leading-[1.8] text-[var(--rscore-muted)]">
                  {isFa ? item.noteFa : item.noteEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </HealthCardShell>
  )
}
