import { t } from '@shared/lib/i18n/i18n.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'

/* The back arrow flushes the note first: leaving the page through the header is the commonest
   way out, and a note typed but never blurred would otherwise be lost before the unmount effect
   has anything to compare against. */
export function WorkoutReportHeader({ w, st, isFa, navigate, saveNote }) {
  return (
    <PageHeader
      title={w.name || (t("Workout Report"))}
      subtitle={[fmtDate(w.d, true), ...(w.bw ? [fmtNum(w.bw) + ' ' + st.unit] : [])].join(' · ')}
      icon="dumbbell"
      iconColor="mint"
      onBack={() => {
        saveNote()
        navigate(-1)
      }}
    />
  )
}
