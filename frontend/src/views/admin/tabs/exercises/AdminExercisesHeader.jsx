import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { BODYPARTS } from '@domains/exercises/lib/exercises.js'
import { ALL_EQUIPMENT } from '@domains/exercises/lib/equipment.js'

export function AdminExercisesHeader({ combinedList, adminExercises, coachExercises = [], coachCatalog = [], handleImportFile, handleExportCsv, handleExportJson, handleOpenCreate, fetchExercises, loading }) {
  return <>
      {/* 1. Header Banner & Stats */}
      <div
        style={{
          padding: '24px 22px',
          marginBottom: 20,
          borderRadius: 18,
          background: 'linear-gradient(135deg, color-mix(in srgb, var(--acc) 10%, var(--surface)), var(--surface))',
          border: '1px solid color-mix(in srgb, var(--acc) 25%, var(--sep))',
          boxShadow: '0 4px 16px rgba(0,0,0,0.03)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'linear-gradient(135deg, var(--acc), #0284c7)',
                color: 'var(--on-acc, #fff)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 14px color-mix(in srgb, var(--acc) 35%, transparent)',
                flexShrink: 0,
              }}
            >
              <Icon name="barbell" size={26} />
            </div>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900, color: 'var(--label)' }}>
                مدیریت بانک و کاتالوگ حرکات
              </h2>
              <div style={{ fontSize: 12, color: 'var(--label-3)', marginTop: 4 }}>
                افزودن و اتصال حرکات جدید به کتابخانه مرکزی، تعریف عضلات آناتومیک و مراحل اجرا، و مرور کاتالوگ‌های اختصاصی مربی‌ها
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <label
              title="واردسازی فایل اکسل یا JSON"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Icon name="upload" size={15} />
              <span>ورود فایل (CSV / JSON)</span>
              <input type="file" accept=".csv,.json" onChange={handleImportFile} style={{ display: 'none' }} />
            </label>

            <button
              type="button"
              onClick={handleExportCsv}
              title="خروجی فایل اکسل از حرکات"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Icon name="download" size={15} />
              <span>خروجی اکسل</span>
            </button>

            <button
              type="button"
              onClick={handleExportJson}
              title="خروجی فایل JSON از حرکات"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 6,
                padding: '9px 14px',
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontWeight: 700,
                fontSize: 12,
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Icon name="download" size={15} />
              <span>خروجی JSON</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px',
                borderRadius: 12,
                background: 'var(--acc)',
                color: 'var(--on-acc, #fff)',
                fontWeight: 800,
                fontSize: 13,
                border: 'none',
                cursor: 'pointer',
                whiteSpace: 'nowrap',
                width: 'auto',
                minHeight: 'unset',
                boxShadow: '0 3px 12px color-mix(in srgb, var(--acc) 35%, transparent)',
              }}
            >
              <Icon name="plus" size={17} />
              <span>افزودن حرکت جدید</span>
            </button>

            <button
              type="button"
              onClick={fetchExercises}
              disabled={loading}
              title="بروزرسانی داده‌ها"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 40,
                height: 40,
                padding: 0,
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                color: 'var(--label-2)',
                cursor: 'pointer',
                boxShadow: '0 2px 6px rgba(0,0,0,0.03)',
              }}
            >
              <Icon name="reset" size={16} />
            </button>
          </div>
        </div>

        {/* 4 Polished Metric Cards */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))',
            gap: 12,
            marginTop: 22,
          }}
        >
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>کل حرکات کاتالوگ</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: 'var(--acc)' }}>
              {toPersianDigits(combinedList.length)}
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>حرکات ثبت‌شده ادمین</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: '#10b981' }}>
              {toPersianDigits(adminExercises.length)}
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>کاتالوگ اختصاصی مربی‌ها</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: '#f59e0b' }}>
              {toPersianDigits(coachExercises.length)}
            </div>
            <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 2 }}>
              از {toPersianDigits(coachCatalog.length)} مربی
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>بخش‌های آناتومیک بدن</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: 'var(--label)' }}>
              {toPersianDigits(BODYPARTS.length)}
            </div>
          </div>

          <div
            style={{
              padding: '14px 16px',
              borderRadius: 14,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
              boxShadow: '0 2px 8px rgba(0,0,0,0.02)',
            }}
          >
            <div style={{ fontSize: 11.5, color: 'var(--label-3)', fontWeight: 600 }}>پوشش تجهیزات ورزشی</div>
            <div style={{ fontSize: 22, fontWeight: 900, marginTop: 4, color: 'var(--label)' }}>
              {toPersianDigits(ALL_EQUIPMENT.length)}
            </div>
          </div>
        </div>
      </div>
  </>
}