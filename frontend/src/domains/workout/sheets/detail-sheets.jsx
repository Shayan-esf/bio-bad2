// Moved verbatim out of src/app/sheets.jsx (P4). A logged workout's detail sheet: progression, muscles, share card and FIT export.
import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { nav, hasNav } from '@app/lib/nav.js'
import { WorkoutMediaSection } from '@domains/media/index.js'
import { Segmented } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { WorkoutProgressionView, WorkoutMusclesView } from './detail/progression-views.jsx'
import WorkoutHeartZonesCard from '../components/WorkoutHeartZonesCard.jsx'
import { useWorkoutDetailNote } from './detail/useWorkoutDetailNote.js'
import { useWorkoutDetailModel } from './detail/useWorkoutDetailModel.js'
import { useWorkoutDetailActions } from './detail/useWorkoutDetailActions.jsx'
import { WorkoutDetailHero } from './detail/WorkoutDetailHero.jsx'
import { WorkoutSummaryHighlights } from './detail/WorkoutSummaryHighlights.jsx'
import { WorkoutQualityCard } from './detail/WorkoutQualityCard.jsx'
import { WorkoutNoteCard } from './detail/WorkoutNoteCard.jsx'
import { WorkoutExerciseGroups } from './detail/WorkoutEntryRows.jsx'
import { WorkoutDetailActions } from './detail/WorkoutDetailActions.jsx'

export { ShareWorkoutImage, mediaGoesToo } from './detail/share-image.jsx'
export { WorkoutProgressionView, WorkoutMusclesView } from './detail/progression-views.jsx'

const ui = () => useUI.getState()

export function WorkoutDetail({ w, close }) {
  const st = useStore(s => s.S)
  const update = useStore(s => s.update)
  const [activeTab, setActiveTab] = useState('summary')
  const { noteRef, onNoteFocus, note, setNote, saveNote, latest, initial } = useWorkoutDetailNote({ w, update })
  const { nameOf, groups, grouped, dur, totalSets, routineGlyph, isFa, tabOptions, topMuscleTags, progStats, qualityEval } = useWorkoutDetailModel({ w, st })
  const { copyAsText, exportFit, shareAsImage, editWorkout, repeatToday, changeDate, changeDuration, saveAsRoutine, deleteWorkout } = useWorkoutDetailActions({ w, st, close, update, note, nameOf, saveNote, latest, initial })

  return (
    <div className="wd-report-container">
      {/* BioPad Athletic Hero Card */}
      <WorkoutDetailHero w={w} st={st} dur={dur} totalSets={totalSets} routineGlyph={routineGlyph} isFa={isFa} qualityEval={qualityEval} />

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
          <WorkoutSummaryHighlights setActiveTab={setActiveTab} isFa={isFa} progStats={progStats} topMuscleTags={topMuscleTags} />

          {/* Exercise Breakdown List */}
          <div className="wd-exercises-section" style={{ marginBottom: 14 }}>
            <div className="row between" style={{ margin: '6px 0 10px', alignItems: 'center' }}>
              <span style={{ fontWeight: 700, fontSize: 14 }}>{isFa ? 'حرکات و ست‌های اجرا شده' : t('Exercises')}</span>
              <span className="dim small">{isFa ? `${toPersianDigits(w.entries?.length || 0)} حرکت` : `${w.entries?.length || 0} exercises`}</span>
            </div>
            <WorkoutExerciseGroups w={w} st={st} isFa={isFa} nameOf={nameOf} grouped={grouped} groups={groups} />
          </div>

          {/* Progress photos and form-check videos */}
          <WorkoutMediaSection w={w} />

          {/* BioPad AI Session Evaluation & Quality Card */}
          <WorkoutQualityCard w={w} st={st} isFa={isFa} qualityEval={qualityEval} />

          {/* Session Note */}
          <WorkoutNoteCard noteRef={noteRef} note={note} setNote={setNote} onNoteFocus={onNoteFocus} saveNote={saveNote} />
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
            <WorkoutExerciseGroups w={w} st={st} isFa={isFa} nameOf={nameOf} grouped={grouped} groups={groups} />
          </div>

          <WorkoutMediaSection w={w} />

          <WorkoutNoteCard noteRef={noteRef} note={note} setNote={setNote} onNoteFocus={onNoteFocus} saveNote={saveNote} />
        </>
      )}

      <WorkoutDetailActions st={st} onEdit={editWorkout} onRepeat={repeatToday} onChangeDate={changeDate} onChangeDuration={changeDuration}
        onSaveAsRoutine={saveAsRoutine} onShare={shareAsImage} onCopy={copyAsText} onExportFit={exportFit} onDelete={deleteWorkout} />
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
