import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getBfpClassification } from '../../lib/sports-science.js'
import Icon from '@shared/ui/Icon.jsx'

export default function BodyCompositionTargetCard({
  targetBfp,
  targetWaist,
  targetArm,
  targetChest,
  targetThigh,
  targetAbdomen,
  targetHips,
  onTargetBfpChange,
  onTargetWaistChange,
  onTargetArmChange,
  onTargetChestChange,
  onTargetThighChange,
  onTargetAbdomenChange,
  onTargetHipsChange,
  gender = 'male',
}) {
  const bfpRating = getBfpClassification(targetBfp, gender)

  const quickBfpPresets = gender === 'female'
    ? [
        { label: 'کات (۱۶٪)', val: 16 },
        { label: 'فیتنس (۲۱٪)', val: 21 },
        { label: 'سالم (۲۵٪)', val: 25 },
      ]
    : [
        { label: 'سیکس‌پک (۱۰٪)', val: 10 },
        { label: 'فیتنس (۱۴٪)', val: 14 },
        { label: 'ورزیده (۱۸٪)', val: 18 },
      ]

  const measurements = [
    { label: 'دور کمر', val: targetWaist, setter: onTargetWaistChange, placeholder: '۷۸' },
    { label: '\u0634\u06a9\u0645', val: targetAbdomen, setter: onTargetAbdomenChange, placeholder: '--' },
    { label: '\u0628\u0627\u0633\u0646', val: targetHips, setter: onTargetHipsChange, placeholder: '--' },
    { label: 'دور بازو', val: targetArm, setter: onTargetArmChange, placeholder: '۳۸' },
    { label: 'دور سینه', val: targetChest, setter: onTargetChestChange, placeholder: '۱۰۲' },
    { label: 'دور ران', val: targetThigh, setter: onTargetThighChange, placeholder: '۵۸' },
  ]

  return (
    <div className="space-y-4">
      {/* 1. Target BFP Card */}
      <div className="p-4 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <span className="text-xs font-black text-[var(--label)] block">
              درصد چربی هدف (BFP)
            </span>
            {bfpRating && (
              <span className="text-[10px] text-blue-600 dark:text-blue-400 font-bold">
                سطح: {bfpRating.labelFa}
              </span>
            )}
          </div>

          <div className="flex items-baseline gap-1">
            <input
              type="number"
              step="0.5"
              placeholder="–"
              value={targetBfp}
              onChange={e => onTargetBfpChange(e.target.value)}
              className="w-16 text-sm font-black text-center text-blue-600 dark:text-blue-400 bg-transparent border-0 focus:outline-none tabular-nums"
            />
            <span className="text-xs font-bold text-[var(--label-3)]">٪</span>
          </div>
        </div>

        {/* BFP Quick Presets */}
        <div className="flex items-center gap-1.5 pt-1">
          {quickBfpPresets.map(p => (
            <button
              key={p.val}
              type="button"
              onClick={() => onTargetBfpChange(p.val)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                Number(targetBfp) === p.val
                  ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30 font-black'
                  : 'bg-[var(--surface)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:bg-black/5'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Circumference Targets */}
      <div className="space-y-2">
        <span className="text-xs font-black text-[var(--label)] block">
          سایزهای هدف (سانتی‌متر)
        </span>

        <div className="grid grid-cols-2 gap-2">
          {measurements.map(m => (
            <div
              key={m.label}
              className="p-3 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-2"
            >
              <span className="text-xs font-bold text-[var(--label-2)]">
                {m.label}
              </span>

              <div className="flex items-baseline gap-1">
                <input
                  type="number"
                  step="0.5"
                  placeholder={m.placeholder}
                  value={m.val}
                  onChange={e => m.setter(e.target.value)}
                  className="w-14 text-xs font-black text-center text-[var(--label)] bg-transparent border-0 focus:outline-none tabular-nums"
                />
                <span className="text-[10px] font-bold text-[var(--label-3)]">cm</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
