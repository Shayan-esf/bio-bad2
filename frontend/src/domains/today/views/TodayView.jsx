import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../../store/core/useStore.js'
import {
  effectiveRoutines, effectiveRoutineIds, nextTrainingDay, streakWeeks,
  lastBW, workoutVolume, setsDone, workSetsDone
} from '../../../lib/history/history.js'
import { fmtNum, fmtDate, fmtDayNum, fmtDur, todayISO, isoOf, weekStartOf, SATURDAY, weekDayOffset, DAYS, DAYN, trRoutineName } from '../../../lib/i18n/format.js'
import { t, tn, dateLocale, baseLang, getLang } from '../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import {
  bwSheet, goalSheet, dayOverrideSheet, calendarSheet, startFlow,
  starterPlanSheet, bwDeltaColor, weighInsSheet
} from '../../../sheets.jsx'
import Icon from '../../../components/ui/Icon.jsx'
import { queueOf, queueView, weekTally, pinState } from '../../../lib/sync/queue.js'
import { scheduleModeOf } from '../../../lib/workout/rotation.js'
import { useConnectionTrouble } from '../../../components/sync/SyncBanner.jsx'
import { Button } from '../../../components/ui/controls.jsx'
import { tappable } from '../../../lib/hooks/use-sheet-keyboard.js'
import { glyphOf } from '../../../lib/app/glyphs.js'
import { dayNoteOf } from '../../../lib/workout/day-notes.js'

// Sub-features
import RoutineQueueSection from '../features/routine-queue/RoutineQueueSection.jsx'
import DailyStatsCards from '../features/daily-stats/DailyStatsCards.jsx'

const SCIENCE_TIPS = [
  {
    title: 'اصل اضافهبار تدریجی (Progressive Overload)',
    desc: 'برای رشد پیوسته، در هر جلسه تلاش کنید یا ۱ تکرار به ستها بیفزایید یا بار وزنه را ۱ تا ۲.۵ درصد افزایش دهید.'
  },
  {
    title: 'تنظیم فشار ست بر اساس RIR',
    desc: 'ستهای اصلی هایپرتروفی را در فاصله ۱ تا ۲ تکرار مانده به ناتوانی پایان دهید تا خستگی عصبی مفرط ایجاد نشود.'
  },
  {
    title: 'پنجره ریکاوری و هیدراتاسیون',
    desc: 'مصرف آب کافی و ۲۰ تا ۳۰ گرم پروتئین باکیفیت پس از تمرین، فرایند سنتز پروتئین عضلانی را تسریع میکند.'
  },
  {
    title: 'اهمیت کنترل فاز منفی (Eccentric Phase)',
    desc: 'پایین آوردن وزنه با کنترل ۲ تا ۳ ثانیهای بیشترین تنش مکانیکی و محرک رشد به فیبرهای عضلانی وارد میکند.'
  },
  {
    title: 'خواب عمیق و ترشح هورمون رشد',
    desc: 'بخش عمده ریکاوری در خواب عمیق شبانه رخ میدهد؛ ۷.۵ تا ۸ ساعت خواب باکیفیت برای حداکثر بازسازی ضروری است.'
  }
]

// Ring tone by readiness score — a green/amber/red band, theme-aware through the status tokens.
const RING_R = 42
const RING_C = 2 * Math.PI * RING_R
const toneOf = score => score >= 85
  ? { stroke: '#10b981', pillBg: 'var(--status-good-bg)', pillFg: 'var(--status-good-text)' }
  : score >= 70
    ? { stroke: '#f59e0b', pillBg: 'var(--status-medium-bg)', pillFg: 'var(--status-medium-text)' }
    : { stroke: '#ef4444', pillBg: 'var(--status-high-bg)', pillFg: 'var(--status-high-text)' }

export default function TodayView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const trouble = useConnectionTrouble()
  const [weekOffset, setWeekOffset] = useState(0)

  const today = new Date()
  const todayRoutines = effectiveRoutines(S, todayISO())
  const routine = todayRoutines[0] || null
  const todayName = todayRoutines.map(r => trRoutineName(r.name)).join(' + ')
  const todayOvr = S.dayPlan[todayISO()] !== undefined && pinState(S, S.dayPlan[todayISO()]) !== 'done'
  const bw = lastBW(S)
  const prevBW = S.bodyweight.length > 1 ? S.bodyweight[S.bodyweight.length - 2] : null
  const delta = bw && prevBW ? bw.w - prevBW.w : null

  const isFa = baseLang(getLang()) === 'fa'
  const ws = isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S)
  const wkStart = new Date(today)
  wkStart.setDate(today.getDate() - weekDayOffset(today.getDay(), ws) + weekOffset * 7)
  const wkEnd = new Date(wkStart)
  wkEnd.setDate(wkStart.getDate() + 6)
  const wkLabel = weekOffset === 0
    ? t('This week')
    : `${wkStart.getDate()} ${wkStart.toLocaleDateString(dateLocale(), { month: 'short' })} – ${wkEnd.getDate()} ${wkEnd.toLocaleDateString(dateLocale(), { month: 'short' })}`

  const doneDays = useMemo(() => new Set(S.workouts.map(w => w.d)), [S.workouts])
  const loggedToday = useMemo(() => S.workouts.filter(w => w.d === todayISO()), [S.workouts])
  const queueIds = queueOf(S)?.ids || []
  const coveredToday = id => !queueIds.includes(id) && loggedToday.some(w => (Array.isArray(w.routineIds) ? w.routineIds : [w.routineId]).includes(id))
  const doneToday = (todayRoutines.length > 0 && todayRoutines.every(r => coveredToday(r.id)) && loggedToday.at(-1)) || null

  const thisWeekStats = useMemo(() => {
    const list = (S?.workouts || []).filter(w => {
      if (!w?.d) return false
      const d = new Date(w.d + 'T12:00:00')
      return d >= wkStart && d <= wkEnd
    })
    const volume = list.reduce((acc, w) => {
      const vol = Number.isFinite(w.vol) ? w.vol : workoutVolume(w)
      return acc + (Number.isFinite(vol) ? vol : 0)
    }, 0)
    const sets = list.reduce((acc, w) => acc + (workSetsDone(w) || setsDone(w) || 0), 0)
    return { volume, sets }
  }, [S.workouts, wkStart, wkEnd])

  const strip = []
  for (let i = 0; i < 7; i++) {
    const d = new Date(wkStart)
    d.setDate(wkStart.getDate() + i)
    const iso = isoOf(d)
    const eff = effectiveRoutineIds(S, iso).length > 0
    const ovr = S.dayPlan[iso] !== undefined
    const done = doneDays.has(iso)
    const isToday = iso === todayISO()
    const note = dayNoteOf(S, iso)
    const dotClass = done
      ? 'bg-[var(--brand-blue)]'
      : note
        ? 'bg-[var(--purple)]'
        : ovr && eff
          ? 'bg-[var(--orange)]'
          : eff
            ? 'bg-[var(--label-3)]'
            : 'bg-transparent'
    strip.push(
      <button
        key={iso}
        type="button"
        onClick={() => dayOverrideSheet(iso)}
        aria-label={`${t(DAYS[d.getDay()])} ${fmtDayNum(d)}`}
        className={`group flex flex-col items-center gap-1.5 rounded-2xl py-2.5 transition active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-blue)] ${isToday ? 'bg-[var(--surface-2)]' : 'hover:bg-[var(--surface-2)]'}`}
      >
        <span className={`text-[11px] font-semibold ${isToday ? 'text-[var(--label)]' : 'text-[var(--label-3)]'}`}>
          {t(DAYS[d.getDay()])}
        </span>
        <span className={`grid h-9 w-9 place-items-center rounded-xl text-[15px] font-bold tabular-nums transition ${isToday
          ? 'bg-[var(--primary-action)] text-[var(--on-primary)] shadow-[0_4px_12px_rgba(10,9,10,0.16)]'
          : 'text-[var(--label)]'}`}>
          {fmtDayNum(d)}
        </span>
        <span className={`h-1.5 w-1.5 rounded-full ${dotClass}`} />
      </button>
    )
  }

  const queue = queueView(S, todayISO())
  const rotating = scheduleModeOf(S) === 'rotation'
  const liveQ = queueOf(S)
  const plannerQueue = !!queue && !liveQ?.rotationId
  const managedQueue = !!liveQ && !!S.rotation && liveQ.rotationId === S.rotation.id
  const next = !S.active && !todayRoutines.length && !(rotating && !plannerQueue) ? nextTrainingDay(S, todayISO()) : null
  const { done: doneThisWeek, planned: plannedPerWeek } = weekTally(S, todayISO())
  const bwPoints = S.bodyweight.slice(-30).map(b => ({ t: b.t || new Date(b.d).getTime(), y: b.w, d: b.d }))

  const weekGoalPct = plannedPerWeek > 0
    ? Math.min(100, Math.round((doneThisWeek / plannedPerWeek) * 100))
    : (doneThisWeek > 0 ? 100 : 0)

  const readiness = useMemo(() => {
    let r
    if (doneToday) {
      r = { score: 100, label: 'تمرین امروز تکمیل شد', pill: 'ریکاوری فعال', desc: 'عضلات هدف تمرین را انجام دادند؛ اکنون زمان استراحت و بازسازی است.' }
    } else if (S.active) {
      r = { score: 98, label: 'جلسه فعال در حال اجرا', pill: 'تمرکز بالا', desc: 'جلسه تمرینی شما در جریان است؛ هیدراتاسیون و تنفس را حفظ کنید.' }
    } else {
      const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1); const yIso = isoOf(yesterday)
      const beforeY = new Date(today); beforeY.setDate(today.getDate() - 2); const byIso = isoOf(beforeY)
      const didYesterday = doneDays.has(yIso)
      const didBefore = doneDays.has(byIso)

      if (didYesterday && didBefore) {
        r = { score: 84, label: 'آمادگی متوسط', pill: 'مدیریت خستگی', desc: 'دو روز متوالی تمرین داشتهاید؛ خواب عمیق و گرم کردن دقیق مفاصل امروز اولویت دارد.' }
      } else if (routine) {
        r = { score: 95, label: 'آمادگی بالا برای تمرین', pill: 'آماده هایپرتروفی', desc: `عضلات هدف برای اجرای روتین «${trRoutineName(routine.name)}» در آمادگی مطلوب هستند.` }
      } else {
        r = { score: 96, label: 'ریکاوری و رشد عضلات', pill: 'روز استراحت', desc: 'استراحت به فیبرهای عضلانی امکان ترمیم و پر شدن مجدد ذخایر گلیکوژن را میدهد.' }
      }
    }
    return { ...r, ...toneOf(r.score) }
  }, [doneToday, S.active, doneDays, today, routine])

  const onToday = () => {
    if (S.active) nav('/workout')
    else if (doneToday) nav('/history?focus=' + doneToday.id)
    else if (todayRoutines.length) startFlow(effectiveRoutineIds(S, todayISO()))
    else dayOverrideSheet(todayISO())
  }

  const doneVol = doneToday ? (Number.isFinite(doneToday.vol) ? doneToday.vol : workoutVolume(doneToday)) : 0
  const doneSetsCount = doneToday ? (workSetsDone(doneToday) || setsDone(doneToday) || 0) : 0
  const donePrsCount = doneToday?.prs?.length || 0
  const doneDuration = doneToday?.end && doneToday?.start && doneToday.end > doneToday.start ? fmtDur(doneToday.end - doneToday.start) : null
  const plannedSetsCount = routine ? (routine.ex || []).reduce((acc, x) => acc + (x.sets?.length || 0), 0) : 0
  const plannedExCount = useMemo(() => todayRoutines.reduce((acc, r) => acc + (r.ex?.length || 0), 0), [todayRoutines])

  const onQueueStart = id => {
    if (S.active) nav('/workout')
    else startFlow([id])
  }

  const dailyTip = SCIENCE_TIPS[today.getDate() % SCIENCE_TIPS.length]

  return (
    <div className="narrow">
      {/* 1. Header with BioPad Mark & Welcome */}
      <header className="mb-5 mt-2 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="mb-0.5 flex items-center gap-2">
            <img src="/biopod_mark.svg" alt="" width={28} height={28} className="h-7 w-7 flex-none" />
            <h1 className="truncate text-[22px] font-extrabold leading-tight tracking-tight text-[var(--label)] min-[420px]:text-[26px]">
              {user ? t('Hi {0}', user.name) : 'بیو پاد'}
            </h1>
          </div>
          <p className="text-[13px] text-[var(--label-2)]">
            {today.toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <button
          className="iconbtn relative flex-none"
          onClick={() => nav('/settings')}
          aria-label={trouble ? t('Settings') + ', ' + t('Connection problem') : t('Settings')}
          title={t('Settings')}
        >
          <Icon name="gear" />
          {trouble && <span className="tab-dot" aria-hidden="true" />}
        </button>
      </header>

      {/* 2. Hero Readiness & Recovery Index Card */}
      <section className="card mb-4">
        <div className="flex items-center gap-4">
          <div className="min-w-0 flex-1">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold"
              style={{ background: readiness.pillBg, color: readiness.pillFg }}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" />
              {readiness.pill}
            </span>
            <h2 className="mt-2 text-[17px] font-extrabold leading-snug tracking-tight text-[var(--label)]">
              {readiness.label}
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-[var(--label-2)]">{readiness.desc}</p>
          </div>
          <div className="relative h-16 w-16 flex-none">
            <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
              <circle cx="50" cy="50" r={RING_R} fill="none" stroke="var(--surface-3)" strokeWidth="9" />
              <circle
                cx="50"
                cy="50"
                r={RING_R}
                fill="none"
                stroke={readiness.stroke}
                strokeWidth="9"
                strokeLinecap="round"
                strokeDasharray={RING_C}
                strokeDashoffset={RING_C * (1 - readiness.score / 100)}
                className="transition-all duration-700 ease-out motion-reduce:transition-none"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-[18px] font-black leading-none tracking-tight text-[var(--label)]">
                {toPersianDigits(readiness.score)}
              </span>
              <span className="mt-0.5 text-[9px] font-semibold text-[var(--label-3)]">%</span>
            </div>
          </div>
        </div>
      </section>

      {/* 3. Routine Queue Feature */}
      <RoutineQueueSection
        S={S}
        queue={queue}
        managedQueue={managedQueue}
        onQueueStart={onQueueStart}
        nav={nav}
      />

      {/* 4. Today Workout Hero Card (Redesigned with generous padding, rich indicators & clear actions) */}
      <section className="card mb-4 p-4.5 sm:p-5 rounded-2xl bg-[var(--surface-1)] border border-black/10 dark:border-white/10 shadow-xs relative overflow-hidden">
        {/* Subtle decorative background gradient */}
        <div
          className={`absolute inset-0 pointer-events-none opacity-40 transition-opacity ${
            S.active
              ? 'bg-gradient-to-br from-emerald-500/10 via-transparent to-transparent'
              : doneToday
                ? 'bg-gradient-to-br from-blue-500/5 via-transparent to-transparent'
                : todayRoutines.length
                  ? 'bg-gradient-to-br from-black/5 dark:from-white/5 via-transparent to-transparent'
                  : 'bg-transparent'
          }`}
        />

        {/* Header Row: Status Badge, Title & Routine, Quick Edit */}
        <div className="relative flex items-start justify-between gap-3 mb-4">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 shadow-2xs transition-colors ${
                S.active
                  ? 'bg-emerald-500 text-white'
                  : doneToday
                    ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                    : todayRoutines.length
                      ? 'bg-black text-white dark:bg-white dark:text-black'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] border border-black/10 dark:border-white/10'
              }`}
            >
              <Icon
                name={S.active ? 'bolt' : doneToday ? 'check' : todayRoutines.length ? 'dumbbell' : 'calendar'}
                style={{ fontSize: 20 }}
              />
            </div>

            <div className="min-w-0 text-start">
              <div className="flex items-center gap-2 mb-1">
                {S.active ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    {isFa ? 'جلسه در حال اجرا' : t('Workout in progress')}
                  </span>
                ) : doneToday ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                    <Icon name="check" style={{ fontSize: 11 }} />
                    {isFa ? 'تمرین تکمیل شد' : t('Workout completed')}
                  </span>
                ) : todayRoutines.length ? (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
                    <span className="w-1.5 h-1.5 rounded-full bg-current opacity-70" />
                    {isFa ? 'برنامه امروز' : t("Today's Plan")}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[var(--surface-2)] text-[var(--label-3)] border border-black/5 dark:border-white/5">
                    {isFa ? 'روز استراحت' : t('Rest day')}
                  </span>
                )}
              </div>

              <h2 className="text-lg sm:text-xl font-black text-[var(--label)] m-0 tracking-tight leading-snug truncate">
                {todayName || (doneToday ? (isFa ? 'تمرین امروز' : t("Today's Workout")) : (isFa ? 'استراحت و ریکاوری' : t('Rest & Recovery')))}
              </h2>
            </div>
          </div>

          <button
            type="button"
            className="shrink-0 w-9 h-9 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all duration-200 active:scale-95 cursor-pointer"
            onClick={() => dayOverrideSheet(todayISO())}
            title={t('Edit')}
            aria-label={t('Edit')}
          >
            <Icon name="pencil" style={{ fontSize: 14 }} />
          </button>
        </div>

        {/* Content Body: Metrics or Descriptive Summary */}
        <div className="relative mb-4">
          {doneToday ? (
            <div className="grid grid-cols-3 gap-2 p-3 rounded-xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5">
              <div className="flex flex-col items-center justify-center text-center p-1">
                <span className="text-[11px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'حجم کل' : t('Volume')}</span>
                <span className="text-sm font-extrabold text-[var(--label)] tabular-nums">
                  {isFa ? `${toPersianDigits(fmtNum(Math.round(doneVol)))} ${S.unit || 'kg'}` : `${fmtNum(Math.round(doneVol))} ${S.unit || 'kg'}`}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center text-center p-1 border-x border-black/5 dark:border-white/5">
                <span className="text-[11px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'ست‌های ثبت شده' : t('Sets done')}</span>
                <span className="text-sm font-extrabold text-[var(--label)] tabular-nums">
                  {isFa ? `${toPersianDigits(doneSetsCount)} ست` : `${doneSetsCount} sets`}
                </span>
              </div>
              <div className="flex flex-col items-center justify-center text-center p-1">
                <span className="text-[11px] font-medium text-[var(--label-3)] mb-0.5">{isFa ? 'مدت زمان' : t('Duration')}</span>
                <span className="text-sm font-extrabold text-[var(--label)] tabular-nums">
                  {doneDuration ? (isFa ? toPersianDigits(doneDuration) : doneDuration) : '—'}
                </span>
              </div>
            </div>
          ) : S.active ? (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs font-semibold text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <Icon name="timer" style={{ fontSize: 15 }} className="shrink-0" />
              <span>{isFa ? 'جلسه تمرین در حال حاضر فعال است. برای ثبت ست‌ها به صفحه تمرین بازگردید.' : t('Workout is currently in progress. Return to log sets.')}</span>
            </div>
          ) : todayRoutines.length ? (
            <div className="grid grid-cols-2 gap-2 p-2.5 rounded-xl bg-[var(--surface-2)]/60 border border-black/5 dark:border-white/5">
              <div className="flex items-center gap-2 px-2 py-1">
                <span className="w-6 h-6 rounded-lg bg-[var(--surface-3)] flex items-center justify-center text-[var(--label-2)] shrink-0">
                  <Icon name="dumbbell" style={{ fontSize: 13 }} />
                </span>
                <div className="min-w-0">
                  <span className="text-[10px] text-[var(--label-3)] block font-medium leading-none mb-1">{isFa ? 'حرکات' : t('Exercises')}</span>
                  <span className="text-xs font-extrabold text-[var(--label)] tabular-nums leading-none">
                    {isFa ? `${toPersianDigits(plannedExCount)} حرکت` : `${plannedExCount} exercises`}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 px-2 py-1 border-s border-black/5 dark:border-white/5">
                <span className="w-6 h-6 rounded-lg bg-[var(--surface-3)] flex items-center justify-center text-[var(--label-2)] shrink-0">
                  <Icon name="flame" style={{ fontSize: 13 }} />
                </span>
                <div className="min-w-0">
                  <span className="text-[10px] text-[var(--label-3)] block font-medium leading-none mb-1">{isFa ? 'ست‌های پیش‌بینی' : t('Planned sets')}</span>
                  <span className="text-xs font-extrabold text-[var(--label)] tabular-nums leading-none">
                    {isFa ? `${toPersianDigits(plannedSetsCount)} ست` : `${plannedSetsCount} sets`}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <p className="text-xs text-[var(--label-2)] leading-relaxed m-0 px-1">
              {isFa
                ? 'امروز در برنامه شما تمرینی ثبت نشده است. می‌توانید استراحت کنید یا با دکمه زیر روتین دلخواه را شروع کنید.'
                : t('No workout scheduled for today. You can rest or select a routine below.')}
            </p>
          )}
        </div>

        {/* Primary CTA Button */}
        <div className="relative">
          <button
            type="button"
            onClick={onToday}
            className={`w-full h-11.5 px-4 rounded-xl font-extrabold text-sm active:scale-[0.98] transition-all duration-200 cursor-pointer flex items-center justify-center gap-2 shadow-xs ${
              S.active
                ? 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/20'
                : doneToday
                  ? 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 text-[var(--label)]'
                  : todayRoutines.length
                    ? 'bg-black text-white hover:bg-neutral-800 dark:bg-white dark:text-black dark:hover:bg-neutral-100 shadow-sm'
                    : 'bg-[var(--surface-2)] hover:bg-[var(--surface-3)] border border-black/10 dark:border-white/10 text-[var(--label)]'
            }`}
          >
            <Icon
              name={S.active ? 'bolt' : doneToday ? 'trophy' : todayRoutines.length ? 'play' : 'calendar'}
              style={{ fontSize: 16 }}
            />
            <span>
              {S.active
                ? (isFa ? 'ادامه تمرین' : t('Resume workout'))
                : doneToday
                  ? (isFa ? 'مشاهده رکورد تمرین' : t('View workout summary'))
                  : todayRoutines.length
                    ? (isFa ? 'شروع تمرین' : t('Start workout'))
                    : (isFa ? 'انتخاب روتین برای امروز' : t('Pick routine for today'))}
            </span>
          </button>
        </div>
      </section>

      {/* 5. Daily & Weekly Stats Features */}
      <DailyStatsCards
        S={S}
        nav={nav}
        thisWeekStats={thisWeekStats}
        bwPoints={bwPoints}
        bw={bw}
        delta={delta}
      />

      {/* 6. Week Strip */}
      <section className="card card-sleep mb-4">
        <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="card-icon-squircle purple flex-none" style={{ width: 34, height: 34, borderRadius: 10 }}>
              <Icon name="calendar" style={{ fontSize: 15 }} />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">برنامه هفتگی</h3>
              <p className="text-[11px] text-[var(--label-3)] m-0">{wkLabel}</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button className="iconbtn sm hover:bg-[var(--surface-3)] transition-colors" onClick={() => setWeekOffset(w => w - 1)} title={t('Previous week')} aria-label={t('Previous week')}>
              <Icon name="chevronLeft" />
            </button>
            <button className="iconbtn sm hover:bg-[var(--surface-3)] transition-colors" onClick={() => setWeekOffset(w => Math.min(0, w + 1))} disabled={weekOffset === 0} title={t('Next week')} aria-label={t('Next week')}>
              <Icon name="chevronRight" />
            </button>
            <button className="iconbtn sm hover:bg-[var(--surface-3)] transition-colors" onClick={() => calendarSheet(todayISO())} title={t('Calendar')} aria-label={t('Calendar')}>
              <Icon name="calendar" />
            </button>
          </div>
        </div>

        {plannedPerWeek > 0 && (
          <div className="mb-3.5 p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="font-semibold text-[var(--label-2)]">پیشرفت برنامه هفتگی</span>
              <span className="font-bold text-[var(--label)]">
                {toPersianDigits(doneThisWeek)} از {toPersianDigits(plannedPerWeek)} جلسه ({toPersianDigits(weekGoalPct)}٪)
              </span>
            </div>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-3)]">
              <div
                className="h-full rounded-full bg-emerald-500 transition-[width] duration-500 ease-out motion-reduce:transition-none"
                style={{ width: `${weekGoalPct}%` }}
              />
            </div>
          </div>
        )}

        <div className="grid grid-cols-7 gap-1.5 pt-1">{strip}</div>
      </section>

      {/* 7. Daily Tip */}
      <section className="card card-stress mb-4">
        <div className="mb-1.5 flex items-center gap-2.5">
          <span className="flex-none text-[var(--brand-blue)]"><Icon name="sparkles" /></span>
          <h3 className="text-[15px] font-bold leading-snug text-[var(--label)]">{dailyTip.title}</h3>
        </div>
        <p className="text-[13px] leading-relaxed text-[var(--label-3)]">{dailyTip.desc}</p>
      </section>
    </div>
  )
}
