import Icon from '@shared/ui/Icon.jsx'

export function AdminCoachPricingMatrix({
  config,
  update,
  freeFeatures,
  proFeatures,
  toggleFeature,
  COACH_FEATURES,
  SectionTitle,
  PriceRow,
  NumberInput,
  StringListEditor,
  Toggle,
}) {
  return (
    <>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="creditCard" title="تعرفه ارسال برنامه (تومان)" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <PriceRow
            label="برنامه تمرینی یا غذایی"
            baseKey="base" festivalKey="festival"
            pricing={config?.pricing?.sendWorkoutDiet || {}}
            onChange={v => update('pricing.sendWorkoutDiet', v)}
          />
          <PriceRow
            label="برنامه مکمل یا پرسشنامه"
            baseKey="base" festivalKey="festival"
            pricing={config?.pricing?.sendSupplementQuiz || {}}
            onChange={v => update('pricing.sendSupplementQuiz', v)}
          />
          <PriceRow
            label="اشتراک PRO ماهانه"
            baseKey="base" festivalKey="festival"
            pricing={config?.pricing?.proMonthly || {}}
            onChange={v => update('pricing.proMonthly', v)}
          />
          <div style={{ padding: '8px 0', borderBottom: '1px solid var(--sep)' }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 8 }}>اشتراک PRO ۶ماهه</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {[
                { label: 'ماهانه پایه', key: 'baseMonthly' },
                { label: 'ماهانه جشنواره', key: 'festivalMonthly' },
                { label: 'مجموع پایه', key: 'totalBase' },
                { label: 'مجموع جشنواره', key: 'totalFestival' },
              ].map(({ label, key }) => (
                <div key={key}>
                  <div style={{ fontSize: 10, fontWeight: 800, color: 'var(--label-3)', marginBottom: 2 }}>{label}</div>
                  <NumberInput
                    value={config?.pricing?.proHalfYear?.[key] || 0}
                    onChange={v => update('pricing.proHalfYear', { ...config?.pricing?.proHalfYear, [key]: v })}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="layers" title="سهمیه ماهانه اشتراک PRO" />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14 }}>
          {[
            { label: 'درصد تخفیف PRO', key: 'discountPct' },
            { label: 'برنامه تمرینی', key: 'workoutPlans' },
            { label: 'برنامه غذایی', key: 'dietPlans' },
            { label: 'برنامه مکمل', key: 'supplementPlans' },
            { label: 'پرسشنامه', key: 'questionnaires' },
          ].map(({ label, key }) => (
            <div key={key}>
              <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--label-3)', marginBottom: 4 }}>{label}</div>
              <NumberInput
                value={config?.proQuota?.[key] || 0}
                onChange={v => update(`proQuota.${key}`, v)}
              />
            </div>
          ))}
        </div>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="star" title="مزایای نمایش‌داده‌شده در کارت پلن PRO" />
        <p style={{ margin: '0 0 14px', fontSize: 11.5, fontWeight: 700, color: 'var(--label-3)', lineHeight: 1.8 }}>
          این خطوط روی کارت اشتراک PRO در پنل مربی نمایش داده می‌شوند. (مزایای پلن پایه در بخش «مدیریت پلن پایه و رایگان» در بالای صفحه قابل تنظیم است).
        </p>
        <div style={{ maxWidth: 500 }}>
          <StringListEditor
            title="مزایای پلن PRO"
            items={config?.planBullets?.pro}
            onChange={v => update('planBullets.pro', v)}
            placeholder="متن مزیت..."
          />
        </div>
      </div>

      <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 16 }}>
        <SectionTitle icon="shield" title="ماتریس فیچرهای فریمیوم / پریمیوم" />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '6px 0', borderBottom: '1px solid var(--sep)',
            fontSize: 11, fontWeight: 900, color: 'var(--label-3)',
          }}>
            <div style={{ flex: 1 }}>ابزار</div>
            <div style={{ width: 80, textAlign: 'center' }}>رایگان</div>
            <div style={{ width: 80, textAlign: 'center', color: '#7c3aed' }}>PRO</div>
          </div>
          {COACH_FEATURES.map(f => (
            <div key={f.id} style={{
              display: 'flex', alignItems: 'center', gap: 10,
              padding: '10px 0', borderBottom: '1px solid var(--sep)',
            }}>
              <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name={f.icon} size={13} style={{ color: 'var(--label-3)', flexShrink: 0 }} />
                <div>
                  <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)' }}>{f.label}</div>
                  <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--label-3)' }}>{f.desc}</div>
                </div>
              </div>
              <div style={{ width: 80, display: 'flex', justifyContent: 'center' }}>
                <Toggle
                  on={freeFeatures.includes(f.id)}
                  onToggle={() => toggleFeature('free', f.id)}
                  label={`${f.label} در رایگان`}
                />
              </div>
              <div style={{ width: 80, display: 'flex', justifyContent: 'center' }}>
                <Toggle
                  on={proFeatures.includes(f.id)}
                  onToggle={() => toggleFeature('pro', f.id)}
                  label={`${f.label} در PRO`}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
