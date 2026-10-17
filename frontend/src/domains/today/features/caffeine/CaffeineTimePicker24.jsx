import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function CaffeineTimePicker24({
  value = '12:00', // "HH:mm" in 24h format
  onChange,
  label = '',
  isOpen: controlledIsOpen,
  onToggle,
  themeColor = '#A77450',
  compact = false,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [internalIsOpen, setInternalIsOpen] = useState(false)
  const isControlled = typeof controlledIsOpen === 'boolean'
  const isOpen = isControlled ? controlledIsOpen : internalIsOpen

  const handleToggle = () => {
    if (onToggle) {
      onToggle(!isOpen)
    } else {
      setInternalIsOpen(!isOpen)
    }
  }

  const handleClose = () => {
    if (onToggle) {
      onToggle(false)
    } else {
      setInternalIsOpen(false)
    }
  }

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
        onClick={handleToggle}
        style={{
          width: '100%',
          padding: compact ? '9px 11px' : '11px 14px',
          borderRadius: 14,
          border: isOpen ? `1.5px solid ${themeColor}` : '1px solid var(--sep)',
          background: 'var(--surface-2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          cursor: 'pointer',
          transition: 'all 0.15s ease',
          boxShadow: isOpen ? `0 0 0 3px ${themeColor}1f` : 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: compact ? 7 : 10, minWidth: 0, overflow: 'hidden' }}>
          <div
            style={{
              width: compact ? 28 : 32,
              height: compact ? 28 : 32,
              borderRadius: 10,
              background: `${themeColor}1f`,
              color: themeColor,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Icon name="clock" style={{ fontSize: compact ? 14 : 16 }} />
          </div>
          <div style={{ minWidth: 0 }}>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 5, flexWrap: 'nowrap' }}>
              <span
                style={{
                  fontSize: compact ? 16 : 18,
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
                  fontSize: compact ? 9.5 : 11,
                  fontWeight: 700,
                  color: themeColor,
                  padding: '1px 5px',
                  borderRadius: 6,
                  background: `${themeColor}18`,
                  whiteSpace: 'nowrap',
                }}
              >
                {timeOfDayPeriod}
              </span>
              {!compact && (
                <span style={{ fontSize: 10, color: 'var(--label-3)', whiteSpace: 'nowrap' }}>
                  {isFa ? '(۲۴ ساعته)' : '(24-Hour)'}
                </span>
              )}
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--label-2)', flexShrink: 0 }}>
          <span style={{ fontSize: compact ? 10 : 11, fontWeight: 600 }}>
            {isOpen ? (isFa ? 'بستن' : 'Close') : (isFa ? 'تغییر' : 'Change')}
          </span>
          <Icon
            name={isOpen ? 'chevronUp' : 'chevronDown'}
            style={{ fontSize: 13, color: themeColor }}
          />
        </div>
      </div>

      {/* Dedicated 24H Picker Panel */}
      {isOpen && (
        <div
          style={{
            marginTop: 8,
            padding: compact ? '10px' : '14px',
            borderRadius: 16,
            background: 'var(--surface-3)',
            border: '1px solid var(--sep)',
            animation: 'fadeIn 0.2s ease',
          }}
        >
          {/* Quick Relative Chips */}
          <div style={{ marginBottom: 12 }}>
            <div className="muted small" style={{ fontSize: 10, marginBottom: 5 }}>
              {isFa ? 'زمان‌های سریع:' : 'Quick Presets:'}
            </div>
            <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
              <button
                type="button"
                onClick={() => handleRelativePreset(0)}
                style={{
                  padding: '4px 8px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-1)',
                  fontSize: 10.5,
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
                  padding: '4px 8px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-1)',
                  fontSize: 10.5,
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
                  padding: '4px 8px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-1)',
                  fontSize: 10.5,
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
                  padding: '4px 8px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-1)',
                  fontSize: 10.5,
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
              gridTemplateColumns: '1fr auto 1fr',
              alignItems: 'center',
              gap: 4,
              background: 'var(--surface-1)',
              padding: compact ? '8px 6px' : '12px 14px',
              borderRadius: 14,
              border: '1px solid var(--sep)',
              marginBottom: 10,
            }}
          >
            {/* Hour Stepper (00 - 23) */}
            <div style={{ textAlign: 'center', minWidth: 0 }}>
              <div className="muted small" style={{ fontSize: 9.5, marginBottom: 3, whiteSpace: 'nowrap' }}>
                {isFa ? 'ساعت' : 'Hour'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <button
                  type="button"
                  onClick={() => setTime(hours === 0 ? 23 : hours - 1, minutes)}
                  style={{
                    width: compact ? 26 : 30,
                    height: compact ? 26 : 30,
                    borderRadius: 7,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: 'var(--label)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                  }}
                >
                  -
                </button>
                <span
                  style={{
                    fontSize: compact ? 18 : 22,
                    fontWeight: 900,
                    color: themeColor,
                    minWidth: compact ? 28 : 36,
                    display: 'inline-block',
                    textAlign: 'center',
                    fontVariantNumeric: 'tabular-nums',
                  }}
                >
                  {toPersianDigits(String(hours).padStart(2, '0'))}
                </span>
                <button
                  type="button"
                  onClick={() => setTime(hours === 23 ? 0 : hours + 1, minutes)}
                  style={{
                    width: compact ? 26 : 30,
                    height: compact ? 26 : 30,
                    borderRadius: 7,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: 'var(--label)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                  }}
                >
                  +
                </button>
              </div>
            </div>

            {/* Colon Divider */}
            <div style={{ textAlign: 'center', fontSize: compact ? 18 : 22, fontWeight: 900, color: themeColor, padding: '0 2px' }}>
              :
            </div>

            {/* Minute Stepper (00 - 59) */}
            <div style={{ textAlign: 'center', minWidth: 0 }}>
              <div className="muted small" style={{ fontSize: 9.5, marginBottom: 3, whiteSpace: 'nowrap' }}>
                {isFa ? 'دقیقه' : 'Min'}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
                <button
                  type="button"
                  onClick={() => {
                    const rounded = Math.floor(minutes / 5) * 5
                    setTime(hours, rounded <= 0 ? 55 : rounded - 5)
                  }}
                  style={{
                    width: compact ? 26 : 30,
                    height: compact ? 26 : 30,
                    borderRadius: 7,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: 'var(--label)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                  }}
                >
                  -
                </button>
                <span
                  style={{
                    fontSize: compact ? 18 : 22,
                    fontWeight: 900,
                    color: themeColor,
                    minWidth: compact ? 28 : 36,
                    display: 'inline-block',
                    textAlign: 'center',
                    fontVariantNumeric: 'tabular-nums',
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
                    width: compact ? 26 : 30,
                    height: compact ? 26 : 30,
                    borderRadius: 7,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 14,
                    fontWeight: 700,
                    cursor: 'pointer',
                    color: 'var(--label)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: 0,
                  }}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Quick Minute Jumps */}
          <div style={{ display: 'flex', justifyContent: 'center', gap: 4, marginBottom: 10, flexWrap: 'wrap' }}>
            {[0, 15, 30, 45].map(m => (
              <button
                key={m}
                type="button"
                onClick={() => setTime(hours, m)}
                style={{
                  padding: '3px 8px',
                  borderRadius: 7,
                  border: minutes === m ? `1.5px solid ${themeColor}` : '1px solid var(--sep)',
                  background: minutes === m ? `${themeColor}22` : 'var(--surface-2)',
                  color: minutes === m ? themeColor : 'var(--label)',
                  fontSize: 10.5,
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
            onClick={handleClose}
            style={{
              width: '100%',
              padding: '8px',
              borderRadius: 10,
              background: themeColor,
              color: '#fff',
              border: 'none',
              fontSize: 11.5,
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
