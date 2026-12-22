import { useState, useMemo, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { EXIDX } from '@domains/exercises/lib/exercises.js'
import { t, exerciseNameFor, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { WorkoutMediaSection } from '@domains/media/index.js'
import { DailyScienceTipCard } from '@domains/articles/index.js'
import { Segmented } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import { WorkoutProgressionView, WorkoutMusclesView } from '../sheets/detail/progression-views.jsx'
import WorkoutReportHealth from './workout-report/WorkoutReportHealth.jsx'
import WorkoutCalorieBurnCard from './workout-report/WorkoutCalorieBurnCard.jsx'
import { WorkoutMuscleFeedback, WorkoutVolumeComparison } from './workout-report/WorkoutReportFeedback.jsx'
import { FinishMetricsGrid } from '../sheets/finish/finish-summary/FinishMetricsGrid.jsx'
import { FinishPrCard } from '../sheets/finish/finish-summary/FinishPrCard.jsx'
import { dayNoteOf } from '../lib/day-notes.js'
import { workoutDay } from '../lib/history/history.js'
import { sameWorkout } from '../lib/workout-date.js'
import { WorkoutReportHeader } from './workout-report/WorkoutReportHeader.jsx'
import { WorkoutReportHero } from './workout-report/WorkoutReportHero.jsx'
import { WorkoutReportGroups } from './workout-report/WorkoutReportEntryRows.jsx'
import { WorkoutReportNoteCard } from './workout-report/WorkoutReportNoteCard.jsx'
import { WorkoutReportNotFound } from './workout-report/WorkoutReportNotFound.jsx'
import { WorkoutReportActions } from './workout-report/WorkoutReportActions.jsx'
import { useWorkoutReportNote } from './workout-report/useWorkoutReportNote.js'
import { computeWorkoutReportStats } from './workout-report/workout-report-stats.js'
import { createWorkoutReportActions } from './workout-report/createWorkoutReportActions.jsx'
import { buildWorkoutReportShareCard } from '../lib/workout-share-card.js'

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
    if (location.state?.workout) {
      return st.workouts?.find(item => sameWorkout(item, location.state.workout)) ?? location.state.workout
    }
    if (!id) return st.workouts?.[st.workouts.length - 1] || null
    return (
      (st.workouts || []).find(
        x => String(x.id) === id || String(x._wid) === id || String(x.start) === id || x.d === id
      ) || null
    )
  }, [id, location.state, st.workouts])

  const [activeTab, setActiveTab] = useState('summary')
  const { note, setNote, noteRef, onNoteFocus, saveNote, latest, initial } = useWorkoutReportNote({ w, update })

  const isFa = baseLang(getLang()) === 'fa'
  const nameOf = e => (EXIDX[e.id] ? exerciseNameFor(EXIDX[e.id]) : (e.n || e.id))

  const share = useShareCard()
  const handleShare = useCallback(() => {
    if (!w) return
    const card = buildWorkoutReportShareCard(w, {
      st,
      isFa,
      nameOf,
    })
    share.open(card)
  }, [w, st, isFa, nameOf, share])

  // If workout not found
  if (!w) return <WorkoutReportNotFound isFa={isFa} navigate={navigate} />

  const { loadMap, totalSets, routineGlyph, tabOptions, prs, scoreFormatted, groups, grouped } =
    computeWorkoutReportStats({ w, st, isFa })
  const { copyAsText, exportFit, editWorkout, repeatToday, changeDate, changeDuration, saveAsRoutine, deleteWorkout } =
    createWorkoutReportActions({ w, st, note, nameOf, update, toast, ui, navigate, saveNote, latest, initial, onShare: handleShare })

  return (
    <div className="page view-enter py-3 sm:py-4 max-w-2xl mx-auto pb-20 text-start">
      {/* 1. Header with Back button and Actions */}
      <WorkoutReportHeader w={w} st={st} isFa={isFa} navigate={navigate} saveNote={saveNote} onShare={handleShare} />

      {/* 2. Hero Card with Stats */}
      <WorkoutReportHero w={w} prCount={prs} routineGlyph={routineGlyph} isFa={isFa} scoreFormatted={scoreFormatted} />
      <FinishMetricsGrid w={w} isFa={isFa} unit={st.unit} doneSets={totalSets} />

      {/* 3. Segmented Navigation Tabs */}
      <div className="wd-nav-tabs-wrapper mb-4">
        <Segmented className="seg-range" value={activeTab} onChange={setActiveTab} options={tabOptions} />
      </div>

      {/* 4. TAB CONTENTS */}

      {/* TAB 1: SUMMARY (خلاصه) */}
      {activeTab === 'summary' && (
        <>
          <WorkoutVolumeComparison w={w} st={st} isFa={isFa} />
          <WorkoutCalorieBurnCard workout={w} st={st} isFa={isFa} />
          <WorkoutReportHealth workout={w} isFa={isFa} energy={dayNoteOf(st, workoutDay(w))?.energy} />
          <FinishPrCard isFa={isFa} prs={w.prs || []} e1prs={[]} prCount={prs} st={st} />
          <WorkoutMuscleFeedback workout={w} loadMap={loadMap} isFa={isFa} />
          <DailyScienceTipCard
            entryId={totalSets >= 18 ? 'deload_fatigue' : totalSets >= 10 ? 'rest_intervals' : 'protein_intake_distribution'}
            label={totalSets >= 18 ? 'مدیریت خستگی پس از جلسهٔ پرحجم' : 'نکتهٔ علمی مرتبط با این جلسه'}
            compact
            className="my-3"
          />
          <WorkoutMediaSection w={w} recap />

          {/* Exercise Breakdown List */}
          <div className="wd-exercises-section" style={{ marginBottom: 14 }}>
            <div className="row between" style={{ margin: '6px 0 10px', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{t("Exercises")}</span>
              <span className="dim small">{isFa ? `${toPersianDigits(w.entries?.length || 0)} حرکت` : `${w.entries?.length || 0} exercises`}</span>
            </div>
            <WorkoutReportGroups w={w} st={st} isFa={isFa} nameOf={nameOf} grouped={grouped} groups={groups} />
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
            <WorkoutReportGroups w={w} st={st} isFa={isFa} nameOf={nameOf} grouped={grouped} groups={groups} />
          </div>

          <WorkoutMediaSection w={w} recap />

          <WorkoutReportNoteCard noteRef={noteRef} note={note} setNote={setNote} onNoteFocus={onNoteFocus} saveNote={saveNote} />
        </>
      )}

      {/* 5–7. Primary actions, tools and delete */}
      <WorkoutReportActions
        st={st}
        onEdit={editWorkout}
        onRepeat={repeatToday}
        onChangeDate={changeDate}
        onChangeDuration={changeDuration}
        onSaveAsRoutine={saveAsRoutine}
        onShare={handleShare}
        onCopy={copyAsText}
        onExportFit={exportFit}
        onDelete={deleteWorkout}
      />

      {/* Modern High-Aesthetic BioPad UGC Share Studio */}
      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
