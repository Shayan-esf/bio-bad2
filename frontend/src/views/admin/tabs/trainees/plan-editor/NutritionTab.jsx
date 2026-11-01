import React from 'react'
import { SPORTS_DIET_PRESETS } from '@domains/nutrition/lib/diet/sports-diet-presets.js'

export default function NutritionTab({
  targetCalories,
  onTargetCaloriesChange,
  proteinGrams,
  onProteinGramsChange,
  carbsGrams,
  onCarbsGramsChange,
  fatsGrams,
  onFatsGramsChange,
  onApplyDietPreset,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Macro target inputs */}
      <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          اهداف درشت‌مغذی و انرژی روزانه
        </h4>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#f59e0b', marginBottom: 4 }}>
              کالری کل (Kcal)
            </label>
            <input
              type="number"
              value={targetCalories}
              onChange={e => onTargetCaloriesChange(Number(e.target.value))}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 13, fontWeight: 800 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#ef4444', marginBottom: 4 }}>
              پروتئین (Grams)
            </label>
            <input
              type="number"
              value={proteinGrams}
              onChange={e => onProteinGramsChange(Number(e.target.value))}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 13, fontWeight: 800 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#3b82f6', marginBottom: 4 }}>
              کربوهیدرات (Grams)
            </label>
            <input
              type="number"
              value={carbsGrams}
              onChange={e => onCarbsGramsChange(Number(e.target.value))}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 13, fontWeight: 800 }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#10b981', marginBottom: 4 }}>
              چربی سالم (Grams)
            </label>
            <input
              type="number"
              value={fatsGrams}
              onChange={e => onFatsGramsChange(Number(e.target.value))}
              style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 13, fontWeight: 800 }}
            />
          </div>
        </div>
      </div>

      {/* Quick Scientific Diet Presets */}
      <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          الگوهای علمی رژیم ورزشی (پیش‌تنظیم‌های سریع)
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
          {SPORTS_DIET_PRESETS.slice(0, 4).map(p => (
            <div
              key={p.id}
              onClick={() => onApplyDietPreset(p)}
              style={{
                padding: 12,
                borderRadius: 10,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                cursor: 'pointer',
                transition: 'transform 0.1s',
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)', marginBottom: 4 }}>
                {p.title}
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 6 }}>
                {p.targetKcal} کالری • P: {p.proteinG}g • C: {p.carbsG}g • F: {p.fatG}g
              </div>
              <div style={{ fontSize: 10, color: 'var(--acc)', fontWeight: 700 }}>
                + اعمال این پروتکل
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
