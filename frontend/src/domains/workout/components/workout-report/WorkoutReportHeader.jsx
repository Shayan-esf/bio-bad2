import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'

/* The back arrow flushes the note first: leaving the page through the header is the commonest
   way out, and a note typed but never blurred would otherwise be lost before the unmount effect
   has anything to compare against. */
export function WorkoutReportHeader({ w, st, isFa, navigate, saveNote, onShare, onCopy }) {
  return (
    <PageHeader
      title={w.name || (isFa ? 'گزارش تمرین' : 'Workout Report')}
      subtitle={[fmtDate(w.d, true), ...(w.bw ? [fmtNum(w.bw) + ' ' + st.unit] : [])].join(' · ')}
      icon="dumbbell"
      iconColor="mint"
      onBack={() => {
        saveNote()
        navigate(-1)
      }}
      onShare={onShare}
      shareTitle={isFa ? 'اشتراک‌گذاری تصویر تمرین' : 'Share workout image'}
      actions={
        <button
          type="button"
          className="iconbtn"
          onClick={onCopy}
          aria-label={isFa ? 'کپی متن تمرین' : 'Copy workout text'}
          title={isFa ? 'کپی متن تمرین' : 'Copy workout text'}
        >
          <Icon name="copy" size={14} />
        </button>
      }
    />
  )
}
