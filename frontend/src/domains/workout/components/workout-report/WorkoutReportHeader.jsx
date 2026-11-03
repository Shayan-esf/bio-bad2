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
      onBack={() => {
        saveNote()
        navigate(-1)
      }}
      actions={
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onShare}
            className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-800 dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
            title={isFa ? 'اشتراک‌گذاری گزارش تصویری' : 'Share as image'}
          >
            <Icon name="share" size={16} />
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="w-9 h-9 rounded-2xl bg-white dark:bg-slate-800 hover:bg-slate-100 text-slate-800 dark:text-white flex items-center justify-center transition-all border border-slate-200/60 dark:border-white/10 active:scale-95 cursor-pointer shadow-xs"
            title={isFa ? 'کپی متن تمرین' : 'Copy text'}
          >
            <Icon name="copy" size={16} />
          </button>
        </div>
      }
    />
  )
}
