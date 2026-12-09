import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { completedWorkoutAt } from '@domains/workout/lib/finish-workout.js'
import { exerciseNameText } from '@shared/lib/i18n/format.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Elapsed from '@shared/ui/Elapsed.jsx'
import Icon from '@shared/ui/Icon.jsx'
import './ActiveWorkoutBar.css'

/**
 * Floating mini-bar rendered above the bottom TabBar whenever a live workout
 * session is in progress (running or paused) while the user is on another route.
 */
export default function ActiveWorkoutBar() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)

  const A = S?.active
  const visible = !!A && !A.editingWorkoutId && !A.backfill && A.start > 0

  useEffect(() => {
    document.body.classList.toggle('has-active-workout-bar', visible)
    return () => {
      document.body.classList.remove('has-active-workout-bar')
    }
  }, [visible])

  if (!visible) return null

  const isPaused = !!A.pausedAt
  const entries = Array.isArray(A.entries) ? A.entries : []
  const curIdx = Number.isInteger(A.cur)
    ? Math.min(Math.max(A.cur, 0), Math.max(0, entries.length - 1))
    : 0
  const curEntry = entries[curIdx]
  const ex = curEntry ? exOr(curEntry.id) : null
  const exerciseTitle = ex
    ? exerciseNameText(ex)
    : (curEntry?.n || A.title || t('Workout'))

  const clockEnd = completedWorkoutAt(A) ?? A.pausedAt
  const isFa = baseLang(getLang()) === 'fa'

  const togglePause = e => {
    e.stopPropagation()
    update(s => {
      if (!s.active) return
      if (s.active.pausedAt) {
        const pauseDuration = Date.now() - s.active.pausedAt
        s.active.start = (s.active.start || Date.now()) + pauseDuration
        delete s.active.pausedAt
      } else {
        s.active.pausedAt = Date.now()
      }
    })
  }

  return (
    <div
      id="active-workout-bar"
      className={isPaused ? 'is-paused' : 'is-running'}
      role="button"
      tabIndex={0}
      aria-label={`${t('Resume')}: ${exerciseTitle}`}
      dir={isFa ? 'rtl' : 'ltr'}
      onClick={() => nav('/workout')}
      onKeyDown={e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          nav('/workout')
        }
      }}
    >
      <div className="awb-info">
        <span className="awb-status">
          {!isPaused && <span className="awb-dot" aria-hidden="true" />}
          <span>{isPaused ? t('Paused') : t('Workout')}</span>
        </span>
        <span className="awb-title">{exerciseTitle}</span>
      </div>

      <div className="awb-end">
        <span className="awb-time">
          <Elapsed start={A.start} end={clockEnd} showHours />
        </span>
        <button
          type="button"
          className="awb-btn"
          onClick={togglePause}
          aria-label={isPaused ? t('Resume') : t('Pause')}
        >
          <Icon name={isPaused ? 'play' : 'pause'} className={isPaused ? 'awb-play-icn' : 'awb-pause-icn'} />
        </button>
      </div>
    </div>
  )
}
