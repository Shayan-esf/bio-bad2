import Icon from '@shared/ui/Icon.jsx'
import { useState } from 'react'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'

// The notes on an exercise: its own, the standing note from the exercise's settings, a pinned
// note from the routine and today's session note. One note reads as itself; several collapse to
// the first with a count, and open on tap.
export default function ExerciseNotes({ cfgNote, standingNote, pinnedNote, entryNote }) {
  const [notesExpanded, setNotesExpanded] = useState(false)

  const allNotes = [
    cfgNote ? { id: 'cfg', text: cfgNote, icon: null, color: null } : null,
    standingNote ? { id: 'standing', text: standingNote, icon: 'info', color: null } : null,
    pinnedNote ? { id: 'pinned', text: `${t('From {0}:', fmtDate(pinnedNote.d, true))} ${pinnedNote.note}`, icon: 'pin', color: 'var(--yellow)' } : null,
    entryNote ? { id: 'entry', text: entryNote, icon: 'note', color: null } : null,
  ].filter(Boolean)

  if (!allNotes.length) return null

  if (allNotes.length === 1) {
    const n = allNotes[0]
    return (
      <div className="exnote" style={n.color ? { color: n.color } : undefined}>
        {n.icon && <Icon name={n.icon} style={{ fontSize: 13, marginInlineEnd: 5, verticalAlign: '-2px' }} />}
        {n.text}
      </div>
    )
  }

  if (!notesExpanded) {
    return (
      <button
        type="button"
        className="exnote-summary-capsule"
        onClick={() => setNotesExpanded(true)}
        aria-expanded={false}
        title={t('Expand notes')}
      >
        <span className="exnote-summary-lead">
          <Icon name={allNotes[0].icon || 'note'} className="exnote-summary-icn" style={allNotes[0].color ? { color: allNotes[0].color } : undefined} />
          <span className="exnote-summary-text">{allNotes[0].text}</span>
        </span>
        <span className="exnote-count-badge">
          +{fmtNum(allNotes.length - 1)} {t('more')} ▾
        </span>
      </button>
    )
  }

  return (
    <div className="exnotes-expanded-block">
      {allNotes.map(n => (
        <div key={n.id} className="exnote" style={n.color ? { color: n.color } : undefined}>
          {n.icon && <Icon name={n.icon} style={{ fontSize: 13, marginInlineEnd: 5, verticalAlign: '-2px' }} />}
          {n.text}
        </div>
      ))}
      <button
        type="button"
        className="exnote-collapse-btn"
        onClick={() => setNotesExpanded(false)}
        aria-expanded={true}
      >
        <span>{t('Show less')}</span>
        <Icon name="chevronUp" style={{ width: 12, height: 12 }} />
      </button>
    </div>
  )
}
