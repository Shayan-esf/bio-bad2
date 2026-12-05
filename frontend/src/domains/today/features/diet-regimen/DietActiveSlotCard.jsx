import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { MEAL_COMBOS_BY_SLOT } from '../../../nutrition/lib/diet/diet-combos.js'

export default function DietActiveSlotCard({
  slots,
  selectedSlot,
  currentSlotItems,
  slotTotals,
  showCombosSection,
  onToggleCombos,
  onCloseCombos,
  isCopySlotOpen,
  onToggleCopySlot,
  onCloseCopySlot,
  onCopySlotToOtherSlot,
  onOpenAutoBalance,
  onAddCombo,
  onAdjustItemGrams,
  onSetItemGrams,
  editingItemId,
  setEditingItemId,
  tempItemGrams,
  setTempItemGrams,
  onOpenSubstitutes,
  onRemoveItem,
}) {
  const selectedSlotLabel = slots.find(s => s.key === selectedSlot)?.label

  return (
    <div className="p-4 rounded-2xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 space-y-3">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <h3 className="text-xs font-black text-[var(--label)] m-0">
            اقلام {selectedSlotLabel}:
          </h3>

          {/* 1-Click Smart Combos button */}
          <button
            type="button"
            onClick={onToggleCombos}
            className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-all flex items-center gap-1 border ${
              showCombosSection
                ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
            }`}
            title="مشاهده ترکیب‌های استاندارد و آماده این وعده"
          >
            <span>⚡</span>
            <span>ترکیب‌های آماده</span>
          </button>

          {/* Auto-balancer button */}
          <button
            type="button"
            onClick={onOpenAutoBalance}
            className="px-2 py-0.5 rounded-lg bg-teal-500/15 hover:bg-teal-500/25 text-teal-700 dark:text-teal-300 text-[10.5px] font-bold cursor-pointer transition-all flex items-center gap-1 border border-teal-500/25"
            title="چینش خودکار هوشمند پروتئین و کربو این وعده"
          >
            <span>⚖️</span>
            <span>چینش متوازن</span>
          </button>

          {/* Copy Meal slot button */}
          {currentSlotItems.length > 0 && (
            <button
              type="button"
              onClick={onToggleCopySlot}
              className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-all flex items-center gap-1 border ${
                isCopySlotOpen
                  ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                  : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-700 dark:text-emerald-300 border-emerald-500/25'
              }`}
              title="کپی کردن اقلام این وعده به وعده دیگر"
            >
              <Icon name="copy" style={{ fontSize: 11 }} />
              <span>کپی وعده</span>
            </button>
          )}
        </div>

        <span className="text-[11px] font-mono text-[var(--label-2)]">
          مجموع: {toPersianDigits(slotTotals.kcal)} kcal (P: {toPersianDigits(slotTotals.protein)}g | C: {toPersianDigits(slotTotals.carbs)}g | F: {toPersianDigits(slotTotals.fat)}g)
        </span>
      </div>

      {/* Quick Copy Slot Drawer */}
      {isCopySlotOpen && (
        <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs space-y-2 animate-in fade-in">
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
            <span>کپی اقلام {selectedSlotLabel} به وعده:</span>
            <button
              type="button"
              onClick={onCloseCopySlot}
              className="text-[10px] text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              بستن ✕
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {slots.filter(s => s.key !== selectedSlot).map(targetS => (
              <button
                key={targetS.key}
                type="button"
                onClick={() => onCopySlotToOtherSlot(targetS.key)}
                className="px-2.5 py-1 rounded-lg bg-[var(--surface-1)] hover:bg-emerald-600 hover:text-white text-xs font-bold transition-colors cursor-pointer border border-black/5 dark:border-white/5"
              >
                به {targetS.label} ↵
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 1-Click Ready Meal Combos Drawer */}
      {showCombosSection && (
        <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-emerald-500/10 border border-emerald-500/20 space-y-2.5 animate-in fade-in">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-black text-[var(--label)]">
              <span>⚡ ترکیب‌های آماده و محبوب {selectedSlotLabel}:</span>
            </div>
            <button
              type="button"
              onClick={onCloseCombos}
              className="text-[10px] text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              بستن ✕
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {(MEAL_COMBOS_BY_SLOT[selectedSlot] || []).map(combo => (
              <div
                key={combo.id}
                className="p-3 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex flex-col justify-between gap-2 shadow-2xs hover:border-emerald-500/40 transition-all"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="font-bold text-xs text-[var(--label)]">{combo.title}</span>
                    <span className="text-[9.5px] px-1.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 font-mono font-bold shrink-0">
                      {combo.badge}
                    </span>
                  </div>
                  <p className="text-[10.5px] text-[var(--label-2)] m-0 leading-relaxed">
                    {combo.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAddCombo(combo)}
                  className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-black cursor-pointer shadow-xs transition-colors flex items-center justify-center gap-1 mt-1 active:scale-98"
                >
                  <span>افزودن کل این ترکیب به وعده</span>
                  <span>✓</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Items in Active Slot with Inline Gram Steppers */}
      <div className="space-y-1.5">
        {currentSlotItems.map(item => {
          const currentG = item.grams || (parseInt(item.amount, 10) || 100)
          const isEditingThis = editingItemId === item.id

          return (
            <div
              key={item.id}
              className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                {item.icon && <span className="text-base flex-none">{item.icon}</span>}
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-xs text-[var(--label)] truncate">{item.name}</span>
                    {item.note && <span className="text-amber-600 dark:text-amber-400 text-[10px]">({item.note})</span>}
                  </div>
                  <div className="text-[11px] text-[var(--label-2)] font-mono flex items-center gap-1.5 flex-wrap mt-0.5">
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">{toPersianDigits(item.kcal)} kcal</span>
                    <span>•</span>
                    <span>P: {toPersianDigits(item.protein)}g</span>
                    <span>C: {toPersianDigits(item.carbs)}g</span>
                    <span>F: {toPersianDigits(item.fat)}g</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0 pt-1 sm:pt-0 border-t sm:border-t-0 border-black/5 dark:border-white/5">
                {/* Inline Portion Stepper & Direct Gram Editor */}
                <div className="flex items-center gap-1 bg-[var(--surface-1)] p-0.5 rounded-lg border border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => onAdjustItemGrams(selectedSlot, item.id, -25)}
                    className="w-5 h-5 rounded flex items-center justify-center text-[12px] font-mono font-black text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer select-none"
                    title="کاهش ۲۵ گرم"
                  >
                    -
                  </button>

                  {!isEditingThis ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItemId(item.id)
                        setTempItemGrams(String(currentG))
                      }}
                      className="px-1.5 py-0.5 text-[10.5px] font-mono font-bold text-[var(--label)] hover:text-emerald-600 transition-colors cursor-pointer"
                      title="کلیک برای ویرایش مستقیم مقدار (گرم)"
                    >
                      {toPersianDigits(currentG)}g
                    </button>
                  ) : (
                    <div className="flex items-center gap-0.5">
                      <input
                        type="number"
                        value={tempItemGrams}
                        onChange={e => setTempItemGrams(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') onSetItemGrams(selectedSlot, item.id, tempItemGrams)
                          if (e.key === 'Escape') setEditingItemId(null)
                        }}
                        className="w-12 px-1 py-0.5 text-center font-mono font-bold text-[10px] rounded bg-[var(--surface-2)] border border-emerald-500 text-[var(--label)] focus:outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => onSetItemGrams(selectedSlot, item.id, tempItemGrams)}
                        className="w-5 h-5 rounded bg-emerald-600 text-white flex items-center justify-center text-[9px] cursor-pointer"
                        title="تایید"
                      >
                        ✓
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onAdjustItemGrams(selectedSlot, item.id, 25)}
                    className="w-5 h-5 rounded flex items-center justify-center text-[12px] font-mono font-black text-[var(--label-2)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer select-none"
                    title="افزایش ۲۵ گرم"
                  >
                    +
                  </button>
                </div>

                {/* Substitutes and Delete */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => onOpenSubstitutes(item)}
                    className="w-7 h-7 rounded-lg text-emerald-600 hover:bg-emerald-500/10 flex items-center justify-center shrink-0 cursor-pointer transition-colors"
                    title="جایگزین‌های معادل پروتئین"
                  >
                    <span className="text-xs">🔄</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(selectedSlot, item.id)}
                    className="w-7 h-7 rounded-lg text-rose-500 hover:bg-rose-500/10 flex items-center justify-center shrink-0 cursor-pointer"
                    title="حذف"
                  >
                    <Icon name="trash" style={{ fontSize: 13 }} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}

        {currentSlotItems.length === 0 && (
          <div className="text-center py-5 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-xl">
            هیچ غذایی برای این وعده تعریف نشده است. از چیپ‌های سریع، ترکیب‌های آماده یا بانک زیر اضافه کنید.
          </div>
        )}
      </div>
    </div>
  )
}
