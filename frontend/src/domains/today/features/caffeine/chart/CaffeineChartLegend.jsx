import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CaffeineChartLegend({ isFa, workoutTargetMg }) {
  return (
    <>
      {/* Chart Legend */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, flexWrap: 'wrap', marginTop: 10, fontSize: 10.5 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 14, height: 2, borderBottom: '2px dashed #D97706', display: 'inline-block' }} />
          <span style={{ color: '#D97706', fontWeight: 700 }}>
            {isFa ? `دوز بهینه تمرین (${toPersianDigits(workoutTargetMg)} mg)` : `Workout Target (${workoutTargetMg}mg)`}
          </span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
          <span style={{ width: 14, height: 2, borderBottom: '2px dashed #8C73CC', display: 'inline-block' }} />
          <span style={{ color: '#8C73CC', fontWeight: 700 }}>
            {t("Sleep Line (50mg)")}
          </span>
        </div>
      </div>

      {/* Scrub Tip / Scrubber guide */}
      <div style={{ textAlign: 'center', marginTop: 6 }}>
        <span className="muted small" style={{ fontSize: 9.5 }}>
          {isFa
            ? 'انگشتت را روی نمودار بکش تا غلظت کافئین در هر ساعت را ببینی'
            : 'Drag along chart to preview plasma level at any hour'}
        </span>
      </div>
    </>
  )
}