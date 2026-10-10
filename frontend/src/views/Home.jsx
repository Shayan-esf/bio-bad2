import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../store/useStore.js'
import {
  effectiveRoutines, effectiveRoutineIds, nextTrainingDay, streakWeeks,
  lastBW, workoutVolume, setsDone, workSetsDone
} from '../lib/history.js'
import { fmtNum, fmtDate, fmtDayNum, fmtDur, todayISO, isoOf, weekStartOf, SATURDAY, weekDayOffset, DAYS, DAYN, trRoutineName } from '../lib/format.js'
import { t, tn, dateLocale, baseLang, getLang } from '../lib/i18n.js'
import { toPersianDigits } from '../lib/persian-date.js'
import {
  bwSheet, goalSheet, dayOverrideSheet, calendarSheet, startFlow,
  starterPlanSheet, bwDeltaColor, weighInsSheet
} from '../sheets.jsx'
import LineChart from '../components/LineChart.jsx'
import Icon from '../components/Icon.jsx'
import QueueRow from '../components/QueueRow.jsx'
import { queueOf, queueView, weekTally, pinState } from '../lib/queue.js'
import { scheduleModeOf } from '../lib/rotation.js'
import { useConnectionTrouble } from '../components/SyncBanner.jsx'
import { Button } from '../components/ui.jsx'
import { tappable } from '../lib/use-sheet-keyboard.js'
import { glyphOf } from '../lib/glyphs.js'
import { dayNoteOf } from '../lib/day-notes.js'

// Daily sports science insights rotated by day of month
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

export default function Home() {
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
  const editingSaved = !!S.active?.editingWorkoutId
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

  // Calculate volume & sets for currently displayed week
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

  // Week day strip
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

  // Weekly progress percentage
  const weekGoalPct = plannedPerWeek > 0
    ? Math.min(100, Math.round((doneThisWeek / plannedPerWeek) * 100))
    : (doneThisWeek > 0 ? 100 : 0)

  // Dynamic Readiness Score calculation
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
          <div className="readiness-header-row">
            <span className="readiness-pill">{readiness.pill}</span>
            <span className="readiness-title">{readiness.label}</span>
          </div>
          <div className="readiness-desc">{readiness.desc}</div>
        </div>

        <div className="readiness-gauge-wrap" title={`شاخص آمادگی: ${readiness.score}٪`}>
          <svg className="readiness-circle-svg" viewBox="0 0 58 58">
            <circle className="readiness-circle-bg" cx="29" cy="29" r="23" />
            <circle
              className="readiness-circle-fg"
              cx="29"
              cy="29"
              r="23"
              strokeDasharray={144.5}
              strokeDashoffset={144.5 - (144.5 * readiness.score) / 100}
            />
          </svg>
          <span className="readiness-score-num">{readiness.score}٪</span>
        </div>
      </div>

      {/* 3. Quick Action Hub */}
      <div className="quick-hub-rail" role="navigation" aria-label="میانبرهای سریع">
        <button type="button" className="quick-hub-item" onClick={() => nav('/workout')}>
          <Icon name="dumbbell" className="quick-hub-icon" />
          <span>تمرین آزاد</span>
        </button>
        <button type="button" className="quick-hub-item" onClick={() => nav('/plan')}>
          <Icon name="calendar" className="quick-hub-icon" />
          <span>طراحی برنامه</span>
        </button>
        <button type="button" className="quick-hub-item" onClick={() => nav('/measurements')}>
          <Icon name="ruler" className="quick-hub-icon" />
          <span>سایز و ابعاد بدن</span>
        </button>
        <button type="button" className="quick-hub-item" onClick={() => nav('/progress-photos')}>
          <Icon name="camera" className="quick-hub-icon" />
          <span>عکس‌های پیشرفت</span>
        </button>
        {S.checkIn !== false && (
          <button type="button" className="quick-hub-item" onClick={() => nav('/checkin')}>
            <Icon name="qr" className="quick-hub-icon" />
            <span>کارت باشگاه</span>
          </button>
        )}
      </div>

      {/* 4. Weekly Schedule & Today Session Card */}
      <div className="card card-activity">
        {rotating ? (
          queue ? (
            <QueueRow S={S} today={todayISO()} onStart={onQueueStart} managed={managedQueue} />
          ) : (
            <div className="empty">
              {t('No rotation yet. Add routines to it in Plan.')}
              <div style={{ marginTop: 8 }}>
                <Button size="sm" variant="tinted" onClick={() => nav('/plan')}>{t('Set up in Plan')}</Button>
              </div>
            </div>
          )
        ) : (
          <>
            <div className="row between" style={{ marginBottom: 6 }}>
              <button className="iconbtn" style={{ width: 30, height: 30, fontSize: 15 }} onClick={() => setWeekOffset(w => w - 1)} aria-label={t('Previous week')}>
                <Icon name="chevronLeft" />
              </button>
              <div className="small muted" style={{ fontWeight: 500 }}>{wkLabel}</div>
              <button className="iconbtn" style={{ width: 30, height: 30, fontSize: 15 }} onClick={() => setWeekOffset(w => w + 1)} aria-label={t('Next week')}>
                <Icon name="chevronRight" />
              </button>
            </div>
            <div className="week">{strip}</div>

            {/* Weekly Goal Progress Bar */}
            <div className="weekly-progress-wrap">
              <div className="weekly-progress-labels">
                <span>تکمیل هدف این هفته: <strong>{doneThisWeek} از {plannedPerWeek || '—'} جلسه</strong></span>
                <span>{weekGoalPct}٪</span>
              </div>
              <div className="weekly-progress-track">
                <div className="weekly-progress-fill" style={{ width: `${weekGoalPct}%` }} />
              </div>
            </div>
          </>
        )}

        {/* The row for today, athletic BioPad Hero session card */}
        <div
          className={`today-row today-hero-module ${S.active ? 'active-mode' : doneToday ? 'done-mode' : routine ? 'planned-mode' : 'rest-mode'}`}
          {...tappable(onToday)}
        >
          {/* Overhead Header: Status pill + Date badge */}
          <div className="today-hero-overhead">
            <span className={`today-status-chip ${S.active ? 'active' : doneToday ? 'done' : routine ? 'planned' : 'rest'}`}>
              <span className="today-status-dot" />
              {S.active ? (editingSaved ? 'ویرایش جلسه' : 'در حال اجرا')
                : doneToday ? 'تکمیل شده'
                  : routine ? 'برنامه امروز'
                    : 'استراحت و ریکاوری'}
            </span>
            <span className="today-hero-date-badge">
              <Icon name="calendar" style={{ fontSize: 11, opacity: 0.65 }} />
              <span>{isFa ? fmtDate(todayISO(), true) : t('Today')}</span>
            </span>
          </div>

          {/* Main Card Body */}
          <div className="today-hero-main">
            <span className={`card-icon-squircle mini ${S.active ? 'orange' : doneToday ? 'mint' : routine ? 'blue' : 'lavender'} today-hero-squircle`}>
              <Icon
                name={S.active ? (editingSaved ? 'pencil' : 'play') : doneToday ? (donePrsCount ? 'trophy' : 'check') : routine ? (glyphOf(routine.emoji) || 'dumbbell') : 'moon'}
              />
            </span>

            <div className="today-hero-content">
              <div className="today-hero-title">
                {S.active ? (editingSaved ? trRoutineName(S.active.name) : trRoutineName(S.active.name))
                  : doneToday ? (doneToday.name ? trRoutineName(doneToday.name) : (isFa ? 'تمرین تکمیل‌شده' : t('Workout done')))
                    : routine ? todayName : (isFa ? 'روز استراحت و ریکاوری' : t('Rest day'))}
                {todayOvr && routine && !doneToday ? <span className="today-hero-rescheduled-tag"> · {t('rescheduled')}</span> : null}
              </div>

              {doneToday ? (
                <div className="today-hero-metrics-row">
                  {doneVol > 0 && (
                    <span className="today-mini-chip">
                      <Icon name="dumbbell" />
                      <span>{isFa ? `${toPersianDigits(fmtNum(doneVol))} ${S.unit || 'kg'}` : `${fmtNum(doneVol)} ${S.unit || 'kg'}`}</span>
                    </span>
                  )}
                  {doneSetsCount > 0 && (
                    <span className="today-mini-chip">
                      <Icon name="layers" />
                      <span>{isFa ? `${toPersianDigits(doneSetsCount)} ست` : `${doneSetsCount} sets`}</span>
                    </span>
                  )}
                  {doneDuration && (
                    <span className="today-mini-chip">
                      <Icon name="clock" />
                      <span>{isFa ? toPersianDigits(doneDuration) : doneDuration}</span>
                    </span>
                  )}
                  {donePrsCount > 0 && (
                    <span className="today-mini-chip pr">
                      <Icon name="trophy" />
                      <span>{isFa ? `${toPersianDigits(donePrsCount)} رکورد` : `${donePrsCount} PRs`}</span>
                    </span>
                  )}
                </div>
              ) : S.active ? (
                <div className="today-hero-sub">
                  <span>
                    {S.active.entries?.length
                      ? (isFa ? `${toPersianDigits(S.active.entries.length)} حرکت ثبت‌شده در جریان` : `${S.active.entries.length} exercises logged`)
                      : (isFa ? 'جلسه تمرینی در جریان' : 'Session in progress')}
                  </span>
                </div>
              ) : routine ? (
                <div className="today-hero-metrics-row">
                  <span className="today-mini-chip">
                    <Icon name="dumbbell" />
                    <span>{isFa ? `${toPersianDigits(routine.ex?.length || 0)} حرکت` : `${routine.ex?.length || 0} exercises`}</span>
                  </span>
                  {plannedSetsCount > 0 && (
                    <span className="today-mini-chip">
                      <Icon name="layers" />
                      <span>{isFa ? `${toPersianDigits(plannedSetsCount)} ست تمرینی` : `${plannedSetsCount} sets`}</span>
                    </span>
                  )}
                </div>
              ) : next ? (
                <div className="today-hero-sub">
                  <span>{t('Next session: {0}, {1}', t(DAYN[next.weekday]), trRoutineName(next.routine.name))}</span>
                </div>
              ) : (
                <div className="today-hero-sub">
                  <span>{isFa ? 'زمان بازسازی فیبرهای عضلانی و شارژ انرژی' : 'Muscle recovery and restoration'}</span>
                </div>
              )}
            </div>

            {/* End CTA / Details Action */}
            <div className="today-hero-end-action">
              {S.active ? (
                <span className="today-cta-btn orange">
                  <Icon name="play" style={{ fontSize: 13 }} />
                  <span>{editingSaved ? t('Edit') : t('Resume')}</span>
                </span>
              ) : doneToday ? (
                <span className="today-hero-view-pill" title={isFa ? 'مشاهده در تاریخچه' : t('View in history')}>
                  <span>{isFa ? 'جزئیات' : t('Details')}</span>
                  <Icon name="chevronLeft" style={{ fontSize: 13 }} />
                </span>
              ) : routine ? (
                <span className="today-cta-btn primary">
                  <Icon name="play" style={{ fontSize: 13 }} />
                  <span>{t('Start')}</span>
                </span>
              ) : (
                <span className="today-cta-btn ghost">
                  <Icon name="plus" style={{ fontSize: 13 }} />
                  <span>{isFa ? 'تمرین آزاد' : t('Freestyle')}</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* A way into the Start screen (freestyle, other routines, etc.) for days with a plan */}
        {!S.active && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: 8 }}>
            <Button size="sm" variant="ghost" className="dim" icon="swap" onClick={() => nav('/workout')}>
              {t('Choose a different workout')}
            </Button>
          </div>
        )}
      </div>

      {/* 5. 2x2 Biometric & Performance Dashboard */}
      <div className="home-metrics-grid">
        {/* Metric 1: Weekly Volume */}
        <div className="metric-stat-card blue">
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap blue">
              <Icon name="dumbbell" />
            </div>
            <span className="metric-stat-badge">این هفته</span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">{fmtNum(thisWeekStats.volume)}</span>
              <span className="metric-stat-unit">{S.unit || 'kg'}</span>
            </div>
            <span className="metric-stat-lbl">مجموع بار جابجاشده</span>
          </div>
        </div>

        {/* Metric 2: Work Sets */}
        <div className="metric-stat-card purple">
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap purple">
              <Icon name="flame" />
            </div>
            <span className="metric-stat-badge">ست‌های کاری</span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">{fmtNum(thisWeekStats.sets)}</span>
              <span className="metric-stat-unit">ست</span>
            </div>
            <span className="metric-stat-lbl">انجام‌شده در این هفته</span>
          </div>
        </div>

        {/* Metric 3: Streak Weeks */}
        <div className="metric-stat-card orange">
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap orange">
              <Icon name="flame" />
            </div>
            <span className="metric-stat-badge">استریک</span>
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">{streakWeeks(S)}</span>
              <span className="metric-stat-unit">هفته</span>
            </div>
            <span className="metric-stat-lbl">پیوستگی منظم تمرین</span>
          </div>
        </div>

        {/* Metric 4: Body Weight Delta */}
        <div className="metric-stat-card green" style={{ cursor: 'pointer' }} {...tappable(() => bwSheet())}>
          <div className="metric-stat-top">
            <div className="metric-stat-icon-wrap green">
              <Icon name="scale" />
            </div>
            {delta ? (
              <span className="metric-stat-badge" style={{ color: bwDeltaColor(delta, bw?.w) }}>
                {delta > 0 ? '+' : ''}{fmtNum(delta)}
              </span>
            ) : (
              <span className="metric-stat-badge">وزن</span>
            )}
          </div>
          <div className="metric-stat-body">
            <div className="metric-stat-val-row">
              <span className="metric-stat-num">{bw ? fmtNum(bw.w) : '—'}</span>
              <span className="metric-stat-unit">{S.unit || 'kg'}</span>
            </div>
            <span className="metric-stat-lbl">شاخص وزن بدن</span>
          </div>
        </div>
      </div>

      {/* 6. Empty State Welcome (if no routines exist yet) */}
      {!S.routines.length && !S.active && (
        <div className="card card-energy">
          <div className="row" style={{ gap: 10, marginBottom: 6 }}>
            <span className="lrow-i"><Icon name="calendar" /></span>
            <div className="big" style={{ fontSize: 22 }}>{t('Welcome!')}</div>
          </div>
          <div className="muted small" style={{ marginBottom: 12 }}>
            {t('Set up your weekly routine to get going, or grab a ready-made starter plan.')}
          </div>
          <Button variant="primary" icon="clipboard" onClick={starterPlanSheet}>{t('Load starter plan')}</Button>
          <div style={{ height: 8 }} />
          <Button onClick={() => nav('/plan')}>{t('Build my own plan')}</Button>
        </div>
      )}

      {/* 7. Body Weight Curve Card */}
      {S.showWeightCard !== false && (
        <div className="card card-energy">
          <div className="row between bw-head" style={{ marginBottom: 10, alignItems: 'center' }}>
            <div className="row" style={{ gap: 12, alignItems: 'center' }}>
              <span className="card-icon-squircle peach"><Icon name="scale" /></span>
              <h2 style={{ margin: 0 }}>{t('Body weight')}</h2>
            </div>
            <div className="row" style={{ gap: 8 }}>
              <Button size="sm" icon="target" style={S.targetW ? { color: 'var(--yellow)' } : undefined} onClick={goalSheet}>
                {S.targetW ? fmtNum(S.targetW) : t('Goal')}
              </Button>
              <Button size="sm" icon="plus" onClick={() => bwSheet()}>{t('Log')}</Button>
            </div>
          </div>

          {bw ? (
            <>
              <div style={{ marginTop: 4, marginBottom: 6 }}>
                <div className="row" style={{ gap: 8, alignItems: 'baseline' }}>
                  <div className="big">{fmtNum(bw.w)} <span className="muted denom" style={{ fontSize: '1rem' }}>{S.unit}</span></div>
                  {!!delta && (
                    <span
                      className="small row"
                      style={{
                        gap: 2, fontWeight: 500,
                        color: bwDeltaColor(delta, bw.w)
                      }}
                    >
                      <Icon name={delta > 0 ? 'arrowUp' : 'arrowDown'} style={{ fontSize: 12 }} />
                      {fmtNum(Math.abs(delta))}
                    </span>
                  )}
                </div>
                <div className="dim small" style={{ marginTop: 2, fontSize: 13, color: 'var(--label-3)' }}>
                  {fmtDate(bw.d, true)}
                </div>
              </div>

              {S.targetW && (
                <div className="small row" style={{ color: 'var(--yellow)', marginTop: 4, gap: 5 }}>
                  <Icon name="target" style={{ fontSize: 13 }} />
                  <span>
                    {t('Goal')} {fmtNum(S.targetW)} {S.unit} · {Math.abs(S.targetW - bw.w) < 0.05
                      ? t('reached!')
                      : t(S.targetW > bw.w ? '{0} to gain' : '{0} to lose', fmtNum(Math.abs(S.targetW - bw.w)) + ' ' + S.unit)}
                  </span>
                </div>
              )}

              <div className="chart" style={{ marginTop: 8 }}>
                <LineChart points={bwPoints} h={130} unit={S.unit} goal={S.targetW} />
              </div>

              <div className="row" style={{ justifyContent: 'flex-end', marginTop: 4 }}>
                <Button size="sm" variant="ghost" trailingIcon="chevronRight" onClick={weighInsSheet}>{t('All weigh-ins')}</Button>
              </div>

              <div className="insight-subcard">
                <span className="insight-star">✦</span>
                <span>{S.targetW && Math.abs(S.targetW - bw.w) < 0.05 ? t('Goal') + ' ' + t('reached!') : t('Body weight') + ' · ' + fmtDate(bw.d, true)}</span>
              </div>
            </>
          ) : (
            <div className="muted small">
              {S.weighIn === false
                ? t('No weigh-ins yet. Log your weight to start the curve.')
                : t('No weigh-ins yet. Log your weight to start the curve (we also ask before every workout).')}
            </div>
          )}
        </div>
      )}

      {/* 8. Streak & Calendar Summary Card */}
      <div className="card card-sleep tappable" style={{ cursor: 'pointer' }} {...tappable(() => calendarSheet())}>
        <div className="row between" style={{ alignItems: 'center' }}>
          <div className="row" style={{ gap: 12, alignItems: 'center' }}>
            <span className="card-icon-squircle purple">
              <Icon name="flame" />
            </span>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700, letterSpacing: '-.02em', color: 'var(--label)' }}>
                {t('{0} week streak', streakWeeks(S))}
              </div>
              <div className="muted small" style={{ marginTop: 2 }}>
                {doneThisWeek}{plannedPerWeek ? ' / ' + plannedPerWeek : ''} {t('this week')} · {tn('{0} workout total', '{0} workouts total', S.workouts.length)}
              </div>
            </div>
          </div>
          <Icon name="chevronRight" className="chev" style={{ fontSize: 18 }} />
        </div>
      </div>

      {/* 9. Daily Sports Science Coaching Nugget */}
      <div className="science-tip-card">
        <div className="science-tip-icon-box">
          <Icon name="lightbulb" />
        </div>
        <div className="science-tip-content">
          <span className="science-tip-header">{dailyTip.title}</span>
          <p className="science-tip-text">{dailyTip.desc}</p>
        </div>
      </div>
    </div>
  )
}
