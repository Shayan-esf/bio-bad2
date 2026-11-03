import React from 'react'
import { fmtDate, fmtVol, fmtDur } from '@shared/lib/i18n/format.js'
import { workoutVolume, setsDone } from '@domains/workout/lib/history/history.js'

export default function WorkoutHistorySection({ workouts, d }) {
  return (
    <>
      <h4 className="sec">Workout history</h4>
      {workouts.length ? (
        <div className="list" style={{ gap: 0 }}>
          {workouts.slice(0, 60).map(w => (
            <div key={w.id} className="row between" style={{ padding: '9px 2px', borderBottom: '1px solid var(--sep)' }}>
              <div>
                <div className="small" style={{ fontWeight: 600 }}>{w.name}</div>
                <div className="dim" style={{ fontSize: '.72rem' }}>
                  {fmtDate(w.d, true)} · {fmtDur((w.end || w.start) - w.start)} · {setsDone(w)} sets{w.prs?.length ? ' · ' + w.prs.length + ' PR' : ''}
                </div>
              </div>
              <span className="small muted">{fmtVol(w.vol ?? workoutVolume(w), d.unit)}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="adm-empty">No workouts logged.</div>
      )}
    </>
  )
}