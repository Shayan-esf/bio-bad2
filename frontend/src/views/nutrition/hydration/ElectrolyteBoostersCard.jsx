import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { SMART_SUPPLEMENTS } from '@domains/nutrition/lib/hydration/hydration-model.js'

// The smart booster list: each row is a toggle against the selected day's electrolyte set.
export function ElectrolyteBoostersCard({ hyd, isFa, onToggle }) {
  return (
    <div className="card blue" data-tone="blue" style={{ padding: 18, marginBottom: 20 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CardIcon name="sparkles" tone="purple" size="sm" />
          <div>
            <h3 style={{ margin: 0, fontSize: 15, fontWeight: 700 }}>
              {isFa ? 'الکترولیت‌ها و مکمل‌های همراه آب' : 'Electrolytes & Supplement Boosters'}
            </h3>
            <div className="muted small" style={{ marginTop: 2 }}>
              {isFa
                ? 'ترکیبات پیشنهادی هوشمند برای جذب حداکثری آب و ریکاوری'
                : 'Smart boosters to enhance hydration and prevent cramps'}
            </div>
          </div>
        </div>
      </div>

      {/* Supplements List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {SMART_SUPPLEMENTS.map(item => {
          const isTaken = hyd.electrolytes.includes(item.id)

          return (
            <div
              key={item.id}
              onClick={() => onToggle(item.id)}
              style={{
                padding: '12px 14px',
                borderRadius: 'var(--r-card)',
                background: isTaken
                  ? 'color-mix(in srgb, var(--purple) 8%, var(--surface-2))'
                  : 'var(--surface-2)',
                border: isTaken
                  ? '1px solid color-mix(in srgb, var(--purple) 35%, var(--sep))'
                  : '1px solid var(--sep)',
                cursor: 'pointer',
                transition: 'all 0.15s ease',
                display: 'flex',
                alignItems: 'flex-start',
                justifyContent: 'space-between',
                gap: 12,
              }}
            >
              <div style={{ display: 'flex', gap: 10, minWidth: 0 }}>
                <div
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 'var(--r-sm)',
                    background: isTaken ? 'var(--purple)' : 'var(--surface)',
                    color: isTaken ? '#FFFFFF' : 'var(--label-muted)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: 14,
                    flexShrink: 0,
                  }}
                >
                  <Icon name={item.icon} />
                </div>

                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--label)' }}>
                      {isFa ? item.nameFa : item.nameEn}
                    </span>
                    <span
                      style={{
                        fontSize: 10,
                        padding: '1px 6px',
                        borderRadius: 6,
                        background: 'rgba(56, 189, 248, 0.12)',
                        color: 'var(--blue)',
                        fontWeight: 600,
                      }}
                    >
                      {isFa ? item.tagFa : item.tagEn}
                    </span>
                  </div>

                  <div className="muted small" style={{ fontSize: 11, marginTop: 3, lineHeight: 1.4 }}>
                    {isFa ? item.descFa : item.nameEn}
                  </div>

                  <div style={{ fontSize: 10, color: 'var(--label-muted)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <Icon name="hourglass" style={{ fontSize: 11 }} />
                    <span>{isFa ? `زمان مصرف: ${item.timingFa}` : item.timingFa}</span>
                  </div>
                </div>
              </div>

              {/* Checkbox badge */}
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  border: isTaken ? 'none' : '1px solid var(--sep)',
                  background: isTaken ? 'var(--green)' : 'var(--surface)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                  flexShrink: 0,
                }}
              >
                {isTaken && <Icon name="check" />}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
