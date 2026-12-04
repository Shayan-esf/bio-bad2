import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { exerciseNameText, fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { entryProgress } from '@domains/exercises/lib/exercise-chips.js'
import { exOr } from '@domains/exercises/lib/exercises.js'

export default function ActiveWorkoutHud({ A, editing, cur, listMode, chipRow, hdrRef, onExit, onOpenMenu, onPickEntry }) {
  const [compact, setCompact] = useState(false)
  useEffect(() => {
    if (listMode) {
      setCompact(false)
      return
    }

    const mobile = window.matchMedia('(max-width: 600px)')
    const sync = () => {
      const offset = window.scrollY
      setCompact(previous => mobile.matches && offset > (previous ? 12 : 72))
    }
    sync()
    window.addEventListener('scroll', sync, { passive: true })
    mobile.addEventListener('change', sync)
    return () => {
      window.removeEventListener('scroll', sync)
      mobile.removeEventListener('change', sync)
    }
  }, [listMode])

  const steps = A.entries.map(entryProgress)
  const completed = steps.filter(state => state === 'done').length
  const exerciseCount = t('{0} of {1} exercises completed', fmtNum(completed), fmtNum(steps.length))
  return <div className={`whdr ${listMode ? 'stick' : 'workout-card-hud'}`} ref={hdrRef} data-compact={!listMode && compact || undefined}>
    <div className="hdr whdr-bar">
      <div className="whdr-title-row">
        <button type="button" className="iconbtn" aria-label={editing ? t('Close editor') : t('Minimize')}
          title={editing ? t('Close editor') : t('Minimize')} onClick={onExit}>
          <Icon name={editing ? 'xmark' : 'chevronDown'} />
        </button>
        <h1 className="whdr-name" title={A.name}>{A.name}</h1>
        <button type="button" className="iconbtn" aria-label={t('Workout options')} title={t('Workout options')} onClick={onOpenMenu}>
          <Icon name="more" />
        </button>
      </div>
    </div>
    <div className="workout-hud-fold" inert={!listMode && compact || undefined}>
      <div className="workout-hud-fold-content">
        {(A.backfill || editing) && <div className="whdr-session-time">{fmtDate(A.d, true)}</div>}
        {steps.length > 0 && <div className="wprog" role="group" aria-label={`${t('Exercise progress')} · ${exerciseCount}`}>
          {steps.map((state, index) => {
            const label = `${t('Exercise {0} of {1}', fmtNum(index + 1), fmtNum(steps.length))}: ${exerciseNameText(exOr(A.entries[index].id))}`
            return <button key={index} type="button" className="wprog-step" aria-label={label} title={label}
              aria-current={index === cur ? 'step' : undefined} onClick={() => onPickEntry(index)}
              data-complete={state === 'done' || undefined} data-current={index === cur || undefined} />
          })}
        </div>}
        {chipRow}
      </div>
    </div>
  </div>
}
