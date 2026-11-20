import { SectionCard } from '../CoachEditorControls.jsx'
import CoachHonorsManager from '../managers/CoachHonorsManager.jsx'
import CoachCareerManager from '../managers/CoachCareerManager.jsx'

export default function CoachCredentialsTab({ form }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <SectionCard
        title="افتخارات و مدال‌ها"
        subtitle="دستاوردهای ورزشی و گواهینامه‌های معتبر، وزن اعتبار پروفایل را بالا می‌برند."
        icon="trophy"
        tone="var(--amber)"
      >
        <CoachHonorsManager honors={form.honors} setHonors={form.setHonors} toast={form.toast} />
      </SectionCard>

      <SectionCard
        title="سابقه باشگاهی و حرفه‌ای"
        subtitle="مسیر همکاری با باشگاه‌ها و مجموعه‌های ورزشی به شکل تایم‌لاین نمایش داده می‌شود."
        icon="briefcase"
        tone="var(--acc)"
      >
        <CoachCareerManager
          careerTimeline={form.careerTimeline}
          setCareerTimeline={form.setCareerTimeline}
          toast={form.toast}
        />
      </SectionCard>
    </div>
  )
}
