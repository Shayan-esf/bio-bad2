import { useId, useState } from 'react'
import { exOr } from '@domains/exercises/lib/exercises.js'
import { exerciseNameText, fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { bestWeightForEntry, setLabel } from '../../../lib/history/history.js'
import { hasCompletedWork, isWarmupRow } from '../../../lib/workout-model.js'
import { speedUnitOf } from '../../../lib/progression/speed.js'

const COLLAPSED_ROWS = 4

export function FinishExercisesList({ isFa, w, prs, st }) {
  const [open, setOpen] = useState(false)
  const listId = useId()
  const entries = w.entries || []
  if (!entries.length) return null
  const shown = open ? entries : entries.slice(0, COLLAPSED_ROWS)
  const speedUnit = speedUnitOf(st)

  return <section className="workout-recap-card">
    <header className="workout-recap-heading">
      <h3>{isFa ? 'حرکات این جلسه' : 'Session exercises'}</h3>
      <span className="small muted">{fmtNum(entries.length)}</span>
    </header>
    <div id={listId} className="finish-detail-list">
      {shown.map((entry, index) => {
        const sets = (entry.sets || []).filter(hasCompletedWork)
        const workSets = sets.filter(set => !isWarmupRow(set)).length
        const bestWeight = bestWeightForEntry(entry)
        const title = exerciseNameText(exOr(entry.id)) || entry.n || entry.id
        const tags = [
          prs.includes(entry.id) && (isFa ? 'رکورد جدید' : t('New PR')),
          entry.replaced && t('Replaced'),
          entry.added && t('Added'),
        ].filter(Boolean)
        return <details key={`${entry.id}-${index}`} className="finish-detail-row">
          <summary>
            <span className="finish-detail-index">{fmtNum(index + 1)}</span>
            <span className="finish-detail-name">
              <strong>{title}</strong>
              <small>{[
                isFa ? `${fmtNum(workSets)} ست کاری` : `${fmtNum(workSets)} work sets`,
                sets.length > workSets && (isFa ? `${fmtNum(sets.length - workSets)} ست گرم‌کردنی` : `${fmtNum(sets.length - workSets)} warm-up sets`),
                bestWeight > 0 && `${fmtNum(bestWeight)} ${st.unit}`,
                ...tags,
              ].filter(Boolean).join(' · ')}</small>
            </span>
            <Icon name="chevronDown" />
          </summary>
          {sets.length ? <ol className="finish-logged-sets">
            {sets.map((set, setIndex) => {
              const label = setLabel(entry.id, set, entry.target, speedUnit)
              return <li key={setIndex}>
                <span>{fmtNum(setIndex + 1)}{isWarmupRow(set) && ` · ${isFa ? 'گرم‌کردنی' : 'Warm-up'}`}</span>
                <bdi>{isFa ? toPersianDigits(label) : label}</bdi>
              </li>
            })}
          </ol> : <p className="muted small">{isFa ? 'ستی ثبت نشده است' : 'No sets logged'}</p>}
        </details>
      })}
    </div>
    {entries.length > COLLAPSED_ROWS && <button type="button" className="finish-more-btn"
      onClick={() => setOpen(value => !value)} aria-expanded={open} aria-controls={listId}>
      <Icon name={open ? 'chevronUp' : 'chevronDown'} />
      {open ? (isFa ? 'نمایش کمتر' : 'Show less')
        : (isFa ? `نمایش ${fmtNum(entries.length - COLLAPSED_ROWS)} حرکت دیگر` : `Show ${entries.length - COLLAPSED_ROWS} more exercises`)}
    </button>}
  </section>
}
