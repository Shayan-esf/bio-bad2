import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  DEFAULT_CAFFEINE_SETTINGS,
  calcCaffeineCutoff,
  formatTime24,
} from '../../../../lib/caffeine/caffeine.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import CaffeineTimePicker24 from './CaffeineTimePicker24.jsx'

export default function CaffeineSettingsSheet({
  isOpen,
  onClose,
  onSave,
  settings = DEFAULT_CAFFEINE_SETTINGS,
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const [bedtimeStr, setBedtimeStr] = useState(() => {
    const min = settings.bedtime ?? DEFAULT_CAFFEINE_SETTINGS.bedtime
    const h = String(Math.floor(min / 60)).padStart(2, '0')
    const m = String(min % 60).padStart(2, '0')
    return `${h}:${m}`
  })

  const [wakeTimeStr, setWakeTimeStr] = useState(() => {
    const min = settings.wakeTime ?? DEFAULT_CAFFEINE_SETTINGS.wakeTime
    const h = String(Math.floor(min / 60)).padStart(2, '0')
    const m = String(min % 60).padStart(2, '0')
    return `${h}:${m}`
  })

  const [bufferHours, setBufferHours] = useState(
    settings.bufferHours ?? DEFAULT_CAFFEINE_SETTINGS.bufferHours
  )
  const [halfLifeHours, setHalfLifeHours] = useState(
    settings.halfLifeHours ?? DEFAULT_CAFFEINE_SETTINGS.halfLifeHours
  )
  const [dailyGoal, setDailyGoal] = useState(
    settings.dailyGoal ?? DEFAULT_CAFFEINE_SETTINGS.dailyGoal
  )
  const [preWorkoutTarget, setPreWorkoutTarget] = useState(
    settings.preWorkoutTarget ?? DEFAULT_CAFFEINE_SETTINGS.preWorkoutTarget
  )

  const liveCutoff = useMemo(() => {
    const [bh, bm] = bedtimeStr.split(':').map(Number)
    const bedMin = (bh || 23) * 60 + (bm || 30)
    const tempSettings = {
      bedtime: bedMin,
      wakeTime: 7 * 60,
      bufferHours: Number(bufferHours),
    }
    const today = new Date()
    return calcCaffeineCutoff(today, tempSettings)
  }, [bedtimeStr, bufferHours])

  if (!isOpen) return null

  const handleSave = () => {
    const [bh, bm] = bedtimeStr.split(':').map(Number)
    const [wh, wm] = wakeTimeStr.split(':').map(Number)

    const nextSettings = {
      ...settings,
      bedtime: (bh || 23) * 60 + (bm || 30),
      wakeTime: (wh || 7) * 60 + (wm || 0),
      bufferHours: Number(bufferHours),
      halfLifeHours: Number(halfLifeHours),
      dailyGoal: Number(dailyGoal),
      preWorkoutTarget: Number(preWorkoutTarget),
    }

    onSave(nextSettings)
    onClose()
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={onClose}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%',
          maxWidth: 480,
          maxHeight: '90vh',
          background: 'var(--surface, #ffffff)',
          border: '1px solid var(--sep)',
          borderTopLeftRadius: 26,
          borderTopRightRadius: 26,
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.45)',
          overflowY: 'auto',
          padding: '16px 20px 24px',
          direction: isFa ? 'rtl' : 'ltr',
        }}
      >
        {/* Handle */}
        <div
          style={{
            width: 36,
            height: 4,
            background: 'var(--sep)',
            borderRadius: 99,
            margin: '0 auto 12px',
          }}
        />

        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CardIcon name="gear" tone="coffee" size="md" />
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
                {isFa ? 'تنظیمات پنجره و پاکسازی کافئین' : 'Caffeine & Sleep Settings'}
              </h3>
              <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                {isFa ? 'ساعت خواب، فاصلهٔ ایمن و متابولیسم شخصی' : 'Bedtime, cutoff buffer and metabolism'}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="iconbtn"
            style={{ width: 32, height: 32 }}
          >
            <Icon name="xmark" />
          </button>
        </div>

        {/* Live Cutoff Highlight */}
        <div
          style={{
            padding: '12px 14px',
            borderRadius: 14,
            background: 'rgba(167, 116, 80, 0.12)',
            border: '1px solid rgba(167, 116, 80, 0.25)',
            marginBottom: 16,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: 12, fontWeight: 700, color: '#A77450' }}>
              {isFa ? 'پایان پنجرهٔ مجاز مصرف امروز:' : 'Today Cutoff Time:'}
            </div>
            <div className="muted small" style={{ fontSize: 10.5, marginTop: 2 }}>
              {isFa ? `${toPersianDigits(bufferHours)} ساعت پیش از خواب هدف` : `${bufferHours} hours prior to bedtime`}
            </div>
          </div>
          <div style={{ fontSize: 20, fontWeight: 800, color: '#A77450' }}>
            {formatTime24(liveCutoff, isFa)}
          </div>
        </div>

        {/* Sleep & Wake Times */}
        <div style={{ marginBottom: 16 }}>
          <CaffeineTimePicker24
            value={bedtimeStr}
            onChange={setBedtimeStr}
            label={isFa ? 'ساعت خواب هدف' : 'Target Bedtime'}
          />
          <CaffeineTimePicker24
            value={wakeTimeStr}
            onChange={setWakeTimeStr}
            label={isFa ? 'ساعت بیداری' : 'Wakeup Time'}
          />
        </div>

        {/* Cutoff Buffer Slider */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)' }}>
              {isFa ? 'فاصلهٔ ایمن تا خواب (ساعت)' : 'Cutoff Buffer Before Sleep'}
            </label>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#A77450' }}>
              {toPersianDigits(bufferHours)} {isFa ? 'ساعت' : 'hours'}
            </span>
          </div>
          <input
            type="range"
            min="6"
            max="12"
            step="1"
            value={bufferHours}
            onChange={e => setBufferHours(Number(e.target.value))}
            style={{ width: '100%', accentColor: '#A77450' }}
          />
          <div className="muted small" style={{ fontSize: 10, marginTop: 4 }}>
            {isFa
              ? 'پیشنهاد بالینی: ۸ تا ۱۰ ساعت پیش از خواب برای عدم تأثیر روی مراحل REM'
              : 'Clinical guideline: 8-10 hours buffer preserves slow-wave and REM sleep.'}
          </div>
        </div>

        {/* Half-Life Selector */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)' }}>
              {isFa ? 'نیمه‌عمر تجزیهٔ کافئین (CDC Reference)' : 'Caffeine Half-life'}
            </label>
            <span style={{ fontSize: 12, fontWeight: 800, color: '#A77450' }}>
              {toPersianDigits(halfLifeHours)} {isFa ? 'ساعت' : 'hours'}
            </span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
            {[
              { val: 4.5, labelFa: 'سریع (۴٫۵h)', labelEn: 'Fast' },
              { val: 5.5, labelFa: 'استاندارد (۵٫۵h)', labelEn: 'Standard' },
              { val: 7.0, labelFa: 'کند (۷h)', labelEn: 'Slow' },
            ].map(m => {
              const active = halfLifeHours === m.val
              return (
                <button
                  key={m.val}
                  type="button"
                  onClick={() => setHalfLifeHours(m.val)}
                  style={{
                    padding: '8px 4px',
                    borderRadius: 10,
                    border: active ? '1.5px solid #A77450' : '1px solid var(--sep)',
                    background: active ? 'rgba(167, 116, 80, 0.12)' : 'var(--surface-2)',
                    color: active ? '#A77450' : 'var(--label-2)',
                    fontWeight: active ? 800 : 500,
                    fontSize: 11,
                    cursor: 'pointer',
                  }}
                >
                  {isFa ? m.labelFa : m.labelEn}
                </button>
              )
            })}
          </div>
        </div>

        {/* Daily Target & Pre-Workout Target Row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
              {isFa ? 'سقف هدف روزانه (mg)' : 'Daily Target Cap (mg)'}
            </label>
            <input
              type="number"
              min="50"
              max="600"
              step="25"
              value={dailyGoal}
              onChange={e => setDailyGoal(Math.max(50, Number(e.target.value)))}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontSize: 14,
                fontWeight: 700,
                outline: 'none',
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
              {isFa ? 'دوز مکمل قبل تمرین' : 'Pre-Workout Booster (mg)'}
            </label>
            <input
              type="number"
              min="50"
              max="400"
              step="25"
              value={preWorkoutTarget}
              onChange={e => setPreWorkoutTarget(Math.max(50, Number(e.target.value)))}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontSize: 14,
                fontWeight: 700,
                outline: 'none',
              }}
            />
          </div>
        </div>

        {/* Save Button */}
        <button
          type="button"
          onClick={handleSave}
          style={{
            width: '100%',
            padding: '12px 16px',
            background: '#A77450',
            color: '#ffffff',
            borderRadius: 14,
            border: 'none',
            fontSize: 14,
            fontWeight: 800,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            boxShadow: '0 4px 14px rgba(167, 116, 80, 0.35)',
          }}
        >
          <Icon name="check" style={{ fontSize: 18 }} />
          <span>{isFa ? 'ذخیره تنظیمات کافئین' : 'Save Settings'}</span>
        </button>
      </div>
    </div>
  )
}
