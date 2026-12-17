import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import FastingHistory from './FastingHistory.jsx'
import FastingTodayInsights from './FastingTodayInsights.jsx'
import FastingTodaySummary from './FastingTodaySummary.jsx'
import FastingPlanner from './FastingPlanner.jsx'
import { fastingPlanSessions, fastingDay } from '@domains/nutrition/lib/fasting/fasting-plan.js'
import { fastingHistoryEntries } from '@domains/nutrition/lib/fasting/fasting-history.js'
import FastingProgressRing from '@domains/today/features/fasting/FastingProgressRing.jsx'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { MOBILE, ensureNotifyPermission } from '@app/lib/mobile.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { calculateDayTotals } from '@domains/nutrition/features/calories/calorie-model.js'
import {
  FASTING_PROTOCOLS,
  normalizeFasting,
  protocolById,
  fastingWindow,
  fastingEnabled,
  formatClock,
  fmtHMS,
  fmtHM,
} from '@domains/nutrition/lib/fasting/fasting.js'
import { useFastingActions } from '@domains/today/features/fasting/useFasting.js'
import FastingSetupSheet from '@domains/today/features/fasting/FastingSetupSheet.jsx'
import FastingStatusBadge from '@domains/today/features/fasting/FastingStatusBadge.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'


export default function FastingView() {
  const isFa = baseLang(getLang()) === 'fa'
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)
  const actions = useFastingActions()

  const enabled = fastingEnabled(S, user)
  const fastingState = normalizeFasting(S?.fasting)
  const protocolId = fastingState.protocol
  const activeProtocol = protocolById(protocolId)

  const [now, setNow] = useState(() => Date.now())
  const [viewTab, setViewTab] = useState('today')
  const [showProtocolList, setShowProtocolList] = useState(false)
  const [sheet, setSheet] = useState(null)
  const [resetPending, setResetPending] = useState(null)
  const [pastEnd, setPastEnd] = useState('')
  const [endError, setEndError] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()

  const w = useMemo(
    () => fastingWindow(fastingState, now),
    [fastingState.protocol, fastingState.isFasting, fastingState.startTime, now]
  )
  const running = Boolean(w.startMs)
  const historyEntries = useMemo(() => fastingHistoryEntries(fastingState.history), [fastingState.history])
  const sessions = fastingPlanSessions(fastingState.plan, historyEntries, now)
  const nextPlan = sessions.find(session => session.status === 'pending' && session.start >= now)
  const canStartNextPlan = !running && nextPlan?.day === fastingDay(now)
  const today = todayISO()
  const nutritionDay = S?.calories?.days?.[today]
  const dayCalories = nutritionDay ? calculateDayTotals(nutritionDay).kcal : null
  const loggedWater = S?.hydration?.[today]?.total ?? nutritionDay?.waterMl ?? (S?.calories?.waterGlassesByDate?.[today] != null ? Number(S.calories.waterGlassesByDate[today]) * 250 : null)
  const startPlannedFast = protocol => {
    actions.startNow(protocol)
    setNow(Date.now())
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  useEffect(() => {
    if (!enabled) return
    const timer = setInterval(() => setNow(Date.now()), running ? 1000 : 15000)
    return () => clearInterval(timer)
  }, [enabled, running])

  const openPast = () => setSheet({ startMs: null })
  const openEdit = () => setSheet({ startMs: w.startMs, protocolId })
  const confirmSheet = ({ protocol, startMs, reminder }) => {
    actions.startAt(startMs, protocol, { reminder, isFasting: w?.phase !== 'eat' })
    setNow(Date.now())
    setSheet(null)
  }

  const finish = endMs => {
    actions.endFast(endMs)
    setNow(Date.now())
    setPastEnd('')
    setEndError(false)
  }
  const toggleReminder = async () => {
    if (fastingState.reminder) { actions.setReminder(false); return }
    if (!MOBILE || !await ensureNotifyPermission()) {
      toast?.(isFa ? 'یادآوری فستینگ به مجوز اعلان در اپ اندروید نیاز دارد.' : 'Fasting reminders require notification permission in the Android app.')
      return
    }
    actions.setReminder(true)
  }

  const submitPastEnd = event => {
    event.preventDefault()
    const endMs = new Date(pastEnd).getTime()
    if (!Number.isFinite(endMs) || endMs < w.startMs || endMs > Date.now()) {
      setEndError(true)
      return
    }
    finish(endMs)
  }

  const status = w.status
  const badgeStatus = w.phase === 'eat' && status === 'stale' ? 'eatingOver' : status

  const countdownLabel = w.phase === 'eat'
    ? (w.goalReached
        ? (isFa ? 'پنجره غذا بیش از موعد باز مانده:' : 'Eating window over by:')
        : (isFa ? 'مانده تا پایان پنجره غذا:' : 'Eating window remaining:'))
    : (w.goalReached
        ? (isFa ? 'از هدف گذشته:' : 'Past the goal:')
        : (isFa ? 'مانده تا پایان فست:' : 'Fast remaining:'))

  const windowCells = w.phase === 'fast'
    ? [
        { icon: 'moon', label: isFa ? 'شروع فست' : 'Fast started', value: formatClock(w.startMs, { isFa, nowMs: now }).text },
        { icon: 'timer', label: isFa ? 'پایان فست' : 'Fast ends', value: formatClock(w.endMs, { isFa, nowMs: now }).text },
      ]
    : [
        { icon: 'utensils', label: isFa ? 'شروع غذا' : 'Eating started', value: formatClock(w.startMs, { isFa, nowMs: now }).text },
        { icon: 'timer', label: isFa ? 'پایان پنجره غذا' : 'Eating ends', value: formatClock(w.eatEndMs, { isFa, nowMs: now }).text },
      ]

  const idlePreview = [
    { icon: 'timer', label: isFa ? 'پایان فست' : 'Fast ends', value: formatClock(now + activeProtocol.fastHours * 3600000, { isFa, nowMs: now }).text },
    { icon: 'utensils', label: isFa ? 'مدت پنجره غذا' : 'Eating window length', value: isFa ? `${toPersianDigits(activeProtocol.eatHours)} ساعت` : `${activeProtocol.eatHours}h` },
  ]

  const protocolLine = isFa
    ? `پروتکل ${activeProtocol.labelFa} • ${toPersianDigits(activeProtocol.fastHours)} ساعت ناشتایی`
    : `${activeProtocol.fastHours}h fast • ${activeProtocol.eatHours}h eating window`

  const buildFastingShareCard = () => {
    const completed = historyEntries.filter(e => e.metGoal || (e.durationHours || 0) >= activeProtocol.fastHours)
    const totalCount = historyEntries.length
    const avgHours = totalCount
      ? Math.round((historyEntries.reduce((sum, e) => sum + (Number(e.durationHours) || 0), 0) / totalCount) * 10) / 10
      : activeProtocol.fastHours
    const adherence = totalCount ? Math.round((completed.length / totalCount) * 100) : 100
    const elapsedHours = running && w.phase === 'fast'
      ? Math.round(((w.elapsedMs || 0) / 3600000) * 10) / 10
      : null
    const num = n => (isFa ? toPersianDigits(String(n)) : String(n))
    const recentPoints = historyEntries.slice(0, 10).reverse().map((e, idx) => ({
      x: idx,
      y: Math.round((Number(e.durationHours) || 0) * 10) / 10,
    }))

    return {
      kind: 'fasting',
      scope: 'fasting',
      statKey: 'fasting',
      isFa,
      themeId: 'performance',
      eyebrow: isFa ? 'فستینگ متناوب' : 'Intermittent Fasting',
      title: isFa ? `پروتکل ${activeProtocol.labelFa}` : `${activeProtocol.fastHours}:${activeProtocol.eatHours} Protocol`,
      subtitle: protocolLine,
      hero: elapsedHours != null
        ? {
            label: isFa ? 'مدت ناشتایی فعلی' : 'Current fast elapsed',
            value: num(elapsedHours),
            unit: isFa ? 'ساعت' : 'hrs',
            caption: isFa
              ? `هدف ${num(activeProtocol.fastHours)} ساعت ناشتایی`
              : `Goal ${activeProtocol.fastHours}h fast`,
            trend: w.goalReached ? 'up' : 'flat',
          }
        : {
            label: isFa ? 'فست‌های ثبت‌شده' : 'Completed fasts',
            value: num(totalCount),
            unit: isFa ? 'نوبت' : 'fasts',
            caption: isFa
              ? `میانگین ${num(avgHours)} ساعت ناشتایی`
              : `Average ${avgHours}h per fast`,
            trend: totalCount > 0 ? 'up' : 'flat',
          },
      metrics: [
        {
          label: isFa ? 'پروتکل فعال' : 'Protocol',
          value: isFa ? activeProtocol.labelFa : `${activeProtocol.fastHours}:${activeProtocol.eatHours}`,
          sub: isFa ? `${num(activeProtocol.fastHours)} ساعت` : `${activeProtocol.fastHours}h`,
          tone: 'info',
        },
        {
          label: isFa ? 'میانگین مدت' : 'Avg duration',
          value: num(avgHours),
          sub: isFa ? 'ساعت' : 'hrs',
          tone: 'accent',
        },
        {
          label: isFa ? 'تکمیل هدف' : 'Goal rate',
          value: `${num(adherence)}${isFa ? '٪' : '%'}`,
          sub: isFa ? `${num(completed.length)} از ${num(totalCount)}` : `${completed.length}/${totalCount}`,
          tone: adherence >= 75 ? 'success' : 'warn',
        },
      ],
      chart: recentPoints.length >= 2
        ? {
            type: 'bars',
            points: recentPoints,
            goal: activeProtocol.fastHours,
            unit: isFa ? 'ساعت' : 'h',
            caption: isFa ? 'روند ساعت ناشتایی‌های اخیر' : 'Recent fasting hours',
          }
        : null,
      quote: isFa
        ? 'نظم در پنجره تغذیه، کلید انعطاف متابولیک و چربی‌سوزی پایدار است.'
        : 'Consistent eating windows build metabolic flexibility.',
      hashtags: isFa ? ['#فستینگ', '#تغذیه_هوشمند', '#بیوپاد'] : ['#IntermittentFasting', '#BioPad'],
    }
  }

  return (
    <div className="narrow fasting-view pb-24 relative isolate min-h-screen" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      <PageHeader
        title={isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
        subtitle={isFa ? 'زمان‌بندی و روند ناشتایی' : 'Schedule, protocol and fasting history'}
        icon="timer"
        iconColor="blue"
        iconSize="lg"
        heroImage="hero-fasting.webp"
        backTo="/home"
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی فستینگ متناوب' : 'Intermittent fasting science guide'}
        onShare={() => share.open(buildFastingShareCard())}
        shareTitle={isFa ? 'اشتراک‌گذاری گزارش فستینگ' : 'Share fasting summary'}
        actions={enabled && !running ? (
          <button
            type="button"
            className="iconbtn"
            onClick={() => setViewTab('settings')}
            aria-label={isFa ? 'تنظیمات فستینگ' : 'Fasting settings'}
            title={isFa ? 'تنظیمات فستینگ' : 'Fasting settings'}
          >
            <Icon name="gear" />
          </button>
        ) : null}
      />

      {!enabled && (
        <div className="card mb-4 p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)]">
          <div className="flex items-start gap-3">
            <CardIcon name="timer" tone="blue" size="md" />
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-black text-[var(--label)] m-0">
                {isFa ? 'فستینگ خاموش است' : 'Fasting is off'}
              </h2>
              <p className="text-xs text-[var(--label-2)] m-0 mt-1">
                {isFa
                  ? 'با فعال‌کردن، تایمر روی صفحه امروز و کنترل کامل همین‌جا فعال می‌شود.'
                  : 'Turn it on to get a timer on Today and full control here.'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={actions.enable}
            className="mt-3 w-full py-2.5 rounded-xl text-xs font-black bg-blue-700 hover:bg-blue-600 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Icon name="play" style={{ fontSize: 12 }} />
            <span>{isFa ? 'فعال کردن فستینگ' : 'Enable fasting'}</span>
          </button>
        </div>
      )}

      {enabled && (
        <>
          <div
            className="card blue"
            data-tone="blue"
            style={{ padding: 16, marginBottom: 16, position: 'relative', overflow: 'hidden' }}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CardIcon name="timer" tone="blue" size="md" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <h2 className="m-0 text-base font-black text-[var(--label)] truncate">
                    {isFa ? 'فستینگ متناوب' : 'Intermittent Fasting'}
                  </h2>
                  <FastingStatusBadge status={badgeStatus} isFa={isFa} />
                </div>
                <p className="text-[11px] text-[var(--label-2)] m-0 mt-1 truncate">{protocolLine}</p>
              </div>
            </div>

            {viewTab !== 'today' ? (
              <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-xs text-[var(--label-2)]">
                <span>{running ? countdownLabel : (isFa ? 'برای شروع آماده است' : 'Ready when you are')}</span>
                <bdi dir="ltr" className="shrink-0 font-black tabular-nums text-blue-700 dark:text-blue-300">{running ? (w.goalReached ? fmtHM(w.overtimeMs, isFa) : fmtHM(w.remainingMs, isFa)) : activeProtocol.shortFa}</bdi>
              </div>
            ) : running ? (
              <>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-bold text-[var(--label-2)]">{countdownLabel}</div>
                    <bdi dir="ltr" className="mt-1 block text-3xl font-black tabular-nums leading-none">
                      {w.goalReached ? fmtHM(w.overtimeMs, isFa) : fmtHMS(w.remainingMs, isFa)}
                    </bdi>
                    <p className="mb-0 mt-2 text-xs text-[var(--label-2)]">
                      {isFa ? 'زمان سپری‌شده' : 'Elapsed'} <bdi dir="ltr">{fmtHM(w.elapsedMs, isFa)}</bdi>
                    </p>
                  </div>
                  <FastingProgressRing value={w.pct} label={w.phase === 'fast' ? (isFa ? 'پیشرفت هدف ناشتایی' : 'Fasting goal progress') : (isFa ? 'زمان سپری‌شدهٔ پنجره غذا' : 'Eating window elapsed')} isFa={isFa} className="text-blue-700 dark:text-blue-300" />
                </div>

                <ClockGrid cells={windowCells} />

                {badgeStatus === 'stale' && (
                  <div className="mt-3 p-2 rounded-xl border border-rose-500/25 bg-rose-500/10 text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
                    {isFa
                      ? 'این فست بیش از ۲۶ ساعت است؛ فراموش کردی تمامش کنی؟ ساعت شروع را اصلاح کن یا پنجره غذا را شروع کن.'
                      : 'This fast is over 26 hours old — did you forget to close it? Correct the start or open the eating window.'}
                  </div>
                )}

                <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={w.phase === 'fast' ? () => finish() : () => { actions.startNow(protocolId); setNow(Date.now()) }}
                    className={`flex-1 min-w-0 min-h-11 py-2.5 px-3 rounded-xl text-xs font-black text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98] bg-blue-700 hover:bg-blue-600`}
                  >
                    <Icon name={w.phase === 'fast' ? 'utensils' : 'timer'} style={{ fontSize: 12 }} className="shrink-0" />
                    <span className="truncate">
                      {w.phase === 'fast'
                        ? (isFa ? 'پایان ناشتایی و شروع غذا' : 'End fast & eat')
                        : (isFa ? 'شروع فست بعدی' : 'Start next fast')}
                    </span>
                  </button>
                  <SmallIconButton onClick={openEdit} icon="clock" label={isFa ? 'اصلاح ساعت شروع' : 'Correct start'} />
                  <SmallIconButton onClick={() => setResetPending(w.startMs)} icon="reset" label={isFa ? 'لغو بازه فعلی' : 'Discard current window'} danger />
                </div>
                {resetPending === w.startMs && (
                  <div className="mt-3 rounded-xl bg-rose-500/10 p-3 text-xs">
                    <p className="mb-2 mt-0">{isFa ? 'بازهٔ فعال پاک می‌شود و سابقهٔ ثبت‌شده حفظ می‌شود.' : 'The active window will be cleared and saved history will be kept.'}</p>
                    <button type="button" className="min-h-11 rounded-lg bg-rose-100 px-3 font-bold text-rose-800" onClick={() => { actions.resetFast(); setResetPending(null) }}>
                      {isFa ? 'لغو بازه' : 'Discard window'}
                    </button>
                    <button type="button" className="min-h-11 px-3 font-bold" onClick={() => setResetPending(null)}>
                      {isFa ? 'ادامه بازه' : 'Keep window'}
                    </button>
                  </div>
                )}
                {w.phase === 'fast' && (
                  <details key={w.startMs} className="mt-2 text-xs">
                    <summary className="cursor-pointer py-2 font-bold">{isFa ? 'ناشتایی را قبلاً تمام کردم' : 'I finished earlier'}</summary>
                    <form onSubmit={submitPastEnd} className="mt-1 grid gap-2">
                      <label className="grid min-w-0 gap-1 text-[var(--label-2)]">
                        {isFa ? 'تاریخ و ساعت پایان' : 'End date and time'}
                        <PersianDateField withTime value={pastEnd} onChange={event => { setPastEnd(event.target.value); setEndError(false) }} required className="min-h-11 min-w-0 rounded-lg bg-black/5 px-2 dark:bg-white/10" />
                      </label>
                      {endError && <p role="alert" className="m-0 text-rose-700 dark:text-rose-300">{isFa ? 'زمان پایان باید بین شروع ناشتایی و الان باشد.' : 'Choose a time between the start of your fast and now.'}</p>}
                      <button type="submit" className="min-h-11 rounded-lg bg-blue-500/10 px-2 font-bold">{isFa ? 'ثبت پایان' : 'Log end time'}</button>
                    </form>
                  </details>
                )}
              </>
            ) : (
              <>
                <div className="mt-4 text-[11px] font-bold text-[var(--label-3)]">
                  {isFa ? 'اگر الان شروع کنی' : 'If you start now'}
                </div>
                <ClockGrid cells={idlePreview} />
                <div className="mt-4 pt-3 border-t border-black/5 dark:border-white/10 flex items-stretch gap-2">
                  <button
                    type="button"
                    onClick={() => { actions.startNow(protocolId); setNow(Date.now()) }}
                    className="flex-1 min-w-0 min-h-11 py-2.5 px-3 rounded-xl text-xs font-black bg-blue-700 hover:bg-blue-600 text-white transition-colors flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                  >
                    <Icon name="play" style={{ fontSize: 12 }} className="shrink-0" />
                    <span className="truncate">{isFa ? 'شروع از الان' : 'Start now'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={openPast}
                    className="py-2.5 px-3 rounded-xl text-xs font-black border border-black/5 dark:border-white/5 bg-blue-500/10 text-[var(--label-2)] hover:text-blue-600 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {isFa ? 'از ساعتی که شروع کردم' : 'I started earlier'}
                  </button>
                </div>
              </>
            )}
          </div>
          <nav aria-label={isFa ? 'بخش‌های فستینگ' : 'Fasting sections'} className="mb-4 grid grid-cols-3 gap-1.5 rounded-2xl bg-blue-500/[0.07] p-1.5">
            {[
              ['today', isFa ? 'امروز' : 'Today', 'timer'],
              ['trends', isFa ? 'روند' : 'Trends', 'chart'],
              ['settings', isFa ? 'تنظیمات' : 'Settings', 'gear'],
            ].map(([id, label, icon]) => <button key={id} type="button" aria-current={viewTab === id ? 'page' : undefined} onClick={() => setViewTab(id)} className={`flex min-h-11 items-center justify-center gap-1.5 rounded-xl text-xs font-black transition-colors ${viewTab === id ? 'bg-blue-700 text-white shadow-sm' : 'text-[var(--label-2)] hover:bg-blue-500/10'}`}><Icon name={icon} size={15} />{label}</button>)}
          </nav>
          <div hidden={viewTab !== 'today'}>
          <section className="card mb-4 p-4" aria-label={isFa ? 'پروتکل فستینگ انتخاب‌شده' : 'Selected fasting protocol'}>
            <button
              type="button"
              aria-expanded={showProtocolList}
              onClick={() => setShowProtocolList(open => !open)}
              className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-2.5 text-start"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <CardIcon name="timer" tone="blue" size="sm" />
                <div className="min-w-0">
                  <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'تایپ فستینگ انتخاب‌شده' : 'Selected fasting type'}</div>
                  <div className="mt-0.5 truncate text-sm font-black text-[var(--label)]">
                    {isFa ? activeProtocol.labelFa : `${activeProtocol.fastHours}:${activeProtocol.eatHours}`}
                  </div>
                  <div className="mt-0.5 truncate text-[11px] text-[var(--label-2)]">
                    {isFa ? activeProtocol.descFa : `${activeProtocol.fastHours}h fast • ${activeProtocol.eatHours}h eating`}
                  </div>
                </div>
              </div>
              <span className="flex shrink-0 items-center gap-1 rounded-xl bg-blue-500/10 px-2.5 py-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
                <span>{isFa ? 'تغییر' : 'Change'}</span>
                <Icon name="chevronDown" size={14} className={`transition-transform ${showProtocolList ? 'rotate-180' : ''}`} />
              </span>
            </button>

            {showProtocolList && (
              <div className="mt-3 border-t border-(--sep) pt-3">
                {running && (
                  <p className="m-0 mb-2.5 text-[11px] font-bold text-[var(--label-2)]">
                    {isFa ? 'برای تغییر پروتکل، اول بازهٔ فعلی را لغو یا تمام کن.' : 'Finish or discard the active fast to switch protocol.'}
                  </p>
                )}
                <div className="grid grid-cols-2 gap-2">
                  {FASTING_PROTOCOLS.map(p => {
                    const active = protocolId === p.id
                    return (
                      <button
                        key={p.id}
                        type="button"
                        aria-pressed={active}
                        disabled={running}
                        onClick={() => {
                          actions.setProtocol(p.id)
                          setShowProtocolList(false)
                        }}
                        className={`rounded-xl border p-2.5 text-start transition-colors ${
                          active
                            ? 'border-blue-500/60 bg-blue-500/10'
                            : 'border-black/5 bg-black/[0.02] dark:border-white/5 dark:bg-white/[0.03]'
                        } ${running ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-blue-500/40'}`}
                      >
                        <div className={`text-xs font-black ${active ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--label)]'}`}>
                          {isFa ? p.labelFa : `${p.fastHours}:${p.eatHours}`}
                        </div>
                        <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">
                          {isFa ? p.descFa : `${p.fastHours}h fast • ${p.eatHours}h eating`}
                        </div>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </section>

          {nextPlan && <div className="card mb-4 flex items-center justify-between gap-3 p-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <CardIcon name="calendar" tone="blue" size="sm" />
              <div className="min-w-0">
                <h3 className="m-0 text-xs font-black text-[var(--label)]">{isFa ? 'ناشتایی بعدی' : 'Next fast'}</h3>
                <p className="m-0 mt-1 text-[11px] text-[var(--label-2)]">{new Intl.DateTimeFormat(isFa ? 'fa-IR-u-ca-persian' : 'en', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(nextPlan.start)} · {isFa ? protocolById(nextPlan.protocol).labelFa : nextPlan.protocol.replace('_', ':')}</p>
              </div>
            </div>
            <button type="button" onClick={() => canStartNextPlan ? startPlannedFast(nextPlan.protocol) : setViewTab('settings')} className="min-h-10 shrink-0 rounded-xl bg-blue-500/10 px-2.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">{canStartNextPlan ? (isFa ? 'شروع ناشتایی' : 'Start fast') : (isFa ? 'برنامه' : 'Plan')}</button>
          </div>}
          <FastingTodaySummary entries={historyEntries} now={now} isFa={isFa} onOpenTrends={() => setViewTab('trends')} />
          <FastingTodayInsights w={w} activeProtocol={activeProtocol} now={now} isFa={isFa} />

          </div>
          <div hidden={viewTab !== 'settings'}>

          <div className="card mb-4 flex items-center justify-between gap-3 p-4">
            <div className="min-w-0">
              <h3 className="m-0 text-sm font-black text-[var(--label)]">{isFa ? 'یادآوری پایان ناشتایی' : 'Fasting end reminder'}</h3>
              <p className="mb-0 mt-1 text-xs text-[var(--label-2)]">{isFa ? 'در اپ اندروید، نزدیک پایان بازهٔ ناشتایی یک اعلان دریافت کن.' : 'Get a notification near the end of your fast in the Android app.'}</p>
            </div>
            <button type="button" role="switch" aria-checked={fastingState.reminder} onClick={toggleReminder} className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${fastingState.reminder ? 'bg-blue-600' : 'bg-black/15 dark:bg-white/20'}`} aria-label={isFa ? 'یادآوری پایان ناشتایی' : 'Fasting end reminder'}><span className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${fastingState.reminder ? 'right-1' : 'right-6'}`} /></button>
          </div>

          <FastingPlanner isFa={isFa} now={now} sessions={sessions} protocolId={protocolId} onSave={actions.savePlan}
            onStart={w.phase === 'fast' ? undefined : startPlannedFast} />
          </div>
          <div hidden={viewTab !== 'trends'}>
          <FastingHistory history={fastingState.history} isFa={isFa} now={now} protocolId={protocolId}
            onSave={actions.logPastFast} sessions={sessions} weights={S?.bodyweight} unit={S?.unit} />
          </div>
          <div hidden={viewTab !== 'settings'}>

          <div className="card mb-4 p-4 border border-black/5 dark:border-white/5 rounded-2xl bg-[var(--surface-1)]">
            <div className="flex items-center gap-2 mb-1">
              <CardIcon name="timer" tone="blue" size="sm" />
              <h3 className="m-0 text-sm font-black text-[var(--label)]">{isFa ? 'پروتکل' : 'Protocol'}</h3>
            </div>
            <p className="text-[10.5px] text-[var(--label-3)] m-0 mb-3">
              {running
                ? (isFa ? 'برای تغییر پروتکل، اول فست جاری را ریست کن.' : 'Reset the current fast before changing the protocol.')
                : (isFa ? 'یک برنامه ۲۴ ساعته؛ ناشتایی و پنجره غذا با هم.' : 'A 24-hour split of fasting and eating.')}
            </p>
            <div className="grid grid-cols-2 gap-2">
              {FASTING_PROTOCOLS.map(p => {
                const active = protocolId === p.id
                return (
                  <button
                    key={p.id}
                    type="button"
                    aria-pressed={active}
                    disabled={running}
                    onClick={() => actions.setProtocol(p.id)}
                    className={`text-start p-2.5 rounded-xl border transition-colors ${
                      active
                        ? 'border-blue-500/60 bg-blue-500/10'
                        : 'border-black/5 dark:border-white/5 bg-black/[0.02] dark:bg-white/[0.03]'
                    } ${running ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-blue-500/40'}`}
                  >
                    <div className={`text-xs font-black ${active ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--label)]'}`}>
                      {isFa ? p.labelFa : `${p.fastHours}:${p.eatHours}`}
                    </div>
                    <div className="text-[10px] font-bold text-[var(--label-3)] mt-0.5">
                      {isFa
                        ? `${toPersianDigits(p.fastHours)} ساعت ناشتایی • ${toPersianDigits(p.eatHours)} ساعت تغذیه`
                        : `${p.fastHours}h fast • ${p.eatHours}h eating`}
                    </div>
                  </button>
                )
              })}
            </div>
          </div>


          </div>
          <div hidden={viewTab !== 'today'}>
          <section className="card mb-4 p-4">
            <h3 className="m-0 text-sm font-black">{isFa ? 'ثبت آب و وعده‌ها' : 'Log water and meals'}</h3>
            <div className="mt-3 grid grid-cols-2 gap-2">
              <Link to="/hydration" className="flex min-h-11 flex-col items-center justify-center rounded-xl bg-blue-500/10 px-2 text-center text-xs font-bold text-blue-800 dark:text-blue-200">{isFa ? 'آب امروز' : 'Water today'}<span className="mt-0.5 text-[10px] font-medium text-[var(--label-2)]">{loggedWater != null ? `${toPersianDigits(loggedWater)} ${isFa ? 'میلی‌لیتر' : 'mL'}` : (isFa ? 'ثبت نشده' : 'Not logged')}</span></Link>
              <Link to="/nutrition" className="flex min-h-11 flex-col items-center justify-center rounded-xl bg-blue-500/10 px-2 text-center text-xs font-bold text-blue-800 dark:text-blue-200">{isFa ? 'تغذیه امروز' : 'Meals today'}<span className="mt-0.5 text-[10px] font-medium text-[var(--label-2)]">{dayCalories != null ? `${toPersianDigits(Math.round(dayCalories))} ${isFa ? 'کیلوکالری' : 'kcal'}` : (isFa ? 'ثبت نشده' : 'Not logged')}</span></Link>
            </div>
          </section>
          </div>
        </>
      )}

      {!enabled && (fastingState.history.length > 0 || sessions.length > 0) && (
        <FastingHistory history={fastingState.history} isFa={isFa} now={now} sessions={sessions} weights={S?.bodyweight} unit={S?.unit} />
      )}

      {sheet && (
        <FastingSetupSheet
          onClose={() => setSheet(null)}
          onConfirm={confirmSheet}
          initialMode="past"
          initialProtocolId={sheet.protocolId || protocolId}
          initialStartMs={sheet.startMs}
          initialReminder={fastingState.reminder}
          initialIsFasting={w?.phase !== 'eat'}
        />
      )}

      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon="timer"
        tone="blue"
        category={isFa ? 'زمان‌بندی وعده‌ها و نکات شروع' : 'Meal timing & getting started'}
        title={isFa ? 'راهنمای فستینگ متناوب' : 'Intermittent Fasting Guide'}
        bannerText={isFa
          ? 'فستینگ متناوب یک رژیم حذف غذا نیست؛ فقط بین ساعت‌های ناشتایی و تغذیه نظم می‌گذارد تا بدن آرام‌آرام به چربی‌سوزی عادت کند.'
          : 'Intermittent fasting is a schedule for when you eat—not a starvation diet—helping your body transition smoothly into fat burning.'}
        visual={
          <div className="rounded-2xl bg-[var(--surface-2)] p-3.5 space-y-2.5">
            <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)]">
              <span>{isFa ? 'مراحل بدن در ۲۴ ساعت ناشتایی' : '24-hour fasting stages'}</span>
              <span className="tabular-nums text-[var(--label-3)]">{isFa ? '۱۴:۱۰ · ۱۶:۸ · ۱۸:۶' : '14:10 · 16:8 · 18:6'}</span>
            </div>
            <div className="flex h-2.5 w-full overflow-hidden rounded-full bg-black/5 dark:bg-white/10 gap-0.5">
              <div className="w-[50%] rounded-s-full bg-sky-400/80 dark:bg-sky-400/70" />
              <div className="w-[25%] bg-blue-600 dark:bg-blue-500" />
              <div className="w-[25%] rounded-e-full bg-indigo-500 dark:bg-indigo-400" />
            </div>
            <div className="grid grid-cols-3 gap-1.5 text-[11px]">
              <div>
                <div className="font-extrabold text-[var(--label)] tabular-nums">{isFa ? '۰ تا ۱۲ ساعت' : '0–12h'}</div>
                <div className="text-[var(--label-3)] font-medium">{isFa ? 'مصرف قند ذخیره' : 'Glucose use'}</div>
              </div>
              <div>
                <div className="font-extrabold text-blue-700 dark:text-blue-300 tabular-nums">{isFa ? '۱۲ تا ۱۶ ساعت' : '12–16h'}</div>
                <div className="text-[var(--label-3)] font-medium">{isFa ? 'شروع چربی‌سوزی' : 'Fat burning'}</div>
              </div>
              <div>
                <div className="font-extrabold text-indigo-700 dark:text-indigo-300 tabular-nums">{isFa ? '۱۶ تا ۲۴ ساعت' : '16–24h'}</div>
                <div className="text-[var(--label-3)] font-medium">{isFa ? 'بازسازی سلولی' : 'Cell renewal'}</div>
              </div>
            </div>
          </div>
        }
        pillars={isFa ? [
          {
            tone: 'blue',
            icon: 'flame',
            tag: '۱۲ تا ۱۶ ساعت',
            title: 'شروع چربی‌سوزی',
            desc: 'پس از حدود ۱۲ ساعت ناشتایی، انسولین پایین می‌آید و بدن سراغ ذخایر چربی می‌رود. الگوی ۱۴:۱۰ یا ۱۶:۸ بهترین نقطه برای شروع است.',
          },
          {
            tone: 'purple',
            icon: 'sparkles',
            tag: '۱۶ تا ۲۴ ساعت',
            title: 'بازسازی و استراحت گوارش',
            desc: 'در بازه‌های طولانی‌تر، ترمیم سلولی (اتوفاژی) فعال‌تر می‌شود. نیازی نیست هر روز فست سنگین بگیرید؛ تداوم مهم‌تر از سخت‌گیری است.',
          },
          {
            tone: 'emerald',
            icon: 'drop',
            tag: 'نکته ایمنی',
            title: 'آب، الکترولیت و پروتئین کافی',
            desc: 'در زمان ناشتایی آب، چای و قهوه ساده بدون کالری آزاد است. در پنجره غذا پروتئین کافی بخورید و در صورت سرگیجه یا ضعف شدید فست را بشکنید.',
          },
        ] : [
          {
            tone: 'blue',
            icon: 'flame',
            tag: '12–16h',
            title: 'Fat Burning Begins',
            desc: 'Around 12 hours without calories, insulin drops and your body taps into stored fat. 14:10 or 16:8 is the easiest place to start.',
          },
          {
            tone: 'purple',
            icon: 'sparkles',
            tag: '16–24h',
            title: 'Cellular Renewal',
            desc: 'Longer windows support cellular cleanup (autophagy) and digestive rest. Consistency beats extreme daily fasts.',
          },
          {
            tone: 'emerald',
            icon: 'drop',
            tag: 'Safety',
            title: 'Hydration & Protein',
            desc: 'Water, plain tea, and black coffee are fine while fasting. Hit your protein target in your eating window, and break the fast if you feel dizzy.',
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}

function ClockGrid({ cells }) {
  return (
    <div className="mt-2.5 grid gap-2" style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}>
      {cells.map(cell => (
        <div
          key={cell.label}
          className="rounded-xl border border-black/5 dark:border-white/5 bg-blue-500/10 px-2 py-2 text-center min-w-0"
        >
          <div className="flex items-center justify-center gap-1 text-[9.5px] font-bold text-[var(--label-3)]">
            <Icon name={cell.icon} style={{ fontSize: 10 }} className="shrink-0" />
            <span className="truncate">{cell.label}</span>
          </div>
          <div className="text-[12px] font-black text-[var(--label)] tabular-nums mt-0.5 whitespace-nowrap">
            {cell.value}
          </div>
        </div>
      ))}
    </div>
  )
}

function SmallIconButton({ onClick, icon, label, danger = false }) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={label}
      aria-label={label}
      className={`w-11 h-11 flex items-center justify-center rounded-xl border border-black/5 dark:border-white/5 bg-blue-500/10 transition-colors cursor-pointer shrink-0 ${
        danger ? 'text-[var(--label-3)] hover:text-rose-500 hover:bg-rose-500/10' : 'text-[var(--label-3)] hover:text-blue-600 hover:bg-blue-500/10'
      }`}
    >
      <Icon name={icon} style={{ fontSize: 13 }} />
    </button>
  )
}
