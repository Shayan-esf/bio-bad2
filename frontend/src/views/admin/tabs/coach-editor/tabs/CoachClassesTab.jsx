import { SectionCard } from '../CoachEditorControls.jsx'
import CoachGymClassesManager from '../managers/CoachGymClassesManager.jsx'

export default function CoachClassesTab({ form }) {
  return (
    <SectionCard
      title="کلاس‌ها و سانس‌های حضوری"
      subtitle="روز و ساعت هر کلاس، برنامه هفتگی صفحه مربی و کارت‌های شهریه حضوری را می‌سازد."
      icon="calendar"
      tone="var(--acc)"
    >
      <CoachGymClassesManager
        gymClasses={form.gymClasses}
        setGymClasses={form.setGymClasses}
        toast={form.toast}
      />
    </SectionCard>
  )
}
