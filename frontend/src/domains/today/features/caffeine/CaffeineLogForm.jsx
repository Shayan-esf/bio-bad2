import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CaffeineTimePicker24 from './CaffeineTimePicker24.jsx'
import CaffeineDrinkPicker from './CaffeineDrinkPicker.jsx'
import CaffeineAmountFields from './CaffeineAmountFields.jsx'
import CaffeineBedtimeImpact from './CaffeineBedtimeImpact.jsx'

export default function CaffeineLogForm({
  isFa,
  initialEntry,
  selectedDrinkId,
  handleSelectDrink,
  customName,
  setCustomName,
  mgPerServing,
  setMgPerServing,
  servings,
  setServings,
  timeStr,
  setTimeStr,
  note,
  setNote,
  totalDose,
  impact,
  handleFormSubmit,
}) {
  return (
    <form onSubmit={handleFormSubmit}>
      {/* Preset Drink Chips */}
      <CaffeineDrinkPicker isFa={isFa} selectedDrinkId={selectedDrinkId} handleSelectDrink={handleSelectDrink} />

      <CaffeineAmountFields
        isFa={isFa}
        selectedDrinkId={selectedDrinkId}
        customName={customName}
        setCustomName={setCustomName}
        mgPerServing={mgPerServing}
        setMgPerServing={setMgPerServing}
        servings={servings}
        setServings={setServings}
      />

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
      <CaffeineBedtimeImpact isFa={isFa} impact={impact} totalDose={totalDose} />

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
  )
}