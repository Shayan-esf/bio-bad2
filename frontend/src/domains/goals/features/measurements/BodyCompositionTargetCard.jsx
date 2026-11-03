import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { getBfpClassification, calculateWHtR } from '../../lib/sports-science.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function BodyCompositionTargetCard({
  targetBfp,
  targetWaist,
  targetArm,
  targetChest,
  targetThigh,
  onTargetBfpChange,
  onTargetWaistChange,
  onTargetArmChange,
  onTargetChestChange,
  onTargetThighChange,
  heightCm = 175,
  gender = 'male',
}) {
  const bfpRating = getBfpClassification(targetBfp, gender)
  const whtr = calculateWHtR(targetWaist, heightCm)

  const quickBfpPresets = gender === 'female'
    ? [
        { label: 'استیج و کات (۱۶٪)', val: 16 },
        { label: 'فیتنس عالی (۲۱٪)', val: 21 },
        { label: 'نرمال و سالم (۲۵٪)', val: 25 },
      ]
    : [
        { label: 'سیکس‌پک و کات (۱۰٪)', val: 10 },
        { label: 'فیتنس عضلانی (۱۴٪)', val: 14 },
        { label: 'طبیعی و ورزیده (۱۸٪)', val: 18 },
      ]

  return (
    <div className="space-y-4">
      {/* 1. Target BFP Card */}
      <div className="p-4 rounded-3xl bg-[var(--surface)] border border-black/5 dark:border-white/5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <CardIcon name="scale" tone="purple" size="sm" />
            <div>
              <span className="text-xs font-black text-[var(--label)] block">
                درصد چربی هدف (Target BFP)
              </span>
              <span className="text-[10px] text-[var(--label-3)]">
                شاخص تفکیک و تراکم بافت بدون چربی
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <input
              type="number"
              step="0.5"
              placeholder="مثلاً ۱۲"
              value={targetBfp}
              onChange={e => onTargetBfpChange(e.target.value)}
              className="w-20 text-sm font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-purple-500/30 text-center text-purple-600 dark:text-purple-400 tabular-nums shadow-xs"
            />
            <span className="text-xs font-black text-[var(--label-2)]">٪</span>
          </div>
        </div>

        {/* BFP Quick Presets */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {quickBfpPresets.map(p => (
            <button
              key={p.val}
              type="button"
              onClick={() => onTargetBfpChange(p.val)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
                Number(targetBfp) === p.val
                  ? 'bg-purple-500/15 text-purple-600 dark:text-purple-400 border-purple-500/30 font-black'
                  : 'bg-[var(--surface-sunken)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:bg-black/5'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {/* BFP Status Badge */}
        {bfpRating && (
          <div className="p-2.5 rounded-2xl bg-purple-500/10 border border-purple-500/20 text-xs text-purple-700 dark:text-purple-300 font-bold flex items-center gap-2">
            <Icon name="sparkles" size={14} />
            <span>سطح هدف انتخابی: {bfpRating.labelFa}</span>
          </div>
        )}
      </div>

      {/* 2. Circumference Targets */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-black text-[var(--label)] block">
            ابعاد و محیط‌های آنتروپومتریک هدف
          </label>
          <span className="text-[10px] text-[var(--label-3)] font-medium">
            مبنای مقایسه رشد و سایزگیری
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {/* Waist */}
          <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--label)]">دور کمر هدف</span>
              <Icon name="ruler" size={13} className="text-[var(--label-3)]" />
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                step="0.5"
                placeholder="مثلاً ۷۸"
                value={targetWaist}
                onChange={e => onTargetWaistChange(e.target.value)}
                className="w-full text-xs font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)] tabular-nums"
              />
              <span className="text-xs font-bold text-[var(--label-2)]">cm</span>
            </div>
          </div>

          {/* Arm */}
          <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--label)]">دور بازوی هدف</span>
              <Icon name="arm" size={13} className="text-[var(--label-3)]" />
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                step="0.5"
                placeholder="مثلاً ۴۰"
                value={targetArm}
                onChange={e => onTargetArmChange(e.target.value)}
                className="w-full text-xs font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)] tabular-nums"
              />
              <span className="text-xs font-bold text-[var(--label-2)]">cm</span>
            </div>
          </div>

          {/* Chest */}
          <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--label)]">دور سینه هدف</span>
              <Icon name="figureStrength" size={13} className="text-[var(--label-3)]" />
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                step="0.5"
                placeholder="مثلاً ۱۰۵"
                value={targetChest}
                onChange={e => onTargetChestChange(e.target.value)}
                className="w-full text-xs font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)] tabular-nums"
              />
              <span className="text-xs font-bold text-[var(--label-2)]">cm</span>
            </div>
          </div>

          {/* Thigh */}
          <div className="p-3 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold text-[var(--label)]">دور ران هدف</span>
              <Icon name="legs" size={13} className="text-[var(--label-3)]" />
            </div>
            <div className="flex items-center gap-1.5">
              <input
                type="number"
                step="0.5"
                placeholder="مثلاً ۶۰"
                value={targetThigh}
                onChange={e => onTargetThighChange(e.target.value)}
                className="w-full text-xs font-black px-2.5 py-1.5 rounded-xl bg-[var(--surface-sunken)] border border-black/10 dark:border-white/10 text-center text-[var(--label)] tabular-nums"
              />
              <span className="text-xs font-bold text-[var(--label-2)]">cm</span>
            </div>
          </div>
        </div>

        {/* WHtR Warning / Safety */}
        {whtr && (
          <div className="p-2.5 rounded-2xl bg-[var(--surface-sunken)] border border-black/5 dark:border-white/5 flex items-center justify-between text-xs">
            <span className="text-[var(--label-2)]">نسبت دور کمر به قد (WHtR):</span>
            <span className="font-black text-[var(--label)]">{toPersianDigits(whtr.ratio)} ({whtr.labelFa})</span>
          </div>
        )}
      </div>
    </div>
  )
}
