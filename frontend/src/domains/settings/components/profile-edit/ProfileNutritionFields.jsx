import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DIETARY_STYLE_OPTIONS } from '@shared/lib/profile/profile-model.js'
import { NAME_SUGGESTIONS } from '@domains/companion/store/companion-store.js'
import {
  ALLERGY_CHIPS,
  DAILY_MEAL_OPTIONS,
  COOKING_PREF_OPTIONS,
  MEAL_VARIETY_OPTIONS,
  DISLIKED_FOOD_CHIPS,
} from './profile-field-options.js'

export default function ProfileNutritionFields({
  fieldKey,
  val,
  setVal,
  handleSaveAndClose,
}) {
  return (
    <>
      {/* 23. Dietary Style */}
      {fieldKey === 'dietaryStyle' && (
        <div className="space-y-2.5">
          {DIETARY_STYLE_OPTIONS.map(d => {
            const active = val === d.id
            return (
              <div
                key={d.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setVal(d.id)
                  handleSaveAndClose(d.id)
                }}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon name={d.icon} style={{ fontSize: 18 }} />
                  <div>
                    <div className="text-[14px] font-black text-[var(--label)]">{d.labelFa}</div>
                    <div className="text-[11px] text-[var(--label-2)] mt-0.5">{d.descFa}</div>
                  </div>
                </div>
                {active && <Icon name="check" className="text-emerald-600" />}
              </div>
            )
          })}
        </div>
      )}

      {/* 24. Allergies */}
      {fieldKey === 'allergies' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {ALLERGY_CHIPS.map(alg => {
              const list = Array.isArray(val) ? val : []
              const active = list.includes(alg.id)
              return (
                <button
                  key={alg.id}
                  type="button"
                  onClick={() => {
                    let next = []
                    if (alg.id === 'none') {
                      next = []
                    } else {
                      if (list.includes(alg.id)) {
                        next = list.filter(x => x !== alg.id)
                      } else {
                        next = [...list, alg.id]
                      }
                    }
                    setVal(next)
                  }}
                  className={`px-3 py-2 rounded-xl text-[12.5px] font-black border cursor-pointer transition-all ${
                    active ? 'bg-amber-600 text-white border-amber-600' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5'
                  }`}
                >
                  {alg.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 25. Daily Meals */}
      {fieldKey === 'dailyMeals' && (
        <div className="grid grid-cols-2 gap-2 text-center">
          {DAILY_MEAL_OPTIONS.map(m => {
            const active = String(val) === m.id
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setVal(m.id)
                  handleSaveAndClose(m.id)
                }}
                className={`py-3.5 px-3 rounded-2xl border text-center font-black cursor-pointer transition-all ${
                  active ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm' : 'bg-[var(--surface-2)] border-black/5 text-[var(--label)]'
                }`}
              >
                <div className="text-[15px]">{m.label}</div>
              </button>
            )
          })}
        </div>
      )}

      {/* 26. Fasting Hours */}
      {fieldKey === 'fastingHours' && (
        <div className="space-y-3 text-center">
          <div className="text-[44px] font-black tabular-nums text-purple-600 dark:text-purple-400">
            {toPersianDigits(val || 14)}{' '}
            <span className="text-[16px] font-bold text-[var(--label-2)]">ساعت ناشتایی</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[12, 14, 16, 18].map(h => (
              <button
                key={h}
                type="button"
                onClick={() => {
                  setVal(h)
                  handleSaveAndClose(h)
                }}
                className={`py-3 rounded-xl border text-center font-black cursor-pointer ${
                  Number(val) === h ? 'bg-purple-600 text-white border-purple-600' : 'bg-[var(--surface-2)] border-black/5 text-[var(--label)]'
                }`}
              >
                {toPersianDigits(h)} ساعته
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 27. Cooking Preference */}
      {fieldKey === 'cooking' && (
        <div className="space-y-2.5">
          {COOKING_PREF_OPTIONS.map(c => {
            const active = val === c.id
            return (
              <div
                key={c.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setVal(c.id)
                  handleSaveAndClose(c.id)
                }}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div>
                  <div className="text-[14px] font-black text-[var(--label)]">{c.titleFa}</div>
                  <div className="text-[11px] text-[var(--label-2)] mt-0.5">{c.subtitleFa}</div>
                </div>
                {active && <Icon name="check" className="text-emerald-600" />}
              </div>
            )
          })}
        </div>
      )}

      {/* 28. Meal Variety */}
      {fieldKey === 'variety' && (
        <div className="space-y-2.5">
          {MEAL_VARIETY_OPTIONS.map(v => {
            const active = val === v.id
            return (
              <div
                key={v.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setVal(v.id)
                  handleSaveAndClose(v.id)
                }}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'bg-emerald-500/15 border-emerald-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div>
                  <div className="text-[14px] font-black text-[var(--label)]">{v.titleFa}</div>
                  <div className="text-[11px] text-[var(--label-2)] mt-0.5">{v.subtitleFa}</div>
                </div>
                {active && <Icon name="check" className="text-emerald-600" />}
              </div>
            )
          })}
        </div>
      )}

      {/* 29. Disliked Foods */}
      {fieldKey === 'dislikedFoods' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {DISLIKED_FOOD_CHIPS.map(f => {
              const list = Array.isArray(val) ? val : []
              const active = list.includes(f.id)
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    const next = active ? list.filter(x => x !== f.id) : [...list, f.id]
                    setVal(next)
                  }}
                  className={`px-3 py-2 rounded-xl text-[12.5px] font-black border cursor-pointer transition-all ${
                    active ? 'bg-red-500 text-white border-red-500' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5'
                  }`}
                >
                  {f.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 30. Household Size */}
      {fieldKey === 'householdSize' && (
        <div className="space-y-4 text-center">
          <div className="text-[44px] font-black tabular-nums text-[var(--label)]">
            {toPersianDigits(val || 2)}{' '}
            <span className="text-[16px] font-bold text-[var(--label-2)]">نفر</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4, 5, 6].map(n => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setVal(n)
                  handleSaveAndClose(n)
                }}
                className={`py-3 rounded-xl border text-center font-black cursor-pointer ${
                  Number(val) === n ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] border-black/5 text-[var(--label)]'
                }`}
              >
                {toPersianDigits(n)} نفر
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 31. Mascot Name */}
      {fieldKey === 'mascotName' && (
        <div className="space-y-3">
          <input
            type="text"
            value={val || ''}
            onChange={e => setVal(e.target.value)}
            placeholder="نام گردولک..."
            className="w-full p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-[15px] font-bold text-center"
          />
          <div className="text-[12px] font-bold text-[var(--label-2)] pt-1">نام‌های پیشنهادی بامزه:</div>
          <div className="flex flex-wrap gap-2">
            {NAME_SUGGESTIONS.map(name => (
              <button
                key={name}
                type="button"
                onClick={() => setVal(name)}
                className={`px-3.5 py-1.5 rounded-xl text-[12px] font-black border cursor-pointer ${
                  val === name ? 'bg-sky-500 text-white border-sky-500' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5'
                }`}
              >
                {name}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
