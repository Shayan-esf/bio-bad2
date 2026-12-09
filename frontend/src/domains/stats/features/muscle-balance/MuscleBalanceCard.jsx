import { useMemo, useState } from 'react'
import { workoutAt } from '../../../workout/lib/history/history.js'
import { fmtNum, fmtDate, todayISO, isoOf, startOfWeek, weekStartOf, SATURDAY, exerciseNameText } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, tn, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { exerciseHistorySheet } from '@app/sheets.jsx'
import { useUI } from '@store/ui/useUI.js'
import Icon from '@shared/ui/Icon.jsx'
import MuscleGoalsSheet from './MuscleGoalsSheet.jsx'
import MuscleRadarDetails from './MuscleRadarDetails.jsx'
import BodyMap, { BodyMapLegend } from '@shared/ui/charts/BodyMap.jsx'
import { loadOfWeeklyPlan, loadOfWorkouts, muscleBalanceWindow, rankOf, MUSCLES, MUSCLE_NAME, musclesOf } from '../../../exercises/lib/muscles.js'
import { fatigueOf, strengthOf, STRENGTH_FLOOR } from '../../../workout/lib/progression/recovery.js'
import { isHardSet } from '../../../workout/lib/progression/effort.js'
import { bodyweightKgOf } from '../../../workout/lib/progression/structuralBalance.js'
import { strengthExerciseRowsForMuscle } from '../../../exercises/lib/strength-exercises.js'
import { fatigueStateOf } from '../../../workout/lib/progression/recovery-view.js'
import { Button, Segmented } from '@shared/ui/controls.jsx'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { isWarmupRow } from '../../../workout/lib/workout-model.js'
import { EXIDX } from '../../../exercises/lib/exercises.js'

const MUSCLE_PREVIEW_COUNT = 3

export const FATIGUE_LEVELS = [
  { at: 0, level: 0 },
  { at: 0.15, level: 1 },
  { at: 0.25, level: 2 },
  { at: 0.4, level: 3 },
  { at: 0.55, level: 4, exclusive: true },
]

export const STRENGTH_LEVELS = [
  { at: STRENGTH_FLOOR, level: 0 },
  { at: 0.625, level: 1 },
  { at: 0.75, level: 2 },
  { at: 0.875, level: 3 },
  { at: 1, level: 4 },
]

export function weeksSinceTraining(now, lastTrained) {
  return Math.max(0, Math.floor((now - lastTrained) / 86400000 / 7))
}

function latestMuscleTraining(workouts) {
  const latest = {}
  for (const workout of workouts || []) {
    const timestamp = workoutAt(workout)
    if (!Number.isFinite(timestamp)) continue
    for (const entry of workout.entries || []) {
      if (!(entry.sets || []).some(set => set?.done === true && !isWarmupRow(set))) continue
      const exercise = EXIDX[entry.id] || entry.exercise || entry
      for (const slug of Object.keys(musclesOf(exercise))) {
        if (latest[slug] == null || timestamp > latest[slug]) latest[slug] = timestamp
      }
    }
  }
  return latest
}

function FatigueLegend() {
  const isFa = baseLang(getLang()) === 'fa'
  return <div className="hm-legend hm-fatigue" aria-label={t('Fatigue')}>
    <span>{isFa ? 'خسته' : t('Fatigued')}</span><div className="hm-c l4" />
    <span>{isFa ? 'ریکاوری' : t('Recovering')}</span><div className="hm-c l2" />
    <span>{isFa ? 'آماده' : t('Ready')}</span><div className="hm-c l0" />
  </div>
}

function StrengthLegend() {
  const isFa = baseLang(getLang()) === 'fa'
  return <div className="hm-legend hm-strength" aria-label={t('Strength')}>
    <span>1 <span className="dim">{isFa ? 'کامل' : t('full')}</span></span><div className="hm-c l4" /><div className="hm-c l3" /><div className="hm-c l2" />
    <div className="hm-c l1" /><div className="hm-c l0" /><span>{fmtNum(STRENGTH_FLOOR)} <span className="dim">{isFa ? 'پایه' : t('floor')}</span></span>
  </div>
}

function fatigueLabel(value, isFa = false) {
  const state = fatigueStateOf(value)
  if (isFa) {
    return state === 'ready' ? 'آماده تمرین' : state === 'recovering' ? 'در حال ریکاوری' : 'نیازمند استراحت'
  }
  return t(state === 'ready' ? 'Ready' : state === 'recovering' ? 'Recovering' : 'Fatigued')
}

export default function MuscleBalanceCard({ S, onShare }) {
  const [win, setWin] = useState(7)
  const [hard, setHard] = useState(false)
  const [view, setView] = useState('balance')
  const [sel, setSel] = useState(null)
  const [weekOffset, setWeekOffset] = useState(0)
  const [musclesExpanded, setMusclesExpanded] = useState(false)
  const isFa = baseLang(getLang()) === 'fa'
  const weekly = win === 7
  const toggleSel = slug => setSel(s => s === slug ? null : slug)
  const weekStart = isFa ? SATURDAY : weekStartOf(S)
  const selectedWeek = useMemo(() => {
    const start = startOfWeek(todayISO(), weekStart)
    start.setDate(start.getDate() + weekOffset * 7)
    return isoOf(start)
  }, [weekStart, weekOffset])
  const inWin = useMemo(
    () => weekly
      ? muscleBalanceWindow(S.workouts, 7, Date.now(), selectedWeek, weekStart)
      : muscleBalanceWindow(S.workouts, win),
    [S.workouts, weekly, win, selectedWeek, weekStart],
  )
  const rated = useMemo(() => inWin.some(w => (w.entries || []).some(e => (e.sets || []).some(s => s.rir != null))), [inWin])
  const on = hard && rated ? isHardSet : null
  const load = useMemo(() => loadOfWorkouts(inWin, on), [inWin, on])
  const plannedLoad = useMemo(() => loadOfWeeklyPlan(S), [S])
  const goalTargets = S.goals?.performance?.weeklyTargetSetsPerMuscle
  const hasMuscleGoals = useMemo(
    () => Boolean(goalTargets && MUSCLES.some(m => goalTargets[m] != null)),
    [goalTargets],
  )
  const targetLoad = useMemo(() => {
    if (!hasMuscleGoals) return plannedLoad
    const merged = { ...plannedLoad }
    for (const m of MUSCLES) {
      if (goalTargets[m] != null) merged[m] = Number(goalTargets[m]) || 0
    }
    return merged
  }, [hasMuscleGoals, plannedLoad, goalTargets])
  const openGoalsSheet = () => useUI.getState().openSheet(close => <MuscleGoalsSheet close={close} />)
  const rank = rankOf(load)
  const max = rank.worked.length ? load[rank.worked[0]] : 1
  const opts = useMemo(() => ({ unit: S.unit, bodyweightKg: bodyweightKgOf(S) }), [S.unit, S.bodyweight])
  const now = Date.now()
  const fatigue = useMemo(() => fatigueOf(S.workouts, now, opts), [S.workouts, now, opts])
  const strength = useMemo(() => strengthOf(S.workouts, now, opts), [S.workouts, now, opts])
  const sets = m => Math.round((load[m] || 0) * 10) / 10
  const latestTraining = useMemo(() => latestMuscleTraining(S.workouts), [S.workouts])
  const vol90 = useMemo(() => loadOfWorkouts(muscleBalanceWindow(S.workouts, 90)), [S.workouts])
  const detrained = MUSCLES.filter(m => strength[m] < 1).sort((a, b) => strength[a] - strength[b])

  // Fatigue Summary & Recovery State
  const fatigueSummary = useMemo(() => {
    let ready = 0
    let recovering = 0
    let fatigued = 0
    for (const m of MUSCLES) {
      const state = fatigueStateOf(fatigue[m] || 0)
      if (state === 'ready') ready++
      else if (state === 'recovering') recovering++
      else fatigued++
    }
    return { ready, recovering, fatigued }
  }, [fatigue])

  const timeAgoHint = (ts) => {
    if (!ts) return isFa ? 'هنوز تمرین نشده' : t('never trained')
    const diffMs = Math.max(0, now - ts)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffHours / 24)
    if (diffDays >= 7) {
      const weeks = Math.floor(diffDays / 7)
      return isFa ? `${toPersianDigits(weeks)} هفته پیش` : `${weeks}w ago`
    }
    if (diffDays >= 1) {
      return isFa ? `${toPersianDigits(diffDays)} روز پیش` : `${diffDays}d ago`
    }
    if (diffHours >= 1) {
      return isFa ? `${toPersianDigits(diffHours)} ساعت پیش` : `${diffHours}h ago`
    }
    return isFa ? 'به‌تازگی' : 'Just now'
  }

  const strengthHint = slug => {
    const lastTrained = latestTraining[slug]
    if (lastTrained == null) return t('never trained')
    const weeks = weeksSinceTraining(now, lastTrained)
    if (weeks < 1) return t('trained this week')
    return tn('{0} week ago', '{0} weeks ago', weeks, weeks)
  }
  const muscleExercises = useMemo(() => sel ? strengthExerciseRowsForMuscle(S, now, sel) : [], [S, now, sel])
  const worked = rank.worked
  const missed = rank.missed
  const completedMuscles = worked.slice(0, MUSCLE_PREVIEW_COUNT)
  const comparisonMuscles = useMemo(() => {
    const list = [...new Set([...Object.keys(targetLoad), ...Object.keys(load)])]
      .filter(m => (targetLoad[m] || 0) > 0 || (load[m] || 0) > 0)
    list.sort((a, b) => (targetLoad[b] || 0) - (targetLoad[a] || 0) || (load[b] || 0) - (load[a] || 0) || t(MUSCLE_NAME[a]).localeCompare(t(MUSCLE_NAME[b])))
    return list
  }, [targetLoad, load])
  const comparisonRows = comparisonMuscles.slice(0, MUSCLE_PREVIEW_COUNT).map(muscle => {
    const completed = Math.round((load[muscle] || 0) * 10) / 10
    const target = Math.round((targetLoad[muscle] || 0) * 10) / 10
    const fill = target > 0 ? Math.min(100, Math.round((completed / target) * 100)) : (completed > 0 ? 100 : 0)
    const percentage = target > 0 ? Math.round((completed / target) * 100) : null
    const completedSets = t('{0} sets', fmtNum(completed))
    const plannedSets = t('{0} sets', fmtNum(target))
    return <div className="mrow" data-muscle-volume={muscle} key={muscle}>
      <span className="nm">{sel === muscle ? <b>{t(MUSCLE_NAME[muscle])}</b> : t(MUSCLE_NAME[muscle])}</span>
      <span className="bar"><i style={{ width: fill + '%' }} /></span>
      <span className="v" style={{ textAlign: 'end' }}
        aria-label={`${t('Completed')} ${completedSets} · ${t('Planned')} ${plannedSets}`}>
        {fmtNum(completed)}/{fmtNum(target)}{percentage == null ? '' : ` · ${percentage}%`}
      </span>
    </div>
  })
  const completionSummary = <>
    {missed.length > 0 && (
      <div className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/80 p-3">
        <div className="flex items-center justify-between gap-2 pb-2 border-b border-[var(--sep)]">
          <div className="flex items-center gap-2 min-w-0">
            <span className="h-2 w-2 rounded-full bg-amber-500 shrink-0" />
            <span className="text-xs font-extrabold text-[var(--label)] truncate">
              {on ? t('No hard sets in this period') : t('Not trained in this period')}
            </span>
          </div>
          <span className="shrink-0 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-black tabular-nums text-amber-700 dark:text-amber-300">
            {fmtNum(missed.length)}
          </span>
        </div>
        <ul className="m-0 flex list-none flex-wrap gap-1.5 pt-2.5 p-0">
          {missed.map(m => (
            <li
              key={m}
              className="rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 py-1 text-[11px] font-semibold text-[var(--label-2)]"
            >
              {t(MUSCLE_NAME[m])}
            </li>
          ))}
        </ul>
      </div>
    )}
    {!missed.length && worked.length > 0 &&
      <div className="muted small" style={{ marginTop: 10 }}>{on
        ? t('Every muscle group got at least one hard set in this period.')
        : t('Every muscle group got some work in this period.')}</div>}
  </>
  const muscleListToggle = rowCount => rowCount > 0 && (
    <div className="mt-2.5">
      <Button
        variant="tinted"
        className="weekly-volume-toggle !min-h-10 !w-full !rounded-xl !border !border-[var(--sep)] !bg-[var(--surface-2)] !px-3.5 !py-2 !text-xs !font-semibold !text-[var(--label)] transition-colors hover:!bg-[var(--surface-3)] active:scale-[0.99]"
        trailingIcon="chevronDown"
        aria-expanded={musclesExpanded}
        onClick={() => setMusclesExpanded(expanded => !expanded)}
      >
        {musclesExpanded
          ? (isFa ? 'نمایش کمتر' : t('Show less'))
          : (rowCount > MUSCLE_PREVIEW_COUNT
            ? `${isFa ? 'جزئیات بیشتر' : t('Show more')} (${fmtNum(rowCount - MUSCLE_PREVIEW_COUNT)})`
            : (isFa ? 'جزئیات بیشتر' : t('More details')))}
      </Button>
    </div>
  )
  const completedRows = <>
    {musclesExpanded ? (
      <MuscleRadarDetails
        load={load}
        body={S.body}
        selected={sel}
        onSelect={toggleSel}
      />
    ) : <>
      {sel && <div className="mrow" data-muscle-volume={sel} style={{ borderTop: 'var(--hair) solid var(--sep)', marginTop: 4, paddingTop: 10 }}>
        <span className="nm"><b>{t(MUSCLE_NAME[sel])}</b></span>
        <span className="v">{sets(sel) ? t('{0} sets', sets(sel)) : on ? t('no hard sets') : t('not trained')}</span>
      </div>}
      {!sel && (
        <div className="flex flex-col gap-1">
          {completedMuscles.map(m => (
            <div key={m} className="mrow rounded-xl px-2.5 !py-2 odd:bg-[var(--surface-2)]/55" data-muscle-volume={m}>
              <span className="nm !font-bold !text-[var(--label)]">{t(MUSCLE_NAME[m])}</span>
              <span className="bar !h-2"><i style={{ width: Math.round(load[m] / max * 100) + '%', background: on ? 'var(--yellow)' : undefined }} /></span>
              <span className="v !font-bold tabular-nums">{t('{0} sets', sets(m))}</span>
            </div>
          ))}
        </div>
      )}
      {(sel || worked.length <= MUSCLE_PREVIEW_COUNT) && completionSummary}
    </>}
    {(!sel || musclesExpanded) && muscleListToggle(worked.length)}
  </>

  const activeTab = view === 'balance' ? (win === 30 ? '30d' : 'week') : view
  const handleTabChange = next => {
    setSel(null)
    setMusclesExpanded(false)
    if (next === 'week') {
      setView('balance')
      setWin(7)
    } else if (next === '30d') {
      setView('balance')
      setWin(30)
    } else {
      setView(next)
    }
  }

  const cardSubtitle = view === 'fatigue'
    ? (isFa ? 'وضعیت ریکاوری و آمادگی عضلات' : t('Recovery & muscle readiness'))
    : view === 'strength'
      ? (isFa ? 'حفظ قدرت و روند تمرینی عضلات' : t('Retained muscle strength'))
      : (isFa ? 'تعادل ست‌های هفتگی و پوشش عضلات' : t('Weekly sets balance & coverage'))

  return <div className="card blue card-spec">
    <div className="card-spec-header" style={{ marginBottom: 12 }}>
      <div className="card-spec-header-right">
        <span className="card-icon-squircle blue">
          <Icon name="figureStrength" />
        </span>
        <div style={{ minWidth: 0 }}>
          <h2 className="card-spec-title" style={{ margin: 0 }}>
            {isFa ? 'نقشه عضلات' : t('Muscle map')}
          </h2>
          <div className="card-spec-sub">{cardSubtitle}</div>
        </div>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {view === 'balance' && !weekly && rated && (
          <button
            type="button"
            onClick={() => { setHard(h => !h); setSel(null); setMusclesExpanded(false) }}
            style={on ? { color: 'var(--yellow)' } : undefined}
            className="inline-flex h-9 items-center gap-1 rounded-full border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label-2)] transition-all hover:bg-[var(--surface-3)] hover:text-[var(--label)] active:scale-95"
          >
            <Icon name="gauge" size={14} />
            <span>{on ? (isFa ? 'پرفشار' : t('Hard')) : (isFa ? 'همه' : t('All'))}</span>
          </button>
        )}
        {onShare && (
          <button
            type="button"
            onClick={() => onShare({
              load: view === 'fatigue' ? fatigue : view === 'strength' ? strength : load,
              win,
              view,
              body: S.body || 'male',
              totalSets: Object.values(load).reduce((a, b) => a + b, 0),
              sessionsCount: inWin.length,
              fatigueSummary: view === 'fatigue' ? fatigueSummary : null,
            })}
            title={isFa ? 'اشتراک‌گذاری نقشه عضلات' : 'Share muscle map'}
            aria-label={isFa ? 'اشتراک‌گذاری نقشه عضلات' : 'Share muscle map'}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] transition-all hover:bg-[var(--surface-3)] hover:text-[var(--label)] active:scale-95"
          >
            <Icon name="share" size={15} />
          </button>
        )}
        <button
          type="button"
          onClick={openGoalsSheet}
          style={{
            background: 'var(--primary-action, var(--label))',
            color: 'var(--on-primary, var(--surface))',
          }}
          className="inline-flex h-9 items-center gap-1.5 rounded-full px-3.5 text-xs font-extrabold shadow-sm transition-all hover:opacity-90 active:scale-95"
        >
          <Icon name="target" size={14} />
          <span>{isFa ? 'هدف' : t('Goals')}</span>
        </button>
      </div>
    </div>

    <Segmented
      className="seg-range"
      value={activeTab}
      onChange={handleTabChange}
      options={[
        { value: 'week', label: t('Week') },
        { value: '30d', label: isFa ? '۳۰ روز' : '30D' },
        { value: 'fatigue', label: isFa ? 'ریکاوری' : t('Recovery') },
        { value: 'strength', label: isFa ? 'قدرت' : t('Strength') },
      ]}
    />

    {view === 'balance' ? <>
      {weekly ? <div data-weekly-volume-comparison data-week={selectedWeek}>
        <div className="row between" style={{ margin: '10px 0 6px' }}>
          <button className="iconbtn sm" aria-label={t('Previous week')} onClick={() => { setWeekOffset(offset => offset - 1); setSel(null); setMusclesExpanded(false) }}><Icon name={isFa ? 'chevronRight' : 'chevronLeft'} /></button>
          <span className="small" style={{ fontWeight: 600 }}>{t('Week of {0}', fmtDate(selectedWeek))}</span>
          <button className="iconbtn sm" aria-label={t('Next week')} disabled={weekOffset === 0}
            onClick={() => { setWeekOffset(offset => Math.min(0, offset + 1)); setSel(null); setMusclesExpanded(false) }}><Icon name={isFa ? 'chevronLeft' : 'chevronRight'} /></button>
        </div>
        <BodyMap className="tappable" load={load} body={S.body} selected={sel} onMuscle={toggleSel} />
        <BodyMapLegend />
        {weekOffset === 0
          ? comparisonRows.length ? <>
            {musclesExpanded ? (
              <MuscleRadarDetails
                load={load}
                targetLoad={targetLoad}
                body={S.body}
                selected={sel}
                onSelect={toggleSel}
                showTargets
              />
            ) : <>
              {comparisonRows}
              {(sel || comparisonMuscles.length <= MUSCLE_PREVIEW_COUNT) && completionSummary}
            </>}
            {muscleListToggle(comparisonMuscles.length)}
          </> : <div className="muted small">{t('No workouts in this period yet.')}</div>
          : inWin.length ? completedRows : <div className="muted small">{t('No workouts in this period yet.')}</div>}
      </div> : inWin.length ? <>
        <BodyMap className="tappable" load={load} body={S.body} selected={sel}
          onMuscle={toggleSel} />
        <BodyMapLegend />
        {completedRows}
      </> : <div className="muted small">{t('No workouts in this period yet.')}</div>}
    </> : view === 'fatigue' ? <>
      <div className="flex items-center gap-1.5 mt-3 mb-2 flex-wrap">
        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          ● {isFa ? `${toPersianDigits(fatigueSummary.ready)} عضله آماده تمرین` : `${fatigueSummary.ready} ready`}
        </span>
        <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-amber-500/15 text-amber-600 dark:text-amber-400">
          ● {isFa ? `${toPersianDigits(fatigueSummary.recovering)} در حال ترمیم` : `${fatigueSummary.recovering} recovering`}
        </span>
        {fatigueSummary.fatigued > 0 && (
          <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400">
            ● {isFa ? `${toPersianDigits(fatigueSummary.fatigued)} نیازمند استراحت` : `${fatigueSummary.fatigued} rest`}
          </span>
        )}
      </div>
      <BodyMap className="tappable hm-fatigue" load={fatigue} thresholds={FATIGUE_LEVELS} body={S.body} selected={sel} onMuscle={toggleSel} />
      <FatigueLegend />
      <div className="muted small" style={{ marginTop: 10 }}>
        {isFa
          ? 'نقشه حرارتی بر اساس زمان و فشار آخرین تمرین هر عضله محاسبه شده است. رنگ سبز نشان‌دهنده آمادگی کامل جهت اعمال بار تمرینی است.'
          : t('Fatigue shows how recently each muscle was trained. High means rest.')}
      </div>
      {sel && <div className="mrow" style={{ borderTop: 'var(--hair) solid var(--sep)', marginTop: 8, paddingTop: 10 }}>
        <span className="nm">
          <b>{t(MUSCLE_NAME[sel])}</b>
          <span className="dim small" style={{ display: 'block', fontWeight: 400 }}>{timeAgoHint(latestTraining[sel])}</span>
        </span>
        <span className="v font-bold" style={{ textAlign: 'end' }}>
          {fatigueLabel(fatigue[sel], isFa)}
          <span className="dim small" style={{ display: 'block', fontWeight: 400 }}>
            {isFa ? `${toPersianDigits(Math.max(0, Math.min(100, Math.round((1 - (fatigue[sel] || 0)) * 100))))}٪ آمادگی` : `${Math.max(0, Math.min(100, Math.round((1 - (fatigue[sel] || 0)) * 100)))}% ready`}
          </span>
        </span>
      </div>}
      {!sel && <div className="muted small" style={{ marginTop: 8 }}>{isFa ? 'روی هر عضله ضربه بزنید تا جزئیات زمان و درصد آمادگی آن را ببینید.' : t('Tap a muscle to see its details.')}</div>}
    </> : <>
      <div style={{ marginTop: 10 }} />
      <BodyMap className="tappable hm-strength" load={strength} thresholds={STRENGTH_LEVELS} body={S.body} selected={sel} onMuscle={toggleSel} />
      <StrengthLegend />
      <div className="muted small" style={{ marginTop: 10 }}>{t('Strength shows retained muscle strength. Train again to reset it.')}</div>
      {sel && <>
        <h4 className="sec" style={{ marginTop: 14 }}>{t('Exercises')} · {t(MUSCLE_NAME[sel])}</h4>
        {muscleExercises.length ? muscleExercises.map(row => (
          <div key={row.id} className="mrow" style={{ minHeight: 48, alignItems: 'stretch', cursor: 'pointer' }} {...tappable(() => exerciseHistorySheet(row.id))}>
            <span className="nm" style={{ whiteSpace: 'normal', lineHeight: 1.35, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <span style={{ display: 'block', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                <span className={EXIDX[row.id] ? exerciseNameText(EXIDX[row.id]) : undefined}>{row.name}</span>
                {row.primary === sel
                  ? <span className="dim" style={{ fontSize: 11, marginInlineStart: 6 }}>{t('primary')}</span>
                  : <span className="dim" style={{ fontSize: 11, marginInlineStart: 6 }}>{t('secondary')}</span>}
              </span>
              <span className="small dim" style={{ display: 'block', fontWeight: 400 }}>{t('Est. 1RM')}: {fmtNum(row.est)} {S.unit} · {fmtDate(row.estDate, true)}</span>
            </span>
            <span className="bar" style={{ alignSelf: 'center' }}><i style={{ width: Math.round(row.decay * 100) + '%' }} /></span>
            <span className="v" style={{ alignSelf: 'center' }}>{fmtNum(row.current)} {S.unit}<span className="dim"> · {Math.round(row.decay * 100)}%</span></span>
          </div>
        )) : <div className="muted small">{t('No exercises with an estimated 1RM yet.')}</div>}
      </>}
      {!sel && <div className="muted small" style={{ marginTop: 10 }}>{t('Tap a muscle to see its exercises.')}</div>}
      {detrained.map(slug => {
        const sets90 = Math.round((vol90[slug] || 0) * 10) / 10
        return <div key={slug} className="mrow">
          <span className="nm">{t(MUSCLE_NAME[slug])}</span>
          <span className="bar"><i style={{ width: Math.round(strength[slug] * 100) + '%' }} /></span>
          <span className="v" style={{ textAlign: 'end' }}>
            {sets90 ? t('{0} sets', fmtNum(sets90)) : strengthHint(slug)}
            {sets90 ? <span className="dim small" style={{ display: 'block', fontWeight: 400 }}>{strengthHint(slug)}</span> : null}
          </span>
        </div>
      })}
    </>}
  </div>
}
