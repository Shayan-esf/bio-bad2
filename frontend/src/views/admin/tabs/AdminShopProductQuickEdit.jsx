import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AdminShopProductQuickEdit({
  product,
  quickStock,
  setQuickStock,
  quickPrice,
  setQuickPrice,
  quickSaving,
  onSave,
  onCancel
}) {
  return (
    <div className="border-t border-[var(--border)] bg-purple-500/5 px-4 py-2.5">
      <div className="flex flex-wrap items-center gap-2.5 text-[11px]">
        <span className="font-bold text-purple-600 dark:text-purple-400">ویرایش سریع:</span>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-[var(--label-2)]">موجودی:</span>
          <input
            type="number"
            min="0"
            value={quickStock}
            onChange={e => setQuickStock(e.target.value)}
            className="h-7 w-20 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
          />
        </div>
        <div className="flex items-center gap-1.5">
          <span className="text-[10px] font-bold text-[var(--label-2)]">قیمت بیوپاد (تومان):</span>
          <input
            type="number"
            min="0"
            value={quickPrice}
            onChange={e => setQuickPrice(e.target.value)}
            className="h-7 w-28 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2 text-[11px] font-bold text-[var(--label)] outline-hidden focus:border-purple-500"
          />
        </div>
        <div className="ms-auto flex items-center gap-1">
          <button
            type="button"
            disabled={quickSaving}
            onClick={() => onSave(product)}
            className="flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1 text-[10.5px] font-bold text-white transition hover:bg-emerald-700 disabled:opacity-50"
          >
            <Icon name="check" size={12} />
            <span>ذخیره</span>
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2.5 py-1 text-[10.5px] font-bold text-[var(--label-2)]"
          >
            انصراف
          </button>
        </div>
      </div>
    </div>
  )
}
