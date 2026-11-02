import { useState, useMemo, useRef, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtDate, fmtNum, fmtVol, durPart } from '@shared/lib/i18n/format.js'
import { workoutVolume, setsDone, sessionSections, setLabel, NOTE_MAX } from '@domains/workout/lib/history/history.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { Thumb, WorkoutMediaSection } from '@domains/media/index.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Segmented } from '@shared/ui/controls.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { loadOfWorkouts, MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isWarmupRow, hasCompletedWork } from '@domains/workout/lib/workout-model.js'
import { saveSessionAsRoutine } from '@domains/workout/lib/session-routines.js'
import { useSheetKeyboard, tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { finishCompare } from '@domains/workout/lib/finish-compare.js'
import { workoutFit, fitFileName } from '@domains/workout/lib/history/fit-export.js'
import { sameWorkout } from '@domains/workout/lib/workout-date.js'
import { editCompletedSession } from '@domains/workout/lib/session-edit.js'
import { stampWorkout } from '@domains/sync/lib/sync-merge.js'
import { workoutText } from '@domains/workout/lib/workout-text.js'
import { copyText } from '@app/lib/clipboard.js'
import { exerciseHistorySheet } from '@domains/exercises/sheets/index.js'
import { workoutDateSheet, workoutDurationSheet } from '@domains/workout/sheets/index.js'
import { confirmSheet, repeatWorkout } from '@app/sheets.jsx'
import { WorkoutProgressionView, WorkoutMusclesView } from '../sheets/detail/progression-views.jsx'
import { ShareWorkoutImage, saveFitFile, mediaGoesToo } from '../sheets/detail/share-image.jsx'
import WorkoutHeartZonesCard from './WorkoutHeartZonesCard.jsx'

export default function WorkoutReportView() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const st = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const ui = useUI.getState()

  // Find workout by ID, timestamp, or location state
  const w = useMemo(() => {
    if (location.state?.workout) return location.state.workout
    if (!id) return st.workouts?.[st.workouts.length - 1] || null
    return (
      (st.workouts || []).find(
        x => String(x.id) === id || String(x._wid) === id || String(x.start) === id || x.d === id
      ) || null
    )
  }, [id, location.state, st.workouts])

  const [activeTab, setActiveTab] = useState('summary')
  const [note, setNote] = useState(w?.note || '')
  const noteRef = useRef(null)
  const onNoteFocus = useSheetKeyboard(noteRef)

  // Sync note
  useEffect(() => {
    if (w?.note != null) setNote(w.note)
  }, [w?.note])

  const saveNote = () => {
    if (!w) return
    update(s => {
      const rec = s.workouts.find(x => sameWorkout(x, w))
      if (!rec) return
      const text = note.trim().slice(0, NOTE_MAX)
      if (text === (rec.note || '')) return
      if (text) rec.note = text
      else delete rec.note
      stampWorkout(rec)
    })
  }

  const latest = useRef(note)
  latest.current = note
  const initial = useRef(w?.note || '')
  useEffect(() => () => {
    if (!w) return
    const text = latest.current.trim().slice(0, NOTE_MAX)
    if (text === initial.current) return
    update(s => {
      const rec = s.workouts.find(x => sameWorkout(x, w))
      if (!rec || text === (rec.note || '')) return
      if (text) rec.note = text
      else delete rec.note
      stampWorkout(rec)
    })
  }, [w, update])

  const isFa = baseLang(getLang()) === 'fa'
  const nameOf = e => (EXIDX[e.id] ? exerciseNameFor(EXIDX[e.id]) : (e.n || e.id))

  // If workout not found
  if (!w) {
    return (
      <div className="page view-enter p-4 max-w-2xl mx-auto text-start">
        <PageHeader
          title={isFa ? 'گزارش تمرین' : 'Workout Report'}
          subtitle={isFa ? 'جلسه تمرینی یافت نشد' : 'Workout session not found'}
          onBack={() => navigate('/history')}
        />
        <div className="card p-8 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 text-center">
          <div className="text-sm font-bold text-slate-700 dark:text-slate-300 mb-4">
            {isFa ? 'این جلسه تمرینی در سابقه دستگاه وجود ندارد.' : 'This workout is not in your history.'}
          </div>
          <button
            type="button"
            onClick={() => navigate('/history')}
            className="px-4 py-2 rounded-xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs"
          >
            {isFa ? 'بازگشت به تاریخچه تمرینات' : 'Back to History'}
          </button>
        </div>
      </div>
    )
  }

  const dur = durPart(w.end - w.start)[0]
  const totalSets = setsDone(w)
  const routineObj = st.routines?.find(r => (w.routineIds && w.routineIds.includes(r.id)) || r.id === w.routineId)
  const routineGlyph = glyphOf(routineObj?.emoji)

  const tabOptions = [
    { value: 'summary', label: isFa ? 'خلاصه' : t('Overview') },
    { value: 'progression', label: isFa ? 'پیشرفت و رکوردها' : t('Progression') },
    { value: 'muscles', label: isFa ? 'نقشه بدنی' : t('Muscles') },
    { value: 'exercises', label: isFa ? 'حرکات' : t('Exercises') }
  ]

  // Top muscles for summary preview
  const loadMap = loadOfWorkouts([w])
  const topMuscleTags = Object.entries(loadMap || {})
    .filter(([, s]) => s > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([slug]) => t(MUSCLE_NAME[slug] || slug))

  // Progression summary for quick card
  const progRows = finishCompare(st, w)
  let weightUp = 0, repsUp = 0, prs = (w.prs || []).length
  progRows.forEach(row => {
    if (!row.last || !row.last.length) return
    const todayTopW = row.today.reduce((m, s) => Math.max(m, s.w || 0), 0)
    const lastTopW = row.last.reduce((m, s) => Math.max(m, s.w || 0), 0)
    const todayTotalReps = row.today.reduce((sum, s) => sum + (s.r || 0), 0)
    const lastTotalReps = row.last.reduce((sum, s) => sum + (s.r || 0), 0)
    if (todayTopW > lastTopW + 0.01) weightUp++
    else if (todayTotalReps > lastTotalReps) repsUp++
  })

  // Calculate AI/System Workout Score & Quality
  const debrief = (st.coach?.log || []).find(e =>
    e.kind === 'debrief' &&
    (e.workout?.id === w.id || e.proposalId === w.id || (e.workout && e.workout.d === w.d && e.workout.name === w.name))
  )

  const entries = (w.entries || []).map(en => ({ ...en, sets: en.sets || [] }))
  const done = entries.reduce((n, en) => n + en.sets.filter(s => s.done && !isWarmupRow(s)).length, 0)
  let planned = 0
  if (routineObj && Array.isArray(routineObj.ex)) {
    planned = routineObj.ex.reduce((n, e) => n + (e.sets?.length || 3), 0)
  } else {
    planned = entries.reduce((n, en) => n + en.sets.filter(s => !isWarmupRow(s)).length, 0)
  }

  const prCount = (w.prs || []).length
  const vol = Math.round(Number.isFinite(w.vol) ? w.vol : workoutVolume(w))
  const minutes = w.end && w.start && w.end > w.start ? Math.round((w.end - w.start) / 60000) : null
  const complete = planned > 0 ? done >= planned : done >= 6

  let scoreNum = debrief && Number.isFinite(debrief.score) ? debrief.score : null
  if (scoreNum == null) {
    let raw = 7.0
    if (complete) raw += 1.2
    else if (planned > 0 && done > 0) raw += (done / planned) * 0.8
    if (prCount > 0) raw += Math.min(1.5, prCount * 0.5)
    if (vol > 3000) raw += 0.4
    if (minutes && minutes >= 35 && minutes <= 75) raw += 0.4
    scoreNum = Math.min(10.0, Math.max(5.0, Number(raw.toFixed(1))))
  }

  const formattedScore = scoreNum.toFixed(1).replace('.0', '')
  const scoreFormatted = isFa ? toPersianDigits(formattedScore) : formattedScore

  // Groups for exercises
  const groups = sessionSections(w.entries)
  const grouped = groups.length > 1 || (groups[0] && groups[0].rid && (w.routineIds || []).length > 1)

  const entryRow = (e, i) => {
    const ex = EXIDX[e.id]
    const completedSets = e.sets.filter(hasCompletedWork)
    return (
      <div key={i} className="row wd-ex" {...tappable(() => exerciseHistorySheet(e.id))}>
        {ex && <div className="wd-ex-thumb-wrap"><Thumb ex={ex} /></div>}
        <div className="grow" style={{ minWidth: 0 }}>
          <div className={`tt ${exerciseNameClass(ex)}`} style={{ fontWeight: 700, fontSize: 14 }}>
            {nameOf(e)}
            {w.prs && w.prs.includes(e.id) && (
              <span className="pr wd-pr-badge-mini">
                <Icon name="trophy" style={{ fontSize: 10 }} />
                PR
              </span>
            )}
            {e.replaced && (
              <span className="finish-tag-badge replaced" style={{ marginInlineStart: 6, fontSize: 10 }}>
                <Icon name="swap" style={{ fontSize: 9 }} />
                {isFa ? 'حرکت جایگزین' : t('Replaced')}
              </span>
            )}
            {e.added && (
              <span className="finish-tag-badge added" style={{ marginInlineStart: 6, fontSize: 10 }}>
                <Icon name="plus" style={{ fontSize: 9 }} />
                {isFa ? 'حرکت اضافه' : t('Added')}
              </span>
            )}
          </div>
          <div className="ss">
            {completedSets.length ? completedSets.map((s, idx) => {
              const raw = setLabel(e.id, s, e.target, speedUnitOf(st))
              const label = isFa ? toPersianDigits(raw) : raw
              return (
                <span key={idx} className="wd-set-pill-wrap">
                  {idx > 0 && <span className="wd-set-pill-sep"> · </span>}
                  <span className="wd-set-pill">{label}</span>
                </span>
              )
            }) : t('no sets')}
          </div>
          {e.note && (
            <div className="small dim wd-ex-note" style={{ marginTop: 4 }}>
              {e.notePin && <Icon name="pin" style={{ fontSize: 11, marginInlineEnd: 4, verticalAlign: '-1px', color: 'var(--yellow)' }} />}
              {e.note}
            </div>
          )}
        </div>
        <div className="wd-ex-chev-circle">
          <Icon name="chevronRight" className="chev" />
        </div>
      </div>
    )
  }

  const entryRows = units => units.map((unit, ui) => {
    if (unit.length === 1) return entryRow(w.entries[unit[0]], unit[0])
    return (
      <div key={`u-${ui}`} className="wd-superset-block">
        <div className="row wd-superset-tag" style={{ gap: 5, alignItems: 'center' }}>
          <Icon name="link" style={{ fontSize: 11, color: 'var(--blue)' }} />
          <span>{t('Superset')}</span>
        </div>
        {unit.map(i => entryRow(w.entries[i], i))}
      </div>
    )
  })

  // Action Handlers
  const copyAsText = async () => {
    const rec = { ...(st.workouts.find(x => sameWorkout(x, w)) || w), note: note.trim() }
    toast(await copyText(workoutText(rec, { unit: st.unit, nameOf, speedUnit: speedUnitOf(st) })) ? t('Copied') : t('Could not copy'))
  }

  const exportFit = () => {
    const rec = st.workouts.find(x => sameWorkout(x, w)) || w
    let bytes
    try { bytes = workoutFit(rec, { unit: st.unit, version: __APP_VERSION__ }) }
    catch { toast(t('Could not create the file')); return }
    saveFitFile(new Blob([bytes], { type: 'application/vnd.ant.fit' }), fitFileName(rec))
  }

  const shareAsImage = () => {
    const rec = st.workouts.find(x => sameWorkout(x, w)) || w
    ui.openSheet(c2 => <ShareWorkoutImage w={rec} nameOf={nameOf} close={c2} />)
  }

  return (
    <div className="page view-enter p-3 sm:p-4 max-w-2xl mx-auto pb-24 text-start">
      {/* 1. Header with Back button and Actions */}
      <PageHeader
        title={w.name || (isFa ? 'گزارش تمرین' : 'Workout Report')}
        subtitle={[fmtDate(w.d, true), ...(w.bw ? [fmtNum(w.bw) + ' ' + st.unit] : [])].join(' · ')}
        onBack={() => {
          saveNote()
          navigate(-1)
        }}
        actions={
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={shareAsImage}
              className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-800 dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
              title={isFa ? 'اشتراک‌گذاری گزارش تصویری' : 'Share as image'}
            >
              <Icon name="share" size={16} />
            </button>
            <button
              type="button"
              onClick={copyAsText}
              className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-800 dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
              title={isFa ? 'کپی متن تمرین' : 'Copy text'}
            >
              <Icon name="copy" size={16} />
            </button>
          </div>
        }
      />

      {/* 2. Hero Card with Stats */}
      <div className="card card-activity wd-hero-card mb-4">
        <div className="row between wd-hero-top" style={{ alignItems: 'flex-start', marginBottom: 14 }}>
          <div className="row" style={{ gap: 12, alignItems: 'center', minWidth: 0 }}>
            <span className="card-icon-squircle blue wd-hero-squircle">
              <Icon name={routineGlyph || 'dumbbell'} />
            </span>
            <div style={{ minWidth: 0 }}>
              <h3 style={{ margin: 0, fontSize: 20, fontWeight: 700, letterSpacing: '-.02em', lineHeight: 1.25 }}>{w.name}</h3>
              <div className="dim small" style={{ marginTop: 3, fontSize: 13, color: 'var(--label-2)' }}>
                {[fmtDate(w.d, true), ...(w.bw ? [fmtNum(w.bw) + ' ' + st.unit] : [])].join(' · ')}
              </div>
            </div>
          </div>
          {w.prs && w.prs.length > 0 && (
            <span className="pr wd-pr-badge" style={{ flexShrink: 0, padding: '4px 10px', borderRadius: 9999 }}>
              <Icon name="trophy" />{w.prs.length} PR
            </span>
          )}
        </div>

        {/* 4 Metric Tiles: Duration, Volume, Sets, Quality/Score */}
        <div className="wd-stat-tiles-grid">
          <div className="wd-stat-tile">
            <div className="wd-tile-lbl row" style={{ gap: 5, alignItems: 'center' }}>
              <Icon name="stopwatch" style={{ fontSize: 13, color: 'var(--blue)' }} />
              <span>{t('Duration')}</span>
            </div>
            <div className="wd-tile-val">{dur || '—'}</div>
          </div>

          <div className="wd-stat-tile">
            <div className="wd-tile-lbl row" style={{ gap: 5, alignItems: 'center' }}>
              <Icon name="dumbbell" style={{ fontSize: 13, color: 'var(--acc)' }} />
              <span>{t('Volume')}</span>
            </div>
            <div className="wd-tile-val">{fmtNum(w.vol)} <span className="wd-tile-unit">{st.unit}</span></div>
          </div>

          <div className="wd-stat-tile">
            <div className="wd-tile-lbl row" style={{ gap: 5, alignItems: 'center' }}>
              <Icon name="check" style={{ fontSize: 13, color: 'var(--green)' }} />
              <span>{t('Sets')}</span>
            </div>
            <div className="wd-tile-val">{totalSets}</div>
          </div>

          <div className="wd-stat-tile wd-stat-score-tile">
            <div className="wd-tile-lbl row" style={{ gap: 5, alignItems: 'center' }}>
              <Icon name="sparkles" style={{ fontSize: 13, color: '#f59e0b' }} />
              <span>{isFa ? 'امتیاز و کیفیت' : t('Score')}</span>
            </div>
            <div className="wd-tile-val wd-score-tile-val">
              <span>{scoreFormatted}</span>
              <span className="wd-tile-sub-score">/۱۰</span>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Segmented Navigation Tabs */}
      <div className="wd-nav-tabs-wrapper mb-4">
        <Segmented className="seg-range" value={activeTab} onChange={setActiveTab} options={tabOptions} />
      </div>

      {/* 4. TAB CONTENTS */}

      {/* TAB 1: SUMMARY (خلاصه) */}
      {activeTab === 'summary' && (
        <>
          {/* Health Connect Heart Rate & Fat Burn Zones Component */}
          <WorkoutHeartZonesCard workout={w} />

          {/* Quick Highlight Cards */}
          <div className="wd-quick-cards-grid">
            <div className="wd-quick-highlight-card" onClick={() => setActiveTab('progression')} role="button" tabIndex={0}>
              <div className="row between" style={{ alignItems: 'center' }}>
                <div className="row" style={{ gap: 8, alignItems: 'center' }}>
                  <span className="card-icon-squircle mini blue">
                    <Icon name="chartLine" />
                  </span>
                  <span style={{ fontWeight: 700, fontSize: 13.5 }}>
                    {isFa ? 'پیشرفت و اضافه بار' : t('Progression')}
                  </span>
                </div>
                <Icon name="chevronRight" className="chev" style={{ fontSize: 13 }} />
              </div>
              <div className="dim small" style={{ fontSize: 12 }}>
                {weightUp > 0 || repsUp > 0 || prs > 0
                  ? (isFa ? 'ثبت بهبود وزنه و تکرارها در مقایسه با گذشته' : 'Progressive overload achievements recorded')
                  : (isFa ? 'مشاهده مقایسه با جلسات گذشته' : 'Compare with previous workouts')}
              </div>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                {weightUp > 0 && (
                  <span className="wd-delta-badge green" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                    <Icon name="arrowUp" style={{ fontSize: 10 }} />
                    {isFa ? `${toPersianDigits(weightUp)} وزنه بیشتر` : `${weightUp} heavier`}
                  </span>
                )}
                {repsUp > 0 && (
                  <span className="wd-delta-badge blue" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                    <Icon name="bolt" style={{ fontSize: 10 }} />
                    {isFa ? `${toPersianDigits(repsUp)} تکرار بیشتر` : `${repsUp} more reps`}
                  </span>
                )}
                {prs > 0 && (
                  <span className="wd-delta-badge gold" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                    <Icon name="trophy" style={{ fontSize: 10 }} />
                    {isFa ? `${toPersianDigits(prs)} رکورد` : `${prs} PRs`}
                  </span>
                )}
              </div>
            </div>

            <div className="wd-quick-highlight-card" onClick={() => setActiveTab('muscles')} role="button" tabIndex={0}>
              <div className="row between" style={{ alignItems: 'center' }}>
                <div className="row" style={{ gap: 8, alignItems: 'center' }}>
                  <span className="card-icon-squircle mini mint">
                    <Icon name="activity" />
                  </span>
                  <span style={{ fontWeight: 700, fontSize: 13.5 }}>
                    {isFa ? 'نقشه عضلات درگیر' : t('Muscle Load')}
                  </span>
                </div>
                <Icon name="chevronRight" className="chev" style={{ fontSize: 13 }} />
              </div>
              <div className="dim small" style={{ fontSize: 12 }}>
                {topMuscleTags.length > 0
                  ? (isFa ? `تمرکز اصلی روی ${topMuscleTags.join('، ')}` : `Focused on ${topMuscleTags.join(', ')}`)
                  : (isFa ? 'مشاهده نقشه کامل بدن' : 'View full body map')}
              </div>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                {topMuscleTags.map(m => (
                  <span key={m} className="tag nocap" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                    {m}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Exercise Breakdown List */}
          <div className="wd-exercises-section" style={{ marginBottom: 14 }}>
            <div className="row between" style={{ margin: '6px 0 10px', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{isFa ? 'حرکات و ست‌های اجرا شده' : t('Exercises')}</span>
              <span className="dim small">{isFa ? `${toPersianDigits(w.entries?.length || 0)} حرکت` : `${w.entries?.length || 0} exercises`}</span>
            </div>
            {grouped ? groups.map(g => {
              const r = g.rid ? st.routines?.find(x => x.id === g.rid) : null
              const items = g.items.map(i => w.entries[i])
              const setN = items.reduce((n, e) => n + e.sets.filter(s => s.done && !isWarmupRow(s)).length, 0)
              const v = workoutVolume({ entries: items })
              return (
                <div key={g.rid || '__none'} style={{ marginBottom: 12 }}>
                  <div className="row between" style={{ margin: '2px 0 8px', paddingBottom: 6, borderBottom: '1px solid var(--sep)' }}>
                    <div className="row" style={{ gap: 7, fontWeight: 600 }}>
                      {r && <Icon name={glyphOf(r.emoji)} />}{r ? r.name : t('Freestyle')}
                    </div>
                    <div className="small dim">{t('{0} sets', setN)} · {fmtVol(v, st.unit)}</div>
                  </div>
                  {entryRows(g.units)}
                </div>
              )
            }) : entryRows(groups[0]?.units || [])}
          </div>
        </>
      )}

      {/* TAB 2: PROGRESSION */}
      {activeTab === 'progression' && (
        <WorkoutProgressionView w={w} st={st} isFa={isFa} />
      )}

      {/* TAB 3: MUSCLES */}
      {activeTab === 'muscles' && (
        <WorkoutMusclesView w={w} st={st} isFa={isFa} />
      )}

      {/* TAB 4: EXERCISES */}
      {activeTab === 'exercises' && (
        <>
          <div className="wd-exercises-section" style={{ marginBottom: 16 }}>
            {grouped ? groups.map(g => {
              const r = g.rid ? st.routines?.find(x => x.id === g.rid) : null
              const items = g.items.map(i => w.entries[i])
              const setN = items.reduce((n, e) => n + e.sets.filter(s => s.done && !isWarmupRow(s)).length, 0)
              const v = workoutVolume({ entries: items })
              return (
                <div key={g.rid || '__none'} style={{ marginBottom: 12 }}>
                  <div className="row between" style={{ margin: '2px 0 8px', paddingBottom: 6, borderBottom: '1px solid var(--sep)' }}>
                    <div className="row" style={{ gap: 7, fontWeight: 600 }}>
                      {r && <Icon name={glyphOf(r.emoji)} />}{r ? r.name : t('Freestyle')}
                    </div>
                    <div className="small dim">{t('{0} sets', setN)} · {fmtVol(v, st.unit)}</div>
                  </div>
                  {entryRows(g.units)}
                </div>
              )
            }) : entryRows(groups[0]?.units || [])}
          </div>

          <WorkoutMediaSection w={w} />

          <div className="wd-note-card">
            <div className="wd-note-card-hdr">
              <Icon name="note" style={{ fontSize: 15, color: 'var(--brand-blue)' }} />
              <span>{t('Session note')}</span>
            </div>
            <textarea
              ref={noteRef}
              className="input"
              rows={2}
              maxLength={NOTE_MAX}
              value={note}
              placeholder={t('How the session went as a whole.')}
              onFocus={onNoteFocus}
              onChange={e => setNote(e.target.value)}
              onBlur={saveNote}
            />
          </div>
        </>
      )}

      {st.active && <p className="small muted" style={{ margin: '6px 0 10px' }}>{t('Finish the current workout first.')}</p>}

      {/* 5. Primary Actions */}
      <div className="wd-primary-actions mt-4">
        <Button
          className="wd-action-btn-secondary"
          icon="pencil"
          disabled={!!st.active}
          onClick={() => {
            saveNote()
            initial.current = latest.current.trim().slice(0, NOTE_MAX)
            try {
              update(state => { editCompletedSession(state, w) })
              navigate('/workout')
            } catch (error) {
              toast(t(error.message))
            }
          }}
        >
          {t('Edit workout')}
        </Button>

        <Button
          className="wd-action-btn-primary"
          icon="reset"
          disabled={!!st.active}
          onClick={() => {
            saveNote()
            initial.current = latest.current.trim().slice(0, NOTE_MAX)
            repeatWorkout(w, () => navigate('/workout'))
          }}
        >
          {t('Repeat today')}
        </Button>
      </div>

      {/* 6. Tools Grid */}
      <div className="wd-tools-grid">
        <Button
          icon="calendar"
          onClick={() => {
            saveNote()
            initial.current = latest.current.trim().slice(0, NOTE_MAX)
            workoutDateSheet(w, () => {})
          }}
        >
          {t('Change date & time')}
        </Button>

        <Button
          icon="stopwatch"
          onClick={() => {
            saveNote()
            initial.current = latest.current.trim().slice(0, NOTE_MAX)
            workoutDurationSheet(w, () => {})
          }}
        >
          {t('Change duration')}
        </Button>

        <Button
          icon="folder"
          onClick={() => confirmSheet({
            title: t('Save as routine?'),
            message: t('Creates a new routine with these exercises and sets.'),
            confirmText: t('Save'),
            onConfirm: () => {
              let routineId
              try {
                update(s => { routineId = saveSessionAsRoutine(s, w, w.name) })
              } catch (e) {
                toast(t(e.message))
                return
              }
              navigate('/plan/r/' + routineId)
            }
          })}
        >
          {t('Save as routine')}
        </Button>

        <Button icon="share" onClick={shareAsImage}>{t('Share as image')}</Button>
        <Button icon="copy" onClick={copyAsText}>{t('Copy as text')}</Button>
        <Button icon="download" onClick={exportFit}>{t('Export as .fit file')}</Button>
      </div>

      {/* 7. Delete Action */}
      <div className="wd-delete-wrap">
        <Button
          variant="danger"
          icon="trash"
          onClick={() => confirmSheet({
            title: t('Delete workout?'),
            message: t('This removes it from your history for good.') + mediaGoesToo(st.workouts.find(x => sameWorkout(x, w))),
            confirmText: t('Delete'),
            danger: true,
            onConfirm: () => {
              update(s => { s.workouts = s.workouts.filter(x => !sameWorkout(x, w)) })
              toast(t('Workout deleted'))
              navigate(-1)
            }
          })}
        >
          {t('Delete workout')}
        </Button>
      </div>
    </div>
  )
}
