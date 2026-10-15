import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function CaffeineTimePicker24({
  value = '12:00', // "HH:mm" in 24h format
  onChange,
  label = '',
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [isOpen, setIsOpen] = useState(false)

  const [hours, minutes] = useMemo(() => {
    const parts = (value || '12:00').split(':').map(Number)
    const h = Number.isFinite(parts[0]) ? Math.max(0, Math.min(23, parts[0])) : 12
    const m = Number.isFinite(parts[1]) ? Math.max(0, Math.min(59, parts[1])) : 0
    return [h, m]
  }, [value])

  const setTime = (newH, newM) => {
    const clampedH = Math.max(0, Math.min(23, newH))
    const clampedM = Math.max(0, Math.min(59, newM))
    const str = `${String(clampedH).padStart(2, '0')}:${String(clampedM).padStart(2, '0')}`
    onChange(str)
  }

  // Quick preset: set to relative offset from current real-world time
  const handleRelativePreset = (minutesAgo = 0) => {
    const d = new Date()
    d.setMinutes(d.getMinutes() - minutesAgo)
    setTime(d.getHours(), d.getMinutes())
  }

  // Time of day label in Persian
  const timeOfDayPeriod = useMemo(() => {
    if (hours >= 5 && hours < 12) return isFa ? 'صبح' : 'Morning'
    if (hours >= 12 && hours < 15) return isFa ? 'ظهر' : 'Noon'
    if (hours >= 15 && hours < 19) return isFa ? 'عصر' : 'Afternoon'
    if (hours >= 19 && hours < 24) return isFa ? 'شب' : 'Evening'
    return isFa ? 'بامداد' : 'Night'
  }, [hours, isFa])

  const displayTime = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`

  return (
    <div style={{ marginBottom: 14 }}>
      {label && (
        <label
          style={{
            fontSize: 11.5,
            fontWeight: 700,
            color: 'var(--label-2)',
            marginBottom: 6,
            display: 'block',
          }}
        >
          {label}
        </label>
      )}

      {/* Main Expandable Trigger Button */}
      <div
        onClick={() => setIsOpen(!isOpen)}
        style={{
          width: '100%',
          padding: '11px 14px',
          borderRadius: 14,
          border: isOpen ? '1.5px solid #A77450' : '1px solid var(--sep)',
          background: 'var(--surface-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          boxShadow: isOpen ? '0 0 0 3px rgba(167, 116, 80, 0.12)' : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: 10,
              background: 'rgba(167, 116, 80, 0.12)',
              color: '#A77450',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="clock" style={{ fontSize: 16 }} />
          </div>
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
              <span
                style={{
                  fontSize: 18,
                  fontWeight: 900,
                  color: 'var(--label)',
                  letterSpacing: '0.02em',
                  fontVariantNumeric: 'tabular-nums',
                }}
              >
                {toPersianDigits(displayTime)}
              </span>
              <span
                style={{
                  fontSize: 11,
                  fontWeight: 700,
                  color: '#A77450',
                  padding: '1px 6px',
                  borderRadius: 6,
                  background: 'rgba(167, 116, 80, 0.1)',
                }}
              >
                {timeOfDayPeriod}
              </span>
              <span style={{ fontSize: 10, color: 'var(--label-3)' }}>
                {isFa ? '(۲۴ ساعته)' : '(24-Hour)'}
              </span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--label-2)' }}>
          <span style={{ fontSize: 11, fontWeight: 600 }}>
            {isOpen ? (isFa ? 'بستن' : 'Close') : (isFa ? 'تغییر ساعت' : 'Change')}
          </span>
          <Icon
            name={isOpen ? 'chevronUp' : 'chevronDown'}
            style={{ fontSize: 14, color: '#A77450' }}
          />
        </div>
      </div>

      {/* Dedicated 24H Picker Panel */}
      {isOpen && (
        <div
          style={{
            marginTop: 8,
            padding: '14px',
            borderRadius: 16,
            background: 'var(--surface-3)',
            border: '1px solid var(--sep)',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          {/* Quick Relative Chips */}
          <div style={{ marginBottom: 14 }}>
            <div className="muted small" style={{ fontSize: 10.5, marginBottom: 6 }}>
              {isFa ? 'زمان‌های سریع:' : 'Quick Presets:'}
            </div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleRelativePreset(0)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-1)',
                  fontSize: 11,
                  fontWeight: 700,
                  color: 'var(--label)',
                  cursor: 'pointer',
                }}
              >
                {isFa ? 'همین الان' : 'Right Now'}
              </button>
              <button
                type="button"
                onClick={() => handleRelativePreset(15)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-1)',
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--label)',
                  cursor: 'pointer',
                }}
              >
                {isFa ? '۱۵ دقیقه پیش' : '15m ago'}
              </button>
              <button
                type="button"
                onClick={() => handleRelativePreset(30)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-1)',
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--label)',
                  cursor: 'pointer',
                }}
              >
                {isFa ? '۳۰ دقیقه پیش' : '30m ago'}
              </button>
              <button
                type="button"
                onClick={() => handleRelativePreset(60)}
                style={{
                  padding: '5px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-1)',
                  fontSize: 11,
                  fontWeight: 600,
                  color: 'var(--label)',
                  cursor: 'pointer',
                }}
              >
                {isFa ? '۱ ساعت پیش' : '1h ago'}
              </button>
            </div>
          </div>

          {/* Dedicated 24-Hour Stepper Columns */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 20px 1fr',
              alignItems: 'center',
              gap: 8,
              background: 'var(--surface-1)',
              padding: '12px 14px',
              borderRadius: 14,
              border: '1px solid var(--sep)',
              marginBottom: 12,
            }}
          >
            {/* Hour Stepper (00 - 23) */}
            <div style={{ textAlign: 'center' }}>
              <div className="muted small" style={{ fontSize: 10, marginBottom: 4 }}>
                {isFa ? 'ساعت (۰ تا ۲۳)' : 'Hour (00-23)'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => setTime(hours === 0 ? 23 : hours - 1, minutes)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: 'var(--label)',
                  }}
                >
                  -
                </button>
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: '#A77450',
                    minWidth: 44,
                    display: 'inline-block',
                    textAlign: 'center',
                  }}
                >
                  {toPersianDigits(String(hours).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => setTime(hours === 23 ? 0 : hours + 1, minutes)}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: 'var(--label)',
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Colon Divider */}
            <div style={{ textAlign: 'center', fontSize: 24, fontWeight: 900, color: '#A77450' }}>
              :
            </div>

            {/* Minute Stepper (00 - 59) */}
            <div style={{ textAlign: 'center' }}>
              <div className="muted small" style={{ fontSize: 10, marginBottom: 4 }}>
                {isFa ? 'دقیقه (گام ۵ دقیقه)' : 'Minute (00-59)'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                <button
                  type="button"
                  onClick={() => {
                    const rounded = Math.floor(minutes / 5) * 5
                    setTime(hours, rounded <= 0 ? 55 : rounded - 5)
                  }}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: 'var(--label)',
                  }}
                >
                  -
                </button>
                <span
                  style={{
                    fontSize: 24,
                    fontWeight: 900,
                    color: '#A77450',
                    minWidth: 44,
                    display: 'inline-block',
                    textAlign: 'center',
                  }}
                >
                  {toPersianDigits(String(minutes).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const rounded = Math.floor(minutes / 5) * 5
                    setTime(hours, rounded >= 55 ? 0 : rounded + 5)
                  }}
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 8,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 16,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: 'var(--label)',
                  }}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Quick Minute Jumps */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 6, marginBottom: 12 }}>
            {[0, 15, 30, 45].map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setTime(hours, m)}
                style={{
                  padding: '4px 10px',
                  borderRadius: 8,
                  border: minutes === m ? '1.5px solid #A77450' : '1px solid var(--sep)',
                  background: minutes === m ? 'rgba(167, 116, 80, 0.15)' : 'var(--surface-2)',
                  color: minutes === m ? '#A77450' : 'var(--label)',
                  fontSize: 11,
                  fontWeight: minutes === m ? 800 : 600,
                  cursor: 'pointer',
                }}
              >
                :{toPersianDigits(String(m).padStart(2, '0'))}
              </button>
            ))}
          </div>

          {/* Confirm Button */}
          <button
            type="button"
            onClick={() => setIsOpen(false)}
            style={{
              width: '100%',
              padding: '9px',
              borderRadius: 10,
              background: '#A77450',
              color: '#fff',
              border: 'none',
              fontSize: 12,
              fontWeight: 800,
              cursor: 'pointer',
            }}
          >
            {isFa ? `تأیید ساعت ${toPersianDigits(displayTime)}` : `Confirm ${displayTime}`}
          </button>
        </div>
      )}
    </div>
  )
}
