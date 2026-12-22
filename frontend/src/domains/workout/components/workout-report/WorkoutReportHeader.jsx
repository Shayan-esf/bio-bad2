import { t } from '@shared/lib/i18n/i18n.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { fmtDate, fmtNum } from '@shared/lib/i18n/format.js'
import { compactHeroTitle } from '@domains/today/features/workout-hero/lib/hero-title.js'

/* The back arrow flushes the note first: leaving the page through the header is the commonest
   way out, and a note typed but never blurred would otherwise be lost before the unmount effect
   has anything to compare against. */
export function WorkoutReportHeader({ w, st, isFa, navigate, saveNote }) {
  const { title: compactTitle, prefix } = compactHeroTitle(w.name, isFa)
  const title = compactTitle || t("Workout Report")
  const subtitle = [
    ...(prefix ? [prefix] : []),
    fmtDate(w.d, true),
    ...(w.bw ? [fmtNum(w.bw) + ' ' + st.unit] : []),
  ].join(' · ')

  return (
    <PageHeader
      title={title}
      subtitle={subtitle}
      icon="dumbbell"
      iconColor="mint"
      onBack={() => {
        saveNote()
        navigate(-1)
      }}
    />
  )
}
