import { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { exerciseNameText, fmtNum } from '@shared/lib/i18n/format.js'
import Elapsed from '@shared/ui/Elapsed.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { exerciseChips } from '@domains/exercises/lib/exercise-chips.js'
import { Media, Thumb, cleanUrl, mediaOf } from '@domains/media/index.js'
import { completedWorkoutAt } from '../lib/finish-workout.js'
import { isWarmupRow } from '../lib/workout-model.js'
import { sessionNoProg } from '../lib/session-noprog.js'
import './workout-overview.css'

export default function WorkoutOverviewSheet({ sessionId, close, onPick, onMove, onToggleLight }) {
  const active = useStore(s => s.S.active)
  const timingSet = useUI(s => Boolean(s.work))
  const [preview, setPreview] = useState(null)
  if (!active || active.id !== sessionId) return null

  const { entries } = active
  const cur = Number.isInteger(active.cur) ? Math.min(Math.max(active.cur, 0), entries.length - 1) : 0
  const chips = exerciseChips(entries, cur)
  const light = sessionNoProg(active)
  return <section className="workout-overview">
    <header>
      <h3>{t('Exercises in this workout')}</h3>
      <p className="muted small">
        {t('{0} exercises', fmtNum(entries.length))}
        {active.start != null && <> · <Elapsed start={active.start} end={completedWorkoutAt(active) ?? active.pausedAt} showHours /></>}
      </p>
    </header>
    <ol className="workout-overview-list">
      {chips.map(chip => (
        <li key={chip.key} className={chip.current ? 'is-current' : undefined}>
          <div className="workout-overview-unit">
            <span className="workout-overview-number">{fmtNum(chip.n)}</span>
            <div className="workout-overview-entries">
              {chip.unit.map(index => {
                const entry = entries[index]
                const ex = exOr(entry.id)
                const name = exerciseNameText(ex)
                const sets = (entry.sets || []).filter(set => !isWarmupRow(set))
                const done = sets.filter(set => set.done).length
                const hasPreview = Boolean(ex.gif || ex.img || mediaOf(ex) || cleanUrl(ex.url))
                const showing = preview?.index === index && preview?.id === entry.id
                return <div key={index}>
                  <div className="workout-overview-exercise">
                    <button type="button" className="workout-overview-thumb"
                      aria-label={t('Preview {0}', name)} aria-expanded={showing} disabled={!hasPreview}
                      onClick={() => setPreview(showing ? null : { index, id: entry.id })}>
                      <Thumb ex={ex} />
                      {hasPreview && <Icon name="play" />}
                    </button>
                    <button type="button" className="workout-overview-jump"
                      aria-current={index === cur ? 'step' : undefined}
                      onClick={() => { close(); onPick({ ...chip, entry: index }) }}>
                      <strong>{name}</strong>
                      <small>
                        {t('{0} of {1} sets', fmtNum(done), fmtNum(sets.length))}
                        {index === cur && <b> · {t('Current exercise')}</b>}
                      </small>
                    </button>
                  </div>
                  {showing && <div className="workout-overview-preview"><Media key={entry.id} ex={ex} compact /></div>}
                </div>
              })}
            </div>
            {chip.unit.length > 1 && <Icon name="link" className="workout-overview-link" />}
            {onMove && chips.length > 1 && <div className="workout-overview-order">
              {[-1, 1].map(direction => (
                <button key={direction} type="button"
                  disabled={timingSet || chip.n + direction < 1 || chip.n + direction > chips.length}
                  aria-label={direction < 0 ? t('Move up') : t('Move down')}
                  onClick={() => { setPreview(null); onMove(chip.unit[0], direction) }}>
                  <Icon name={direction < 0 ? 'chevronUp' : 'chevronDown'} />
                </button>
              ))}
            </div>}
          </div>
        </li>
      ))}
    </ol>
    {onToggleLight && <button type="button" className="workout-light-session workout-light-session-switch"
      role="switch" aria-checked={light} aria-label={t('Light session')} onClick={onToggleLight}>
      <Icon name="chartLineSlash" />
      <span>
        <strong>{t('Light session')}</strong>
        <small>{t('Saved in history and activity stats. Future targets stay the same.')}</small>
      </span>
      <span className="workout-light-session-track" aria-hidden="true" />
    </button>}
  </section>
}
