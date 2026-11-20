import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import NutritionFactsEditor from './NutritionFactsEditor.jsx'

const inputCls =
  'mt-1 h-9 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-emerald-500'

// Supplement-only block: the numbers behind the "جدول ارزش غذایی" and the directions tab.
export default function SupplementFields({ value = {}, onChange }) {
  const details = value && typeof value === 'object' ? value : {}
  const patch = (key, next) => onChange({ ...details, [key]: next })

  return (
    <div className="space-y-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
        <Icon name="sparkles" size={13} />
        <span>اطلاعات تخصصی مکمل</span>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="block text-[10px] font-bold text-[var(--label-2)]">اندازه سروینگ</span>
          <input
            value={details.servingSize || ''}
            onChange={e => patch('servingSize', e.target.value)}
            placeholder="۳۰ گرم (۱ اسکوپ)"
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className="block text-[10px] font-bold text-[var(--label-2)]">تعداد سروینگ در بسته</span>
          <input
            type="number"
            min="0"
            value={details.servingsPerContainer ?? ''}
            onChange={e => patch('servingsPerContainer', e.target.value)}
            placeholder="۶۰"
            className={inputCls}
          />
        </label>
      </div>

      <label className="block">
        <span className="block text-[10px] font-bold text-[var(--label-2)]">دستور مصرف</span>
        <textarea
          value={details.directions || ''}
          onChange={e => patch('directions', e.target.value)}
          rows={2}
          placeholder="یک پیمانه در ۲۵۰ میلی‌لیتر آب یا شیر حل کنید…"
          className="mt-1 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] p-2 text-[11px] font-medium text-[var(--label)] outline-hidden focus:border-emerald-500"
        />
      </label>

      <div className="grid grid-cols-2 gap-2">
        <label className="block">
          <span className="block text-[10px] font-bold text-[var(--label-2)]">زمان مصرف</span>
          <input
            value={details.timing || ''}
            onChange={e => patch('timing', e.target.value)}
            placeholder="بعد از تمرین"
            className={inputCls}
          />
        </label>
        <label className="block">
          <span className="block text-[10px] font-bold text-[var(--label-2)]">هشدار / منع مصرف</span>
          <input
            value={details.warnings || ''}
            onChange={e => patch('warnings', e.target.value)}
            placeholder="زیر ۱۸ سال مصرف نشود"
            className={inputCls}
          />
        </label>
      </div>

      <div>
        <span className="block text-[10px] font-bold text-[var(--label-2)]">ارزش غذایی (به ازای هر سروینگ)</span>
        <div className="mt-1">
          <NutritionFactsEditor
            facts={Array.isArray(details.nutritionFacts) ? details.nutritionFacts : []}
            onChange={next => patch('nutritionFacts', next)}
          />
        </div>
      </div>
    </div>
  )
}
