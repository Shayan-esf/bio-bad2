import Icon from '@shared/ui/Icon.jsx'
import { formatToman, calcPlanPrice } from '../lib/subscription.js'

export default function SubscriptionPlanCard({
  tier,
  selectedTier,
  setSelectedTier,
  currentSub,
  selectedCycle,
  planTiers,
  isFa,
}) {
  const isSelected = selectedTier === tier.id
  const isCurrent = currentSub.tier === tier.id
  const planPrice = calcPlanPrice(tier.id, selectedCycle, null, planTiers)

  return (
    <div
      onClick={() => setSelectedTier(tier.id)}
      style={{
        borderRadius: 22,
        padding: '18px 20px',
        background: isSelected
          ? 'var(--surface)'
          : 'var(--surface-2)',
        border: isSelected
          ? `2px solid ${tier.color}`
          : '1px solid var(--sep)',
        boxShadow: isSelected
          ? `0 8px 24px ${tier.color}22`
          : 'none',
        cursor: 'pointer',
        transition: 'all 0.2s ease',
        position: 'relative',
      }}
    >
      {/* Badge & Selection Status */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 10,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span
            style={{
              width: 14,
              height: 14,
              borderRadius: 99,
              background: tier.color,
              display: 'inline-block',
            }}
          />
          <h3
            style={{
              margin: 0,
              fontSize: 17,
              fontWeight: 900,
              color: 'var(--label)',
            }}
          >
            {isFa ? tier.titleFa : tier.titleEn}
          </h3>

          {tier.badgeFa && (
            <span
              style={{
                padding: '2px 8px',
                borderRadius: 8,
                background: `${tier.color}1a`,
                color: tier.color,
                fontSize: 10.5,
                fontWeight: 800,
              }}
            >
              {isFa ? tier.badgeFa : tier.badgeEn}
            </span>
          )}

          {isCurrent && (
            <span
              style={{
                padding: '2px 8px',
                borderRadius: 8,
                background: 'rgba(16, 185, 129, 0.12)',
                color: '#059669',
                fontSize: 10.5,
                fontWeight: 800,
              }}
            >
              {isFa ? 'پلن فعلی' : 'Current'}
            </span>
          )}
        </div>

        {/* Radio Circle Indicator */}
        <div
          style={{
            width: 22,
            height: 22,
            borderRadius: 99,
            border: isSelected ? `6px solid ${tier.color}` : '2px solid var(--sep)',
            background: 'var(--surface)',
            boxSizing: 'border-box',
            transition: 'border 0.15s ease',
          }}
        />
      </div>

      {/* Tagline */}
      <div className="muted small" style={{ fontSize: 12, marginBottom: 14, lineHeight: 1.5 }}>
        {isFa ? tier.taglineFa : tier.taglineEn}
      </div>

      {/* Price Row */}
      <div
        style={{
          padding: '10px 14px',
          borderRadius: 14,
          background: 'var(--surface-3)',
          marginBottom: 16,
        }}
      >
        {tier.id === 'basic' ? (
          <span style={{ fontSize: 18, fontWeight: 900, color: 'var(--label)' }}>
            {isFa ? 'رایگان برای همیشه' : 'Free Forever'}
          </span>
        ) : (
          <>
            {/* The monthly figure and its unit can wrap as a unit on a 320px phone; the
                six-month total drops to its own line instead of squeezing this one. */}
            <div style={{ display: 'flex', alignItems: 'baseline', flexWrap: 'wrap', gap: 6 }}>
              <span style={{ fontSize: 22, fontWeight: 900, color: tier.color }}>
                {formatToman(planPrice.monthlyEquivalent, isFa)}
              </span>
              <span className="muted small" style={{ fontSize: 11 }}>
                {isFa ? '/ ماهانه' : '/ month'}
              </span>
            </div>

            {selectedCycle === 'halfYear' && (
              <div
                className="muted small"
                style={{
                  marginTop: 2,
                  fontSize: 11,
                  fontWeight: 600,
                }}
              >
                {isFa
                  ? `کل ۶ ماه: ${formatToman(planPrice.total, isFa)}`
                  : `Total: ${formatToman(planPrice.total, false)}`}
              </div>
            )}
          </>
        )}
      </div>

      {/* Feature Checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
        {tier.features.map((feat, idx) => (
          <div
            key={idx}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12,
              color: feat.included ? 'var(--label)' : 'var(--label-3)',
              opacity: feat.included ? 1 : 0.55,
            }}
          >
            <Icon
              name={feat.included ? 'check' : 'minus'}
              style={{
                fontSize: 12,
                color: feat.included ? tier.color : 'var(--label-3)',
                flexShrink: 0,
              }}
            />
            <span>{isFa ? feat.textFa : feat.textEn}</span>
          </div>
        ))}
      </div>
    </div>
  )
}
