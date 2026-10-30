import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  HYDRATION_ACTIVITY_RATIOS,
  hydrationSmartTargets,
} from '@domains/nutrition/lib/hydration/hydration-model.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextField, Button } from '@shared/ui/controls.jsx'

export function TargetSheet({ close, S, update, isFa }) {
  const initialMode = S?.hydrationGoalMode || (S?.hydrationGoal ? 'manual' : 'smart')
  const [mode, setMode] = useState(initialMode)

  // Smart mode state
  const bwList = S?.bodyweight || []
  const lastBw = bwList.length > 0 ? bwList[bwList.length - 1]?.w : 75
  const [customWeight, setCustomWeight] = useState(String(S?.hydrationCustomWeight || lastBw || 75))
  const [ratio, setRatio] = useState(Number(S?.hydrationRatio) || 35)
  const [workoutAdd, setWorkoutAdd] = useState(S?.hydrationWorkoutAdd !== false)
  const [creatineAdd, setCreatineAdd] = useState(
    S?.hydrationCreatineAdd !== undefined
      ? !!S?.hydrationCreatineAdd
      : Number(S?.nutrition?.targets?.creatineTarget) > 0
  )
  const [hotWeather, setHotWeather] = useState(!!S?.hydrationHotWeather)

  // Manual mode state
  const currentManual = S?.hydrationGoal || 3000
  const [manualVal, setManualVal] = useState(String(currentManual))

  // Live computed targets for smart mode
  const { currentWeightNum, computedBaseTarget, computedWorkoutTarget } = hydrationSmartTargets({
    weight: customWeight, ratio, creatineAdd, hotWeather, workoutAdd,
  })

  const handleSave = () => {
    update(draft => {
      draft.hydrationGoalMode = mode
      if (mode === 'smart') {
        draft.hydrationCustomWeight = Number(customWeight) || null
        draft.hydrationRatio = ratio
        draft.hydrationWorkoutAdd = workoutAdd
        draft.hydrationCreatineAdd = creatineAdd
        draft.hydrationHotWeather = hotWeather
        draft.hydrationGoal = computedBaseTarget // fallback compatibility
      } else {
        const num = Number(manualVal)
        if (num >= 1000) {
          draft.hydrationGoal = num
        }
      }
    })
    close()
  }

  return (
    <div style={{ padding: 18, direction: isFa ? 'rtl' : 'ltr' }}>
      <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700 }}>
        {isFa ? 'تنظیم هدف روزانه مصرف آب' : 'Daily Hydration Target'}
      </h3>
      <div className="muted small" style={{ marginTop: 4, marginBottom: 14 }}>
        {isFa
          ? 'انتخاب بین محاسبه هوشمند فیزیولوژیک یا مقدار ثابت دستی'
          : 'Choose between physiological smart calculator or manual target'}
      </div>

      {/* Mode Selector Tabs */}
      <div
        style={{
          display: 'flex',
          background: 'var(--surface-2)',
          padding: 3,
          borderRadius: 'var(--r-sm)',
          border: '1px solid var(--sep)',
          marginBottom: 16,
          gap: 4,
        }}
      >
        <button
          type="button"
          onClick={() => setMode('smart')}
          style={{
            flex: 1,
            padding: '7px 10px',
            borderRadius: 'var(--r-xs)',
            background: mode === 'smart' ? 'var(--surface)' : 'transparent',
            color: mode === 'smart' ? 'var(--blue)' : 'var(--label-muted)',
            fontWeight: mode === 'smart' ? 800 : 600,
            fontSize: 12,
            border: mode === 'smart' ? '1px solid var(--sep)' : 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="sparkles" style={{ fontSize: 13 }} />
          <span>{isFa ? 'محاسبه هوشمند (وزن و تمرین)' : 'Smart (Weight & Activity)'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMode('manual')}
          style={{
            flex: 1,
            padding: '7px 10px',
            borderRadius: 'var(--r-xs)',
            background: mode === 'manual' ? 'var(--surface)' : 'transparent',
            color: mode === 'manual' ? 'var(--blue)' : 'var(--label-muted)',
            fontWeight: mode === 'manual' ? 800 : 600,
            fontSize: 12,
            border: mode === 'manual' ? '1px solid var(--sep)' : 'none',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 6,
          }}
        >
          <Icon name="slider" style={{ fontSize: 13 }} />
          <span>{isFa ? 'دستی (حجم ثابت)' : 'Manual (Fixed)'}</span>
        </button>
      </div>

      {mode === 'smart' ? (
        <div>
          {/* Athlete Weight Setting */}
          <div style={{ marginBottom: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                {isFa ? 'وزن ورزشکار (کیلوگرم)' : 'Athlete Bodyweight (kg)'}
              </label>
              {lastBw && (
                <button
                  type="button"
                  onClick={() => setCustomWeight(String(lastBw))}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    fontSize: 11,
                    color: 'var(--blue)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                  }}
                >
                  {isFa ? `ثبت‌شده: ${toPersianDigits(lastBw)} kg` : `Logged: ${lastBw} kg`}
                </button>
              )}
            </div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <TextField
                type="number"
                value={customWeight}
                onChange={e => setCustomWeight(e.target.value)}
                placeholder="75"
                style={{ flex: 1 }}
              />
              <span className="muted" style={{ fontSize: 12, fontWeight: 600 }}>kg</span>
            </div>
          </div>

          {/* Activity / Sweat Ratio Selection */}
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: 'block', fontSize: 12, fontWeight: 700, marginBottom: 6, color: 'var(--label)' }}>
              {isFa ? 'ضریب مصرف آب بر اساس تعریق و شدت فعالیت' : 'Hydration Activity Level'}
            </label>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {HYDRATION_ACTIVITY_RATIOS.map(item => {
                const isSelected = ratio === item.ratio
                return (
                  <div
                    key={item.id}
                    onClick={() => setRatio(item.ratio)}
                    style={{
                      padding: '10px 12px',
                      borderRadius: 'var(--r-sm)',
                      background: isSelected
                        ? 'color-mix(in srgb, var(--blue) 10%, var(--surface-2))'
                        : 'var(--surface-2)',
                      border: isSelected
                        ? '1px solid color-mix(in srgb, var(--blue) 40%, var(--sep))'
                        : '1px solid var(--sep)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                        {isFa ? item.labelFa : item.labelEn}
                      </div>
                      <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                        {isFa ? item.descFa : item.labelEn}
                      </div>
                    </div>
                    {isSelected && (
                      <span style={{ color: 'var(--blue)', fontSize: 14, fontWeight: 800 }}>✓</span>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Additional Smart Modifiers */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 16 }}>
            {/* 1. Workout Day Bonus */}
            <div
              onClick={() => setWorkoutAdd(prev => !prev)}
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--r-sm)',
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                  {isFa ? '+۵۰۰ میلی‌لیتر در روزهای تمرین' : '+500ml on Workout Days'}
                </div>
                <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                  {isFa
                    ? 'جبران خودکار مایعات از دست رفته از طریق تعریق حین تمرین'
                    : 'Automatically adds 500ml on days with logged workouts'}
                </div>
              </div>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: workoutAdd ? 'var(--blue)' : 'var(--surface)',
                  border: workoutAdd ? 'none' : '1px solid var(--sep)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                {workoutAdd && '✓'}
              </div>
            </div>

            {/* 2. Creatine Supplementation Bonus */}
            <div
              onClick={() => setCreatineAdd(prev => !prev)}
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--r-sm)',
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                  {isFa ? '+۴۰۰ میلی‌لیتر بابت مصرف کراتین' : '+400ml for Creatine Use'}
                </div>
                <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                  {isFa
                    ? 'پشتیبانی از هیدراتاسیون داخل سلولی و حجم سلول‌های عضلانی'
                    : 'Supports intracellular water retention for muscle fullness'}
                </div>
              </div>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: creatineAdd ? 'var(--blue)' : 'var(--surface)',
                  border: creatineAdd ? 'none' : '1px solid var(--sep)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                {creatineAdd && '✓'}
              </div>
            </div>

            {/* 3. Hot Weather / Heavy Sweat Bonus */}
            <div
              onClick={() => setHotWeather(prev => !prev)}
              style={{
                padding: '10px 12px',
                borderRadius: 'var(--r-sm)',
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                cursor: 'pointer',
              }}
            >
              <div>
                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)' }}>
                  {isFa ? '+۳۵۰ میلی‌لیتر در فصول گرم و تعریق بالا' : '+350ml Hot Weather / High Sweat'}
                </div>
                <div className="muted small" style={{ fontSize: 11, marginTop: 2 }}>
                  {isFa
                    ? 'جبران دفع آب تبخیری و پوستی در هوای گرم یا محیط خشک'
                    : 'Compensates for skin and evaporative loss in warm climates'}
                </div>
              </div>
              <div
                style={{
                  width: 22,
                  height: 22,
                  borderRadius: 6,
                  background: hotWeather ? 'var(--blue)' : 'var(--surface)',
                  border: hotWeather ? 'none' : '1px solid var(--sep)',
                  color: '#FFFFFF',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: 12,
                }}
              >
                {hotWeather && '✓'}
              </div>
            </div>
          </div>

          {/* Live Calculated Target Preview Box */}
          <div
            style={{
              padding: '12px 14px',
              borderRadius: 'var(--r-card)',
              background: 'color-mix(in srgb, var(--blue) 8%, var(--surface))',
              border: '1px solid color-mix(in srgb, var(--blue) 25%, var(--sep))',
              marginBottom: 16,
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="muted small" style={{ fontSize: 11 }}>
                  {isFa ? 'هدف محاسبه‌شده روز عادی / روز تمرین:' : 'Calculated Goal (Rest / Workout):'}
                </span>
                <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)', marginTop: 2 }}>
                  {toPersianDigits(computedBaseTarget)} ml
                  {workoutAdd && (
                    <span style={{ color: 'var(--blue)', fontSize: 13, marginRight: 6 }}>
                      ({toPersianDigits(computedWorkoutTarget)} ml {isFa ? 'در روز تمرین' : 'on workout days'})
                    </span>
                  )}
                </div>
              </div>

              <div
                style={{
                  background: 'var(--blue)',
                  color: '#FFFFFF',
                  padding: '4px 10px',
                  borderRadius: 999,
                  fontSize: 11,
                  fontWeight: 700,
                }}
              >
                {isFa ? 'هوشمند ✦' : 'Smart ✦'}
              </div>
            </div>

            {/* Formula breakdown */}
            <div style={{ marginTop: 8, paddingTop: 8, borderTop: '1px solid var(--sep)', fontSize: 10, color: 'var(--label-muted)' }}>
              {isFa
                ? `فرمول: ${toPersianDigits(currentWeightNum)}kg × ${toPersianDigits(ratio)}ml${creatineAdd ? ' + ۴۰۰ml (کراتین)' : ''}${hotWeather ? ' + ۳۵۰ml (گرما)' : ''}${workoutAdd ? ' (+۵۰۰ml در تمرین)' : ''}`
                : `Formula: ${currentWeightNum}kg × ${ratio}ml${creatineAdd ? ' + 400ml (creatine)' : ''}${hotWeather ? ' + 350ml (heat)' : ''}${workoutAdd ? ' (+500ml on workout)' : ''}`}
            </div>
          </div>
        </div>
      ) : (
        <div>
          {/* Manual Mode: Preset Buttons */}
          <div style={{ display: 'flex', gap: 6, marginBottom: 14 }}>
            {[2000, 2500, 3000, 3500, 4000].map(target => (
              <button
                key={target}
                type="button"
                onClick={() => setManualVal(String(target))}
                style={{
                  flex: 1,
                  padding: '8px 2px',
                  borderRadius: 'var(--r-sm)',
                  background: manualVal === String(target) ? 'var(--blue)' : 'var(--surface-2)',
                  color: manualVal === String(target) ? '#FFFFFF' : 'var(--label)',
                  border: '1px solid var(--sep)',
                  fontSize: 11,
                  fontWeight: 700,
                  cursor: 'pointer',
                }}
              >
                {toPersianDigits(target)}
              </button>
            ))}
          </div>

          <TextField
            type="number"
            value={manualVal}
            onChange={e => setManualVal(e.target.value)}
            placeholder={isFa ? 'حجم به میلی‌لیتر (مثلاً ۳۰۰۰)' : 'Target in ml'}
            style={{ marginBottom: 16 }}
          />
        </div>
      )}

      <Button variant="primary" onClick={handleSave} style={{ width: '100%' }}>
        {isFa ? 'ذخیره هدف' : 'Save Target'}
      </Button>
    </div>
  )
}
