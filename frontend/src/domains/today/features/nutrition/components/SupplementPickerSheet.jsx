import { useMemo, useState } from 'react'
import Icon from '../../../../../components/ui/Icon.jsx'
import { useStore } from '../../../../../store/core/useStore.js'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import {
  SUPPLEMENT_CATEGORIES,
  filterSupplements,
  groupSupplementsByTimingWindow,
  TIMING_WINDOWS,
  QUICK_TIMING_PRESETS,
  QUICK_DOSAGE_PRESETS,
  QUICK_METHOD_PRESETS,
} from '../../../../../lib/supplements/supplement-catalog.js'

// Bottom-sheet supplement picker, opened from NutritionMedicalSupplementsSection through
// useUI.getState().openSheet. The sheet shell (components/app/Modals.jsx) already gives us the
// backdrop, the grab handle and the scrolling surface, so this component renders content only.
export default function SupplementPickerSheet({
  close,
  activeMedicalSupplements = [],
  unifiedCatalog = [],
  onToggleFromCatalog,
  onSaveCustom,
}) {
  // The sheet outlives the render that opened it: read the active list from the store so a
  // toggle inside the sheet repaints its own highlight, and fall back to the prop before the
  // store has that field.
  const storedActive = useStore(s => s.S?.nutrition?.targets?.activeMedicalSupplements)
  const activeIds = storedActive || activeMedicalSupplements
  // Custom intake timing the user picked per supplement in the add-flow
  const customTimings = useStore(s => s.S?.nutrition?.targets?.supplementTimings) || {}

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')

  // Add-flow: pick the intake timing (workout window / clock time / range) before joining the routine
  const [pendingId, setPendingId] = useState(null)
  const [chosenTiming, setChosenTiming] = useState('')
  const [customTime, setCustomTime] = useState('')

  // Sub-form for adding a custom supplement
  const [isAddingCustom, setIsAddingCustom] = useState(false)
  const [customName, setCustomName] = useState('')
  const [customTiming, setCustomTiming] = useState('')
  const [customDosage, setCustomDosage] = useState('')
  const [customMethod, setCustomMethod] = useState('')

  const filteredCatalog = useMemo(
    () => filterSupplements(unifiedCatalog, searchQuery, selectedCategory),
    [unifiedCatalog, searchQuery, selectedCategory]
  )

  // Group the filtered catalog by chronobiological timing window (صبح/قبل/حین/بعد تمرین و...)
  const groupedCatalog = useMemo(
    () => groupSupplementsByTimingWindow(filteredCatalog),
    [filteredCatalog]
  )

  const submitCustom = e => {
    e.preventDefault()
    if (!customName.trim()) return
    onSaveCustom({ name: customName, timing: customTiming, dosage: customDosage, method: customMethod })
    setCustomName('')
    setCustomTiming('')
    setCustomDosage('')
    setCustomMethod('')
    setIsAddingCustom(false)
  }

  // Opens the timing chooser on the card instead of adding immediately
  const startAddFlow = item => {
    setPendingId(item.id)
    setChosenTiming(customTimings[item.id] || item.defaultTiming || '')
    setCustomTime('')
  }

  // Confirms with the merged timing: preset/window chip + optional clock time or range
  const confirmAdd = item => {
    const time = customTime.trim()
    const base = chosenTiming || item.defaultTiming || 'روزانه'
    const finalTiming = time ? `${base} — ساعت ${time}` : base
    onToggleFromCatalog(item, finalTiming)
    setPendingId(null)
    setChosenTiming('')
    setCustomTime('')
  }

  return (
    <div className="space-y-3 text-start font-sans">
    {/* Header */}
    <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
      <div className="flex items-center gap-2.5">
        <div className="w-9 h-9 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
          <Icon name="sparkles" size={17} />
        </div>
        <div>
          <div className="text-sm sm:text-base font-black text-[var(--label)]">
            مکمل را انتخاب کنید...
          </div>
          <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
            جست و جو و افزودن مکمل‌های ورزشی، ویتامین‌ها و مکمل‌های سلامتی
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={close}
        className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors"
      >
        <Icon name="xmark" size={14} />
      </button>
    </div>

    {/* Action Strip: "افزودن مکمل" */}
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <span className="text-xs font-bold text-[var(--label-2)]">
        جست و جوی مکمل
      </span>

      <button
        type="button"
        onClick={() => setIsAddingCustom(v => !v)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
          isAddingCustom
            ? 'bg-purple-600 text-white border-purple-600'
            : 'bg-purple-500/10 text-purple-700 dark:text-purple-300 border-purple-500/25 hover:bg-purple-500/20'
        }`}
      >
        <Icon name={isAddingCustom ? 'xmark' : 'plus'} size={12} />
        <span>افزودن مکمل</span>
      </button>
    </div>

    {/* Form: افزودن مکمل سفارشی */}
    {isAddingCustom && (
      <form
        onSubmit={submitCustom}
        className="p-4 rounded-2xl bg-purple-500/10 border border-purple-500/25 space-y-3 animate-[fadeIn_0.15s_ease-out] text-xs"
      >
        <div className="font-black text-purple-800 dark:text-purple-300">
          افزودن مکمل سفارشی جدید:
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {/* نام مکمل */}
          <div className="space-y-1">
            <label className="font-bold text-[var(--label)] text-[11px] block">
              نام مکمل <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={customName}
              onChange={e => setCustomName(e.target.value)}
              placeholder="نام مکمل را وارد کنید..."
              required
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] font-bold text-xs focus:outline-none focus:border-purple-500"
            />
          </div>

          {/* مقدار مصرف */}
          <div className="space-y-1">
            <label className="font-bold text-[var(--label)] text-[11px] block">
              مقدار مصرف
            </label>
            <input
              type="text"
              value={customDosage}
              onChange={e => setCustomDosage(e.target.value)}
              placeholder="مقدار مصرف مکمل را وارد کنید..."
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500 font-mono"
            />
            <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
              {QUICK_DOSAGE_PRESETS.slice(0, 4).map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCustomDosage(p)}
                  className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* زمان مصرف */}
          <div className="space-y-1">
            <label className="font-bold text-[var(--label)] text-[11px] block">
              زمان مصرف
            </label>
            <input
              type="text"
              value={customTiming}
              onChange={e => setCustomTiming(e.target.value)}
              placeholder="زمان مصرف مکمل را وارد کنید..."
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500"
            />
            <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
              {QUICK_TIMING_PRESETS.slice(0, 4).map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCustomTiming(p)}
                  className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* نحوه مصرف */}
          <div className="space-y-1">
            <label className="font-bold text-[var(--label)] text-[11px] block">
              نحوه مصرف
            </label>
            <input
              type="text"
              value={customMethod}
              onChange={e => setCustomMethod(e.target.value)}
              placeholder="نحوه مصرف مکمل را وارد کنید..."
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] text-xs focus:outline-none focus:border-purple-500"
            />
            <div className="flex items-center gap-1 overflow-x-auto pt-0.5 scrollbar-none snap-x">
              {QUICK_METHOD_PRESETS.slice(0, 3).map((p, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCustomMethod(p)}
                  className="shrink-0 snap-start text-[9.5px] px-1.5 py-0.5 rounded bg-[var(--surface)] text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={() => setIsAddingCustom(false)}
            className="px-3 py-1.5 rounded-xl text-xs font-bold text-[var(--label-2)] cursor-pointer"
          >
            انصراف
          </button>
          <button
            type="submit"
            className="px-4 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-black text-xs cursor-pointer shadow-xs"
          >
            ثبت مکمل سفارشی
          </button>
        </div>
      </form>
    )}

    {/* Search Input: "مکمل مد نظر خود را جست و جو نمایید!"
        .picker-search is what index.css keys the keyboard-aware sheet layout on: the sheet
        lifts above the keys and the search stays put while the list scrolls under it. */}
    <div className="picker-search relative">
      <input
        type="text"
        value={searchQuery}
        onChange={e => setSearchQuery(e.target.value)}
        placeholder="مکمل مد نظر خود را جست و جو نمایید!"
        className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] font-bold focus:outline-none focus:border-purple-500 transition-colors placeholder:text-[var(--label-3)]"
      />
      <Icon
        name="search"
        size={14}
        className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
      />
      {searchQuery && (
        <button
          type="button"
          onClick={() => setSearchQuery('')}
          className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-[var(--label-3)] hover:text-[var(--label)]"
        >
          ✕
        </button>
      )}
    </div>

    {/* Categories */}
    <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x">
      {SUPPLEMENT_CATEGORIES.map(cat => (
        <button
          key={cat.id}
          type="button"
          onClick={() => setSelectedCategory(cat.id)}
          className={`shrink-0 snap-start px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
            selectedCategory === cat.id
              ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
              : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
          }`}
        >
          {cat.label}
        </button>
      ))}
    </div>

    {/* Catalog Grid grouped by biological timing window */}
    {groupedCatalog.map(group => (
      <div key={group.id} className="space-y-2">
        {/* Window Header */}
        <div className="flex items-center gap-2">
          <span className={`w-6 h-6 rounded-lg ${group.bg} ${group.color} flex items-center justify-center shrink-0`}>
            <Icon name={group.icon} size={12} />
          </span>
          <span className="text-[11px] font-black text-[var(--label)]">{group.label}</span>
          <span className="text-[9px] font-mono px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[var(--label-3)] border border-[var(--sep)]">
            {toPersianDigits(group.items.length)}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pe-1">
          {group.items.map(item => {
            const isActive = activeIds.includes(item.id)
            return (
              <div
                key={item.id}
                className={`p-3 rounded-2xl border transition-all flex flex-col justify-between gap-2 text-start ${
                  isActive
                    ? 'bg-purple-500/10 border-purple-500/40'
                    : 'bg-[var(--surface-2)] border-[var(--sep)] hover:border-purple-500/30'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-black text-xs text-[var(--label)]">
                      {item.name}
                    </span>
                    <span className="text-[9.5px] px-1.5 py-0.5 rounded-md bg-[var(--surface)] text-purple-600 dark:text-purple-400 border border-[var(--sep)] font-bold shrink-0">
                      {item.tag || 'ورزشی'}
                    </span>
                  </div>

                  {/* Timing window badge */}
                  <span className={`inline-flex items-center gap-1 mt-1.5 text-[9px] px-1.5 py-0.5 rounded-md border border-[var(--sep)] font-bold ${group.bg} ${group.color}`}>
                    <Icon name={group.icon} size={9} />
                    {group.label}
                  </span>

                  <div className="text-[10px] text-[var(--label-3)] mt-1 font-mono">
                    دوز مصرف: {item.defaultDosage}
                  </div>
                  <div className="text-[10px] text-[var(--label-3)] font-mono">
                    زمان مصرف: {item.defaultTiming}
                  </div>
                </div>

                {/* Footer: normal row, or timing chooser when this card's add-flow is open */}
                {pendingId === item.id ? (
                  <div className="pt-2 border-t border-[var(--sep)] space-y-2">
                    <div className="text-[10.5px] font-black text-[var(--label)]">
                      زمان مصرف «{item.name}» را مشخص کنید:
                    </div>

                    {/* Timing window chips */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none snap-x">
                      {TIMING_WINDOWS.map(win => (
                        <button
                          key={win.id}
                          type="button"
                          onClick={() => setChosenTiming(win.label)}
                          className={`shrink-0 snap-start px-2 py-1 rounded-lg text-[9.5px] font-bold border transition-all cursor-pointer flex items-center gap-1 ${
                            chosenTiming === win.label
                              ? `${win.bg} ${win.color} border-current`
                              : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
                          }`}
                        >
                          <Icon name={win.icon} size={9} />
                          {win.label}
                        </button>
                      ))}
                    </div>

                    {/* Quick text presets */}
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-none snap-x">
                      {QUICK_TIMING_PRESETS.slice(0, 6).map((p, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setChosenTiming(p)}
                          className={`shrink-0 snap-start text-[9px] px-1.5 py-0.5 rounded border cursor-pointer ${
                            chosenTiming === p
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-[var(--surface)] text-[var(--label-2)] border-[var(--sep)]'
                          }`}
                        >
                          {p}
                        </button>
                      ))}
                    </div>

                    {/* Optional clock time / range (e.g. ساعت ۱۸:۳۰ یا ۱۷ تا ۱۹) */}
                    <input
                      type="text"
                      value={customTime}
                      onChange={e => setCustomTime(e.target.value)}
                      placeholder="ساعت یا بازه (اختیاری — مثال: ۱۸:۳۰ یا ۱۷ تا ۱۹)"
                      className="w-full px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-[10px] text-[var(--label)] font-bold focus:outline-none focus:border-purple-500 placeholder:text-[var(--label-3)] font-mono"
                    />

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setPendingId(null)}
                        className="px-2.5 py-1 rounded-lg text-[10px] font-bold text-[var(--label-2)] cursor-pointer hover:text-[var(--label)]"
                      >
                        انصراف
                      </button>
                      <button
                        type="button"
                        onClick={() => confirmAdd(item)}
                        className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 text-white font-black text-[10px] cursor-pointer shadow-2xs flex items-center gap-1"
                      >
                        <Icon name="check" size={10} />
                        افزودن به برنامه
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-1.5 border-t border-[var(--sep)]">
                    <span className="text-[9.5px] text-[var(--label-3)] truncate max-w-[150px]">
                      {item.defaultMethod}
                    </span>

                    {isActive && customTimings[item.id] && (
                      <span className="text-[9px] px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/30 font-bold shrink-0">
                        ⏱ {customTimings[item.id]}
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => (isActive ? onToggleFromCatalog(item) : startAddFlow(item))}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[10.5px] cursor-pointer transition-colors flex items-center gap-1 shrink-0 ${
                        isActive
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 hover:bg-rose-500/25'
                          : 'bg-purple-600 hover:bg-purple-500 text-white shadow-2xs'
                      }`}
                    >
                    <span>{isActive ? '✓ در برنامه (حذف)' : '+ افزودن'}</span>
                      </button>
                    </div>
                  )}
                </div>
            )
          })}
        </div>
      </div>
    ))}

    {groupedCatalog.length === 0 && (
      <div className="p-6 text-center text-xs font-bold text-[var(--label-3)]">
        مکملی با این جست و جو یافت نشد.
      </div>
    )}
    </div>
  )
}