import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { StepperInput, StringListEditor, Toggle } from './AdminCoachPackageControls.jsx'

export default function AdminCoachFreemiumCard({
  config,
  update,
  freeFeatures,
  toggleFeature,
  COACH_FEATURES,
}) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1.5px solid var(--brand-blue, #3b82f6)',
        borderRadius: 16,
        padding: 20,
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 4px 20px -4px rgba(59, 130, 246, 0.08)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span
            style={{
              display: 'grid', placeItems: 'center',
              width: 36, height: 36, borderRadius: 12,
              background: 'color-mix(in srgb, var(--brand-blue, #3b82f6) 15%, transparent)',
              color: 'var(--brand-blue, #3b82f6)',
            }}
          >
            <Icon name="users" size={18} />
          </span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 900, color: 'var(--label)' }}>
              مدیریت پلن پایه و رایگان مربیان (Freemium)
            </div>
            <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--label-3)' }}>
              تنظیم سقف شاگردان رایگان، تعیین فیچرهای فعال و ویرایش مزایای پلن پایه
            </div>
          </div>
        </div>
        <span
          style={{
            padding: '4px 12px',
            borderRadius: 999,
            background: 'color-mix(in srgb, #10b981 12%, transparent)',
            color: '#059669',
            fontSize: 12,
            fontWeight: 900,
          }}
        >
          سقف فعلی: {toPersianDigits(config?.freeQuota?.trainees ?? 10)} شاگرد رایگان
        </span>
      </div>

      <div
        style={{
          background: 'var(--surface-2)',
          borderRadius: 14,
          padding: 16,
          marginBottom: 16,
          border: '1px solid var(--sep)',
        }}
      >
        <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)', marginBottom: 4 }}>
          سقف مجاز شاگردان برای مربیان پلن رایگان
        </div>
        <div style={{ fontSize: 11, color: 'var(--label-3)', marginBottom: 12, lineHeight: 1.6 }}>
          مربیان فاقد اشتراک PRO تا این تعداد شاگرد را می‌توانند به رایگان مدیریت کنند. پس از رسیدن به این سقف، تایید شاگرد جدید منوط به ارتقا به PRO خواهد بود.
        </div>
        <StepperInput
          value={config?.freeQuota?.trainees ?? 10}
          onChange={v => update('freeQuota.trainees', v)}
          min={0}
          step={1}
          presets={[3, 5, 10, 15, 20, 25, 30, 50]}
        />
      </div>

      <div
        style={{
          background: 'var(--surface-2)',
          borderRadius: 14,
          padding: 16,
          marginBottom: 16,
          border: '1px solid var(--sep)',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
          <div>
            <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>
              امکانات و ابزارهای فعال در پلن رایگان
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 2 }}>
              مشخص کنید مربیان رایگان به کدام ابزارها دسترسی داشته باشند ({toPersianDigits(freeFeatures.length)} از {toPersianDigits(COACH_FEATURES.length)} ابزار فعال)
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <button
              type="button"
              onClick={() => update('packageFeatures.free', COACH_FEATURES.map(f => f.id))}
              style={{
                padding: '4px 10px', borderRadius: 8, border: '1px solid var(--sep)',
                background: 'var(--surface)', color: 'var(--label-2)',
                fontSize: 11, fontWeight: 800, cursor: 'pointer',
              }}
            >
              فعال‌سازی همه
            </button>
            <button
              type="button"
              onClick={() => update('packageFeatures.free', ['workout_bank', 'diet_bank', 'supplement_bank'])}
              style={{
                padding: '4px 10px', borderRadius: 8, border: '1px solid var(--sep)',
                background: 'var(--surface)', color: 'var(--label-2)',
                fontSize: 11, fontWeight: 800, cursor: 'pointer',
              }}
            >
              حالت پیش‌فرض
            </button>
            <button
              type="button"
              onClick={() => update('packageFeatures.free', [])}
              style={{
                padding: '4px 10px', borderRadius: 8, border: '1px solid var(--sep)',
                background: 'var(--surface)', color: '#ef4444',
                fontSize: 11, fontWeight: 800, cursor: 'pointer',
              }}
            >
              غیرفعال‌سازی همه
            </button>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 8 }}>
          {COACH_FEATURES.map(f => {
            const active = freeFeatures.includes(f.id)
            return (
              <div
                key={f.id}
                style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10,
                  padding: '9px 12px', borderRadius: 10,
                  background: active ? 'var(--surface)' : 'rgba(0,0,0,0.02)',
                  border: '1px solid ' + (active ? 'var(--sep)' : 'transparent'),
                  opacity: active ? 1 : 0.65,
                  transition: 'all 0.15s ease',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                  <span style={{
                    display: 'grid', placeItems: 'center', width: 26, height: 26,
                    borderRadius: 8, flexShrink: 0,
                    background: active ? 'color-mix(in srgb, #10b981 12%, transparent)' : 'var(--surface-3, rgba(0,0,0,0.05))',
                    color: active ? '#059669' : 'var(--label-3)',
                  }}>
                    <Icon name={f.icon} size={13} />
                  </span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 11.5, fontWeight: 800, color: 'var(--label)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {f.label}
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--label-3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {f.desc}
                    </div>
                  </div>
                </div>
                <Toggle
                  on={active}
                  onToggle={() => toggleFeature('free', f.id)}
                  label={`فعال/غیرفعال ${f.label} در رایگان`}
                />
              </div>
            )
          })}
        </div>
      </div>

      <div
        style={{
          background: 'var(--surface-2)',
          borderRadius: 14,
          padding: 16,
          border: '1px solid var(--sep)',
        }}
      >
        <StringListEditor
          title="مزایای متنی معرفی پلن پایه و رایگان (نمایش در کارت پلن مربی)"
          items={config?.planBullets?.free}
          onChange={v => update('planBullets.free', v)}
          placeholder="مثلاً: ساخت و ویرایش پیشنویس رایگان..."
        />
      </div>
    </div>
  )
}
