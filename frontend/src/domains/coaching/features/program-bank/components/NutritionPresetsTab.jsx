import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { MEAL_COMBOS_BY_SLOT } from '@domains/nutrition/lib/diet/diet-combos.js'
import BankSourceFilter from './BankSourceFilter.jsx'
import BankExpandableGrid from './BankExpandableGrid.jsx'
import ProgramBankGroup from './ProgramBankGroup.jsx'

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
  onCreateCustom,
}) {
  const [tagFilter, setTagFilter] = useState('all')
  const [slot, setSlot] = useState('breakfast')
  const [openCombo, setOpenCombo] = useState(null)

  const counts = useMemo(() => {
    const tally = { all: filteredDietPresets.length, hypertrophy: 0, cutting: 0, vegan: 0, keto: 0 }
    filteredDietPresets.forEach(item => {
      if (item.tag && tally[item.tag] !== undefined) {
        tally[item.tag] += 1
      }
    })
    return tally
  }, [filteredDietPresets])

  const visible = tagFilter === 'all'
    ? filteredDietPresets
    : filteredDietPresets.filter(item => item.tag === tagFilter)

  const customDiets = useMemo(
    () => visible.filter(item => item.isCustom),
    [visible]
  )

  const publicDiets = useMemo(
    () => visible.filter(item => !item.isCustom),
    [visible]
  )

  const combos = MEAL_COMBOS_BY_SLOT[slot] || []

  const renderDietCard = (preset, idx) => {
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
                      ? 'border-purple-500/25 bg-purple-500/12 text-purple-600 dark:text-purple-400'
                      : 'border-emerald-500/25 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300'
                  }`}
                >
                  {preset.isCustom ? 'اختصاصی مربی' : 'عمومی · ادمین'}
                </span>
                {preset.badgeFa && (
                  <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                    {preset.badgeFa}
                  </span>
                )}
              </div>
              <h4 className="m-0 mt-1 line-clamp-1 text-sm font-black text-[var(--label)]">
                {preset.nameFa}
              </h4>
              <p className="m-0 mt-0.5 line-clamp-2 text-[11px] leading-4 text-[var(--label-3)]">
                {preset.descriptionFa}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-2 text-center text-[10px]">
            <div>
              <span className="block font-black text-emerald-600 dark:text-emerald-400">{fa(preset.targetKcalAvg || 0)}</span>
              <span className="text-[9px] text-[var(--label-3)]">کالری</span>
            </div>
            <div>
              <span className="block font-black text-rose-500">{fa(preset.proteinAvg || 0)}g</span>
              <span className="text-[9px] text-[var(--label-3)]">پروتئین</span>
            </div>
            <div>
              <span className="block font-black text-amber-500">{fa(preset.carbsAvg || 0)}g</span>
              <span className="text-[9px] text-[var(--label-3)]">کربوهیدرات</span>
            </div>
            <div>
              <span className="block font-black text-sky-500">{fa(preset.fatAvg || 0)}g</span>
              <span className="text-[9px] text-[var(--label-3)]">چربی</span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-[10px] font-bold text-[var(--label-3)]">
              <span>تسهیم درشت‌مغذی‌ها</span>
              <span>P:{fa(share.protein)}% C:{fa(share.carbs)}% F:{fa(share.fat)}%</span>
            </div>
            <div className="mt-1 flex h-1.5 overflow-hidden rounded-full bg-[var(--surface-2)]">
              <span style={{ width: `${share.protein}%` }} className="bg-rose-500" />
              <span style={{ width: `${share.carbs}%` }} className="bg-amber-400" />
              <span style={{ width: `${share.fat}%` }} className="bg-sky-400" />
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setPreviewDetailItem({ type: 'diet', item: preset })}
                className="bank-lift inline-flex h-9 items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)]"
              >
                <Icon name="list" size={13} />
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
  }

  const customEmptyState = (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/40 px-5 py-7 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
        <Icon name="pencil" size={20} />
      </span>
      <h5 className="m-0 mt-2.5 text-xs font-black text-[var(--label)]">
        هنوز رژیم اختصاصی توسط شما ثبت نشده است
      </h5>
      <p className="m-0 mt-1 max-w-sm text-[11px] leading-5 text-[var(--label-3)]">
        الگوهای غذایی اختصاصی خود را با وعده‌ها و درشت‌مغذی‌های دلخواه بسازید و به شاگردان اختصاص دهید.
      </p>
      {onCreateCustom && (
        <button
          type="button"
          onClick={onCreateCustom}
          className="bank-lift mt-3 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-xs font-black text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-500"
        >
          <Icon name="plus" size={13} />
          <span>طراحی اولین رژیم اختصاصی</span>
        </button>
      )}
    </div>
  )

  const showCustomGroup = sourceFilter === 'all' || sourceFilter === 'custom'
  const showPublicGroup = sourceFilter === 'all' || sourceFilter === 'public'

  return (
    <div className="space-y-4">
      {/* Header and tag filters */}
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="m-0 flex items-center gap-2 text-sm font-black text-[var(--label)]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
            <Icon name="apple" size={16} />
          </span>
          <span>بانک الگوهای رژیم ورزشی و تغذیه مربی</span>
        </h3>
        <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {TAG_FILTERS.map(item => {
            const isActive = tagFilter === item.id
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTagFilter(item.id)}
                aria-pressed={isActive}
                className={`bank-lift flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[11px] font-bold ${
                  isActive
                    ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-600/25'
                    : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                <Icon name={item.icon} size={13} />
                <span>{item.label}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                    isActive ? 'bg-white/20 text-white' : 'bg-[var(--surface-2)] text-[var(--label-3)]'
                  }`}
                >
                  {fa(counts[item.id] || 0)}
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
        <div className="space-y-4">
          {/* Group 1: Coach Custom Diets */}
          {showCustomGroup && (
            <ProgramBankGroup
              title="بانک رژیم‌های اختصاصی مربی"
              subtitle="الگوهای تغذیه‌ای طراحی‌شده توسط شما"
              icon="pencil"
              badgeTone="emerald"
              badgeText="اختصاصی مربی"
              count={customDiets.length}
              action={
                onCreateCustom && (
                  <button
                    type="button"
                    onClick={onCreateCustom}
                    className="bank-lift inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <Icon name="plus" size={13} />
                    <span>رژیم جدید</span>
                  </button>
                )
              }
            >
              <BankExpandableGrid
                items={customDiets}
                renderItem={renderDietCard}
                gridClassName="grid grid-cols-1 gap-3 lg:grid-cols-2"
                desktopColumns={2}
                typeLabel="رژیم اختصاصی"
                emptyState={customEmptyState}
                accent="emerald"
              />
            </ProgramBankGroup>
          )}

          {/* Group 2: Public / Admin Site Diets */}
          {showPublicGroup && (
            <ProgramBankGroup
              title="بانک رژیم‌های جامع ادمین و سایت"
              subtitle="الگوهای غذایی استاندارد و مهندسی‌شده پلتفرم بیوپاد"
              icon="apple"
              badgeTone="sky"
              badgeText="بانک رسمی سایت"
              count={publicDiets.length}
            >
              <BankExpandableGrid
                items={publicDiets}
                renderItem={renderDietCard}
                gridClassName="grid grid-cols-1 gap-3 lg:grid-cols-2"
                desktopColumns={2}
                typeLabel="رژیم رسمی"
                accent="emerald"
                emptyState={
                  <div className="rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/40 px-5 py-7 text-center">
                    <p className="m-0 text-xs font-bold text-[var(--label-2)]">رژیمی در این دسته یافت نشد</p>
                  </div>
                }
              />
            </ProgramBankGroup>
          )}
        </div>
      )}

      {/* Persian Athletic Combos Section */}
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

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {combos.map((combo, idx) => {
            const isOpen = openCombo === idx
            return (
              <div
                key={combo.title}
                className="bank-card rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="font-black text-[var(--label)]">{combo.title}</span>
                  <span className="shrink-0 rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    {fa(combo.kcal)} kcal
                  </span>
                </div>
                <div className="mt-1 flex items-center gap-2 text-[10px] text-[var(--label-3)]">
                  <span>P: {fa(combo.p)}g</span>
                  <span>C: {fa(combo.c)}g</span>
                  <span>F: {fa(combo.f)}g</span>
                </div>
                <button
                  type="button"
                  onClick={() => setOpenCombo(isOpen ? null : idx)}
                  className="bank-lift mt-2 flex w-full items-center justify-between border-t border-[var(--sep)] pt-2 text-[11px] font-bold text-emerald-600 dark:text-emerald-400"
                >
                  <span>اقلام این کمبو ({fa(combo.items.length)})</span>
                  <Icon name={isOpen ? 'chevron-up' : 'chevron-down'} size={12} />
                </button>
                {isOpen && (
                  <ul className="m-0 mt-2 space-y-1 p-0 pe-3 text-[11px] text-[var(--label-2)]">
                    {combo.items.map(item => (
                      <li key={item} className="flex items-center gap-1.5">
                        <span className="h-1 w-1 rounded-full bg-emerald-500" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </div>
  )
}
