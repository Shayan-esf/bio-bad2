import { toFaNum, MEAL_SLOTS } from '../../features/calories/calorie-data.js'

import Icon from '@shared/ui/Icon.jsx'

export function MultiScanBasket({ cart, totals, selectedSlot, onUpdateGrams, onRemove, onConfirm }) {
  return (
    <div className="mt-4 w-full p-3 rounded-2xl bg-emerald-500/10 border border-emerald-500/30">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-black text-[var(--label)] flex items-center gap-1.5">
          <span>سبد اسکن پیوسته:</span>
          <span className="text-emerald-600 dark:text-emerald-400 font-mono">
            {toFaNum(cart.length)} قلم
          </span>
        </span>
        <span className="text-xs font-mono font-black text-emerald-600 dark:text-emerald-400">
          مجموع: {toFaNum(totals.kcal)} کالری
        </span>
      </div>

      <div className="space-y-1.5 max-h-36 overflow-y-auto mb-2">
        {cart.map(item => (
          <div
            key={item.id}
            className="p-1.5 px-2.5 rounded-xl bg-[var(--surface)] border border-black/5 dark:border-white/5 flex items-center justify-between text-xs"
          >
            <div className="flex items-center gap-1.5 truncate max-w-[45%]">
              <span>{item.icon}</span>
              <span className="font-bold text-[var(--label)] truncate">{item.nameFa}</span>
              {item.compatibility?.verdict === 'avoid' && (
                <span className="shrink-0 text-[9px] font-black px-1.5 py-0.5 rounded-full bg-rose-600 text-white" title={item.compatibility.summaryFa}>
                  مغایرت
                </span>
              )}
              {item.compatibility?.verdict === 'caution' && (
                <span className="shrink-0 text-[9px] font-black px-1.5 py-0.5 rounded-full bg-amber-500 text-white" title={item.compatibility.summaryFa}>
                  احتیاط
                </span>
              )}
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {/* Inline portion +/- adjuster */}
              <div className="flex items-center gap-1 bg-[var(--surface-2)] px-1.5 py-0.5 rounded-lg border border-black/5 dark:border-white/5">
                <button
                  type="button"
                  onClick={() => onUpdateGrams(item.id, -25)}
                  className="w-4 h-4 rounded flex items-center justify-center font-bold text-neutral-400 hover:text-[var(--label)] cursor-pointer"
                  title="کاهش ۲۵ گرم"
                >
                  -
                </button>
                <span className="font-mono text-[10px] text-[var(--label)] min-w-[36px] text-center">
                  {toFaNum(item.grams || 100)}g
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateGrams(item.id, 25)}
                  className="w-4 h-4 rounded flex items-center justify-center font-bold text-neutral-400 hover:text-[var(--label)] cursor-pointer"
                  title="افزایش ۲۵ گرم"
                >
                  +
                </button>
              </div>
              <span className="font-mono text-[var(--label-2)] min-w-[45px] text-end">{toFaNum(item.kcal)} کالری</span>
              <button
                type="button"
                onClick={() => onRemove(item.id)}
                className="text-neutral-400 hover:text-rose-500 cursor-pointer p-0.5"
              >
                <Icon name="xmark" size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>

      <button
        type="button"
        onClick={() => onConfirm()}
        className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs"
      >
        <Icon name="check" size={14} />
        <span>ثبت نهایی {toFaNum(cart.length)} قلم در {MEAL_SLOTS[selectedSlot]?.labelFa}</span>
      </button>
    </div>
  )
}

export function RecentScansBar({ recents, onAdd }) {
  return (
    <div className="mt-3 w-full">
      <div className="text-[11px] font-bold text-[var(--label-2)] mb-1.5 flex items-center justify-between">
        <span>اسکن‌های اخیر شما (افزودن سریع):</span>
      </div>
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {recents.slice(0, 6).map((rec, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => onAdd(rec)}
            className="px-2.5 py-1.5 rounded-xl bg-[var(--surface-2)] hover:bg-emerald-500/10 border border-black/5 dark:border-white/5 text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors"
          >
            <span>{rec.icon || '📦'}</span>
            <span className="font-bold text-[var(--label)] max-w-[100px] truncate text-[11px]">
              {rec.nameFa}
            </span>
            <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-mono font-bold">
              +{toFaNum(rec.kcalPer100g || 100)}
            </span>
          </button>
        ))}
      </div>
    </div>
  )
}
