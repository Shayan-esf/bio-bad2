import SubscriptionGem from './SubscriptionGem.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { BILLING_CYCLES } from '../lib/subscription.js'

export default function SubscriptionHeroSection({
  selectedTier,
  selectedCycle,
  setSelectedCycle,
  isFa,
}) {
  return (
    <>
      {/* 2. Hero Presentation with 3D Gem */}
      <div
        style={{
          textAlign: 'center',
          padding: '20px 16px 24px',
          borderRadius: 24,
          background: 'radial-gradient(ellipse at top, rgba(14, 165, 233, 0.12), transparent 70%), var(--surface-2)',
          border: '1px solid var(--sep)',
          marginBottom: 20,
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 12 }}>
          <SubscriptionGem
            tier={selectedTier}
            size={120}
            interactive={true}
            autoRotate={true}
          />
        </div>

        <h1
          style={{
            margin: '0 0 8px',
            fontSize: 20,
            fontWeight: 900,
            color: 'var(--label)',
            letterSpacing: '-0.02em',
          }}
        >
          {isFa ? 'هرچه بیوپاد بیشتر بداند، دقیق‌تر کمک می‌کند' : 'The more BioPad knows, the better it guides'}
        </h1>

        <p
          className="muted"
          style={{
            margin: '0 auto',
            maxWidth: 360,
            fontSize: 12.5,
            lineHeight: 1.6,
          }}
        >
          {isFa
            ? 'پلن‌های پولی، تحلیل هوش مصنوعی و گزارش‌های تخصصی را باز می‌کنند؛ پایش روزانه همیشه رایگان می‌ماند.'
            : 'Paid plans unlock AI coaching and advanced analytics. Daily tracking remains free forever.'}
        </p>
      </div>

      {/* 3. Billing Cycle Selector (Monthly vs 6-Month with 20% discount) */}
      <div
        style={{
          display: 'flex',
          justifyContent: 'center',
          marginBottom: 16,
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            padding: 4,
            background: 'var(--surface-3)',
            borderRadius: 16,
            border: '1px solid var(--sep)',
            width: '100%',
            maxWidth: 360,
          }}
        >
          {Object.values(BILLING_CYCLES).map(cycle => {
            const active = selectedCycle === cycle.id
            return (
              <button
                key={cycle.id}
                type="button"
                onClick={() => setSelectedCycle(cycle.id)}
                style={{
                  flex: 1,
                  padding: '9px 12px',
                  borderRadius: 12,
                  border: 'none',
                  background: active ? 'var(--surface)' : 'transparent',
                  color: active ? 'var(--label)' : 'var(--label-2)',
                  fontWeight: active ? 800 : 600,
                  fontSize: 13,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 6,
                  boxShadow: active ? '0 2px 8px rgba(0,0,0,0.08)' : 'none',
                  transition: 'all 0.15s ease',
                }}
              >
                <span>{isFa ? cycle.titleFa : cycle.titleEn}</span>
                {cycle.badgeFa && (
                  <span
                    style={{
                      fontSize: 10,
                      fontWeight: 800,
                      padding: '2px 6px',
                      borderRadius: 99,
                      background: 'rgba(16, 185, 129, 0.15)',
                      color: '#059669',
                    }}
                  >
                    {isFa ? cycle.badgeFa : cycle.badgeEn}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* 4. Savings Callout Banner when 6-month is selected */}
      {selectedCycle === 'halfYear' && (
        <div
          style={{
            margin: '0 auto 20px',
            maxWidth: 360,
            padding: '8px 14px',
            borderRadius: 12,
            background: 'rgba(16, 185, 129, 0.08)',
            border: '1px solid rgba(16, 185, 129, 0.25)',
            fontSize: 11.5,
            fontWeight: 700,
            color: '#059669',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="sparkles" style={{ fontSize: 13 }} />
          <span>
            {isFa
              ? 'با انتخاب شش‌ماهه، پلاس ماهی ۷۹٬۲۰۰ تومان و پریمیوم ماهی ۱۵۱٬۲۰۰ تومان محاسبه می‌شود.'
              : 'Save 20% on all 6-month memberships.'}
          </span>
        </div>
      )}
    </>
  )
}
