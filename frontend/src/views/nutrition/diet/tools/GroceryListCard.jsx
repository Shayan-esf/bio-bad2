import { t } from '@shared/lib/i18n/i18n.js'
import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { copyText } from '@app/lib/clipboard.js'
import {
  buildGroceryListFromPlan,
  formatGroceryListText,
} from '@domains/nutrition/lib/diet/diet-tools-model.js'

export default function GroceryListCard({
  plan,
  currentDayIdx = 0,
  checkedIds = [],
  isFa = true,
  onToggleChecked = () => {},
  onClearChecked = () => {},
  onCopySuccess = () => {},
}) {
  const [expanded, setExpanded] = useState(false)
  const [daysCount, setDaysCount] = useState(7) // 3 | 7

  const groups = useMemo(
    () => buildGroceryListFromPlan(plan, { startDayIdx: currentDayIdx, daysCount }),
    [plan, currentDayIdx, daysCount]
  )

  const totalItems = useMemo(
    () => groups.reduce((sum, g) => sum + g.items.length, 0),
    [groups]
  )
  const checkedSet = useMemo(() => new Set(checkedIds), [checkedIds])
  const checkedCount = useMemo(
    () => groups.reduce((sum, g) => sum + g.items.filter(i => checkedSet.has(i.id)).length, 0),
    [groups, checkedSet]
  )

  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  const handleCopy = async () => {
    const text = formatGroceryListText(groups, { isFa, checkedIds })
    const ok = await copyText(text)
    if (ok) {
      onCopySuccess(t("Grocery list copied"))
    }
  }

  return (
    <div
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 text-start shadow-sm transition-all"
      data-tone="emerald"
    >
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        aria-expanded={expanded}
        className="flex w-full cursor-pointer items-center justify-between gap-3 text-start"
      >
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
            <IllustratedIcon name="dietGroceries" size={36} />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <strong className="text-sm font-black text-[var(--label)]">
                {t("Smart grocery list")}
              </strong>
              {totalItems > 0 && (
                <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-extrabold tabular-nums text-emerald-700 dark:text-emerald-300">
                  {fmt(checkedCount)}/{fmt(totalItems)}
                </span>
              )}
            </div>
            <p className="mb-0 mt-0.5 text-[11.5px] text-[var(--label-2)]">
              {isFa
                ? 'استخراج خودکار اقلام مورد نیاز از برنامهٔ هفتگی با قابلیت کپی'
                : 'Auto-generated shopping list from your meal plan'}
            </p>
          </div>
        </div>
        <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
          <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={16} />
        </span>
      </button>

      {expanded && (
        <div className="mt-4 space-y-3 border-t border-emerald-500/12 pt-3.5">
          {!plan || totalItems === 0 ? (
            <p className="m-0 rounded-2xl bg-[var(--surface-2)] p-3 text-center text-xs text-[var(--label-2)]">
              {isFa
                ? 'ابتدا یک برنامهٔ غذایی فعال کنید تا لیست خرید شما خودکار ساخته شود.'
                : 'Activate a meal plan first to generate your grocery list.'}
            </p>
          ) : (
            <>
              {/* Scope + Copy Actions */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 rounded-xl bg-[var(--surface-2)] p-1">
                  {[
                    [3, '۳ روز آینده', 'Next 3 days'],
                    [7, 'کل هفته', 'Full week'],
                  ].map(([val, fa, en]) => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setDaysCount(val)}
                      className={`cursor-pointer rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition-colors ${
                        daysCount === val ? 'bg-emerald-600 text-white' : 'text-[var(--label-2)]'
                      }`}
                    >
                      {isFa ? fa : en}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-1.5">
                  {checkedCount > 0 && (
                    <button
                      type="button"
                      onClick={onClearChecked}
                      className="cursor-pointer rounded-xl bg-[var(--surface-2)] px-2.5 py-1.5 text-[11px] font-bold text-[var(--label-2)]"
                    >
                      {t("Reset")}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={handleCopy}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-[11px] font-extrabold text-white hover:bg-emerald-700"
                  >
                    <Icon name="clipboard" size={13} />
                    <span>{t("Copy")}</span>
                  </button>
                </div>
              </div>

              {/* Categorized Items */}
              <div className="space-y-3">
                {groups.map(group => (
                  <div key={group.id} className="space-y-1.5">
                    <div className="text-[11px] font-extrabold text-emerald-700 dark:text-emerald-300">
                      {isFa ? group.labelFa : group.labelEn}
                    </div>
                    {group.items.map(item => {
                      const done = checkedSet.has(item.id)
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => onToggleChecked(item.id)}
                          className="flex w-full cursor-pointer items-center justify-between gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2 text-start"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span
                              className={`flex size-5 shrink-0 items-center justify-center rounded-md border transition-colors ${
                                done
                                  ? 'border-emerald-600 bg-emerald-600 text-white'
                                  : 'border-[var(--sep)] bg-[var(--surface-1)] text-transparent'
                              }`}
                            >
                              <Icon name="check" size={12} />
                            </span>
                            <span
                              className={`truncate text-xs font-bold ${
                                done ? 'line-through text-[var(--label-2)] opacity-70' : 'text-[var(--label)]'
                              }`}
                            >
                              {item.name}
                            </span>
                          </div>
                          <span className="shrink-0 text-[10.5px] font-bold tabular-nums text-[var(--label-2)]">
                            {item.count > 1 ? `×${fmt(item.count)}` : item.amount || ''}
                          </span>
                        </button>
                      )
                    })}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      )}
    </div>
  )
}
