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
    title: 'اصل اضافه‌بار تدریجی (Progressive Overload)',
    desc: 'برای رشد پیوسته، در هر جلسه تلاش کنید یا ۱ تکرار به ست‌ها بیفزایید یا بار وزنه را ۱ تا ۲.۵ درصد افزایش دهید.'
  },
  {
    title: 'تنظیم فشار ست بر اساس RIR',
    desc: 'ست‌های اصلی هایپرتروفی را در فاصله ۱ تا ۲ تکرار مانده به ناتوانی پایان دهید تا خستگی عصبی مفرط ایجاد نشود.'
  },
  {
    title: 'پنجره ریکاوری و هیدراتاسیون',
    desc: 'مصرف آب کافی و ۲۰ تا ۳۰ گرم پروتئین باکیفیت پس از تمرین، فرایند سنتز پروتئین عضلانی را تسریع می‌کند.'
  },
  {
    title: 'اهمیت کنترل فاز منفی (Eccentric Phase)',
    desc: 'پایین آوردن وزنه با کنترل ۲ تا ۳ ثانیه‌ای بیشترین تنش مکانیکی و محرک رشد را به فیبرهای عضلانی وارد می‌کند.'
  },
  {
    title: 'خواب عمیق و ترشح هورمون رشد',
    desc: 'بخش عمده ریکاوری در خواب عمیق شبانه رخ می‌دهد؛ ۷.۵ تا ۸ ساعت خواب باکیفیت برای حداکثر بازسازی ضروری است.'
  }
]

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
    const list = S.workouts.filter(w => {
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
    const dot = done ? ' done' : dayNoteOf(S, iso) ? ' noted' : ovr && eff ? ' ovr' : eff ? ' plan' : ''
    strip.push(
      <div key={i} className={'wday' + (iso === todayISO() ? ' today' : '')} {...tappable(() => dayOverrideSheet(iso))}>
        <div className="lbl">{t(DAYS[d.getDay()])}</div>
        <div className="num">{fmtDayNum(d)}</div>
        <div className={'dot' + dot} />
      </div>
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
    if (doneToday) {
      return { score: 100, label: 'تمرین امروز تکمیل شد', pill: 'ریکاوری فعال', desc: 'عضلات هدف تمرین را انجام دادند؛ اکنون زمان استراحت و بازسازی است.' }
    }
    if (S.active) {
      return { score: 98, label: 'جلسه فعال در حال اجرا', pill: 'تمرکز بالا', desc: 'جلسه تمرینی شما در جریان است؛ هیدراتاسیون و تنفس را حفظ کنید.' }
    }
    const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1); const yIso = isoOf(yesterday)
    const beforeY = new Date(today); beforeY.setDate(today.getDate() - 2); const byIso = isoOf(beforeY)
    const didYesterday = doneDays.has(yIso)
    const didBefore = doneDays.has(byIso)

    if (didYesterday && didBefore) {
      return { score: 84, label: 'آمادگی متوسط', pill: 'مدیریت خستگی', desc: 'دو روز متوالی تمرین داشته‌اید؛ خواب عمیق و گرم کردن دقیق مفاصل امروز اولویت دارد.' }
    }
    if (routine) {
      return { score: 95, label: 'آمادگی بالا برای تمرین', pill: 'آماده هایپرتروفی', desc: `عضلات هدف برای اجرای روتین «${trRoutineName(routine.name)}» در آمادگی مطلوب هستند.` }
    }
    return { score: 96, label: 'ریکاوری و رشد عضلات', pill: 'روز استراحت', desc: 'استراحت به فیبرهای عضلانی امکان ترمیم و پر شدن مجدد ذخایر گلیکوژن را می‌دهد.' }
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

  const onQueueStart = id => {
    if (S.active) nav('/workout')
    else startFlow([id])
  }

  const dailyTip = SCIENCE_TIPS[today.getDate() % SCIENCE_TIPS.length]

  return (
    <div className="narrow">
      {/* 1. Header with BioPad Mark & Welcome */}
      <div className="hdr">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 2 }}>
            <img src="/biopod_mark.svg" alt="BioPad" style={{ width: 28, height: 28, flexShrink: 0 }} />
            <h1 style={{ margin: 0, fontSize: user ? undefined : 26 }}>
              {user ? t('Hi {0}', user.name) : 'بیو پاد'}
            </h1>
          </div>
          <div className="sub">{today.toLocaleDateString(dateLocale(), { weekday: 'long', day: 'numeric', month: 'long' })}</div>
        </div>
        <button
          className="iconbtn"
          onClick={() => nav('/settings')}
          aria-label={trouble ? t('Settings') + ', ' + t('Connection problem') : t('Settings')}
          title={t('Settings')}
        >
          <Icon name="gear" />
          {trouble && <span className="tab-dot" aria-hidden="true" />}
        </button>
      </div>

      {/* 2. Hero Readiness & Recovery Index Card */}
      <div className="home-readiness-card">
        <div className="readiness-info-col">
          <div className="readiness-pill-row">
            <span className="readiness-dot" />
            <span className="readiness-pill-text">{readiness.pill}</span>
          </div>
          <h2 className="readiness-hero-title">{readiness.label}</h2>
          <p className="readiness-hero-desc">{readiness.desc}</p>
        </div>
        <div className="readiness-gauge-wrap">
          <svg className="readiness-svg" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" className="readiness-track" />
            <circle
              cx="50"
              cy="50"
              r="40"
              className="readiness-progress"
              strokeDasharray={251.2}
              strokeDashoffset={251.2 * (1 - readiness.score / 100)}
            />
          </svg>
          <div className="readiness-gauge-center">
            <span className="readiness-score-num">{toPersianDigits(readiness.score)}</span>
            <span className="readiness-score-sub">%</span>
          </div>
        </div>
      </div>

      {/* 3. Routine Queue Feature */}
      <RoutineQueueSection
        S={S}
        queue={queue}
        managedQueue={managedQueue}
        onQueueStart={onQueueStart}
        nav={nav}
      />

      {/* 4. Today Workout Hero Card */}
      <div className="card card-activity" style={{ marginBottom: 12 }}>
        <div className="card-header" style={{ marginBottom: 12 }}>
          <div className="card-title-wrap">
            <span className="card-icon-squircle mint">
              <Icon name="calendar" />
            </span>
            <div>
              <h2 style={{ margin: 0, fontSize: 17 }}>جلسه امروز</h2>
              <div className="muted small" style={{ marginTop: 2 }}>
                {todayName ? todayName : 'برنامه‌ای برای امروز تعریف نشده'}
              </div>
            </div>
          </div>
          <button className="iconbtn sm" onClick={() => dayOverrideSheet(todayISO())} title={t('Edit')} aria-label={t('Edit')}>
            <Icon name="pencil" />
          </button>
        </div>

        <div className="home-today-actions" style={{ marginTop: 12 }}>
          <Button
            className="home-start-btn"
            size="lg"
            trailingIcon={S.active ? 'resume' : 'play'}
            onClick={onToday}
          >
            {S.active ? 'ادامه تمرین' : doneToday ? 'مشاهده رکورد تمرین' : todayRoutines.length ? 'شروع تمرین' : 'انتخاب روتین برای امروز'}
          </Button>
        </div>
      </div>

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
      <div className="card card-sleep" style={{ marginBottom: 12 }}>
        <div className="row between" style={{ alignItems: 'center', marginBottom: 10 }}>
          <div className="row" style={{ gap: 8, alignItems: 'center' }}>
            <button className="iconbtn sm" onClick={() => setWeekOffset(w => w - 1)} title={t('Previous week')} aria-label={t('Previous week')}>
              <Icon name="chevronLeft" />
            </button>
            <span className="small" style={{ fontWeight: 600 }}>{wkLabel}</span>
            <button className="iconbtn sm" onClick={() => setWeekOffset(w => Math.min(0, w + 1))} disabled={weekOffset === 0} title={t('Next week')} aria-label={t('Next week')}>
              <Icon name="chevronRight" />
            </button>
          </div>
          <button className="iconbtn sm" onClick={() => calendarSheet(todayISO())} title={t('Calendar')} aria-label={t('Calendar')}>
            <Icon name="calendar" />
          </button>
        </div>
        <div className="wdays">{strip}</div>
      </div>

      {/* 7. Daily Tip */}
      <div className="card card-stress" style={{ marginBottom: 16 }}>
        <div className="row" style={{ gap: 10, alignItems: 'center', marginBottom: 6 }}>
          <Icon name="sparkles" />
          <h3 style={{ margin: 0, fontSize: 15 }}>{dailyTip.title}</h3>
        </div>
        <p className="small dim" style={{ margin: 0, lineHeight: 1.6 }}>{dailyTip.desc}</p>
      </div>
    </div>
  )
}
