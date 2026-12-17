import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { fmtDate, fmtNum, todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { Flame } from '@domains/health/components/HealthScenes.jsx'
import useEnergyWeek from '@domains/health/features/energy-details/useEnergyWeek.js'
import '@domains/health/features/energy-details/energy-details.css'
import {
  computeWorkoutBurnAnalytics,
} from '@domains/stats/features/calorie-burn/workout-burn-analytics.js'

const DETAIL_WEEK_RANGES = [4, 12]
const INITIAL_VISIBLE_SESSIONS = 8

export default function WorkoutBurnDetail() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const presenter = useStore(s => s.presenterMode)
  const presenterKind = useStore(s => s.presenterModeKind)
  const isFa = baseLang(getLang()) === 'fa'
  const share = useShareCard()

  const today = todayISO()
  const workouts = S?.workouts || []
  const local = !MOBILE && isLocalhost() && !presenter
  const [preview, setPreview] = useState(() => (workouts.length > 0 ? 'live' : 'sample'))
  const mode = presenter ? (presenterKind === 'empty' ? 'empty' : 'sample') : local ? preview : 'live'

  // Single unified range: '7d' (daily Health EnergyDetailsView) or 4 / 8 / 12 weeks (METs workout analytics)
  const [range, setRange] = useState('7d')
  const [date, setDate] = useState(today)
  const [selectedWeekIdx, setSelectedWeekIdx] = useState(null)
  const [showAllSessions, setShowAllSessions] = useState(false)
  const [showInfo, setShowInfo] = useState(false)

  const t = (fa, en) => (isFa ? fa : en)
  const locale = t('fa-IR', 'en')
  const num = v => (v == null ? '—' : isFa ? toPersianDigits(fmtNum(v)) : fmtNum(v))
  const fmtInt = v => (v == null ? '—' : Math.round(v).toLocaleString(locale))
  const pctStr = v => (isFa ? `${toPersianDigits(fmtNum(v))}٪` : `${fmtNum(v)}%`)
  const dateLabel = (iso, options) => new Date(iso + 'T12:00:00').toLocaleDateString(locale, options)
  const unit = t('کالری', 'kcal')

  // Health EnergyDetailsView data source (Health Connect / Apple Health + remote summary + phone steps + BioPad workouts)
  const { days, loading, failed, refresh } = useEnergyWeek({ S, end: today, today, mode, isFa })
  const day = days.find(d => d.date === date) || days.at(-1)
  const { active, rest, total, goal, source, rows } = day
  const dailyPct = active == null ? 0 : Math.floor((active * 100) / goal)
  const knownDays = days.filter(d => d.active != null)
  const dailyMean = knownDays.length
    ? knownDays.reduce((sum, d) => sum + d.active, 0) / knownDays.length
    : null
  const dailyMax = Math.max(goal, ...knownDays.map(d => d.active))

  const weeksCount = typeof range === 'number' ? range : 4
  const isDailyView = range === '7d'

  const analytics = useMemo(
    () => computeWorkoutBurnAnalytics(workouts, S, { weeksCount, isFa }),
    [workouts, S, weeksCount, isFa],
  )

  const activeWeekIdx = selectedWeekIdx != null && selectedWeekIdx < analytics.buckets.length
    ? selectedWeekIdx
    : analytics.buckets.length - 1
  const activeBucket = analytics.buckets[activeWeekIdx] || analytics.buckets[analytics.buckets.length - 1]

  const sevenDayStart = days[0]?.date || today
  const sevenDayEnd = days[days.length - 1]?.date || today
  const periodSessions = useMemo(() => {
    if (!isDailyView) return analytics.sessionsInRange
    return analytics.sessionsInRange.filter(s => s.day >= sevenDayStart && s.day <= sevenDayEnd)
  }, [isDailyView, analytics.sessionsInRange, sevenDayStart, sevenDayEnd])

  const visibleSessions = showAllSessions
    ? periodSessions
    : periodSessions.slice(0, INITIAL_VISIBLE_SESSIONS)
  const hiddenCount = Math.max(0, periodSessions.length - visibleSessions.length)
  const maxSessionKcal = Math.max(1, ...periodSessions.map(s => s.burn.grossKcal || 0))
  const periodPeakId = useMemo(() => {
    if (periodSessions.length <= 1) return null
    let best = periodSessions[0]
    for (const item of periodSessions) {
      if ((item.burn.grossKcal || 0) > (best.burn.grossKcal || 0)) best = item
    }
    return best?.w?.id ?? null
  }, [periodSessions])

  const sourceName = {
    device:
      day.provider === 'healthkit'
        ? 'Apple Health'
        : day.provider === 'health-connect'
        ? 'Health Connect'
        : t('پایشگر سلامت', 'Health tracker'),
    synced: t('آخرین همگام‌سازی', 'Synced tracker'),
    app: t('فعالیت‌های بیوپاد', 'BioPad activities'),
    steps: t('برآورد از گام‌ها', 'Step estimate'),
  }[source]

  const activeLabel = day.estimated
    ? t('کالری فعال تخمینی', 'Estimated active kcal')
    : t('کالری فعال', 'Active kcal')

  const sourceNote = t(
    'اگر پایشگر کالری فعال روز را گزارش کند، تمرین‌ها را دوباره به آن اضافه نمی‌کنیم. بدون این گزارش، مقدار بزرگ‌تر بین فعالیت‌های ثبت‌شده و برآورد گام‌ها نمایش داده می‌شود تا پیاده‌روی دو بار حساب نشود.',
    'Daily active energy from your tracker takes priority. Otherwise we use the larger of logged activity and the step estimate to avoid counting the same walk twice.',
  )

  const netRatioPct = analytics.totalGross > 0
    ? Math.min(100, Math.round((analytics.totalNet / analytics.totalGross) * 100))
    : 0

  const heroMeterPct = isDailyView
    ? (loading ? 0 : Math.min(100, dailyPct))
    : netRatioPct

  const heroFlamePct = isDailyView
    ? Math.min(100, dailyPct)
    : analytics.totalGross > 0
      ? Math.max(25, Math.min(100, Math.round((analytics.avgMet / 6.5) * 100)))
      : 0

  const openReport = w => {
    if (w?.id != null) nav('/workout/report/' + encodeURIComponent(w.id))
  }

  const openShare = () =>
    share.open({
      kind: 'health-record',
      scope: 'stats',
      statKey: 'workout-burn',
      isFa,
      themeId: 'ember',
      title: t('کالری‌سوزی تمرینات', 'Workout Calorie Burn'),
      eyebrow: isDailyView
        ? (mode === 'sample' ? t('دادهٔ نمونه', 'Sample data') : sourceName)
        : t(`مجموع ${toPersianDigits(weeksCount)} هفته اخیر`, `Last ${weeksCount} weeks`),
      subtitle: isDailyView
        ? dateLabel(date, { day: 'numeric', month: 'long', year: 'numeric' })
        : t(`${num(analytics.totalSessions)} جلسه · ${num(analytics.totalMin)} دقیقه`, `${analytics.totalSessions} sessions · ${analytics.totalMin} min`),
      hero: isDailyView
        ? {
            label: activeLabel,
            value: fmtInt(active),
            unit,
            caption: fmtInt(dailyPct) + t('٪ از هدف', '% of goal'),
            trend: 'flat',
          }
        : {
            label: t('انرژی کل تمرینات', 'Total workout burn'),
            value: num(analytics.totalGross),
            unit,
            caption: t(`خالص فعال: ${num(analytics.totalNet)} کالری`, `Net active: ${num(analytics.totalNet)} kcal`),
            trend: analytics.wowDeltaPct == null ? 'flat' : analytics.wowDeltaPct >= 0 ? 'up' : 'down',
          },
      metrics: [
        {
          label: t('میانگین شدت', 'Avg MET'),
          value: analytics.avgMet > 0 ? `${num(analytics.avgMet)} MET` : '—',
          tone: 'info',
        },
        {
          label: t('میانگین هر جلسه', 'Avg / Session'),
          value: analytics.avgPerSession > 0 ? num(analytics.avgPerSession) : '—',
          sub: unit,
          tone: 'info',
        },
        {
          label: t('نرخ سوزاندن', 'Burn Rate'),
          value: analytics.avgKcalPerMin > 0 ? num(analytics.avgKcalPerMin) : '—',
          sub: t('کالری/دقیقه', 'kcal/m'),
          tone: 'info',
        },
      ],
      quote: analytics.insight,
    })

  return (
    <div className="narrow page-sections max-w-2xl w-full mx-auto pb-20 energy-detail relative isolate min-h-screen" dir={isFa ? 'rtl' : 'ltr'}>
      <PageHeader
        title={t('کالری‌سوزی تمرینات', 'Workout Calorie Burn')}
        subtitle={t('مصرف انرژی روزانه، شدت METs و روند هفتگی', 'Daily energy, METs intensity & weekly trend')}
        icon="flame"
        iconColor="peach"
        heroImage="hero-workout-burn.webp"
        backTo="/stats"
        onInfo={() => setShowInfo(true)}
        infoTitle={t('راهنمای محاسبه کالری‌سوزی و METs', 'How METs calorie burn works')}
        onShare={(isDailyView ? active != null && !loading : analytics.totalGross > 0) ? openShare : undefined}
      />

      {failed && isDailyView && (
        <button type="button" className="ed-retry" onClick={refresh}>
          {t('بخشی از داده‌ها دریافت نشد. تلاش دوباره', 'Some data could not be loaded. Retry')}
        </button>
      )}

      {/* 1. Unified Ember Hero Card */}
      <section className="ed-hero text-start" aria-busy={isDailyView && loading}>
        <div className="ed-main">
          <div className="min-w-0">
            {isDailyView ? (
              <>
                <span>
                  {mode === 'sample' ? t('دادهٔ نمونه', 'Sample data') + ' · ' : ''}
                  {activeLabel}
                </span>
                <strong>{loading ? '…' : fmtInt(active)}</strong>
                <span>
                  {loading
                    ? t('در حال دریافت…', 'Loading…')
                    : active == null
                    ? t('هنوز فعالیتی ثبت نشده', 'No activity recorded')
                    : fmtInt(dailyPct) + t('٪ از هدف ', '% of ') + fmtInt(goal) + ' ' + unit}
                </span>
              </>
            ) : (
              <>
                <span>
                  {t(`مجموع ${toPersianDigits(weeksCount)} هفته اخیر`, `Last ${weeksCount} weeks total`)}
                </span>
                <div className="flex items-baseline gap-1.5 flex-wrap">
                  <strong>{num(analytics.totalGross)}</strong>
                  <span>{t('کیلوکالری', 'kcal')}</span>
                </div>
                <span>
                  {t(
                    `${num(analytics.totalSessions)} جلسه · ${num(analytics.totalMin)} دقیقه`,
                    `${analytics.totalSessions} sessions · ${analytics.totalMin} min`,
                  )}
                </span>
                {analytics.wowDeltaPct != null && (
                  <div>
                    <span
                      className="ed-hero-badge"
                      data-trend={analytics.wowDeltaPct >= 0 ? 'up' : 'down'}
                    >
                      <span aria-hidden="true">{analytics.wowDeltaPct >= 0 ? '▲' : '▼'}</span>
                      <bdi dir="ltr">
                        {analytics.wowDeltaPct > 0 ? `+${pctStr(analytics.wowDeltaPct)}` : pctStr(analytics.wowDeltaPct)}
                      </bdi>
                      <span>{t('نسبت به هفته قبل', 'vs last wk')}</span>
                    </span>
                  </div>
                )}
              </>
            )}
          </div>
          <Flame percent={heroFlamePct} />
        </div>

        <div
          className="ed-meter"
          role="progressbar"
          aria-label={isDailyView ? activeLabel : t('سهم کالری خالص فعال', 'Net active share')}
          aria-valuenow={isDailyView && active == null ? undefined : heroMeterPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <i style={{ width: `${heroMeterPct}%` }} />
        </div>

        {isDailyView && !loading && active != null && (
          <p className="text-[#ffdfb6]">
            {active >= goal
              ? t('هدف روز تکمیل شد', 'Daily goal met')
              : fmtInt(goal - active) + t(' کالری تا هدف روز', ' kcal to go')}
          </p>
        )}

        {!isDailyView && analytics.totalGross > 0 && (
          <p className="text-[#ffdfb6]">
            {t(
              `خالص فعال: ${num(analytics.totalNet)} (${pctStr(netRatioPct)}) · پایه استراحت: ${num(analytics.totalResting)}`,
              `Net active: ${num(analytics.totalNet)} (${pctStr(netRatioPct)}) · Resting: ${num(analytics.totalResting)}`,
            )}
          </p>
        )}

        {/* Unified Bottom Metrics Strip inside Hero (replaces separate KPI cards) */}
        <div className="ed-totals">
          {isDailyView && !loading && total != null ? (
            <>
              {rest != null && (
                <span>
                  {t('انرژی استراحت', 'Resting')}
                  <b>{fmtInt(rest)}</b>
                </span>
              )}
              <span>
                {t('کل مصرف روز', 'Total burn')}
                <b>{fmtInt(total)}</b>
              </span>
              {analytics.avgMet > 0 && (
                <span>
                  {t('میانگین شدت', 'Avg MET')}
                  <b dir="ltr">{num(analytics.avgMet)}</b>
                </span>
              )}
            </>
          ) : (
            <>
              <span>
                {t('میانگین شدت', 'Avg MET')}
                <b dir="ltr">{analytics.avgMet > 0 ? `${num(analytics.avgMet)}` : '—'}</b>
              </span>
              <span>
                {t('میانگین جلسه', 'Avg / Sess')}
                <b>{analytics.avgPerSession > 0 ? num(analytics.avgPerSession) : '—'}</b>
              </span>
              <span>
                {t('نسبت فعال', 'Active')}
                <b>{analytics.activePct > 0 ? pctStr(analytics.activePct) : '—'}</b>
              </span>
            </>
          )}
        </div>

        {!isDailyView && (
          <div className="ed-hero-insight">
            <Icon name="sparkles" size={15} />
            <span>{analytics.insight}</span>
          </div>
        )}
      </section>

      {/* Single Unified Timeframe Bar: 7 Days (Health) + 4w / 12w (Workout METs) */}
      <div
        className="ed-modes"
        role="group"
        aria-label={t('بازه نمایش کالری‌سوزی', 'Calorie burn timeframe')}
      >
        <button
          type="button"
          aria-pressed={isDailyView}
          onClick={() => {
            setRange('7d')
            setShowAllSessions(false)
          }}
        >
          {t('۷ روز', '7d')}
        </button>
        {DETAIL_WEEK_RANGES.map(w => (
          <button
            key={w}
            type="button"
            aria-pressed={range === w}
            onClick={() => {
              setRange(w)
              setSelectedWeekIdx(null)
              setShowAllSessions(false)
            }}
          >
            {t(`${toPersianDigits(w)} هفته`, `${w}w`)}
          </button>
        ))}
      </div>

      {/* 2. Unified Trend Card (7-day daily chart OR 4/12-week METs chart + breakdown) */}
      <section className="ed-panel text-start">
        {isDailyView ? (
          <>
            <header>
              <h2>{t('روند هفت‌روزه', 'Seven-day trend')}</h2>
              <span>
                {t('میانگین', 'Average')} {loading ? '…' : fmtInt(dailyMean)}
              </span>
            </header>
            <div className="ed-week">
              {days.map(d => (
                <button
                  key={d.date}
                  type="button"
                  aria-pressed={date === d.date}
                  aria-label={
                    dateLabel(d.date, { day: 'numeric', month: 'long' }) + ' · ' + fmtInt(d.active) + ' ' + unit
                  }
                  onClick={() => d.date <= today && setDate(d.date)}
                >
                  <b>{loading ? '…' : fmtInt(d.active)}</b>
                  <span>
                    <i
                      style={{
                        height: !loading && d.active ? Math.max(3, (d.active / dailyMax) * 100) + '%' : '0%',
                      }}
                    />
                  </span>
                  {dateLabel(d.date, { weekday: 'narrow' })}
                </button>
              ))}
            </div>
            {knownDays.length > 0 && !loading ? (
              <footer>
                {t('روزهای رسیدن به هدف', 'Goal days')}{' '}
                <b>
                  {fmtInt(knownDays.filter(d => d.active >= d.goal).length)} {t('از', 'of')} {fmtInt(knownDays.length)}
                </b>{' '}
                {t('روز دارای داده', 'recorded days')}
              </footer>
            ) : (
              <footer>
                {loading
                  ? t('در حال دریافت…', 'Loading…')
                  : t('هنوز داده‌ای برای این هفته نداریم', 'No readings this week')}
              </footer>
            )}
          </>
        ) : (
          <>
            <header>
              <div>
                <h2>{t('روند هفتگی کالری‌سوزی', 'Weekly Burn Trend')}</h2>
                <small className="block text-[11px] text-[var(--label-3)] mt-0.5">
                  {t('روی هر هفته بزنید تا جزئیاتش نمایش داده شود', 'Tap any week to inspect its metrics')}
                </small>
              </div>
              {activeBucket && (
                <div className="text-end">
                  <span className="block text-sm font-black tabular-nums">
                    {num(activeBucket.grossKcal)} {unit}
                  </span>
                  <small className="block text-[10.5px] font-semibold text-[var(--label-2)] tabular-nums">
                    {activeBucket.label} · {t(`${num(activeBucket.sessions)} جلسه`, `${activeBucket.sessions} sessions`)}
                  </small>
                </div>
              )}
            </header>

            <div
              className="ed-week"
              style={{ gridTemplateColumns: `repeat(${analytics.buckets.length}, minmax(0, 1fr))` }}
              role="list"
              aria-label={t('نمودار هفتگی کالری‌سوزی', 'Weekly burn bar chart')}
            >
              {analytics.buckets.map((b, idx) => {
                const hPct = b.grossKcal > 0
                  ? Math.max(10, Math.round((b.grossKcal / analytics.maxWeekKcal) * 100))
                  : 0
                const isSelected = idx === activeWeekIdx
                return (
                  <button
                    key={b.startIso}
                    type="button"
                    onClick={() => setSelectedWeekIdx(idx)}
                    aria-label={`${b.label}: ${b.grossKcal} kcal`}
                    aria-pressed={isSelected}
                  >
                    {weeksCount <= 4 && (
                      <b>{b.grossKcal > 0 ? num(b.grossKcal) : '—'}</b>
                    )}
                    <span>
                      <i style={{ height: `${hPct}%` }} />
                    </span>
                    <small className="text-[9.5px] leading-tight truncate max-w-full">
                      {weeksCount <= 4 ? b.label : (b.isCurrent ? t('جاری', 'Now') : num(idx + 1))}
                    </small>
                  </button>
                )
              })}
            </div>

            {activeBucket && (
              <div className="ed-week-summary">
                <div>
                  <span>{t('خالص فعال', 'Net active')}</span>
                  <b>{num(activeBucket.netActiveKcal)} {unit}</b>
                </div>
                <div>
                  <span>{t('شدت هفته', 'Week MET')}</span>
                  <b dir="ltr">{activeBucket.avgMet > 0 ? `${num(activeBucket.avgMet)} MET` : '—'}</b>
                </div>
                <div>
                  <span>{t('نرخ سوزاندن', 'Burn Rate')}</span>
                  <b>{analytics.avgKcalPerMin > 0 ? `${num(analytics.avgKcalPerMin)} ${t('کالری/دق', 'kcal/m')}` : '—'}</b>
                </div>
              </div>
            )}

            {/* Integrated MET Category Breakdown inside Trend Card */}
            {analytics.categoryBreakdown.length > 0 && (
              <div className="mt-4 pt-3.5 border-t border-[var(--burn-line)]">
                <div className="text-xs font-extrabold text-[var(--label)] mb-2.5">
                  {t('تفکیک انرژی بر اساس نوع فعالیت', 'Energy Breakdown by Activity')}
                </div>
                <div className="space-y-2.5">
                  {analytics.categoryBreakdown.map(cat => (
                    <div key={cat.id}>
                      <div className="flex items-center justify-between gap-2 text-xs mb-1">
                        <span className="font-bold text-[var(--label)]">
                          {isFa ? cat.labelFa : cat.labelEn}
                        </span>
                        <span className="font-mono text-[11px] font-extrabold text-[var(--label-2)] tabular-nums">
                          {num(cat.kcal)} {unit}
                          <span className="ms-1 text-[10px] text-[var(--label-3)]">
                            ({pctStr(cat.sharePct)})
                          </span>
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--burn-line)]">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${cat.bgClass}`}
                          style={{ width: `${Math.max(4, cat.sharePct)}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </section>

      {/* 3. Unified Sessions in Period Card (7d, 4w, 12w) */}
      <section className="ed-panel text-start">
        <header>
          <h2>{isDailyView ? t('جلسات ۷ روز اخیر', 'Sessions in Last 7 Days') : t('جلسات این بازه', 'Sessions in Period')}</h2>
          <span className="ed-count-pill">
            {periodSessions.length > 0
              ? t(`${num(periodSessions.length)} جلسه`, `${periodSessions.length} sessions`)
              : isDailyView && rows.length > 0
              ? t(`${fmtInt(rows.length)} ثبت`, `${rows.length} logs`)
              : t('۰ جلسه', '0 sessions')}
          </span>
        </header>

        {visibleSessions.length > 0 ? (
          <div className="ed-sessions">
            {visibleSessions.map(({ w, burn, day: sessionDay }, idx) => {
              const isPeak = periodPeakId != null && w.id === periodPeakId
              const isSelectedDay = isDailyView && sessionDay === date
              const barPct = Math.max(8, Math.round(((burn.grossKcal || 0) / maxSessionKcal) * 100))
              return (
                <button
                  key={w.id || `${sessionDay}-${idx}`}
                  type="button"
                  onClick={() => openReport(w)}
                  className="ed-session"
                  data-peak={isPeak}
                  data-highlight={isSelectedDay}
                >
                  <CardIcon
                    name={isPeak ? 'flame' : 'dumbbell'}
                    tone={isPeak ? 'peach' : 'amber'}
                    size="md"
                    className="ed-session-icon"
                    aria-hidden="true"
                  />
                  <div className="ed-session-body">
                    <div className="ed-session-head">
                      <span className="ed-session-title">
                        {w.name || t('جلسه تمرین', 'Workout')}
                      </span>
                      {isPeak && (
                        <span className="ed-session-peak">
                          {t('پرانرژی‌ترین', 'Peak')}
                        </span>
                      )}
                    </div>
                    <div className="ed-session-meta">
                      <span>{fmtDate(sessionDay)}</span>
                      <span>·</span>
                      <span>{num(Math.round(burn.durationMin))} {t('دقیقه', 'min')}</span>
                      <span className="ed-session-met" dir="ltr">
                        {num(burn.effectiveAvgMet)} MET
                      </span>
                    </div>
                    <div className="ed-session-bar" aria-hidden="true">
                      <i style={{ width: `${barPct}%` }} />
                    </div>
                  </div>
                  <div className="ed-session-kcal">
                    <strong>
                      {num(burn.grossKcal)}
                      <small>{unit}</small>
                    </strong>
                    <span>{t(`${num(burn.netActiveKcal)} خالص`, `${num(burn.netActiveKcal)} net`)}</span>
                  </div>
                  <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} className="text-[var(--label-3)] shrink-0" />
                </button>
              )
            })}
          </div>
        ) : isDailyView && rows.length > 0 ? (
          <div className="ed-sessions">
            {rows.map((row, i) => {
              const inner = (
                <>
                  <CardIcon
                    name="dumbbell"
                    tone="amber"
                    size="md"
                    className="ed-session-icon"
                    aria-hidden="true"
                  />
                  <div className="ed-session-body">
                    <div className="ed-session-head">
                      <span className="ed-session-title">
                        {row.name || t('تمرین', 'Workout')}
                      </span>
                    </div>
                    <div className="ed-session-meta">
                      {[
                        row.time
                          ? new Date(row.time).toLocaleTimeString(locale, {
                              hour: '2-digit',
                              minute: '2-digit',
                              hour12: false,
                            })
                          : null,
                        row.minutes ? fmtInt(row.minutes) + t(' دقیقه', ' min') : null,
                        row.imported,
                        row.estimated ? t('تخمینی', 'Estimate') : null,
                      ]
                        .filter(Boolean)
                        .join(' · ')}
                    </div>
                  </div>
                  <div className="ed-session-kcal">
                    <strong>
                      {fmtInt(row.kcal)}
                      <small>{unit}</small>
                    </strong>
                  </div>
                  {row.report != null && (
                    <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={15} className="text-[var(--label-3)] shrink-0" />
                  )}
                </>
              )
              return row.report != null ? (
                <Link key={i} className="ed-session" to={'/workout/detail/' + encodeURIComponent(row.report)}>
                  {inner}
                </Link>
              ) : (
                <div key={i} className="ed-session">
                  {inner}
                </div>
              )
            })}
          </div>
        ) : (
          <p>{t('در این بازه زمانی جلسه‌ای ثبت نشده است.', 'No workouts logged in this timeframe.')}</p>
        )}

        {hiddenCount > 0 && (
          <button
            type="button"
            onClick={() => setShowAllSessions(true)}
            className="ed-link w-full"
          >
            {t(`نمایش ${num(hiddenCount)} جلسه دیگر`, `Show ${hiddenCount} more sessions`)}
          </button>
        )}

        {isDailyView && mode === 'live' && (
          <Link className="ed-link" to="/history">
            {t('تاریخچه تمرین‌ها', 'Workout history')}
          </Link>
        )}
      </section>

      {/* 4. Active Energy Source Card (directly from EnergyDetailsView) */}
      <section className="ed-panel text-start">
        <header>
          <h2>{t('منبع کالری فعال', 'Active energy source')}</h2>
          <div className="flex items-center gap-2">
            {local && (
              <button
                type="button"
                onClick={() => setPreview(p => (p === 'live' ? 'sample' : p === 'sample' ? 'empty' : 'live'))}
              >
                {mode === 'sample' ? t('نمونه', 'Sample') : mode === 'empty' ? t('خالی', 'Empty') : t('واقعی', 'Live')}
              </button>
            )}
            {mode === 'live' && (
              <button type="button" onClick={refresh} disabled={loading}>
                {t('به‌روزرسانی', 'Refresh')}
              </button>
            )}
          </div>
        </header>
        {[
          [
            'sensor',
            ['device', 'synced'].includes(source) ? sourceName : t('پایشگر سلامت', 'Tracker'),
            day.sensor,
          ],
          ['app', t('مجموع ثبت‌های بیوپاد', 'BioPad logs'), day.workouts],
          [
            'steps',
            t('برآورد از گام‌ها', 'Step estimate') + (day.steps != null ? ' · ' + fmtInt(day.steps) : ''),
            day.stepBurn,
          ],
        ].map(([key, name, value]) => {
          const used =
            !loading && (key === source || (key === 'sensor' && ['device', 'synced'].includes(source)))
          return (
            <div key={key} className="ed-source" data-used={used}>
              <span>{name}</span>
              {used && <small>{t('مبنای گزارش', 'Used')}</small>}
              <b>{loading ? '…' : fmtInt(value)}</b>
            </div>
          )
        })}
        <p>{sourceNote}</p>
        <p className="text-[11px]">
          {t(
            `مبنای محاسبه METs: وزن ${num(analytics.profileMeta.weightKg)} کیلوگرم (${analytics.profileMeta.weightBasis === 'user' ? 'پروفایل شما' : 'پیش‌فرض ۷۰ کیلوگرم'}) · ${analytics.profileMeta.formula === 'corrected_met' ? 'MET اصلاح‌شده بر اساس BMR' : 'کامپندیوم ۲۰۲۴ فعالیت‌های بدنی'}.`,
            `METs basis: ${analytics.profileMeta.weightKg} kg (${analytics.profileMeta.weightBasis === 'user' ? 'your profile' : 'default 70 kg'}) · ${analytics.profileMeta.formula === 'corrected_met' ? 'RMR-corrected MET' : '2024 Adult Compendium'}.`,
          )}
        </p>
        <Link className="ed-link" to="/calories">
          {t('رفتن به کالری‌شمار غذا', 'Open food diary')}
        </Link>
      </section>

      <PageInfoDialog
        isOpen={showInfo}
        onClose={() => setShowInfo(false)}
        isFa={isFa}
        icon="flame"
        tone="peach"
        category={t('انرژی و متابولیسم', 'Energy & Metabolism')}
        title={t('راهنمای محاسبه کالری‌سوزی (METs)', 'How METs Burn Is Calculated')}
        bannerTitle={t('تفاوت کالری کل و خالص فعال چیست؟', 'Gross vs. Net Active Calories')}
        bannerText={t(
          'کالری کل تمام انرژی مصرف‌شده در طول جلسه (شامل متابولیسم پایه) را نشان می‌دهد، اما کالری خالص فعال فقط انرژی اضافه‌ای است که به‌خاطر خود تمرین سوزانده‌اید.',
          'Gross calories include your resting metabolic rate during the session, while net active calories isolate the extra energy spent by training.',
        )}
        pillars={isFa ? [
          {
            tone: 'amber',
            icon: 'bolt',
            tag: 'شدت MET',
            title: '۱. معادل متابولیک (METs)',
            desc: 'هر حرکت بر اساس کامپندیوم ۲۰۲۴ فعالیت‌های بدنی و شدت RPE/ست‌ها امتیاز MET می‌گیرد. حرکات مرکب سنگین و هوازی MET بالاتری نسبت به حرکات تک‌مفصلی و استراحت بین ست دارند.',
            chips: ['کامپندیوم ۲۰۲۴', 'تنظیم با RPE'],
          },
          {
            tone: 'peach',
            icon: 'gauge',
            tag: 'تراکم',
            title: '۲. نسبت کار فعال به استراحت',
            desc: 'زمان زیر تنش و انجام ست‌ها از زمان استراحت بین ست‌ها تفکیک می‌شود تا تخمین کالری واقعی‌تر و بدون اغراق باشد.',
            chips: ['تفکیک استراحت', 'تخمین صادقانه'],
          },
        ] : [
          {
            tone: 'amber',
            icon: 'bolt',
            tag: 'METs',
            title: '1. Metabolic Equivalents (METs)',
            desc: 'Each exercise is classified using the 2024 Adult Compendium of Physical Activities and adjusted by set RPE. Heavy compounds and cardio score higher than isolation and rest.',
            chips: ['2024 Compendium', 'RPE-adjusted'],
          },
          {
            tone: 'peach',
            icon: 'gauge',
            tag: 'Density',
            title: '2. Active Work vs. Recovery',
            desc: 'Active set time is separated from between-set recovery (1.8 MET) so calorie estimates stay realistic instead of overcounting rest.',
            chips: ['Rest separation', 'Honest estimates'],
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
