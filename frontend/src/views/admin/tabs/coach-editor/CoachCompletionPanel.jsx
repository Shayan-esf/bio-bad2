import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { COACH_EDITOR_TABS, completionMessage } from './coach-profile-completion.js'

const tabLabel = id => COACH_EDITOR_TABS.find(tab => tab.id === id)?.label || ''

export function CompletionRing({ percent, size = 58 }) {
  const stroke = 6
  const radius = (size - stroke) / 2
  const circumference = 2 * Math.PI * radius
  const offset = circumference - (Math.max(0, Math.min(100, percent)) / 100) * circumference
  const tone = percent >= 100 ? 'var(--green)' : 'var(--acc)'
  return (
    <div style={{ position: 'relative', width: size, height: size, flexShrink: 0 }}>
      <svg width={size} height={size} style={{ transform: 'rotate(-90deg)', display: 'block' }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          className="ce-ring-track"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          strokeWidth={stroke}
          stroke={tone}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="ce-ring-value"
        />
      </svg>
      <span
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: size >= 54 ? 13 : 11,
          fontWeight: 900,
          color: 'var(--label)',
        }}
      >
        {toPersianDigits(percent)}٪
      </span>
    </div>
  )
}

export default function CoachCompletionPanel({ completion, onJump }) {
  const message = completionMessage(completion.percent)
  const missing = [...completion.missing].sort((a, b) => b.weight - a.weight)

  return (
    <aside className="ce-aside">
      <div className="ce-card" style={{ padding: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <CompletionRing percent={completion.percent} size={64} />
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 13, fontWeight: 900, color: message.tone }}>{message.title}</div>
            <div style={{ fontSize: 10.5, color: 'var(--label-3)', marginTop: 4, lineHeight: 1.8 }}>
              {toPersianDigits(completion.doneCount)} از {toPersianDigits(completion.totalCount)} بخش تکمیل شده
            </div>
          </div>
        </div>

        <p style={{ margin: '12px 0 0', fontSize: 11.5, color: 'var(--label-2)', lineHeight: 1.9 }}>
          {message.text}
        </p>
      </div>

      <div className="ce-card" style={{ padding: 14 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
          <div style={{ fontSize: 12, fontWeight: 900, color: 'var(--label)' }}>
            {missing.length ? 'برای رسیدن به ۱۰۰٪' : 'همه بخش‌ها تکمیل است'}
          </div>
          {missing.length > 0 && (
            <span
              style={{
                fontSize: 10,
                fontWeight: 800,
                padding: '2px 8px',
                borderRadius: 999,
                background: 'color-mix(in srgb, var(--amber) 14%, transparent)',
                color: 'var(--amber)',
              }}
            >
              {toPersianDigits(missing.length)} مورد
            </span>
          )}
        </div>

        {missing.length === 0 ? (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'color-mix(in srgb, var(--green) 10%, transparent)',
              color: 'var(--green)',
              fontSize: 11.5,
              fontWeight: 800,
            }}
          >
            <Icon name="checkCircle" size={16} />
            <span>پروفایل آماده نمایش ویژه است</span>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {missing.map(item => (
              <button
                key={item.id}
                type="button"
                onClick={() => onJump?.(item)}
                className="ce-completion-item"
                title={item.hint || item.label}
              >
                <span
                  className="ce-completion-check"
                  style={{
                    background: 'color-mix(in srgb, var(--amber) 16%, transparent)',
                    color: 'var(--amber)',
                  }}
                >
                  <Icon name="plus" size={10} />
                </span>
                <span style={{ flex: 1, minWidth: 0 }}>
                  <span style={{ display: 'block', fontWeight: 700, color: 'var(--label)' }}>{item.label}</span>
                  <span style={{ display: 'block', fontSize: 10, color: 'var(--label-3)', marginTop: 2 }}>
                    {tabLabel(item.tab)}
                  </span>
                </span>
                <span
                  style={{
                    fontSize: 9.5,
                    fontWeight: 800,
                    color: 'var(--label-3)',
                    flexShrink: 0,
                    marginTop: 2,
                  }}
                >
                  +{toPersianDigits(item.weight)}٪
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      <div
        className="ce-card"
        style={{
          padding: 14,
          display: 'flex',
          alignItems: 'flex-start',
          gap: 10,
          background: 'color-mix(in srgb, var(--acc) 5%, var(--surface))',
          borderColor: 'color-mix(in srgb, var(--acc) 18%, var(--sep))',
        }}
      >
        <span style={{ color: 'var(--acc)', flexShrink: 0, marginTop: 1 }}>
          <Icon name="sparkles" size={16} />
        </span>
        <p style={{ margin: 0, fontSize: 10.8, color: 'var(--label-2)', lineHeight: 1.9 }}>
          پروفایل کامل، شانس دیده‌شدن در فهرست مربیان ویژه را بالا می‌برد؛ همان بخشی که ورزشکاران هنگام انتخاب مربی
          بیشترین زمان را در آن می‌گذرانند.
        </p>
      </div>
    </aside>
  )
}
