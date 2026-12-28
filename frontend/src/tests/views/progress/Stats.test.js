import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { bestWeightForEntry, metricModeForEntry, metricRowsForEntry } from '../../../domains/workout/lib/history/history.js'

// The Stats page composes domain cards; the contracts its behaviour depends on live in the
// card that renders the data, so the source checks below read owner files, not the page.
// Anchored at src/ rather than at this file: the suite moved under src/tests, and paths written
// for the old colocated spot resolved one `../` short — the file stopped collecting over a typo.
const read = path => readFileSync(new URL('../../../' + path, import.meta.url), 'utf8')
const page = read('views/progress/Stats.jsx')
const muscleCard = read('domains/stats/features/muscle-balance/MuscleBalanceCard.jsx')
const progressCard = read('domains/stats/features/exercise-progress/ExerciseProgressCard.jsx')
const historyRecords = read('domains/stats/lib/history-records.js')
const exerciseHistory = read('domains/exercises/lib/exercise-history.js')
const uiSource = read('shared/ui/controls.jsx')
const cssSource = read('app/styles/index.css')

describe('Stats mixed-entry metric contract', () => {
  it('selects authoritative reps rows before timed rows without stale topW', () => {
    const entry = { target: { mode: 'time', sec: 60 }, topW: 200, sets: [
      { phase: 'work', mode: 'reps', w: 100, r: 5, done: true },
      { phase: 'work', mode: 'time', w: 200, sec: 60, done: true }
    ] }
    expect(metricModeForEntry(entry)).toBe('reps')
    expect(metricRowsForEntry(entry, metricModeForEntry(entry))).toEqual([entry.sets[0]])
    expect(bestWeightForEntry(entry)).toBe(100)
  })

  it('renders one clickable muscle exercise list rather than a duplicate non-clickable copy', () => {
    expect((muscleCard.match(/muscleExercises\.length \? muscleExercises\.map\(row =>/g) || []).length).toBe(1)
    expect(muscleCard).toContain('{...tappable(() => exerciseHistorySheet(row.id))}')
    expect(muscleCard).not.toContain('onExercise')
    expect((page.match(/<MuscleBalanceCard\b/g) || []).length).toBe(1)
  })

  it('uses the shared metric mode and occurrence helpers rather than entryMode as a chart gate', () => {
    expect(exerciseHistory).toContain('metricEntriesForExercise')
    expect(exerciseHistory).toContain('metricRowsForEntry')
    expect(exerciseHistory).toContain('bestWeightForEntry')
    expect(exerciseHistory).toContain('completedRepsOf')
    expect(historyRecords).toContain('bestWeightFor')
    expect(historyRecords).toContain('completedRepsOf')
    for (const src of [progressCard, historyRecords, exerciseHistory]) {
      expect(src).not.toContain('entryMode(')
      expect(src).not.toContain('(en.topW || 0)')
    }
  })

  it('keeps the stacked-value layout available on the shared SelectRow', () => {
    expect(uiSource).toContain('sheetTitle, stackedValue = false')
    expect(uiSource).toContain("className={stackedValue ? 'lrow-stack-value' : ''}")
    expect(cssSource).toContain('.lrow.lrow-stack-value {')
    expect(cssSource).toMatch(/\.lrow\.lrow-stack-value \.lrow-m \{\s*grid-column:\s*1;\s*grid-row:\s*1/)
    expect(cssSource).toMatch(/\.lrow\.lrow-stack-value \.lrow-v \{\s*grid-column:\s*1;\s*grid-row:\s*2;\s*width:\s*100%;\s*max-width:\s*none;\s*text-align:\s*start/)
  })
})
