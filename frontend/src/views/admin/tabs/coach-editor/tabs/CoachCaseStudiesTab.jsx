import { SectionCard } from '../CoachEditorControls.jsx'
import CoachCaseStudiesManager from '../managers/CoachCaseStudiesManager.jsx'

export default function CoachCaseStudiesTab({ form }) {
  return (
    <SectionCard
      title="کیس‌استادی و تحول شاگردان"
      subtitle="عکس قبل و بعد را مستقیم از دستگاه آپلود کنید؛ همان بخشی که بیشترین اثر را روی تصمیم ورزشکار دارد."
      icon="chartLine"
      tone="var(--green)"
    >
      <CoachCaseStudiesManager
        caseStudies={form.caseStudies}
        setCaseStudies={form.setCaseStudies}
        toast={form.toast}
      />
    </SectionCard>
  )
}
