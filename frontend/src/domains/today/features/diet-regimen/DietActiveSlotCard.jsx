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
  const selectedSlotObj = slots.find(s => s.key === selectedSlot)
  const selectedSlotLabel = selectedSlotObj?.label || 'وعده'

  return (
    <section
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 space-y-3"
      data-tone="emerald"
    >
      {/* Slot Header + Macro Totals */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <Icon name={selectedSlotObj?.icon || 'utensils'} size={15} />
          </span>
          <div>
            <h3 className="m-0 text-sm font-black text-[var(--label)]">
              اقلام {selectedSlotLabel}
            </h3>
            <p className="m-0 text-[11px] font-semibold tabular-nums text-[var(--label-2)]">
              {toPersianDigits(slotTotals.kcal)} کالری · پروتئین {toPersianDigits(slotTotals.protein)} گرم · کربو {toPersianDigits(slotTotals.carbs)} گرم · چربی {toPersianDigits(slotTotals.fat)} گرم
            </p>
          </div>
        </div>
      </div>

      {/* Compact Action Chips (Emoji-free) */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={onToggleCombos}
          className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-extrabold transition-colors ${
            showCombosSection
              ? 'border-emerald-600 bg-emerald-600 text-white'
              : 'border-emerald-500/20 bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/15 dark:text-emerald-300'
          }`}
        >
          <Icon name="sparkles" size={12} />
          <span>ترکیب‌های آماده</span>
        </button>

        <button
          type="button"
          onClick={onOpenAutoBalance}
          className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[11px] font-extrabold text-[var(--label)] transition-colors hover:border-emerald-500/35"
        >
          <Icon name="scale" size={12} />
          <span>چینش متوازن</span>
        </button>

        {currentSlotItems.length > 0 && (
          <button
            type="button"
            onClick={onToggleCopySlot}
            className={`inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-xl border px-2.5 text-[11px] font-extrabold transition-colors ${
              isCopySlotOpen
                ? 'border-emerald-600 bg-emerald-600 text-white'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:border-emerald-500/35'
            }`}
          >
            <Icon name="clipboard" size={12} />
            <span>کپی وعده</span>
          </button>
        )}
      </div>

      {/* Quick Copy Slot Drawer */}
      {isCopySlotOpen && (
        <div className="space-y-2 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
          <div className="flex items-center justify-between text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
            <span>کپی اقلام {selectedSlotLabel} به:</span>
            <button
              type="button"
              onClick={onCloseCopySlot}
              aria-label="بستن"
              className="flex size-6 cursor-pointer items-center justify-center rounded-lg text-[var(--label-2)] hover:text-[var(--label)]"
            >
              <Icon name="xmark" size={12} />
            </button>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {slots.filter(s => s.key !== selectedSlot).map(targetS => (
              <button
                key={targetS.key}
                type="button"
                onClick={() => onCopySlotToOtherSlot(targetS.key)}
                className="min-h-9 cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] px-3 text-xs font-bold text-[var(--label)] transition-colors hover:border-emerald-500 hover:bg-emerald-600 hover:text-white"
              >
                {targetS.label}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 1-Click Ready Meal Combos Drawer */}
      {showCombosSection && (
        <div className="space-y-2.5 rounded-2xl border border-emerald-500/20 bg-emerald-500/[0.06] p-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black text-[var(--label)]">
              ترکیب‌های آمادهٔ {selectedSlotLabel}
            </span>
            <button
              type="button"
              onClick={onCloseCombos}
              aria-label="بستن"
              className="flex size-6 cursor-pointer items-center justify-center rounded-lg text-[var(--label-2)] hover:text-[var(--label)]"
            >
              <Icon name="xmark" size={12} />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {(MEAL_COMBOS_BY_SLOT[selectedSlot] || []).map(combo => (
              <div
                key={combo.id}
                className="flex flex-col justify-between gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-1)] p-3"
              >
                <div>
                  <div className="mb-1 flex items-center justify-between gap-2">
                    <span className="text-xs font-black text-[var(--label)]">{combo.title}</span>
                    <span className="shrink-0 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      {combo.badge}
                    </span>
                  </div>
                  <p className="m-0 text-[11px] leading-relaxed text-[var(--label-2)]">
                    {combo.desc}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onAddCombo(combo)}
                  className="flex min-h-9 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-emerald-600 text-[11px] font-extrabold text-white transition-colors hover:bg-emerald-700"
                >
                  <Icon name="plus" size={12} />
                  <span>افزودن ترکیب به وعده</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Items in Active Slot */}
      <div className="space-y-2">
        {currentSlotItems.map(item => {
          const currentG = item.grams || (parseInt(item.amount, 10) || 100)
          const isEditingThis = editingItemId === item.id

          return (
            <div
              key={item.id}
              className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/80 p-3 space-y-2.5"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <div className="text-[13px] font-black leading-snug text-[var(--label)]">
                    {item.name}
                  </div>
                  {item.note && (
                    <span className="mt-0.5 block text-[10.5px] font-semibold text-amber-600 dark:text-amber-400">
                      {item.note}
                    </span>
                  )}
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-bold tabular-nums text-[var(--label-2)]">
                    <span className="font-black text-emerald-700 dark:text-emerald-300">
                      {toPersianDigits(item.kcal || 0)} کالری
                    </span>
                    <span>·</span>
                    <span>پروتئین {toPersianDigits(item.protein || 0)} گرم</span>
                    <span>·</span>
                    <span>کربو {toPersianDigits(item.carbs || 0)} گرم</span>
                    <span>·</span>
                    <span>چربی {toPersianDigits(item.fat || 0)} گرم</span>
                  </div>
                </div>
              </div>

              {/* Controls Row: Portion Stepper + Swap + Delete */}
              <div className="flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-2">
                <div className="flex items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-1)] p-1">
                  <button
                    type="button"
                    onClick={() => onAdjustItemGrams(selectedSlot, item.id, -25)}
                    aria-label="کاهش ۲۵ گرم"
                    className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
                  >
                    <Icon name="minus" size={13} />
                  </button>

                  {!isEditingThis ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingItemId(item.id)
                        setTempItemGrams(String(currentG))
                      }}
                      className="min-w-14 cursor-pointer px-2 text-center text-xs font-black tabular-nums text-[var(--label)] hover:text-emerald-600"
                      title="کلیک برای ویرایش مستقیم گرم"
                    >
                      {toPersianDigits(currentG)} گرم
                    </button>
                  ) : (
                    <div className="flex items-center gap-1">
                      <input
                        type="number"
                        inputMode="numeric"
                        value={tempItemGrams}
                        onChange={e => setTempItemGrams(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') onSetItemGrams(selectedSlot, item.id, tempItemGrams)
                          if (e.key === 'Escape') setEditingItemId(null)
                        }}
                        className="h-7 w-14 rounded-lg border border-emerald-500 bg-[var(--surface-2)] px-1.5 text-center text-xs font-black tabular-nums text-[var(--label)] outline-none"
                        autoFocus
                      />
                      <button
                        type="button"
                        onClick={() => onSetItemGrams(selectedSlot, item.id, tempItemGrams)}
                        aria-label="تأیید مقدار"
                        className="flex size-7 cursor-pointer items-center justify-center rounded-lg bg-emerald-600 text-white"
                      >
                        <Icon name="check" size={12} />
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onAdjustItemGrams(selectedSlot, item.id, 25)}
                    aria-label="افزایش ۲۵ گرم"
                    className="flex size-7 cursor-pointer items-center justify-center rounded-lg text-[var(--label-2)] hover:bg-[var(--surface-2)] hover:text-[var(--label)]"
                  >
                    <Icon name="plus" size={13} />
                  </button>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onOpenSubstitutes(item)}
                    className="inline-flex min-h-8 cursor-pointer items-center gap-1 rounded-xl bg-emerald-500/10 px-2.5 text-[11px] font-extrabold text-emerald-700 transition-colors hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    <Icon name="repeat" size={12} />
                    <span>جایگزین</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveItem(selectedSlot, item.id)}
                    aria-label="حذف خوراکی"
                    className="flex size-8 cursor-pointer items-center justify-center rounded-xl text-rose-500 transition-colors hover:bg-rose-500/10"
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>
              </div>
            </div>
          )
        })}

        {currentSlotItems.length === 0 && (
          <div className="rounded-2xl bg-[var(--surface-2)] py-6 text-center text-xs font-semibold text-[var(--label-2)]">
            هنوز غذایی برای {selectedSlotLabel} ثبت نشده؛ از ترکیب‌های آماده یا بخش افزودن غذا در پایین اضافه کنید.
          </div>
        )}
      </div>
    </section>
  )
}
