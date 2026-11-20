import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtTomanFa as formatToman } from '@shared/lib/i18n/format.js'
import { Field, TextInput, Select, SectionCard, toEnglishDigits } from '../CoachEditorControls.jsx'
import CoachPackagesManager from '../managers/CoachPackagesManager.jsx'

function PriceField({ label, hint, value, onChange }) {
  const numeric = Number(value) || 0
  return (
    <Field label={label} hint={hint}>
      <TextInput
        value={String(value)}
        onChange={v => onChange(toEnglishDigits(v).replace(/[^\d]/g, ''))}
        dir="ltr"
        inputMode="numeric"
        placeholder="350000"
      />
      <span style={{ fontSize: 10.5, color: numeric > 0 ? 'var(--green)' : 'var(--label-3)' }}>
        {numeric > 0 ? `${formatToman(numeric)} تومان` : 'قیمت را وارد کنید'}
      </span>
    </Field>
  )
}

export default function CoachPricingTab({ form }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <SectionCard
        title="قیمت سه بسته اصلی"
        subtitle="این سه عدد، ستون قیمت در صفحه مربی را می‌سازند و با بسته‌های متناظر در فهرست زیر همگام می‌شوند."
        icon="tag"
        tone="var(--acc)"
      >
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12 }}>
          <PriceField
            label="هر جلسه خصوصی"
            hint="جلسه حضوری یا آنالیز آنلاین"
            value={form.sessionPrice}
            onChange={v => form.setHeadlinePrice('sessionPrice', v)}
          />
          <PriceField
            label="پکیج ماهانه تمرین + تغذیه"
            hint="برنامه چهار هفته‌ای با پشتیبانی"
            value={form.monthlyPackagePrice}
            onChange={v => form.setHeadlinePrice('monthlyPackagePrice', v)}
          />
          <PriceField
            label="کوچینگ VIP"
            hint="پایش روزانه و جلسات تصویری"
            value={form.vipPackagePrice}
            onChange={v => form.setHeadlinePrice('vipPackagePrice', v)}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginTop: 14 }}>
          <Field label="حداکثر ظرفیت شاگرد">
            <TextInput value={form.maxCapacity} onChange={v => form.setMaxCapacity(toEnglishDigits(v).replace(/[^\d]/g, ''))} dir="ltr" inputMode="numeric" />
          </Field>
          <Field label="درصد کمیسیون بیوپاد">
            <Select
              value={form.commissionPct}
              onChange={form.setCommissionPct}
              options={[10, 15, 20, 25].map(value => ({ value: String(value), label: `${toPersianDigits(value)} درصد` }))}
            />
          </Field>
        </div>
      </SectionCard>

      <SectionCard
        title="همه بسته‌های قابل خرید"
        subtitle="می‌توانید بسته‌های اختصاصی اضافه کنید؛ عنوان و توضیح هر بسته مستقیماً در صفحه مربی دیده می‌شود."
        icon="package"
        tone="var(--green)"
      >
        <CoachPackagesManager
          pkgRows={form.pkgRows}
          updatePkg={form.updatePkg}
          addPkg={form.addPkg}
          removePkg={form.removePkg}
          toast={form.toast}
        />
      </SectionCard>

      <div className="ce-card" style={{ display: 'flex', alignItems: 'flex-start', gap: 10, padding: 14 }}>
        <span style={{ color: 'var(--amber)', marginTop: 1 }}>
          <Icon name="info" size={16} />
        </span>
        <p style={{ margin: 0, fontSize: 11, color: 'var(--label-2)', lineHeight: 1.9 }}>
          بسته‌های آنلاین صفحه عمومی سه سطح ثابت دارند و از همین سه قیمت بالا استفاده می‌کنند. برای قیمت‌گذاری دقیق‌تر
          کلاس‌های حضوری، از تب «کلاس‌های حضوری» استفاده کنید.
        </p>
      </div>
    </div>
  )
}
