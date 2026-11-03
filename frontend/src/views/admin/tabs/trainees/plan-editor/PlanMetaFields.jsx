import React from 'react'
import { PERIODIZATION_OPTIONS } from './lib/plan-editor-model.js'

export default function PlanMetaFields({
  planName,
  onPlanNameChange,
  split,
  onSplitChange,
  periodizationPhase,
  onPeriodizationPhaseChange,
  planExpiryDays,
  onPlanExpiryDaysChange,
}) {
  return (
    <div
      style={{
        padding: '12px 14px',
        borderBottom: '1px solid var(--sep)',
        background: 'var(--surface)',
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(140px, 100%), 1fr))',
        gap: 10,
      }}
    >
      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          عنوان دوره / برنامه
        </label>
        <input
          type="text"
          value={planName}
          onChange={e => onPlanNameChange(e.target.value)}
          style={{
            width: '100%',
            padding: '7px 10px',
            borderRadius: 8,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--label)',
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          نوع اسپلیت (Split)
        </label>
        <input
          type="text"
          value={split}
          onChange={e => onSplitChange(e.target.value)}
          style={{
            width: '100%',
            padding: '7px 10px',
            borderRadius: 8,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--label)',
          }}
        />
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          فاز دوره‌بندی (Periodization)
        </label>
        <select
          value={periodizationPhase}
          onChange={e => onPeriodizationPhaseChange(e.target.value)}
          style={{
            width: '100%',
            padding: '7px 10px',
            borderRadius: 8,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--label)',
          }}
        >
          {PERIODIZATION_OPTIONS.map(o => (
            <option key={o.value} value={o.value}>{o.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
          طول اعتبار دوره (روز)
        </label>
        <input
          type="number"
          value={planExpiryDays}
          onChange={e => onPlanExpiryDaysChange(Number(e.target.value))}
          style={{
            width: '100%',
            padding: '7px 10px',
            borderRadius: 8,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            fontSize: 12,
            fontWeight: 600,
            color: 'var(--label)',
          }}
        />
      </div>
    </div>
  )
}
