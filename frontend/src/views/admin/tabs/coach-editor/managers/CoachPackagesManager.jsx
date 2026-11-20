import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtTomanFa as formatToman } from '@shared/lib/i18n/format.js'
import { TextInput, toEnglishDigits } from '../CoachEditorControls.jsx'

const MAX_PACKAGES = 8

export default function CoachPackagesManager({ pkgRows, updatePkg, addPkg, removePkg, toast }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
        <span style={{ fontSize: 11.5, color: 'var(--label-3)' }}>
          {toPersianDigits(pkgRows.length)} بسته — عنوان، توضیح و قیمت هر بسته در صفحه مربی نمایش داده می‌شود
        </span>
        <button
          type="button"
          className="ce-btn ce-btn-soft"
          style={{ padding: '6px 12px' }}
          disabled={pkgRows.length >= MAX_PACKAGES}
          onClick={() => {
            if (pkgRows.length >= MAX_PACKAGES) {
              toast(`حداکثر ${toPersianDigits(MAX_PACKAGES)} بسته قابل ثبت است.`)
              return
            }
            addPkg()
          }}
        >
          <Icon name="plus" size={13} />
          <span>بسته جدید</span>
        </button>
      </div>

      {pkgRows.map((pkg, index) => (
        <div
          key={pkg.id}
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            padding: 12,
            borderRadius: 14,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 800, color: 'var(--label-2)' }}>
              <Icon name="package" size={13} />
              <span>بسته {toPersianDigits(index + 1)}</span>
              {Number(pkg.price) > 0 && (
                <span style={{ fontSize: 10, fontWeight: 700, color: 'var(--green)' }}>
                  {formatToman(pkg.price)} تومان
                </span>
              )}
            </span>
            <button
              type="button"
              className="ce-btn ce-btn-ghost"
              style={{ padding: 5, color: 'var(--red)' }}
              onClick={() => removePkg(index)}
              title="حذف بسته"
            >
              <Icon name="trash" size={13} />
            </button>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(180px, 1.6fr) minmax(100px, 0.7fr) minmax(120px, 0.8fr)', gap: 8 }}>
            <TextInput
              value={pkg.title}
              onChange={v => updatePkg(index, 'title', v)}
              placeholder="عنوان بسته"
            />
            <TextInput
              value={pkg.period}
              onChange={v => updatePkg(index, 'period', v)}
              placeholder="ماهانه"
            />
            <TextInput
              value={String(pkg.price || '')}
              onChange={v => updatePkg(index, 'price', toEnglishDigits(v).replace(/[^\d]/g, ''))}
              dir="ltr"
              placeholder="قیمت (تومان)"
              inputMode="numeric"
            />
          </div>
          <TextInput
            value={pkg.desc}
            onChange={v => updatePkg(index, 'desc', v)}
            placeholder="توضیح کوتاه بسته: محتویات و تفاوت آن با بقیه"
          />
        </div>
      ))}

      {pkgRows.length === 0 && (
        <div style={{ fontSize: 11.5, color: 'var(--label-3)', padding: '10px 2px' }}>
          هیچ بسته‌ای ثبت نشده است. حداقل یک بسته با قیمت مشخص اضافه کنید تا ورزشکار بتواند انتخاب کند.
        </div>
      )}
    </div>
  )
}
