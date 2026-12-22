import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toFaNum, MEAL_SLOTS } from '../../features/calories/calorie-data.js'
import { HealthCompatibilityBanner } from './HealthCompatibilityBanner.jsx'

const TL_COLOR = {
  green: 'bg-emerald-500 text-white',
  orange: 'bg-amber-500 text-white',
  red: 'bg-rose-600 text-white',
}

const TL_LABELS = {
  sugar: 'قند',
  fat: 'چربی',
  salt: 'نمک',
  transFat: 'ترانس',
}

export function LabelResult({
  labelResult,
  capturedImage,
  compatibility,
  selectedSlot,
  onRescan,
  onConfirmItem,
}) {
  const [grams, setGrams] = useState(Number(labelResult?.servingGrams) || 100)
  const [confirmAvoidStep, setConfirmAvoidStep] = useState(false)
  const nut = labelResult?.nutrientsPer100g || {}
  const ratio = grams / 100

  const kcal = Math.round((Number(nut.kcal) || 0) * ratio)
  const protein = Number(((Number(nut.protein) || 0) * ratio).toFixed(1))
  const carbs = Number(((Number(nut.carbs) || 0) * ratio).toFixed(1))
  const fat = Number(((Number(nut.fat) || 0) * ratio).toFixed(1))

  const trafficLight = labelResult?.iranTrafficLight || {}
  const ingredients = Array.isArray(labelResult?.ingredientsRaw) ? labelResult.ingredientsRaw : []
  const traces = Array.isArray(labelResult?.tracesRaw) ? labelResult.tracesRaw : []
  const slotLabel = MEAL_SLOTS.find(s => s.id === selectedSlot)?.labelFa || 'وعده'
  const matchedTerms = (compatibility?.flags || [])
    .map(f => String(f.matchedTerm || '').trim().toLowerCase())
    .filter(Boolean)
  const isIngredientFlagged = (text) => {
    const low = String(text || '').toLowerCase()
    return matchedTerms.some(term => low.includes(term) || term.includes(low))
  }

  const submitItem = () => {
    onConfirmItem({
      id: `label_${Date.now()}`,
      nameFa: labelResult?.productNameFa || 'محصول بسته‌بندی',
      brand: labelResult?.brand || '',
      icon: '🏷️',
      grams,
      amount: 1,
      unit: 'سهم',
      kcal,
      protein,
      carbs,
      fat,
      kcalPer100g: Number(nut.kcal) || 0,
      proteinPer100g: Number(nut.protein) || 0,
      carbsPer100g: Number(nut.carbs) || 0,
      fatPer100g: Number(nut.fat) || 0,
    })
  }

  const handleConfirm = () => {
    if (compatibility?.verdict === 'avoid' && !confirmAvoidStep) {
      setConfirmAvoidStep(true)
      return
    }
    submitItem()
  }

  return (
    <div dir="rtl">
      <HealthCompatibilityBanner compatibility={compatibility} />

      <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-4">
        <div className="flex items-center gap-3">
          {capturedImage ? (
            <img
              src={capturedImage}
              alt={labelResult?.productNameFa || 'برچسب محصول'}
              className="w-12 h-12 rounded-xl object-cover shrink-0 border border-black/10 dark:border-white/10"
            />
          ) : (
            <span className="text-2xl leading-none">🏷️</span>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="text-[15px] font-black text-[var(--label)] truncate">
              {labelResult?.productNameFa || 'محصول بسته‌بندی'}
            </h3>
            {labelResult?.brand && (
              <p className="text-[11px] text-[var(--label-2)] font-medium mt-0.5 truncate">
                {labelResult.brand}
              </p>
            )}
          </div>
          <div className="text-left shrink-0">
            <div className="text-xl font-black font-mono text-[var(--label)] leading-none">
              {toFaNum(kcal)}
            </div>
            <div className="text-[10px] text-[var(--label-2)] font-bold mt-1">کالری</div>
          </div>
        </div>

        {/* Iranian Nutrition Traffic Light */}
        {Object.keys(trafficLight).length > 0 && (
          <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5 flex flex-wrap items-center gap-1.5">
            <span className="text-[10.5px] font-bold text-[var(--label-2)] me-1">چراغ راهنما:</span>
            {Object.entries(TL_LABELS).map(([key, label]) => {
              const color = trafficLight[key]
              if (!color || !TL_COLOR[color]) return null
              return (
                <span
                  key={key}
                  className={`text-[10px] font-black px-2 py-0.5 rounded-full ${TL_COLOR[color]}`}
                >
                  {label}
                </span>
              )
            })}
          </div>
        )}

        {/* Portion slider */}
        <div className="mt-3 pt-2.5 border-t border-black/5 dark:border-white/5">
          <div className="flex items-center justify-between text-[11px] font-bold text-[var(--label-2)] mb-1.5">
            <span>مقدار مصرف</span>
            <span className="text-[var(--label)] font-black tabular-nums">{toFaNum(grams)} گرم</span>
          </div>
          <input
            type="range"
            min={10}
            max={300}
            step={5}
            value={grams}
            onChange={e => setGrams(Number(e.target.value))}
            className="w-full accent-emerald-600 cursor-pointer"
          />
          <div className="grid grid-cols-3 gap-2 mt-2 text-center">
            <div className="p-1.5 rounded-xl bg-[var(--surface)] text-[10.5px]">
              <div className="font-black text-[var(--label)]">{toFaNum(protein)}g</div>
              <div className="text-[var(--label-2)]">پروتئین</div>
            </div>
            <div className="p-1.5 rounded-xl bg-[var(--surface)] text-[10.5px]">
              <div className="font-black text-[var(--label)]">{toFaNum(carbs)}g</div>
              <div className="text-[var(--label-2)]">کربوهیدرات</div>
            </div>
            <div className="p-1.5 rounded-xl bg-[var(--surface)] text-[10.5px]">
              <div className="font-black text-[var(--label)]">{toFaNum(fat)}g</div>
              <div className="text-[var(--label-2)]">چربی</div>
            </div>
          </div>
        </div>
      </div>

      {/* Extracted Ingredients & Traces */}
      {ingredients.length > 0 && (
        <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 mb-3">
          <div className="text-[11.5px] font-black text-[var(--label)] mb-1.5">ترکیبات استخراج‌شده</div>
          <div className="flex flex-wrap gap-1.5">
            {ingredients.map((item, idx) => {
              const flagged = isIngredientFlagged(item)
              return (
                <span
                  key={`${item}_${idx}`}
                  className={`text-[10.5px] font-bold px-2 py-0.5 rounded-lg border ${
                    flagged
                      ? 'bg-rose-500/15 border-rose-500/40 text-rose-800 dark:text-rose-200 font-black'
                      : 'bg-[var(--surface)] border-black/5 dark:border-white/5 text-[var(--label-2)]'
                  }`}
                >
                  {flagged ? `⚠ ${item}` : item}
                </span>
              )
            })}
          </div>
          {traces.length > 0 && (
            <p className="text-[10.5px] text-amber-700 dark:text-amber-300 font-bold mt-2">
              هشدار رد آلرژن: {traces.join(' · ')}
            </p>
          )}
        </div>
      )}

      {/* Two-step confirmation when verdict is avoid */}
      {confirmAvoidStep && (
        <div className="p-3 rounded-2xl bg-rose-500/15 border border-rose-500/40 mb-3 text-xs">
          <p className="font-black text-rose-800 dark:text-rose-200 m-0">
            با وجود هشدار مغایرت سلامت، مطمئنید می‌خواهید این محصول را ثبت کنید؟
          </p>
          <div className="flex items-center gap-2 mt-2.5">
            <button
              type="button"
              onClick={() => setConfirmAvoidStep(false)}
              className="px-3 py-1.5 rounded-xl bg-[var(--surface)] text-[var(--label)] font-bold text-[11px] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={submitItem}
              className="flex-1 py-1.5 rounded-xl bg-rose-600 text-white font-black text-[11px] cursor-pointer"
            >
              بله، با مسئولیت خودم ثبت کن
            </button>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2.5 mt-4">
        <button
          type="button"
          onClick={onRescan}
          className="px-4 py-3 rounded-2xl bg-[var(--surface-2)] text-[var(--label)] font-black text-xs cursor-pointer"
        >
          اسکن مجدد
        </button>
        <button
          type="button"
          onClick={handleConfirm}
          className="flex-1 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-600/20 cursor-pointer"
        >
          <Icon name="check" size={14} />
          <span>ثبت در {slotLabel}</span>
        </button>
      </div>
    </div>
  )
}
