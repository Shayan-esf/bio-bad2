import React from 'react'
import { useStore } from '../../store/core/useStore.js'
import { todayISO } from '../../lib/i18n/format.js'
import WaterTrackerCard from '../../domains/today/features/water-tracker/WaterTrackerCard.jsx'
import CaffeineTodayCard from '../../domains/today/features/caffeine/CaffeineTodayCard.jsx'
import NutritionTodayCard from '../../domains/today/features/nutrition/NutritionTodayCard.jsx'
import ReadinessHeroCard from '../../domains/today/features/readiness/ReadinessHeroCard.jsx'
import SleepTodayCard from '../../domains/today/features/sleep/SleepTodayCard.jsx'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'

/**
 * Renders the real live component for supported addons, or a rich interactive preview.
 */
export default function AddonPreview({ addon, isFa }) {
  const S = useStore(s => s.S)
  const today = todayISO()

  if (addon.id === 'readiness_recovery') {
    return (
      <div className="w-full pointer-events-auto">
        <ReadinessHeroCard S={S} today={today} />
      </div>
    )
  }

  if (addon.id === 'sleep_recovery') {
    return (
      <div className="w-full pointer-events-auto">
        <SleepTodayCard S={S} today={today} />
      </div>
    )
  }

  if (addon.id === 'water_hydration') {
    return (
      <div className="w-full pointer-events-auto">
        <WaterTrackerCard S={S} today={today} />
      </div>
    )
  }

  if (addon.id === 'caffeine_window') {
    return (
      <div className="w-full pointer-events-auto">
        <CaffeineTodayCard S={S} today={today} />
      </div>
    )
  }

  if (addon.id === 'protein_nutrition') {
    return (
      <div className="w-full pointer-events-auto">
        <NutritionTodayCard S={S} todayISO={today} />
      </div>
    )
  }

  // Generic High-Craft BioPad Feature Preview
  return (
    <div
      style={{
        padding: '16px',
        borderRadius: '18px',
        background: 'var(--surface-2)',
        border: '1px solid var(--sep)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 36,
              height: 36,
              borderRadius: 12,
              background: `${addon.colors[0]}1F`,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: addon.colors[0],
            }}
          >
            <Icon name={addon.icon || 'sparkles'} style={{ fontSize: 18 }} />
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)' }}>
              {isFa ? addon.name : addon.englishName}
            </div>
            <div className="muted small" style={{ fontSize: 11 }}>
              {isFa ? addon.surface || 'پیش‌نمایش زنده' : addon.surface || 'Live Component Preview'}
            </div>
          </div>
        </div>
        <span
          style={{
            fontSize: 10,
            fontWeight: 700,
            padding: '3px 8px',
            borderRadius: 99,
            background: `${addon.colors[0]}15`,
            color: addon.colors[0],
            border: `1px solid ${addon.colors[0]}33`,
          }}
        >
          {isFa ? 'پیش‌نمایش زنده' : 'Live Preview'}
        </span>
      </div>

      <div
        style={{
          padding: '12px',
          borderRadius: 12,
          background: 'var(--surface-card)',
          border: '1px dashed var(--sep)',
          fontSize: 12,
          lineHeight: 1.8,
          color: 'var(--label-2)',
        }}
      >
        {isFa ? addon.tagline : addon.tagline}
      </div>
    </div>
  )
}
