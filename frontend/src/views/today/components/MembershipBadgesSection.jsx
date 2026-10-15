import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function MembershipBadgesSection({ badges, unlockedCount, totalCount, isFa = true }) {
  return (
    <div className="card" style={{ padding: 18, marginBottom: 20 }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CardIcon name="trophy" tone="gold" size="sm" />
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              {isFa ? 'نشان‌های فعالیت و وفاداری باشگاه' : 'Activity & Loyalty Badges'}
            </h3>
            <div className="muted small" style={{ marginTop: 2 }}>
              {isFa
                ? 'پاداش استمرار در تمرین و همراهی فراتر از ۱ ماه'
                : 'Rewards for consistency and tenure beyond 1 month'}
            </div>
          </div>
        </div>

        <div
          style={{
            padding: '3px 8px',
            borderRadius: 999,
            background: 'rgba(234, 179, 8, 0.12)',
            color: 'var(--amber)',
            fontSize: 11,
            fontWeight: 700,
            border: '1px solid rgba(234, 179, 8, 0.25)',
          }}
        >
          {isFa
            ? `${toPersianDigits(unlockedCount)} از ${toPersianDigits(totalCount)} نشان`
            : `${unlockedCount} of ${totalCount}`}
        </div>
      </div>

      {/* Badges Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
        {badges.map(b => {
          const unlocked = b.isUnlocked
          const pct = Math.min(100, Math.round((Math.max(0, b.current) / b.target) * 100))

          return (
            <div
              key={b.id}
              style={{
                borderRadius: 'var(--r-card)',
                padding: '12px 10px',
                background: unlocked
                  ? 'var(--surface-2)'
                  : 'color-mix(in srgb, var(--surface) 60%, transparent)',
                border: unlocked
                  ? '1px solid color-mix(in srgb, var(--purple) 30%, var(--sep))'
                  : '1px dashed var(--sep)',
                opacity: unlocked ? 1 : 0.72,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                position: 'relative',
                overflow: 'hidden',
                transition: 'all 0.2s ease',
              }}
            >
              {/* Unlocked background ambient glow */}
              {unlocked && (
                <div
                  style={{
                    position: 'absolute',
                    top: -20,
                    right: -20,
                    width: 60,
                    height: 60,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)',
                    pointerEvents: 'none',
                  }}
                />
              )}

              {/* Badge Icon & Status Tag */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--r-sm)',
                    background: unlocked
                      ? 'linear-gradient(135deg, rgba(234,179,8,0.2), rgba(168,85,247,0.2))'
                      : 'var(--surface-2)',
                    color: unlocked ? 'var(--amber)' : 'var(--label-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 16,
                  }}
                >
                  <Icon name={b.icon} />
                </div>

                <span
                  style={{
                    fontSize: 10,
                    fontWeight: 700,
                    padding: '2px 6px',
                    borderRadius: 6,
                    background: unlocked ? 'rgba(34, 197, 94, 0.14)' : 'var(--surface)',
                    color: unlocked ? 'var(--green)' : 'var(--label-muted)',
                    border: unlocked ? '1px solid rgba(34, 197, 94, 0.3)' : '1px solid var(--sep)',
                  }}
                >
                  {unlocked ? (isFa ? 'کسب‌شده ✦' : 'Unlocked') : (isFa ? 'در مسیر' : 'In progress')}
                </span>
              </div>

              {/* Title & Description */}
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', letterSpacing: '-0.01em' }}>
                  {isFa ? b.titleFa : b.titleEn}
                </div>
                <div className="muted small" style={{ fontSize: 10, marginTop: 3, lineHeight: 1.4 }}>
                  {isFa ? b.descFa : b.descEn}
                </div>
              </div>

              {/* Progress bar if not unlocked */}
              {!unlocked && (
                <div style={{ marginTop: 10 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: 'var(--label-muted)', marginBottom: 3 }}>
                    <span>{isFa ? 'پیشرفت' : 'Progress'}</span>
                    <span>{toPersianDigits(b.current)} / {toPersianDigits(b.target)}</span>
                  </div>
                  <div style={{ height: 4, width: '100%', background: 'var(--surface-2)', borderRadius: 999, overflow: 'hidden' }}>
                    <div
                      style={{
                        width: `${pct}%`,
                        height: '100%',
                        background: 'var(--purple)',
                        borderRadius: 999,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
