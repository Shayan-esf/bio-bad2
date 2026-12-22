import { Field, TextInput, Select, SectionCard, ToggleRow } from '../CoachEditorControls.jsx'

const SOCIAL_FIELDS = [
  { key: 'instagram', label: 'اینستاگرام', placeholder: 'coach_name', prefix: 'instagram.com/' },
  { key: 'telegram', label: 'تلگرام', placeholder: 'coach_channel', prefix: 't.me/' },
  { key: 'whatsapp', label: 'واتس‌اپ', placeholder: '09121234567', prefix: 'wa.me/' },
  { key: 'bale', label: 'بله', placeholder: 'coach_name', prefix: 'ble.ir/' },
  { key: 'tiktok', label: 'تیک‌تاک', placeholder: 'coach_name', prefix: 'tiktok.com/@' },
]

export default function CoachContactTab({ form }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <SectionCard
        title="راه‌های ارتباطی"
        subtitle="شماره تماس برای هماهنگی شاگردان و ایمیل برای اطلاع‌رسانی‌های رسمی استفاده می‌شود."
        icon="phone"
        tone="var(--acc)"
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 12 }}>
          <Field label="شماره تماس" hint="فقط رقم؛ لینک واتس‌اپ هم از همین عدد ساخته می‌شود.">
            <TextInput value={form.phone} onChange={form.setPhone} dir="ltr" inputMode="tel" placeholder="09121234567" />
          </Field>
          <Field label="ایمیل">
            <TextInput value={form.email} onChange={form.setEmail} dir="ltr" inputMode="email" placeholder="coach@example.com" />
          </Field>
          <Field label="تاریخ عضویت در بیوپاد">
            <TextInput value={form.joinDate} onChange={form.setJoinDate} placeholder="۱۴۰۳/۰۱/۱۵" />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="شبکه‌های اجتماعی و کانال‌ها"
        subtitle="فقط نام کاربری را وارد کنید؛ لینک کامل به‌صورت خودکار ساخته می‌شود. هر شبکه فعال به‌شکل آیکون در صفحه مربی ظاهر می‌شود."
        icon="link"
        tone="var(--green)"
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12 }}>
          {SOCIAL_FIELDS.map(field => (
            <Field key={field.key} label={field.label} hint={`${field.prefix}...`}>
              <TextInput
                value={form[field.key]}
                onChange={value => form[`set${field.key[0].toUpperCase()}${field.key.slice(1)}`](value)}
                dir="ltr"
                placeholder={field.placeholder}
              />
            </Field>
          ))}
        </div>
      </SectionCard>

      <SectionCard
        title="وضعیت و نمایش در اپلیکیشن"
        subtitle="این تنظیمات تعیین می‌کند پروفایل مربی کجا و با چه وضعیتی دیده شود."
        icon="shieldCheck"
        tone="var(--amber)"
      >
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <ToggleRow
            label="نمایش در صفحه مربیان اختصاصی"
            hint="با فعال بودن، مربی در فهرست ویژه و جستجوی «مربی نزدیک من» نمایش داده می‌شود."
            checked={form.showInDedicatedSheet}
            onChange={form.setShowInDedicatedSheet}
          />
          <ToggleRow
            label="انتخاب به‌عنوان مربی ویژه (کارت برتر)"
            hint="با فعال بودن، این مربی به‌صورت کارت هیرو در بالای صفحه مربیان نمایش داده می‌شود. فعال‌سازی برای این مربی، انتخاب قبلی را غیرفعال می‌کند."
            checked={form.featured}
            onChange={form.setFeatured}
          />
          <Field label="وضعیت حساب مربی">
            <Select
              value={form.status}
              onChange={form.setStatus}
              options={[
                { value: 'verified', label: 'تاییدشده و فعال' },
                { value: 'pending', label: 'در انتظار تایید' },
                { value: 'suspended', label: 'معلق' },
              ]}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="سرویس سولار و لوسیون"
        subtitle="با فعال‌سازی، آیتم «سولار و لوسیون» در سایدبار پنل مربی ظاهر می‌شود تا جلسات، شاگردان و پکیج‌های سولار را مدیریت کند."
        icon="sun"
        tone="var(--amber)"
      >
        <ToggleRow
          label="فعال‌سازی سرویس سولار برای این مربی"
          hint="مربی فقط پس از فعال‌سازی توسط ادمین به میز سولار دسترسی دارد؛ شاگردان نیز برنامه و قیمت‌های او را می‌بینند."
          checked={form.solarEnabled}
          onChange={form.setSolarEnabled}
        />
        {form.solarEnabled && (
          <ToggleRow
            label="انتشار پروفایل سولار در دایرکتوری عمومی"
            hint="با فعال بودن، کارت و پروفایل سولار این مربی در صفحه سولار و فهرست «سولارهای تحت پوشش» نمایش داده می‌شود."
            checked={form.solarPublic}
            onChange={form.setSolarPublic}
          />
        )}
      </SectionCard>
    </div>
  )
}
