import Icon from '@shared/ui/Icon.jsx'
import { NOTE_MAX } from '@domains/workout/lib/history/history.js'
import { t } from '@shared/lib/i18n/i18n.js'

export function WorkoutReportNoteCard({ noteRef, note, setNote, onNoteFocus, saveNote }) {
  return (
    <div className="wd-note-card">
      <div className="wd-note-card-hdr">
        <Icon name="note" style={{ fontSize: 15, color: 'var(--brand-blue)' }} />
        <span>{t('Session note')}</span>
      </div>
      <textarea
        ref={noteRef}
        className="input"
        rows={2}
        maxLength={NOTE_MAX}
        value={note}
        placeholder={t('How the session went as a whole.')}
        onFocus={onNoteFocus}
        onChange={e => setNote(e.target.value)}
        onBlur={saveNote}
      />
    </div>
  )
}
