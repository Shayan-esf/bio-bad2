import { useState, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import {
  DEFAULT_CAFFEINE_DRINKS,
  DEFAULT_CAFFEINE_SETTINGS,
  calcDrinkBedtimeImpact,
  formatTime24,
} from '../../../../lib/caffeine/caffeine.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import CaffeineTimePicker24 from './CaffeineTimePicker24.jsx'

export default function CaffeineLogSheet({
  isOpen,
  onClose,
  onSave,
  initialEntry = null,
  dayDate = new Date(),
  settings = DEFAULT_CAFFEINE_SETTINGS,
  existingEntries = [],
}) {
  const isFa = baseLang(getLang()) === 'fa'

  const [selectedDrinkId, setSelectedDrinkId] = useState(
    initialEntry?.drinkId || 'espresso'
  )
  const [customName, setCustomName] = useState(initialEntry?.name || '')
  const [mgPerServing, setMgPerServing] = useState(
    initialEntry?.mgPerServing ||
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === 'espresso')?.mg ||
      60
  )
  const [servings, setServings] = useState(initialEntry?.servings || 1)
  const [note, setNote] = useState(initialEntry?.note || '')
  const [timeStr, setTimeStr] = useState(() => {
    const d = initialEntry?.at ? new Date(initialEntry.at) : new Date()
    const h = String(d.getHours()).padStart(2, '0')
    const m = String(d.getMinutes()).padStart(2, '0')
    return `${h}:${m}`
  })

  const currentDrink = useMemo(() => {
    return (
      DEFAULT_CAFFEINE_DRINKS.find(d => d.id === selectedDrinkId) ||
      DEFAULT_CAFFEINE_DRINKS[0]
    )
  }, [selectedDrinkId])

  const totalDose = Math.round(Number(mgPerServing || 0) * Number(servings || 1))

  // Live bedtime impact calculation for this dose
  const entryDate = useMemo(() => {
    const [h, m] = timeStr.split(':').map(Number)
    const d = new Date(dayDate)
    d.setHours(h || 12, m || 0, 0, 0)
    return d
  }, [dayDate, timeStr])

  const impact = useMemo(() => {
    return calcDrinkBedtimeImpact(
      totalDose,
      entryDate,
      dayDate,
      settings,
      existingEntries
    )
  }, [totalDose, entryDate, dayDate, settings, existingEntries])

  if (!isOpen) return null

  const handleSelectDrink = drink => {
    setSelectedDrinkId(drink.id)
    setMgPerServing(drink.mg)
    if (drink.id === 'custom') {
      setCustomName('')
    } else {
      setCustomName(drink.name)
    }
  }

  const handleFormSubmit = e => {
    e.preventDefault()
    if (totalDose <= 0) return

    onSave({
      id: initialEntry?.id,
      drinkId: selectedDrinkId,
      name:
        selectedDrinkId === 'custom' && customName.trim()
          ? customName.trim()
          : currentDrink.name,
      kind: currentDrink.kind,
      serving: currentDrink.serving,
      mgPerServing: Number(mgPerServing),
      servings: Number(servings),
      mg: totalDose,
      at: entryDate.toISOString(),
      note: note.trim(),
    })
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
        {/* Handle Bar */}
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
            <CardIcon name="coffee" tone="coffee" size="md" />
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
                {initialEntry
                  ? (isFa ? 'ویرایش مصرف کافئین' : 'Edit Caffeine Log')
                  : (isFa ? 'چه نوشیدنی مصرف کردی؟' : 'Log Caffeine Intake')}
              </h3>
              <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                {isFa ? 'انتخاب نوشیدنی یا مکمل ورزشی' : 'Select drink or athletic booster'}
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

        <form onSubmit={handleFormSubmit}>
          {/* Preset Drink Chips */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 8, display: 'block' }}>
              {isFa ? 'نوشیدنی‌های متداول' : 'Popular Drinks & Supplements'}
            </label>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
                gap: 8,
              }}
            >
              {DEFAULT_CAFFEINE_DRINKS.map(drink => {
                const active = drink.id === selectedDrinkId
                const isPreWorkout = drink.kind === 'pre_workout'
                return (
                  <button
                    key={drink.id}
                    type="button"
                    onClick={() => handleSelectDrink(drink)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: 12,
                      border: active
                        ? '1.5px solid #A77450'
                        : '1px solid var(--sep)',
                      background: active
                        ? 'rgba(167, 116, 80, 0.12)'
                        : isPreWorkout
                          ? 'rgba(217, 119, 6, 0.05)'
                          : 'var(--surface-2)',
                      textAlign: 'right',
                      cursor: 'pointer',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 2,
                      transition: 'all 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '100%' }}>
                      <span
                        style={{
                          fontSize: 12,
                          fontWeight: active ? 800 : 600,
                          color: active ? '#A77450' : 'var(--label)',
                        }}
                      >
                        {drink.name}
                      </span>
                      <Icon
                        name={isPreWorkout ? 'dumbbell' : drink.kind === 'tea' ? 'cup' : 'coffee'}
                        style={{ fontSize: 14, color: active ? '#A77450' : 'var(--label-3)' }}
                      />
                    </div>
                    <span style={{ fontSize: 10, color: 'var(--label-2)' }}>
                      {toPersianDigits(drink.mg)} mg · {drink.serving}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Custom Name if Custom */}
          {selectedDrinkId === 'custom' && (
            <div style={{ marginBottom: 14 }}>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
                {isFa ? 'نام نوشیدنی یا مکمل' : 'Item Name'}
              </label>
              <input
                type="text"
                value={customName}
                onChange={e => setCustomName(e.target.value)}
                placeholder={isFa ? 'مثال: قرص کافئین ۲۰۰ یا نوشابه زیرو' : 'e.g. Caffeine pill 200mg'}
                style={{
                  width: '100%',
                  padding: '10px 12px',
                  borderRadius: 12,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  color: 'var(--label)',
                  fontSize: 13,
                  outline: 'none',
                }}
              />
            </div>
          )}

          {/* Dosage & Servings Row */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 14 }}>
            {/* Milligrams per serving */}
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
                {isFa ? 'میزان کافئین هر وعده (mg)' : 'Caffeine per Serving (mg)'}
              </label>
              <input
                type="number"
                min="0"
                max="1000"
                value={mgPerServing}
                onChange={e => setMgPerServing(Math.max(0, Number(e.target.value)))}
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

            {/* Servings Stepper */}
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
                {isFa ? 'تعداد وعده / شات' : 'Servings / Shots'}
              </label>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  background: 'var(--surface-2)',
                  border: '1px solid var(--sep)',
                  borderRadius: 12,
                  height: 42,
                }}
              >
                <button
                  type="button"
                  onClick={() => setServings(Math.max(0.5, servings - 0.5))}
                  style={{
                    width: 36,
                    height: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--label)',
                    fontSize: 18,
                    cursor: 'pointer',
                  }}
                >
                  -
                </button>
                <div style={{ flex: 1, textAlign: 'center', fontWeight: 800, fontSize: 14 }}>
                  {toPersianDigits(servings)}
                </div>
                <button
                  type="button"
                  onClick={() => setServings(servings + 0.5)}
                  style={{
                    width: 36,
                    height: '100%',
                    background: 'transparent',
                    border: 'none',
                    color: 'var(--label)',
                    fontSize: 18,
                    cursor: 'pointer',
                  }}
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Dedicated 24-Hour Time Picker */}
          <CaffeineTimePicker24
            value={timeStr}
            onChange={setTimeStr}
            label={isFa ? 'زمان مصرف' : 'Consumption Time'}
          />

          {/* Notes */}
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6, display: 'block' }}>
              {isFa ? 'یادداشت (اختیاری)' : 'Notes (Optional)'}
            </label>
            <input
              type="text"
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={isFa ? 'مثال: قبل از جلسه تمرین پا' : 'e.g. 45 min before squat workout'}
              style={{
                width: '100%',
                padding: '10px 12px',
                borderRadius: 12,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                color: 'var(--label)',
                fontSize: 13,
                outline: 'none',
              }}
            />
          </div>

          {/* Live Bedtime Impact Capsule */}
          <div
            style={{
              padding: '10px 14px',
              borderRadius: 12,
              background: impact.isSafe ? 'rgba(16, 185, 129, 0.08)' : 'rgba(245, 158, 11, 0.08)',
              border: `1px solid ${impact.isSafe ? '#059669' : '#d97706'}33`,
              marginBottom: 18,
              fontSize: 12,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
            }}
          >
            <Icon
              name={impact.isSafe ? 'target' : 'flame'}
              style={{ fontSize: 18, color: impact.isSafe ? '#059669' : '#d97706', flexShrink: 0 }}
            />
            <div style={{ color: 'var(--label)', lineHeight: 1.5 }}>
              {isFa
                ? `کل دوز: ${toPersianDigits(totalDose)} mg · در زمان خواب حدود ${toPersianDigits(impact.totalAtBed)} mg باقی می‌ماند (${impact.isSafe ? 'خواب ایمن' : 'تأخیر در خواب'}).`
                : `Total ${totalDose}mg · ~${impact.totalAtBed}mg at bedtime (${impact.isSafe ? 'Sleep Safe' : 'Sleep Delayed'}).`}
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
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
            <span>
              {initialEntry
                ? (isFa ? 'به‌روزرسانی ثبت' : 'Update Log')
                : (isFa ? `ثبت ${toPersianDigits(totalDose)} میلی‌گرم کافئین` : `Log ${totalDose}mg Caffeine`)}
            </span>
          </button>
        </form>
      </div>
    </div>
  )
}
