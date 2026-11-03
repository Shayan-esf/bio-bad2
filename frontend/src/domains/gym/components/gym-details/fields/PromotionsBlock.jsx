import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Block } from '../GymDetailsPrimitives.jsx'

export default function PromotionsBlock({
  promotions,
  patchPromotion,
  addPromotion,
  removePromotion,
}) {
  return (
    <Block
      icon="gift"
      title="پیشنهادات اختصاصی و کدهای تخفیف اعضا (Promotions & Perks)"
      hint="ووچرهای تخفیف و آفر اختصاصی اعضای بیوپاد؛ دکمه رایگان حذف شده و ووچرهای قابل کپی نمایش داده می‌شوند."
      tone="emerald"
    >
      <div className="space-y-2.5">
        {promotions.map((pr, idx) => (
          <div
            key={idx}
            className="p-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-lg bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Icon name={pr.icon || 'tag'} size={14} />
                </span>
                <span className="text-xs font-black text-[var(--label)]">
                  {pr.label || 'پیشنهاد تخفیف'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => removePromotion(idx)}
                className="p-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)] hover:text-rose-600 cursor-pointer"
                title="حذف این پیشنهاد"
              >
                <Icon name="trash" size={12} />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">عنوان آفر</label>
                <input
                  type="text"
                  value={pr.label || ''}
                  onChange={e => patchPromotion(idx, { label: e.target.value })}
                  placeholder="مثال: ۱۵٪ تخفیف شهریه ماه اول"
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 font-bold"
                />
              </div>
              <div>
                <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">کد ووچر (جهت کپی)</label>
                <input
                  type="text"
                  value={pr.code || ''}
                  onChange={e => patchPromotion(idx, { code: e.target.value.toUpperCase() })}
                  placeholder="مثال: BIOPOD15"
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 font-mono uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">توضیح تکمیلی</label>
                <input
                  type="text"
                  value={pr.sub || ''}
                  onChange={e => patchPromotion(idx, { sub: e.target.value })}
                  placeholder="مثال: کد تخفیف اختصاصی اعضای بیوپاد"
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[11px] text-[var(--label)] outline-none focus:border-emerald-500"
                />
              </div>
              <div>
                <label className="block text-[9.5px] font-bold text-[var(--label-2)] mb-0.5">آیکون نشانگر</label>
                <select
                  value={pr.icon || 'tag'}
                  onChange={e => patchPromotion(idx, { icon: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="tag">برچسب تخفیف (tag)</option>
                  <option value="gift">کادو و هدیه (gift)</option>
                  <option value="sparkles">ویژه هوش مصنوعی (sparkles)</option>
                  <option value="creditCard">کارت عضویت (creditCard)</option>
                  <option value="award">مدال افتخار (award)</option>
                </select>
              </div>
            </div>
          </div>
        ))}

        <button
          type="button"
          onClick={addPromotion}
          disabled={promotions.length >= 6}
          className="w-full py-2 rounded-xl text-xs font-black border border-dashed border-emerald-500/40 bg-emerald-500/[0.08] text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/15 disabled:opacity-40 cursor-pointer flex items-center justify-center gap-1.5 transition-colors"
        >
          <Icon name="plus" size={13} />
          <span>افزودن پیشنهاد اختصاصی یا کد تخفیف جدید</span>
        </button>
      </div>
    </Block>
  )
}