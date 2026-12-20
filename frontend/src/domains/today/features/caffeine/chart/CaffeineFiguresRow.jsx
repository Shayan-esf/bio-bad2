import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { SLEEP_THRESHOLD_MG, formatTime24 } from '../../../../nutrition/lib/caffeine/caffeine.js'

export default function CaffeineFiguresRow({ isFa, scrubFraction, activeTime, activeMg, bed, bedtimeMg }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1px 1fr',
        alignItems: 'center',
        gap: 12,
        padding: '8px 12px',
        background: 'var(--surface-2)',
        borderRadius: 12,
        marginBottom: 12,
        border: '1px solid var(--sep)',
      }}
    >
      <div>
        <div className="muted small" style={{ fontSize: 10.5 }}>
          {scrubFraction !== null
            ? (isFa ? `ساعت ${formatTime24(activeTime, isFa)}` : formatTime24(activeTime, isFa))
            : (t("Right Now"))}
        </div>
        <div style={{ fontSize: 18, fontWeight: 800, color: '#A77450', letterSpacing: '-0.02em', marginTop: 1 }}>
          {toPersianDigits(activeMg)} <span style={{ fontSize: 11, fontWeight: 600 }}>mg</span>
        </div>
      </div>

      <div style={{ background: 'var(--sep)', height: 32 }} />

      <div>
        <div className="muted small" style={{ fontSize: 10.5 }}>
          {isFa ? `هنگام خواب (${formatTime24(bed, isFa)})` : `At Bedtime (${formatTime24(bed, isFa)})`}
        </div>
        <div
          style={{
            fontSize: 18,
            fontWeight: 800,
            color: bedtimeMg > SLEEP_THRESHOLD_MG ? '#d97706' : '#059669',
            letterSpacing: '-0.02em',
            marginTop: 1,
          }}
        >
          {toPersianDigits(bedtimeMg)} <span style={{ fontSize: 11, fontWeight: 600 }}>mg</span>
        </div>
      </div>
    </div>
  )
}