import CoachPortraitPhotoUploader from '@domains/coaching/features/profile/components/CoachPortraitPhotoUploader.jsx'
import { SPECIALTY_PRESETS } from '@domains/coaching/lib/coach-media.js'
import { Field, TextInput, Select, SectionCard, PresetPills } from '../CoachEditorControls.jsx'

const CATEGORIES = [
  { value: 'crossfit', label: 'کراس‌فیت و هایپرتروفی' },
  { value: 'corrective', label: 'اصلاحی و پیلاتس' },
  { value: 'bodybuilding', label: 'فیزیک و بادی‌بیلدینگ' },
]

export default function CoachIdentityTab({ form }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <SectionCard
        title="عکس پرتره و شناسنامه مربی"
        subtitle="این بخش اولین چیزی است که ورزشکار در فهرست مربیان می‌بیند."
        icon="personCircle"
        tone="var(--acc)"
      >
        <CoachPortraitPhotoUploader photoUrl={form.photoUrl} setPhotoUrl={form.setPhotoUrl} toast={form.toast} />

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12, marginTop: 14 }}>
          <Field label="نام و نام خانوادگی" required>
            <TextInput value={form.name} onChange={form.setName} placeholder="مثال: استاد امینی" />
          </Field>
          <Field label="تخصص اصلی" required hint="در فهرست مربیان و کارت معرفی نمایش داده می‌شود.">
            <TextInput value={form.specialty} onChange={form.setSpecialty} placeholder="بدنسازی و فیتنس" />
          </Field>
          <Field label="دسته‌بندی تخصصی">
            <Select value={form.category} onChange={form.setCategory} options={CATEGORIES} />
          </Field>
          <Field label="شهر و محل فعالیت" hint="برای جستجوی «مربی نزدیک من» استفاده می‌شود.">
            <TextInput value={form.location} onChange={form.setLocation} placeholder="تهران، سعادت‌آباد" />
          </Field>
        </div>

        <div style={{ marginTop: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 800, color: 'var(--label-3)', marginBottom: 6 }}>
            انتخاب سریع تخصص (روی گزینه بزنید تا فیلد بالا پر شود):
          </div>
          <PresetPills
            options={SPECIALTY_PRESETS}
            selected={[form.specialty]}
            onToggle={value => form.setSpecialty(form.specialty === value ? '' : value)}
          />
        </div>
      </SectionCard>
    </div>
  )
}
