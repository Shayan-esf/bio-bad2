import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function SupplementFactsTable({ supplementDetails }) {
  if (!supplementDetails) return null

  const {
    servingSize,
    servingsPerContainer,
    nutritionFacts = []
  } = supplementDetails

  if (nutritionFacts.length === 0 && !servingSize) return null

  // Find key macros for quick visualization
  const proteinFact = nutritionFacts.find(f => f.label.includes('پروتئین'))
  const carbsFact = nutritionFacts.find(f => f.label.includes('کربوهیدرات'))
  const fatFact = nutritionFacts.find(f => f.label.includes('چربی'))
  const bcaaFact = nutritionFacts.find(f => f.label.includes('BCAA'))

  const pVal = parseFloat(proteinFact?.amount) || 0
  const cVal = parseFloat(carbsFact?.amount) || 0
  const fVal = parseFloat(fatFact?.amount) || 0
  const totalMacros = pVal + cVal + fVal || 1
  const pPct = Math.round((pVal / totalMacros) * 100)
  const cPct = Math.round((cVal / totalMacros) * 100)
  const fPct = Math.max(0, 100 - pPct - cPct)

  return (
    <div className="overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 text-start shadow-xs">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white shadow-xs">
            <Icon name="sparkles" size={18} />
          </div>
          <div>
            <h3 className="text-[13.5px] font-black text-[var(--label)]">
              جدول ارزش و آنالیز غذایی (Supplement Facts)
            </h3>
            <p className="text-[10px] font-medium text-[var(--label-3)]">
              فرمولاسیون استاندارد و دوز دقیق ترکیبات در هر سروینگ
            </p>
          </div>
        </div>
      </div>

      {/* Serving Info Strip */}
      <div className="mt-3.5 grid grid-cols-2 gap-2 rounded-2xl bg-[var(--surface-2)] p-3 text-[11px]">
        {servingSize && (
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--surface)] text-[var(--label-2)]">
              <Icon name="ruler" size={13} />
            </div>
            <div>
              <div className="text-[9.5px] text-[var(--label-3)]">سایز هر سروینگ:</div>
              <div className="font-black text-[var(--label)]">{servingSize}</div>
            </div>
          </div>
        )}
        {servingsPerContainer && (
          <div className="flex items-center gap-2">
            <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--surface)] text-[var(--label-2)]">
              <Icon name="package" size={13} />
            </div>
            <div>
              <div className="text-[9.5px] text-[var(--label-3)]">تعداد کل سروینگ:</div>
              <div className="font-black text-[var(--label)]">{toPersianDigits(servingsPerContainer)} پیمانه</div>
            </div>
          </div>
        )}
      </div>

      {/* Visual Macro Distribution Bar (for protein/macros supplements) */}
      {pVal > 0 && (
        <div className="mt-3.5 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]/50 p-3">
          <div className="flex items-center justify-between text-[10.5px] font-bold">
            <span className="text-[var(--label-2)]">توزیع درشت‌مغذی‌ها (Macros):</span>
            <span className="text-emerald-600 dark:text-emerald-400 font-black">
              {toPersianDigits(pPct)}٪ پروتئین خالص
            </span>
          </div>

          <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div style={{ width: `${pPct}%` }} className="bg-emerald-500 transition-all" title="پروتئین" />
            <div style={{ width: `${cPct}%` }} className="bg-amber-500 transition-all" title="کربوهیدرات" />
            <div style={{ width: `${fPct}%` }} className="bg-rose-500 transition-all" title="چربی" />
          </div>

          <div className="mt-2 flex items-center justify-between text-[10px] text-[var(--label-3)]">
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-emerald-500" />
              <span>پروتئین ({toPersianDigits(pVal)}g)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-amber-500" />
              <span>کربوهیدرات ({toPersianDigits(cVal)}g)</span>
            </div>
            <div className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-rose-500" />
              <span>چربی ({toPersianDigits(fVal)}g)</span>
            </div>
          </div>
        </div>
      )}

      {/* Key Highlights Grid */}
      <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {nutritionFacts.slice(0, 4).map((item, idx) => (
          <div
            key={idx}
            className="flex flex-col items-center justify-center rounded-2xl border border-[var(--border)] bg-gradient-to-b from-[var(--surface-2)]/80 to-[var(--surface-2)] p-2.5 text-center shadow-2xs"
          >
            <span className="text-[10px] font-bold text-[var(--label-3)]">{item.label}</span>
            <span className="mt-1 text-[15px] font-black text-emerald-600 dark:text-emerald-400">
              {toPersianDigits(item.amount)}
              <span className="ms-0.5 text-[10px] font-normal text-[var(--label-2)]">{item.unit}</span>
            </span>
          </div>
        ))}
      </div>

      {/* Detailed Nutrition Table */}
      {nutritionFacts.length > 0 && (
        <div className="mt-4 overflow-hidden rounded-2xl border border-[var(--border)] text-[11.5px]">
          <div className="flex items-center justify-between bg-slate-900/5 px-3.5 py-2.5 font-black text-[var(--label)] dark:bg-white/5">
            <span>ترکیب / ماده مؤثره</span>
            <span>مقدار در هر سروینگ</span>
          </div>
          <div className="divide-y divide-[var(--border)] bg-[var(--surface)]">
            {nutritionFacts.map((fact, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between px-3.5 py-2.5 transition-colors hover:bg-[var(--surface-2)]"
              >
                <div className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  <span className="font-bold text-[var(--label)]">{fact.label}</span>
                </div>
                <span className="font-black text-[var(--label-2)]" dir="ltr">
                  {toPersianDigits(fact.amount)} {fact.unit}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
