import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function PlanComparisonOverviewTab({ statsA, statsB, planB, compareMode }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Summary Metric Cards Side-by-Side */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {/* Side A */}
        <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>برنامه فعلی شاگرد</span>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: '#10b98120', color: '#10b981', fontWeight: 700 }}>
              فعال (Live)
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 12 }}>{statsA?.planName}</div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
            <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
              <div style={{ fontSize: 10, color: 'var(--label-3)' }}>تعداد روزها</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>{toPersianDigits(statsA?.daysCount || 0)}</div>
            </div>
            <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
              <div style={{ fontSize: 10, color: 'var(--label-3)' }}>مجموع ست‌ها</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#6366f1' }}>{toPersianDigits(statsA?.totalSets || 0)}</div>
            </div>
            <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
              <div style={{ fontSize: 10, color: 'var(--label-3)' }}>نسبت Push/Pull</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: '#f59e0b' }}>{toPersianDigits(statsA?.pushPullRatio || '1.0')}</div>
            </div>
          </div>
        </div>

        {/* Side B */}
        <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>برنامه مرجع مقایسه</span>
            <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: '#6366f120', color: '#6366f1', fontWeight: 700 }}>
              {planB?.versionLabel || 'هدف مقایسه'}
            </span>
          </div>
          <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 12 }}>{statsB?.planName || 'موجود نیست'}</div>

          {statsB ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
              <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>تعداد روزها</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>{toPersianDigits(statsB.daysCount)}</div>
              </div>
              <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>مجموع ست‌ها</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#6366f1' }}>{toPersianDigits(statsB.totalSets)}</div>
              </div>
              <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                <div style={{ fontSize: 10, color: 'var(--label-3)' }}>نسبت Push/Pull</div>
                <div style={{ fontSize: 16, fontWeight: 800, color: '#f59e0b' }}>{toPersianDigits(statsB.pushPullRatio)}</div>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--label-3)', fontSize: 12 }}>
              داده‌ای برای مقایسه در این حالت انتخاب نشده است.
            </div>
          )}
        </div>
      </div>

      {/* Muscle Volume Breakdown Diff */}
      <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
        <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          توزیع حجم ست‌های هفتگی عضلات
        </h4>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
          {[
            { key: 'push', label: 'عضلات فشاری (سینه/سرشانه/پشت‌بازو)', color: '#3b82f6' },
            { key: 'pull', label: 'عضلات کششی (پشت/زیربغل/جلوبازو)', color: '#8b5cf6' },
            { key: 'legs', label: 'پایین‌تنه (چهارسر/همسترینگ/سرینی)', color: '#10b981' },
            { key: 'core', label: 'مرکزی و شکم (Core)', color: '#f59e0b' },
          ].map(m => {
            const valA = statsA?.muscleSets[m.key] || 0
            const valB = statsB?.muscleSets[m.key] || 0
            const diff = valA - valB

            return (
              <div key={m.key} style={{ padding: 10, borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--sep)' }}>
                <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
                  {m.label}
                </div>
                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 14, fontWeight: 800, color: m.color }}>
                    {toPersianDigits(valA)} ست
                  </span>
                  <span style={{ fontSize: 12, color: 'var(--label-3)' }}>
                    در برابر {toPersianDigits(valB)}
                  </span>
                </div>
                {statsB && (
                  <div style={{ marginTop: 4, fontSize: 10, fontWeight: 700, color: diff > 0 ? '#10b981' : diff < 0 ? '#ef4444' : 'var(--label-3)' }}>
                    {diff > 0 ? `+${toPersianDigits(diff)} ست بیشتر` : diff < 0 ? `${toPersianDigits(diff)} ست کمتر` : 'برابر'}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Version Change Notes if history */}
      {compareMode === 'history' && planB?.changeNotes && (
        <div style={{ padding: 12, borderRadius: 10, background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
          <div style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 4 }}>
            یادداشت تغییرات این نسخه ({planB.savedBy || 'مدیریت'}):
          </div>
          <div style={{ fontSize: 12, color: 'var(--label)' }}>
            {planB.changeNotes}
          </div>
        </div>
      )}
    </div>
  )
}