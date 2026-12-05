import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { TextField, Button } from '@shared/ui/controls.jsx'
import {
  QUICK_WATER_SIZES,
  HYDRATION_BEVERAGES,
} from '@domains/nutrition/lib/hydration/hydration-model.js'

export function QuickFillCard({ hyd, defaultCupMl = 250, isFa, onAddWater, onUndo }) {
  const [customAmount, setCustomAmount] = useState('')
  const [showCustomInput, setShowCustomInput] = useState(false)
  const [selectedBevId, setSelectedBevId] = useState('water')

  const activeBev = HYDRATION_BEVERAGES.find(b => b.id === selectedBevId) || HYDRATION_BEVERAGES[0]

  const sizes = QUICK_WATER_SIZES.map((sz, idx) =>
    idx === 0 && Number(defaultCupMl) >= 100
      ? { ...sz, ml: Number(defaultCupMl) }
      : sz
  )

  const add = (rawAmount, type) => {
    const val = Number(rawAmount)
    if (!val || val <= 0) return
    const effectiveMl = Math.round(val * activeBev.factor)
    const logType = activeBev.id === 'water' ? type : activeBev.id
    onAddWater(effectiveMl, logType)
    setCustomAmount('')
    setShowCustomInput(false)
  }

  return (
    <section className="card blue mb-4 p-4" data-tone="blue">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="drop" tone="blue" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'ثبت سریع آب و نوشیدنی' : 'Quick Log Hydration'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {activeBev.id === 'water'
                ? (isFa ? 'یک لمس برای ثبت حجم نوشیده‌شده' : 'One tap to log water intake')
                : (isFa
                    ? `${activeBev.labelFa} · ضریب آبرسانی ${toPersianDigits(Math.round(activeBev.factor * 100))}٪`
                    : `${activeBev.labelEn} · ${Math.round(activeBev.factor * 100)}% hydration factor`)}
            </p>
          </div>
        </div>

        {hyd.logs.length > 0 && (
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-black/5 bg-(--surface-2) px-2.5 text-[11px] font-bold text-(--label) transition-colors hover:bg-(--surface-3) dark:border-white/5"
          >
            <Icon name="arrowPath" size={12} />
            <span>{isFa ? 'لغو آخرین' : 'Undo'}</span>
          </button>
        )}
      </div>

      {/* Beverage Type Selector (Hydration Factor) */}
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {HYDRATION_BEVERAGES.map(bev => {
          const active = bev.id === selectedBevId
          return (
            <button
              key={bev.id}
              type="button"
              onClick={() => setSelectedBevId(bev.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                active
                  ? 'border-sky-500/50 bg-sky-600 text-white'
                  : 'border-black/5 bg-(--surface-2) text-(--label-2) hover:text-(--label) dark:border-white/5'
              }`}
            >
              <Icon name={bev.icon} size={12} />
              <span>{isFa ? bev.labelFa : bev.labelEn}</span>
              <span className="text-[9.5px] opacity-80 tabular-nums">
                {toPersianDigits(Math.round(bev.factor * 100))}٪
              </span>
            </button>
          )
        })}
      </div>

      {/* 4 Standard Size Buttons */}
      <div className="mb-3 grid grid-cols-4 gap-2">
        {sizes.map(sz => {
          const eff = Math.round(sz.ml * activeBev.factor)
          return (
            <button
              key={sz.id}
              type="button"
              onClick={() => add(sz.ml, sz.id)}
              className="flex min-h-[84px] cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-black/5 bg-(--surface-2) px-1.5 py-2.5 transition-all hover:border-sky-500/35 hover:bg-sky-500/[0.06] active:scale-95 dark:border-white/5"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-sky-500/12 text-sky-600 dark:text-sky-400">
                <Icon name={sz.icon === 'bottle' ? 'drop' : sz.icon} size={14} />
              </span>
              <span className="text-xs font-black tabular-nums text-(--label)">
                +{toPersianDigits(eff)}
              </span>
              <span className="truncate text-[10px] font-semibold text-(--label-2)">
                {isFa ? sz.labelFa.split(' ')[0] : sz.labelEn}
              </span>
            </button>
          )
        })}
      </div>

      {/* Intra-workout quick button when today has a workout */}
      {hyd.hasWorkout && (
        <button
          type="button"
          onClick={() => onAddWater(500, 'intra_workout')}
          className="mb-2.5 flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-teal-500/25 bg-teal-500/10 px-3 text-xs font-extrabold text-teal-700 transition-colors hover:bg-teal-500/15 dark:text-teal-300"
        >
          <Icon name="dumbbell" size={14} />
          <span>{isFa ? 'ثبت آب حین تمرین (+۵۰۰ میلی‌لیتر)' : 'Log Intra-Workout Water (+500ml)'}</span>
        </button>
      )}

      {/* Custom ml Input Toggle */}
      {!showCustomInput ? (
        <button
          type="button"
          onClick={() => setShowCustomInput(true)}
          className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-dashed border-black/15 bg-transparent px-3 text-xs font-bold text-(--label-2) transition-colors hover:border-sky-500/40 hover:text-sky-600 dark:border-white/15"
        >
          <Icon name="plus" size={14} />
          <span>{isFa ? 'ورود مقدار دلخواه (میلی‌لیتر)' : 'Enter custom amount (ml)'}</span>
        </button>
      ) : (
        <div className="mt-2 flex items-center gap-2">
          <TextField
            type="number"
            placeholder={isFa ? 'مثلاً ۳۵۰' : 'e.g. 350'}
            value={customAmount}
            onChange={e => setCustomAmount(e.target.value)}
            style={{ flex: 1 }}
            autoFocus
          />
          <Button
            variant="primary"
            onClick={() => add(customAmount, 'custom')}
            disabled={!Number(customAmount) || Number(customAmount) <= 0}
          >
            {isFa ? 'افزودن' : 'Add'}
          </Button>
          <Button variant="ghost" onClick={() => setShowCustomInput(false)}>
            {isFa ? 'انصراف' : 'Cancel'}
          </Button>
        </div>
      )}
    </section>
  )
}
