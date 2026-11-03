import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function PlanComparisonNutritionTab({ statsA, statsB }) {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
      {/* Nutrition A */}
      <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          اهداف رژیم و درشت‌مغذی‌ها (فعلی)
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center', marginBottom: 14 }}>
          <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
            <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کالری هدف</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#f59e0b' }}>{toPersianDigits(statsA?.calories || 0)}</div>
          </div>
          <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
            <div style={{ fontSize: 10, color: 'var(--label-3)' }}>پروتئین</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#ef4444' }}>{toPersianDigits(statsA?.protein || 0)}g</div>
          </div>
          <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
            <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کربوهیدرات</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#3b82f6' }}>{toPersianDigits(statsA?.carbs || 0)}g</div>
          </div>
          <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
            <div style={{ fontSize: 10, color: 'var(--label-3)' }}>چربی</div>
            <div style={{ fontSize: 15, fontWeight: 800, color: '#10b981' }}>{toPersianDigits(statsA?.fats || 0)}g</div>
          </div>
        </div>

        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
          مکمل‌های تجویزی:
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {(statsA?.supplements || []).map((sup, idx) => (
            <span key={idx} style={{ padding: '3px 8px', borderRadius: 6, background: 'var(--surface)', fontSize: 11, color: 'var(--label-2)' }}>
              {typeof sup === 'string' ? sup : sup.name}
            </span>
          ))}
        </div>
      </div>

      {/* Nutrition B */}
      <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          اهداف رژیم و درشت‌مغذی‌ها (مقایسه)
        </h4>
        {statsB ? (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center', marginBottom: 14 }}>
              <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کالری هدف</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#f59e0b' }}>{toPersianDigits(statsB.calories)}</div>
              </div>
              <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>پروتئین</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#ef4444' }}>{toPersianDigits(statsB.protein)}g</div>
              </div>
              <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کربوهیدرات</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#3b82f6' }}>{toPersianDigits(statsB.carbs)}g</div>
              </div>
              <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>چربی</div>
                <div style={{ fontSize: 15, fontWeight: 800, color: '#10b981' }}>{toPersianDigits(statsB.fats)}g</div>
              </div>
            </div>

            <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
              مکمل‌های تجویزی:
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {(statsB.supplements || []).map((sup, idx) => (
                <span key={idx} style={{ padding: '3px 8px', borderRadius: 6, background: 'var(--surface)', fontSize: 11, color: 'var(--label-2)' }}>
                  {typeof sup === 'string' ? sup : sup.name}
                </span>
              ))}
            </div>
          </>
        ) : (
          <div style={{ padding: 20, textAlign: 'center', color: 'var(--label-3)', fontSize: 12 }}>
            اطلاعات تغذیه‌ای در این حالت برای مقایسه تعریف نشده است.
          </div>
        )}
      </div>
    </div>
  )
}