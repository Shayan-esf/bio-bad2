import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { MEAL_COMBOS_BY_SLOT } from '@domains/nutrition/lib/diet/diet-combos.js'
import BankSourceFilter from './BankSourceFilter.jsx'

const fa = toPersianDigits

const TAG_FILTERS = [
  { id: 'all', label: 'همه رژیم‌ها', icon: 'apple' },
  { id: 'hypertrophy', label: 'حجم خشک', icon: 'arm' },
  { id: 'cutting', label: 'کات و چربی‌سوزی', icon: 'flame' },
  { id: 'vegan', label: 'گیاهی', icon: 'tree' },
  { id: 'keto', label: 'کتوژنیک', icon: 'plate' },
]

const TAG_ICON = { hypertrophy: 'arm', cutting: 'flame', vegan: 'tree', keto: 'plate' }

const MEAL_SLOTS = [
  { id: 'breakfast', label: 'صبحانه', icon: 'sunrise' },
  { id: 'lunch', label: 'ناهار', icon: 'sun' },
  { id: 'dinner', label: 'شام', icon: 'moon' },
  { id: 'snack', label: 'میان‌وعده', icon: 'cookie' },
]

const macroShare = preset => {
  const protein = (preset.proteinAvg || 0) * 4
  const carbs = (preset.carbsAvg || 0) * 4
  const fat = (preset.fatAvg || 0) * 9
  const total = protein + carbs + fat || 1
  return {
    protein: Math.round((protein / total) * 100),
    carbs: Math.round((carbs / total) * 100),
    fat: Math.max(0, 100 - Math.round((protein / total) * 100) - Math.round((carbs / total) * 100)),
  }
}

export default function NutritionPresetsTab({
  filteredDietPresets,
  handleOpenAssignModal,
  setPreviewDetailItem,
  sourceFilter = 'all',
  onSourceFilter,
  publicCount = 0,
  customCount = 0,
  offline = false,
  onEditCustom,
  onDuplicateCustom,
  onDeleteCustom,
}) {
  const [tagFilter, setTagFilter] = useState('all')
  const [slot, setSlot] = useState('breakfast')
  const [openCombo, setOpenCombo] = useState(null)

  const counts = useMemo(() => {
    const tally = { all: filteredDietPresets.length }
    TAG_FILTERS.forEach(filter => {
      if (filter.id !== 'all') tally[filter.id] = filteredDietPresets.filter(p => p.tag === filter.id).length
    })
    return tally
  }, [filteredDietPresets])

  const visible =
    tagFilter === 'all' ? filteredDietPresets : filteredDietPresets.filter(preset => preset.tag === tagFilter)
  const combos = MEAL_COMBOS_BY_SLOT[slot] || []

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="m-0 flex items-center gap-2 text-sm font-black text-[var(--label)]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <Icon name="apple" size={16} />
          </span>
          <span>بانک الگوهای رژیم ورزشی و تغذیه مربی (۷ روزه)</span>
        </h3>
        <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {TAG_FILTERS.map(filter => {
            const isActive = tagFilter === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setTagFilter(filter.id)}
                aria-pressed={isActive}
                className={`bank-lift flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                    : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                <Icon name={filter.icon} size={13} />
                <span>{filter.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                  }`}
                >
                  {fa(counts[filter.id] || 0)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <BankSourceFilter
        value={sourceFilter}
        onChange={onSourceFilter}
        publicCount={publicCount}
        customCount={customCount}
        accent="emerald"
        offline={offline}
      />

      {visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sep)] bg-[var(--surface)] px-5 py-10 text-center">
          <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
            <Icon name="magnifier" size={20} />
          </span>
          <p className="m-0 text-xs font-black text-[var(--label)]">رژیمی با این فیلتر پیدا نشد</p>
          <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">عبارت جستجو را کوتاه‌تر کنید یا دسته دیگری را ببینید.</p>
          <button
            type="button"
            onClick={() => {
              setTagFilter('all')
              onSourceFilter?.('all')
            }}
            className="bank-lift mt-3 h-9 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)]"
          >
            نمایش همه رژیم‌ها
          </button>
        </div>
      ) : (
        <div key={tagFilter} className="bank-stagger grid grid-cols-1 gap-3 lg:grid-cols-2">
          {visible.map((preset, idx) => {
            const share = macroShare(preset)
            const slotCount = preset.meals
              ? Object.values(preset.meals).filter(slotItems => slotItems?.length > 0).length
              : 5
            return (
              <article
                key={preset.id}
                style={{ '--i': idx }}
                className="bank-card relative flex flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-sm hover:border-emerald-500/40"
              >
                <span aria-hidden="true" className="bank-bar block h-1 w-full bg-gradient-to-l from-emerald-400 via-teal-400 to-cyan-400" />

                <div className="flex flex-1 flex-col gap-3 p-4">
                  <div className="flex items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-md shadow-emerald-500/25">
                      <Icon name={TAG_ICON[preset.tag] || 'apple'} size={20} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1">
                        <span
                          className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${
                            preset.isCustom
                              ? 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                              : 'border-cyan-500/25 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                          }`}
                        >
                          {preset.isCustom ? 'اختصاصی مربی' : 'عمومی · ادمین'}
                        </span>
                        <span className="rounded-full border border-emerald-500/25 bg-emerald-500/12 px-2 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                          {preset.badgeFa}
                        </span>
                        <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-3)]">
                          ۷ روز · {fa(slotCount)} وعده
                        </span>
                      </div>
                      <h4 className="m-0 mt-1.5 line-clamp-2 text-[13px] font-black leading-5 text-[var(--label)]">
                        {preset.nameFa}
                      </h4>
                    </div>
                  </div>

                  <p className="m-0 line-clamp-2 text-[11px] leading-5 text-[var(--label-2)]">
                    {preset.descriptionFa}
                  </p>

                  <div className="flex flex-wrap gap-1">
                    {(preset.tags || []).slice(0, 3).map(tag => (
                      <span key={tag} className="rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] text-[var(--label-2)]">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 p-3">
                    <div className="flex items-end justify-between gap-2">
                      <div>
                        <div className="text-[10px] font-bold text-[var(--label-3)]">کالری روزانه</div>
                        <div className="text-base font-black leading-6 text-[var(--label)]">
                          {fa(preset.targetKcalAvg)}
                          <span className="ms-1 text-[10px] font-bold text-[var(--label-3)]">kcal</span>
                        </div>
                      </div>
                      <div className="flex gap-3 text-center">
                        <div>
                          <div className="text-[10px] font-bold text-blue-600 dark:text-blue-400">پروتئین</div>
                          <div className="text-xs font-black text-[var(--label)]">{fa(preset.proteinAvg)}g</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400">کربو</div>
                          <div className="text-xs font-black text-[var(--label)]">{fa(preset.carbsAvg)}g</div>
                        </div>
                        <div>
                          <div className="text-[10px] font-bold text-rose-600 dark:text-rose-400">چربی</div>
                          <div className="text-xs font-black text-[var(--label)]">{fa(preset.fatAvg)}g</div>
                        </div>
                      </div>
                    </div>

                    <div className="mt-2.5 flex h-2 gap-0.5 overflow-hidden rounded-full bg-[var(--surface)]">
                      <span className="bank-bar h-full rounded-s-full bg-blue-500" style={{ width: `${share.protein}%`, animationDelay: '120ms' }} />
                      <span className="bank-bar h-full bg-amber-500" style={{ width: `${share.carbs}%`, animationDelay: '220ms' }} />
                      <span className="bank-bar h-full rounded-e-full bg-rose-500" style={{ width: `${share.fat}%`, animationDelay: '320ms' }} />
                    </div>
                    <div className="mt-1.5 flex justify-between text-[9px] font-bold text-[var(--label-3)]">
                      <span>پ {fa(share.protein)}٪</span>
                      <span>ک {fa(share.carbs)}٪</span>
                      <span>چ {fa(share.fat)}٪</span>
                    </div>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setPreviewDetailItem({ type: 'diet', item: preset })}
                        className="bank-lift inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)]"
                      >
                        <Icon name="calendar" size={13} />
                        <span>برنامه ۷ روزه</span>
                      </button>
                      {preset.isCustom && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditCustom?.(preset)}
                            title="ویرایش رژیم"
                            aria-label="ویرایش رژیم"
                            className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400"
                          >
                            <Icon name="pencil" size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDuplicateCustom?.(preset)}
                            title="تکثیر رژیم"
                            aria-label="تکثیر رژیم"
                            className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-emerald-500/10 hover:text-emerald-600 dark:hover:text-emerald-400"
                          >
                            <Icon name="copy" size={13} />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCustom?.(preset.id)}
                            title="حذف از بانک"
                            aria-label="حذف از بانک"
                            className="bank-lift grid h-8 w-8 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => handleOpenAssignModal('diet', preset.nameFa, preset)}
                      className="bank-lift inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3 text-[11px] font-black text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-500"
                    >
                      <Icon name="check" size={13} />
                      <span>اعمال رژیم روی شاگرد</span>
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      <section className="bank-rise space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
          <h4 className="m-0 flex items-center gap-2 text-xs font-black text-[var(--label)] sm:text-sm">
            <span className="grid h-7 w-7 place-items-center rounded-xl bg-amber-500/12 text-amber-600 dark:text-amber-400">
              <Icon name="utensils" size={14} />
            </span>
            <span>کمبوهای آماده و سریع وعده‌های ورزشی (Iranian Athletic Combos)</span>
          </h4>
          <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
            {MEAL_SLOTS.map(item => {
              const isActive = slot === item.id
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    setSlot(item.id)
                    setOpenCombo(null)
                  }}
                  aria-pressed={isActive}
                  className={`bank-lift flex h-8 shrink-0 items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold ${
                    isActive
                      ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/25'
                      : 'border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  <Icon name={item.icon} size={12} />
                  <span>{item.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div key={slot} className="bank-stagger grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {combos.map((combo, idx) => {
            const isOpen = openCombo === combo.id
            return (
              <div
                key={combo.id || idx}
                style={{ '--i': idx }}
                className="bank-card overflow-hidden rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60"
              >
                <button
                  type="button"
                  onClick={() => setOpenCombo(isOpen ? null : combo.id)}
                  aria-expanded={isOpen}
                  className="flex w-full items-start gap-2 p-3 text-start"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[11px] font-black text-[var(--label)]">{combo.title}</span>
                    <span className="mt-1 block text-[10px] font-bold text-emerald-600 dark:text-emerald-400">{combo.badge}</span>
                  </span>
                  <Icon
                    name="chevronDown"
                    size={14}
                    className={`mt-0.5 shrink-0 text-[var(--label-3)] transition-transform ${isOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {isOpen && (
                  <div className="bank-bump space-y-1 border-t border-[var(--sep)] bg-[var(--surface)] p-2.5">
                    <p className="m-0 text-[11px] leading-5 text-[var(--label-2)]">{combo.desc}</p>
                    {(combo.items || []).map(item => (
                      <div key={item.name} className="flex items-center justify-between gap-2 text-[11px]">
                        <span className="min-w-0 flex-1 truncate text-[var(--label-2)]">{item.name}</span>
                        <span className="shrink-0 font-bold text-[var(--label-3)]">
                          {fa(item.grams)}g · {fa(item.kcal)} kcal
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
