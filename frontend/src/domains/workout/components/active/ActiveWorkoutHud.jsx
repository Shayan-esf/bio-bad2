import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { entryProgress } from '@domains/exercises/lib/exercise-chips.js'

export default function ActiveWorkoutHud({ A, editing, cur, listMode, chipRow, hdrRef, onExit, onOpenMenu, onPickEntry, exitLabel, onCompactChange }) {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    onCompactChange?.(compact)
  }, [compact, onCompactChange])
  useEffect(() => {
    if (listMode) {
      setCompact(false)
      return
    }

    if (!window.matchMedia) return undefined
    const mobile = window.matchMedia('(max-width: 600px)')
    const sync = () => {
      const offset = window.scrollY
      setCompact(previous => mobile.matches && offset > (previous ? 12 : 72))
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    mobile.addEventListener?.('change', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      mobile.removeEventListener?.('change', sync)
    }
  }, [listMode])

  const steps = A.entries.map(entryProgress)
  const completed = steps.filter(state => state === 'done').length
  const exerciseCount = t('{0} of {1} exercises completed', fmtNum(completed), fmtNum(steps.length))
  const progressGroups = []
  for (let start = 0; start < steps.length; start += 3) {
    const groupStates = steps.slice(start, start + 3)
    const done = groupStates.filter(state => state === 'done').length
    const current = cur >= start && cur < start + groupStates.length
    const firstIncomplete = groupStates.findIndex(state => state !== 'done')
    progressGroups.push({ start, done, total: groupStates.length, current, nextEntry: current ? cur : start + (firstIncomplete < 0 ? 0 : firstIncomplete) })
  }
  return <div className={`whdr ${listMode ? 'stick' : 'workout-card-hud'}`} ref={hdrRef} data-compact={!listMode && compact || undefined}>
    <div className="hdr whdr-bar">
      <div className="whdr-title-row">
        <button type="button" className="iconbtn" aria-label={exitLabel || (editing ? t('Close editor') : t('Minimize'))}
          title={exitLabel || (editing ? t('Close editor') : t('Minimize'))} onClick={onExit}>
          <Icon name={editing ? 'xmark' : 'chevronDown'} />
        </button>
        <h1 className="whdr-name" title={A.name}>{A.name}</h1>
        {onOpenMenu ? <button type="button" className="iconbtn" aria-label={t('Workout options')} title={t('Workout options')} onClick={onOpenMenu}>
          <Icon name="more" />
        </button> : <span aria-hidden="true" />}
      </div>
    </div>
    <div className="workout-hud-fold" inert={!listMode && compact || undefined}>
      <div className="workout-hud-fold-content">
        {(A.backfill || editing) && <div className="whdr-session-time">{fmtDate(A.d, true)}</div>}
        {steps.length > 0 && <div className="wprog" role="group" aria-label={`${t('Exercise progress')} · ${exerciseCount}`}>
          {progressGroups.map((group, index) => {
            const label = `بخش ${fmtNum(index + 1)}، ${fmtNum(group.done)} از ${fmtNum(group.total)} حرکت تکمیل شده`
            return <button key={group.start} type="button" className="wprog-step" aria-label={label} title={label}
              aria-current={group.current ? 'step' : undefined} onClick={() => onPickEntry(group.nextEntry)}
              style={{ '--wprog-fill': `${(group.done / group.total) * 100}%` }}
              data-complete={group.done === group.total || undefined} data-current={group.current || undefined} />
          })}
        </div>}
        {chipRow}
      </div>
    </div>
  </div>
}
