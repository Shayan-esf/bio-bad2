import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function SupplementDirections({ supplementDetails, specs = [] }) {
  if (!supplementDetails && specs.length === 0) return null

  const {
    directions,
    timing,
    warnings,
    flavors = [],
    weights = [],
    hasGenuineCode = false
  } = supplementDetails || {}

  return (
    <div className="space-y-3 text-start">
      {/* Flavors & Weights Badges */}
      {(flavors.length > 0 || weights.length > 0) && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
          {flavors.length > 0 && (
            <div className="mb-2">
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">طعم‌های قابل سفارش:</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {flavors.map((flv, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--label)]"
                  >
                    {flv}
                  </span>
                ))}
              </div>
            </div>
          )}

          {weights.length > 0 && (
            <div>
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">وزن / بسته‌بندی:</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {weights.map((w, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[11px] font-bold text-[var(--label)]"
                  >
                    {w}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Usage Directions & Timing */}
      {(directions || timing) && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Icon name="timer" size={15} />
            </div>
            <h4 className="text-[12.5px] font-black text-[var(--label)]">طریقه و زمان پیشنهادی مصرف</h4>
          </div>

          {directions && (
            <div className="mt-3">
              <div className="text-[10.5px] font-bold text-[var(--label-3)]">دستور مصرف:</div>
              <p className="mt-1 text-[11.5px] font-medium leading-relaxed text-[var(--label)]">
                {directions}
              </p>
            </div>
          )}

          {timing && (
            <div className="mt-2.5 rounded-xl bg-blue-500/5 p-2.5 text-[11px] leading-relaxed text-blue-900 dark:text-blue-200">
              <span className="font-bold">زمان‌بندی طلایی: </span>
              <span>{timing}</span>
            </div>
          )}
        </div>
      )}

      {/* Warnings & Safety Banner */}
      {warnings && (
        <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3.5 shadow-xs">
          <div className="flex items-center gap-1.5 font-black text-amber-700 dark:text-amber-400">
            <Icon name="warning" size={16} />
            <span className="text-[12px]">هشدارها و موارد منع مصرف</span>
          </div>
          <p className="mt-1.5 text-[11px] font-medium leading-relaxed text-amber-900 dark:text-amber-200">
            {warnings}
          </p>
        </div>
      )}

      {/* Genuine Code & Guarantee Card */}
      {hasGenuineCode && (
        <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3 text-emerald-800 dark:text-emerald-300">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
            <Icon name="checkCircle" size={18} />
          </div>
          <div className="text-[11px]">
            <div className="font-black">ضمانت اصالت ۱۰۰٪ کالا و بارکد رهگیری</div>
            <div className="mt-0.5 text-[10px] text-emerald-700/80 dark:text-emerald-400/80">
              تمامی مکمل‌های ارائه‌شده توسط مربیان دارای هولوگرام، تاریخ انقضای معتبر و امکان استعلام می‌باشند.
            </div>
          </div>
        </div>
      )}

      {/* Specifications list */}
      {specs.length > 0 && (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5 shadow-xs">
          <h4 className="mb-2 text-[12px] font-black text-[var(--label)]">مشخصات فنی و فیزیکی</h4>
          <div className="divide-y divide-[var(--border)] text-[11px]">
            {specs.map((s, idx) => (
              <div key={idx} className="flex justify-between py-1.5">
                <span className="font-medium text-[var(--label-3)]">{s.label}</span>
                <span className="font-bold text-[var(--label)]">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
