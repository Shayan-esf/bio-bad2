// Moved verbatim out of src/app/sheets.jsx (P4). A logged workout's detail sheet: progression, muscles, share card and FIT export.
import { useEffect, useMemo, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { fmtDate, fmtNum, fmtVol, durPart } from '@shared/lib/i18n/format.js'
import { workoutVolume, setsDone, sessionSections, setLabel, NOTE_MAX } from '@domains/workout/lib/history/history.js'
import { t, exerciseNameFor, exerciseNameClass, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { nav, hasNav, closeThenNav } from '@app/lib/nav.js'
import { Thumb, WorkoutMediaSection } from '@domains/media/index.js'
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
import { WorkoutProgressionView, WorkoutMusclesView } from './detail/progression-views.jsx'
import { ShareWorkoutImage, saveFitFile, mediaGoesToo } from './detail/share-image.jsx'
import WorkoutHeartZonesCard from '../components/WorkoutHeartZonesCard.jsx'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export { ShareWorkoutImage, mediaGoesToo } from './detail/share-image.jsx'
export { WorkoutProgressionView, WorkoutMusclesView } from './detail/progression-views.jsx'

export function WorkoutDetail({ w, close }) {
  const noteRef = useRef(null)
  const onNoteFocus = useSheetKeyboard(noteRef)
  const st = useStore(s => s.S)
  const update = useStore(s => s.update)
  const [activeTab, setActiveTab] = useState('summary')

  // The session note is editable here rather than only at the finish sheet: what you want to
  // record about a session is often clearer once you have looked at what you actually did.
  const [note, setNote] = useState(w.note || '')
  // A note written here is an edit of the saved workout, stamped for the sync to keep it over an
  // older copy of the same workout (stampWorkout) — and only when it changed, since a stamp
  // outranks what another device wrote since.
  const saveNote = () => update(s => {
    const rec = s.workouts.find(x => sameWorkout(x, w))
    if (!rec) return
    const text = note.trim().slice(0, NOTE_MAX)
    if (text === (rec.note || '')) return
    if (text) rec.note = text; else delete rec.note
    stampWorkout(rec)
  })
  // onBlur alone loses the note: Escape, the Android back gesture and swipe-to-dismiss all
  // close the sheet without ever moving focus out of the textarea. Flush on unmount too. The
  // ref is what makes that work — a cleanup closes over the note from its own render, which
  // is the empty string this started with.
  const latest = useRef(note)
  latest.current = note
  const initial = useRef(w.note || '')
  useEffect(() => () => {
    const text = latest.current.trim().slice(0, NOTE_MAX)
    if (text === initial.current) return
    update(s => {
      const rec = s.workouts.find(x => sameWorkout(x, w))
      if (!rec || text === (rec.note || '')) return   // deleted from this very sheet, or already saved
      if (text) rec.note = text; else delete rec.note
      stampWorkout(rec)
    })
  }, [])
  const nameOf = e => (EXIDX[e.id] ? exerciseNameFor(EXIDX[e.id]) : (e.n || e.id))
  // Tapping an exercise opens its history (Discord 'Improvement ideas'): from one session to the
  // curve it sits on, which is the question a past workout raises most often.
  const entryRow = (e, i) => {
    const ex = EXIDX[e.id]
    const completedSets = e.sets.filter(hasCompletedWork)
    return <div key={i} className="row wd-ex" {...tappable(() => exerciseHistorySheet(e.id))}>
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
  }
  // Exercises done as a superset stay together under a "Superset" label and one bar, the way the
  // routine editor shows them (Discord: "supersets aren't shown at all"). Adjacent entries with
  // the same tag, as in the workout itself; a workout finished before the tag was kept has none.
  const entryRows = units => units.map(unit => {
    if (unit.length < 2) return entryRow(w.entries[unit[0]], unit[0])
    return <div key={'ss' + unit[0]} className="wd-ss">
      <div className="ss-label"><Icon name="link" />{t('Superset')}</div>
      {unit.map(i => entryRow(w.entries[i], i))}
    </div>
  })
  // Copied with the note as it stands in the box, which may not be saved yet.
  const copyAsText = async () => {
    const rec = { ...(st.workouts.find(x => sameWorkout(x, w)) || w), note: note.trim() }
    toast(await copyText(workoutText(rec, { unit: st.unit, nameOf, speedUnit: speedUnitOf(st) })) ? t('Copied') : t('Could not copy'))
  }
  // A Garmin .fit activity (#447) of the saved record, for Garmin Connect's Import Data.
  const exportFit = () => {
    const rec = st.workouts.find(x => sameWorkout(x, w)) || w
    let bytes
    try { bytes = workoutFit(rec, { unit: st.unit, version: __APP_VERSION__ }) }
    catch (e) { toast(t('Could not create the file')); return }
    saveFitFile(new Blob([bytes], { type: 'application/vnd.ant.fit' }), fitFileName(rec))
  }
  const shareAsImage = () => {
    const rec = st.workouts.find(x => sameWorkout(x, w)) || w
    ui().openSheet(c2 => <ShareWorkoutImage w={rec} nameOf={nameOf} close={c2} />)
  }
  // A combined session's entries carry a `rid`; group them into per-routine sections in merge
  // order, with each section's supersets paired inside it (sessionSections, which "Copy as text"
  // reads the workout through too). A legacy single-routine workout (one routineIds, or no rid
  // anywhere) renders flat.
  const groups = sessionSections(w.entries)
  const grouped = groups.length > 1 || (groups[0] && groups[0].rid && (w.routineIds || []).length > 1)
  const dur = durPart(w.end - w.start)[0]
  const totalSets = setsDone(w)
  const routineObj = st.routines.find(r => (w.routineIds && w.routineIds.includes(r.id)) || r.id === w.routineId)
  const routineGlyph = glyphOf(routineObj?.emoji)
  const isFa = baseLang(getLang()) === 'fa'

  // Tab Options
  const tabOptions = useMemo(() => [
    { value: 'summary', label: isFa ? 'خلاصه' : t('Overview') },
    { value: 'progression', label: isFa ? 'پیشرفت و رکوردها' : t('Progression') },
    { value: 'muscles', label: isFa ? 'نقشه بدنی' : t('Muscles') },
    { value: 'exercises', label: isFa ? 'حرکات' : t('Exercises') },
  ], [isFa])

  // Top muscles for summary preview
  const loadMap = useMemo(() => loadOfWorkouts([w]), [w])
  const topMuscleTags = useMemo(() => {
    return Object.entries(loadMap || {})
      .filter(([, s]) => s > 0)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([slug]) => t(MUSCLE_NAME[slug] || slug))
  }, [loadMap])

  // Progression summary for quick card
  const progRows = useMemo(() => finishCompare(st, w), [st, w])
  const progStats = useMemo(() => {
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
    return { weightUp, repsUp, prs }
  }, [progRows, w.prs])

  // Calculate AI/System Workout Score & Quality
  const qualityEval = useMemo(() => {
    const debrief = (st.coach?.log || []).find(e =>
      e.kind === 'debrief' && (e.workout?.id === w.id || e.proposalId === w.id || (e.workout && e.workout.d === w.d && e.workout.name === w.name))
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
      let base = 7.0
      if (complete) base += 1.6
      else if (planned > 0 && done / planned >= 0.8) base += 1.0
      else if (done >= 6) base += 0.8
      else base -= 0.5

      if (prCount > 0) base += Math.min(1.2, prCount * 0.4)
      if (vol > 0 && done >= 4) base += 0.4
      if (minutes) {
        if (minutes >= 30 && minutes <= 75) base += 0.3
        else if (minutes > 90) base -= 0.3
      }
      scoreNum = Math.min(10, Math.max(5.0, Math.round(base * 10) / 10))
    }

    let qualityLabel = ''
    let qualityTone = 'good'
    let summaryText = ''

    if (scoreNum >= 9.0) {
      qualityLabel = isFa ? 'کیفیت فوق‌العاده' : t('Excellent session')
      qualityTone = 'excellent'
      summaryText = prCount > 0
        ? (isFa ? `تمرین بسیار پربازده همراه با ${toPersianDigits(prCount)} رکورد شخصی جدید و تکمیل ${toPersianDigits(done)} ست مؤثر.` : `High performance session with ${prCount} new PRs and ${done} effective sets.`)
        : (isFa ? `اجرای ۱۰۰٪ ست‌های برنامه‌ریزی‌شده (${toPersianDigits(done)} ست) با تمرکز و ریتم ایده‌آل.` : `100% completion of planned routine (${done} sets) with optimal focus.`)
    } else if (scoreNum >= 7.8) {
      qualityLabel = isFa ? 'کیفیت بسیار خوب' : t('Good session')
      qualityTone = 'good'
      summaryText = isFa
        ? `تمرین منسجم و استاندارد؛ حجم و شدت مناسب برای تحریک هایپرتروفی و قدرت تثبیت شد.`
        : `Consistent and well-executed session; stimulus target achieved.`
    } else if (scoreNum >= 6.5) {
      qualityLabel = isFa ? 'کیفیت استاندارد' : t('Solid session')
      qualityTone = 'solid'
      summaryText = isFa
        ? `جلسه باثبات با انجام ${toPersianDigits(done)} ست؛ پیوستگی تمرینی حفظ شد.`
        : `Solid session with ${done} sets completed; good training consistency.`
    } else {
      qualityLabel = isFa ? 'جلسه پرچالش' : t('Tough session')
      qualityTone = 'tough'
      summaryText = isFa
        ? `جلسه پرفشار و سنگین؛ استراحت و تغذیه کافی برای جبران ذخایر انرژی توصیه می‌شود.`
        : `Demanding session; prioritize rest and nutrition for complete recovery.`
    }

    const formattedScore = scoreNum.toFixed(1).replace('.0', '')

    return {
      score: scoreNum,
      scoreFormatted: isFa ? toPersianDigits(formattedScore) : formattedScore,
      qualityLabel,
      qualityTone,
      summaryText,
      done,
      planned,
      prCount
    }
  }, [w, st, routineObj, isFa])

  return (
    <div className="wd-report-container">
      {/* BioPad Athletic Hero Card */}
      <div className="card card-activity wd-hero-card" style={{ marginBottom: 4 }}>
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
              <span>{qualityEval.scoreFormatted}</span>
              <span className="wd-tile-sub-score">/۱۰</span>
            </div>
          </div>
        </div>
      </div>

      {/* 4-State Tab Navigation */}
      <div className="wd-nav-tabs-wrapper">
        <Segmented className="seg-range" value={activeTab} onChange={setActiveTab} options={tabOptions} />
      </div>

      {/* STATE 1: Overview / Summary */}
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
                {progStats.weightUp > 0 || progStats.repsUp > 0 || progStats.prs > 0
                  ? (isFa ? 'ثبت بهبود وزنه و تکرارها در مقایسه با گذشته' : 'Progressive overload achievements recorded')
                  : (isFa ? 'مشاهده مقایسه با جلسات گذشته' : 'Compare with previous workouts')}
              </div>
              <div className="row" style={{ gap: 6, flexWrap: 'wrap', marginTop: 2 }}>
                {progStats.weightUp > 0 && (
                  <span className="wd-delta-badge green" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                    <Icon name="arrowUp" style={{ fontSize: 10 }} />
                    {isFa ? `${toPersianDigits(progStats.weightUp)} وزنه بیشتر` : `${progStats.weightUp} heavier`}
                  </span>
                )}
                {progStats.repsUp > 0 && (
                  <span className="wd-delta-badge blue" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                    <Icon name="bolt" style={{ fontSize: 10 }} />
                    {isFa ? `${toPersianDigits(progStats.repsUp)} تکرار بیشتر` : `${progStats.repsUp} more reps`}
                  </span>
                )}
                {progStats.prs > 0 && (
                  <span className="wd-delta-badge gold" style={{ fontSize: 10.5, padding: '2px 8px' }}>
                    <Icon name="trophy" style={{ fontSize: 10 }} />
                    {isFa ? `${toPersianDigits(progStats.prs)} رکورد` : `${progStats.prs} PRs`}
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
              const r = g.rid ? st.routines.find(x => x.id === g.rid) : null
              const items = g.items.map(i => w.entries[i])
              const setN = items.reduce((n, e) => n + e.sets.filter(s => s.done && !isWarmupRow(s)).length, 0)
              const vol = workoutVolume({ entries: items })
              return <div key={g.rid || '__none'} style={{ marginBottom: 12 }}>
                <div className="row between" style={{ margin: '2px 0 8px', paddingBottom: 6, borderBottom: '1px solid var(--sep)' }}>
                  <div className="row" style={{ gap: 7, fontWeight: 600 }}>
                    {r && <Icon name={glyphOf(r.emoji)} />}{r ? r.name : t('Freestyle')}
                  </div>
                  <div className="small dim">{t('{0} sets', setN)} · {fmtVol(vol, st.unit)}</div>
                </div>
                {entryRows(g.units)}
              </div>
            }) : entryRows(groups[0]?.units || [])}
          </div>

          {/* Progress photos and form-check videos */}
          <WorkoutMediaSection w={w} />

          {/* BioPad AI Session Evaluation & Quality Card */}
          <div className="card wd-ai-eval-card" style={{ margin: '14px 0' }}>
            <div className="row between wd-eval-header" style={{ alignItems: 'flex-start', marginBottom: 8 }}>
              <div className="row" style={{ gap: 10, alignItems: 'center' }}>
                <span className="card-icon-squircle mini gold">
                  <Icon name="sparkles" />
                </span>
                <div>
                  <div className="row" style={{ gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
                    <span style={{ fontWeight: 700, fontSize: 14 }}>
                      {isFa ? 'ارزیابی هوشمند کیفیت و عملکرد' : t('Session Quality & Rating')}
                    </span>
                    <span className={`wd-quality-tag ${qualityEval.qualityTone}`}>
                      {qualityEval.qualityLabel}
                    </span>
                  </div>
                  <div className="dim small" style={{ fontSize: 11.5, marginTop: 2 }}>
                    {isFa ? 'تحلیل خودکار کیفیت جلسه بر اساس ست‌ها، حجم و شدت تمرینی' : t('Automated analysis based on execution, sets and volume')}
                  </div>
                </div>
              </div>
              <div className="wd-eval-score-badge">
                <span className="wd-eval-score-num">{qualityEval.scoreFormatted}</span>
                <span className="wd-eval-score-den">/۱۰</span>
              </div>
            </div>

            <p className="wd-eval-summary-text" style={{ margin: '6px 0 10px', fontSize: 12.5, lineHeight: 1.55, color: 'var(--label-2)' }}>
              {qualityEval.summaryText}
            </p>

            <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
              <span className="wd-eval-chip">
                <Icon name="check" style={{ fontSize: 11, color: 'var(--green)' }} />
                <span>{isFa ? `${toPersianDigits(qualityEval.done)} ست انجام‌شده` : `${qualityEval.done} sets done`}</span>
              </span>
              {qualityEval.prCount > 0 && (
                <span className="wd-eval-chip gold">
                  <Icon name="trophy" style={{ fontSize: 11, color: '#f59e0b' }} />
                  <span>{isFa ? `${toPersianDigits(qualityEval.prCount)} رکورد شخصی` : `${qualityEval.prCount} PRs`}</span>
                </span>
              )}
              {w.vol > 0 && (
                <span className="wd-eval-chip">
                  <Icon name="dumbbell" style={{ fontSize: 11, color: 'var(--acc)' }} />
                  <span>{isFa ? `${toPersianDigits(fmtNum(w.vol))} ${st.unit} بار کل` : `${fmtNum(w.vol)} ${st.unit}`}</span>
                </span>
              )}
            </div>
          </div>

          {/* Session Note */}
          <div className="wd-note-card">
            <div className="wd-note-card-hdr">
              <Icon name="note" style={{ fontSize: 15, color: 'var(--brand-blue)' }} />
              <span>{t('Session note')}</span>
            </div>
            <textarea ref={noteRef} className="input" rows={2} maxLength={NOTE_MAX} value={note}
              placeholder={t('How the session went as a whole.')}
              onFocus={onNoteFocus} onChange={e => setNote(e.target.value)} onBlur={saveNote} />
          </div>
        </>
      )}

      {/* STATE 2: Progression & Overload */}
      {activeTab === 'progression' && (
        <WorkoutProgressionView w={w} st={st} isFa={isFa} />
      )}

      {/* STATE 3: Body Map & Muscles */}
      {activeTab === 'muscles' && (
        <WorkoutMusclesView w={w} st={st} isFa={isFa} />
      )}

      {/* STATE 4: Detailed Exercises */}
      {activeTab === 'exercises' && (
        <>
          <div className="wd-exercises-section" style={{ marginBottom: 16 }}>
            {grouped ? groups.map(g => {
              const r = g.rid ? st.routines.find(x => x.id === g.rid) : null
              const items = g.items.map(i => w.entries[i])
              const setN = items.reduce((n, e) => n + e.sets.filter(s => s.done && !isWarmupRow(s)).length, 0)
              const vol = workoutVolume({ entries: items })
              return <div key={g.rid || '__none'} style={{ marginBottom: 12 }}>
                <div className="row between" style={{ margin: '2px 0 8px', paddingBottom: 6, borderBottom: '1px solid var(--sep)' }}>
                  <div className="row" style={{ gap: 7, fontWeight: 600 }}>
                    {r && <Icon name={glyphOf(r.emoji)} />}{r ? r.name : t('Freestyle')}
                  </div>
                  <div className="small dim">{t('{0} sets', setN)} · {fmtVol(vol, st.unit)}</div>
                </div>
                {entryRows(g.units)}
              </div>
            }) : entryRows(groups[0]?.units || [])}
          </div>

          <WorkoutMediaSection w={w} />

          <div className="wd-note-card">
            <div className="wd-note-card-hdr">
              <Icon name="note" style={{ fontSize: 15, color: 'var(--brand-blue)' }} />
              <span>{t('Session note')}</span>
            </div>
            <textarea ref={noteRef} className="input" rows={2} maxLength={NOTE_MAX} value={note}
              placeholder={t('How the session went as a whole.')}
              onFocus={onNoteFocus} onChange={e => setNote(e.target.value)} onBlur={saveNote} />
          </div>
        </>
      )}

      {st.active && <p className="small muted" style={{ margin: '6px 0 10px' }}>{t('Finish the current workout first.')}</p>}

      {/* Primary Actions */}
      <div className="wd-primary-actions">
        <Button className="wd-action-btn-secondary" icon="pencil" disabled={!!st.active} onClick={() => {
          saveNote()
          initial.current = latest.current.trim().slice(0, NOTE_MAX)
          try { update(state => { editCompletedSession(state, w) }); closeThenNav(close, '/workout') }
          catch (error) { toast(t(error.message)) }
        }}>{t('Edit workout')}</Button>

        <Button className="wd-action-btn-primary" icon="reset" disabled={!!st.active} onClick={() => {
          saveNote()
          initial.current = latest.current.trim().slice(0, NOTE_MAX)
          repeatWorkout(w, close)
        }}>{t('Repeat today')}</Button>
      </div>

      {/* Tools Grid */}
      <div className="wd-tools-grid">
        <Button icon="calendar" onClick={() => {
          saveNote()
          initial.current = latest.current.trim().slice(0, NOTE_MAX)
          workoutDateSheet(w, close)
        }}>{t('Change date & time')}</Button>

        <Button icon="stopwatch" onClick={() => {
          saveNote()
          initial.current = latest.current.trim().slice(0, NOTE_MAX)
          workoutDurationSheet(w, close)
        }}>{t('Change duration')}</Button>

        <Button icon="plus" onClick={() => confirmSheet({
          title: t('Save as routine?'),
          message: t('Create an independent routine from these exercise targets. Your workout history is kept.'),
          confirmText: t('Save'),
          onConfirm: () => {
            let id
            try { update(s => { id = saveSessionAsRoutine(s, w, w.name) }) }
            catch (e) { toast(t(e.message)); return }
            close()
            nav('/plan/r/' + id)
          }
        })}>{t('Save as routine')}</Button>

        <Button icon="share" onClick={shareAsImage}>{t('Share as image')}</Button>
        <Button icon="copy" onClick={copyAsText}>{t('Copy as text')}</Button>
        <Button icon="download" onClick={exportFit}>{t('Export as .fit file')}</Button>
      </div>

      {/* Delete Action */}
      <div className="wd-delete-wrap">
        <Button variant="danger" icon="trash" onClick={() => confirmSheet({
          title: t('Delete workout?'),
          message: t('This removes it from your history for good.') + mediaGoesToo(S().workouts.find(x => sameWorkout(x, w))),
          confirmText: t('Delete'),
          danger: true,
          onConfirm: () => {
            update(s => { s.workouts = s.workouts.filter(x => !sameWorkout(x, w)) })
            close()
            toast(t('Workout deleted'))
          }
        })}>{t('Delete workout')}</Button>
      </div>
    </div>
  )
}


export const workoutDetailSheet = (w, opts = {}) => {
  if (opts.sheet) {
    return ui().openSheet(close => <WorkoutDetail w={w} close={close} />)
  }
  const wid = w?.id || w?._wid || w?.start || w?.d
  if (wid && hasNav()) {
    nav('/workout/detail/' + wid, { state: { workout: w } })
    return
  }
  return ui().openSheet(close => <WorkoutDetail w={w} close={close} />)
}
