import { t } from '@shared/lib/i18n/i18n.js'
import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import { TextField, Button } from '@shared/ui/controls.jsx'
import {
  QUICK_WATER_SIZES,
  HYDRATION_BEVERAGES,
} from '@domains/nutrition/lib/hydration/hydration-model.js'

const HYDRATION_ART = new Set(['glass', 'bottle_sm', 'shaker', 'bottle_lg', 'electrolyte_drink', 'tea'])

function HydrationArtThumb({ id, fallbackIcon = 'drop', size = 28 }) {
  if (HYDRATION_ART.has(id)) {
    return (
      <img
        src={`${import.meta.env.BASE_URL}img/hydration-icons/${id}.webp`}
        alt=""
        width={size}
        height={size}
        style={{ width: size, height: size }}
        className="block object-contain"
        loading="lazy"
      />
    )
  }
  return <IllustratedIcon name={fallbackIcon} size={Math.max(18, size - 4)} className="block" />
}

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
      <CardHeader
        title={isFa ? 'ثبت سریع آب' : 'Quick Log Water'}
        icon="drop"
        tone="blue"
        size="sm"
        className="!mb-3"
        actions={hyd.logs.length > 0 ? (
          <button
            type="button"
            onClick={onUndo}
            className="inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-black/5 bg-(--surface-2) px-2.5 text-[11px] font-bold text-(--label) transition-colors hover:bg-(--surface-3) dark:border-white/5"
          >
            <Icon name="arrowPath" size={12} />
            <span>{t("Undo")}</span>
          </button>
        ) : null}
      />

      {/* Beverage Type Selector with Illustrated Icons */}
      <div className="mb-3 flex gap-1.5 overflow-x-auto pb-1">
        {HYDRATION_BEVERAGES.map(bev => {
          const active = bev.id === selectedBevId
          return (
            <button
              key={bev.id}
              type="button"
              aria-pressed={active}
              onClick={() => setSelectedBevId(bev.id)}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-2xl border px-2.5 py-1.5 text-xs font-bold transition-all active:scale-95 ${
                active
                  ? 'border-sky-600 bg-sky-600 text-white shadow-xs'
                  : 'border-black/5 bg-(--surface-2) text-(--label-2) hover:border-sky-500/35 hover:text-(--label) dark:border-white/5'
              }`}
            >
              <span className={`flex size-6 items-center justify-center rounded-lg ${active ? 'bg-white/95' : 'bg-white/80 dark:bg-white/10'}`}>
                <HydrationArtThumb id={bev.id} fallbackIcon={bev.icon || 'drop'} size={18} />
              </span>
              <span>{isFa ? bev.labelFa : bev.labelEn}</span>
            </button>
          )
        })}
      </div>

      {/* Spacious 2×2 Row Cards with Bespoke 3D Illustrated Icons */}
      <div className="mb-3 grid grid-cols-2 gap-2.5">
        {sizes.map(sz => {
          const eff = Math.round(sz.ml * activeBev.factor)
          return (
            <button
              key={sz.id}
              type="button"
              onClick={() => add(sz.ml, sz.id)}
              className="flex min-h-[66px] cursor-pointer items-center justify-between gap-2 rounded-2xl border border-black/5 bg-(--surface-2) px-3 py-2 text-start transition-all hover:border-sky-500/40 hover:bg-sky-500/[0.06] active:scale-[0.98] dark:border-white/5"
            >
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/95 p-0.5 shadow-xs dark:bg-white/10">
                  <HydrationArtThumb id={sz.id} fallbackIcon="droplets" size={34} />
                </span>
                <div className="min-w-0">
                  <bdi dir="ltr" className="block text-[14px] font-black leading-tight tabular-nums text-(--label)">
                    +{isFa ? toPersianDigits(eff) : eff}
                  </bdi>
                  <span className="block truncate text-[11px] font-semibold text-(--label-2)">
                    {isFa ? sz.labelFa.split(' ')[0] : sz.labelEn}
                  </span>
                </div>
              </div>
              <span className="grid size-7 shrink-0 place-items-center rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300">
                <Icon name="plus" size={13} />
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
          className="mb-2.5 flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl border border-teal-500/25 bg-teal-500/10 px-3 text-xs font-extrabold text-teal-700 transition-colors hover:bg-teal-500/15 dark:text-teal-300"
        >
          <IllustratedIcon name="dumbbell" size={20} />
          <span>{t("Log Intra-Workout Water (+500ml)")}</span>
        </button>
      )}

      {/* Custom ml Input Toggle */}
      {!showCustomInput ? (
        <button
          type="button"
          onClick={() => setShowCustomInput(true)}
          className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-1.5 rounded-2xl border border-dashed border-black/15 bg-transparent px-3 text-xs font-bold text-(--label-2) transition-colors hover:border-sky-500/40 hover:text-sky-600 dark:border-white/15"
        >
          <Icon name="plus" size={14} />
          <span>{t("Enter custom amount (ml)")}</span>
        </button>
      ) : (
        <div className="mt-2 flex items-center gap-2">
          <TextField
            type="number"
            placeholder={t("e.g. 350")}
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
            {t("Add")}
          </Button>
          <Button variant="ghost" onClick={() => setShowCustomInput(false)}>
            {t("Cancel")}
          </Button>
        </div>
      )}
    </section>
  )
}
