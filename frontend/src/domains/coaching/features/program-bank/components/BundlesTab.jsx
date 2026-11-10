import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import BankSourceFilter from './BankSourceFilter.jsx'
import ProgramBankGroup from './ProgramBankGroup.jsx'

const fa = toPersianDigits

const CATEGORY_FILTERS = [
  { id: 'all', label: 'همه پکیج‌ها', icon: 'layers' },
  { id: 'hypertrophy', label: 'حجم و هایپرتروفی', icon: 'arm' },
  { id: 'cutting', label: 'کات و تفکیک', icon: 'flame' },
  { id: 'wellness', label: 'مفاصل و سلامت', icon: 'shield' },
  { id: 'keto', label: 'کتوژنیک', icon: 'bolt' },
]

const PILLARS = [
  { id: 'workout', label: 'تمرین', icon: 'dumbbell', tone: 'text-amber-600 dark:text-amber-400', tile: 'bg-amber-500/12' },
  { id: 'nutrition', label: 'رژیم', icon: 'apple', tone: 'text-emerald-600 dark:text-emerald-400', tile: 'bg-emerald-500/12' },
  { id: 'supplements', label: 'مکمل', icon: 'pill', tone: 'text-violet-600 dark:text-violet-400', tile: 'bg-violet-500/12' },
]

export default function BundlesTab({
  filteredBundles = [],
  handleOpenAssignModal,
  setPreviewDetailItem,
  categoryFilter = 'all',
  setCategoryFilter,
  sourceFilter = 'all',
  onSourceFilter,
  customCount = 0,
  publicCount = 0,
  offline = false,
  onCreateCustom,
  onEditBundle,
  onDuplicateBundle,
  onDeleteBundle,
}) {
  const customBundles = filteredBundles.filter(bundle => bundle.isCustom)
  const publicBundles = filteredBundles.filter(bundle => !bundle.isCustom)

  const renderBundleCard = (bundle, idx) => {
    const workout = bundle.workout || {}
    const nutrition = bundle.nutrition || {}
    const supplements = bundle.supplements || {}
    const supplementItems = Array.isArray(supplements.items) ? supplements.items : []
    const isCustom = Boolean(bundle.isCustom)

    return (
      <article
        key={bundle.id}
        style={{ '--i': idx }}
        className="bank-card relative flex flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-sm hover:border-indigo-500/40"
      >
        <div
          className={`relative overflow-hidden bg-gradient-to-l px-4 pb-3 pt-4 text-white ${
            bundle.color || 'from-indigo-600 via-violet-600 to-purple-600'
          }`}
        >
          <span aria-hidden="true" className="bank-aurora pointer-events-none absolute -top-10 end-0 h-28 w-28 rounded-full bg-white/25 blur-2xl" />
          <div className="relative flex items-start gap-3">
            <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
              <span aria-hidden="true" className="bank-halo absolute inset-0 rounded-2xl border-2 border-white/50" />
              <Icon name={bundle.icon || 'rocket'} size={20} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-1">
                <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-black ring-1 ring-white/25">
                  {bundle.badge || (isCustom ? 'پکیج اختصاصی مربی' : 'پکیج جامع')}
                </span>
                {bundle.duration && (
                  <span className="whitespace-nowrap rounded-full bg-black/15 px-2 py-0.5 text-[10px] font-bold">
                    {bundle.duration}
                  </span>
                )}
              </div>
              <h4 className="m-0 mt-1.5 line-clamp-2 text-[13px] font-black leading-5 sm:text-sm">
                {bundle.title}
              </h4>
            </div>

            {isCustom && (
              <div className="relative flex shrink-0 items-center gap-0.5 rounded-xl bg-black/15 p-0.5">
                <button
                  type="button"
                  onClick={() => onEditBundle?.(bundle)}
                  title="ویرایش پکیج"
                  aria-label="ویرایش پکیج"
                  className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-white/90 hover:bg-white/15 hover:text-white"
                >
                  <Icon name="pencil" size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => onDuplicateBundle?.(bundle)}
                  title="تکثیر پکیج"
                  aria-label="تکثیر پکیج"
                  className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-white/90 hover:bg-white/15 hover:text-white"
                >
                  <Icon name="copy" size={12} />
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteBundle?.(bundle)}
                  title="حذف از بانک"
                  aria-label="حذف از بانک"
                  className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-white/90 hover:bg-rose-500/40 hover:text-white"
                >
                  <Icon name="trash" size={12} />
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col gap-3 p-4">
          <p className="m-0 line-clamp-2 text-[11px] leading-5 text-[var(--label-2)]">{bundle.subtitle}</p>

          <div className="flex flex-wrap items-center gap-1">
            <span className="rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
              سطح: {bundle.level || 'متوسط'}
            </span>
            <span className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-black text-indigo-700 dark:text-indigo-300">
              ۳ بخش هم‌زمان
            </span>
            <span
              className={`rounded-lg border px-2 py-0.5 text-[10px] font-black ${
                isCustom
                  ? 'border-purple-500/25 bg-purple-500/10 text-purple-600 dark:text-purple-300'
                  : 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
              }`}
            >
              {isCustom ? 'اختصاصی مربی' : 'عمومی · ادمین'}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {PILLARS.map((pillar, pillarIndex) => {
              const value =
                pillar.id === 'workout'
                  ? workout.splitTitle || 'روتین انتخابی'
                  : pillar.id === 'nutrition'
                    ? nutrition.targetKcal
                      ? `${fa(nutrition.targetKcal)} kcal`
                      : 'رژیم انتخابی'
                    : supplementItems.length
                      ? `${fa(supplementItems.length)} مکمل`
                      : 'استک انتخابی'
              const note =
                pillar.id === 'workout'
                  ? workout.daysCount
                    ? `${fa(workout.daysCount)} روز در هفته`
                    : 'روتین تمرینی'
                  : pillar.id === 'nutrition'
                    ? nutrition.proteinG
                      ? `${fa(nutrition.proteinG)}g پروتئین`
                      : 'برنامه غذایی'
                    : 'استک هدفمند'
              return (
                <div
                  key={pillar.id}
                  style={{ '--i': pillarIndex }}
                  className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 p-2"
                >
                  <div className={`flex items-center gap-1 text-[10px] font-black ${pillar.tone}`}>
                    <span className={`grid h-5 w-5 place-items-center rounded-lg ${pillar.tile}`}>
                      <Icon name={pillar.icon} size={11} />
                    </span>
                    <span>{pillar.label}</span>
                  </div>
                  <div className="mt-1 truncate text-[11px] font-black text-[var(--label)]">{value}</div>
                  <div className="mt-0.5 truncate text-[10px] text-[var(--label-3)]">{note}</div>
                </div>
              )
            })}
          </div>

          <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--sep)] pt-3">
            <button
              type="button"
              onClick={() => setPreviewDetailItem?.({ type: 'bundle', item: bundle })}
              className="bank-lift inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)] hover:text-[var(--label)]"
            >
              <Icon name="expand" size={13} />
              <span>مشاهده جزئیات</span>
            </button>

            <button
              type="button"
              onClick={() => handleOpenAssignModal('bundle', bundle.title, bundle)}
              className="bank-lift inline-flex h-9 items-center gap-1.5 rounded-xl bg-indigo-600 px-3 text-[11px] font-black text-white shadow-sm shadow-indigo-600/25 hover:bg-indigo-500"
            >
              <Icon name="check" size={13} />
              <span>اعمال روی پرونده شاگرد</span>
            </button>
          </div>
        </div>
      </article>
    )
  }

  const renderGrid = (items, emptyState) => (
    <div key={`${sourceFilter}-${categoryFilter}`} className="bank-stagger grid grid-cols-1 gap-3 lg:grid-cols-2">
      {items.length > 0 ? items.map(renderBundleCard) : emptyState}
    </div>
  )

  const customEmptyState = (
    <div className="col-span-full flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/40 px-5 py-7 text-center">
      <span className="grid h-11 w-11 place-items-center rounded-2xl bg-indigo-500/10 text-indigo-600 dark:text-indigo-400">
        <Icon name="pencil" size={20} />
      </span>
      <h5 className="m-0 mt-2.5 text-xs font-black text-[var(--label)]">هنوز پکیج اختصاصی نساخته‌ای</h5>
      <p className="m-0 mt-1 max-w-sm text-[11px] leading-5 text-[var(--label-3)]">
        روتین، رژیم و استک اختصاصی خودت را در یک پکیج ۳۶۰ درجه جمع کن و با یک کلیک روی شاگرد اعمال کن.
      </p>
      {onCreateCustom && (
        <button
          type="button"
          onClick={onCreateCustom}
          className="bank-lift mt-3 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-1.5 text-xs font-black text-white shadow-sm shadow-indigo-600/25 hover:bg-indigo-500"
        >
          <Icon name="plus" size={13} />
          <span>ساخت اولین پکیج اختصاصی</span>
        </button>
      )}
    </div>
  )

  const publicEmptyState = (
    <div className="col-span-full rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/40 px-5 py-7 text-center">
      <p className="m-0 text-xs font-bold text-[var(--label-2)]">پکیجی در این دسته یافت نشد</p>
    </div>
  )

  const showCustomGroup = sourceFilter === 'all' || sourceFilter === 'custom'
  const showPublicGroup = sourceFilter === 'all' || sourceFilter === 'public'

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="m-0 flex items-center gap-2 text-sm font-black text-[var(--label)]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
            <Icon name="rocket" size={16} />
          </span>
          <span>پکیج‌های ۳۶۰ درجه مربی</span>
        </h3>
        <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
          {CATEGORY_FILTERS.map(filter => {
            const isActive = categoryFilter === filter.id
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setCategoryFilter?.(filter.id)}
                aria-pressed={isActive}
                className={`bank-lift flex h-9 shrink-0 items-center gap-1.5 rounded-xl px-2.5 text-[11px] font-bold ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                    : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                <Icon name={filter.icon} size={13} />
                <span>{filter.label}</span>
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
        accent="indigo"
        offline={offline}
      />

      {filteredBundles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sep)] bg-[var(--surface)] px-5 py-10 text-center">
          <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
            <Icon name="layers" size={20} />
          </span>
          <p className="m-0 text-xs font-black text-[var(--label)]">پکیجی با این فیلتر پیدا نشد</p>
          <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">دسته دیگری را انتخاب کنید یا عبارت جستجو را پاک کنید.</p>
          {(categoryFilter !== 'all' || sourceFilter !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setCategoryFilter?.('all')
                onSourceFilter?.('all')
              }}
              className="bank-lift mt-3 h-9 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)]"
            >
              نمایش همه پکیج‌ها
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {showCustomGroup && (
            <ProgramBankGroup
              title="پکیج‌های اختصاصی من"
              subtitle="ترکیب دلخواه خودت از روتین، رژیم و استک مکمل"
              icon="pencil"
              badgeTone="purple"
              badgeText="اختصاصی مربی"
              count={customBundles.length}
              bare
              action={
                onCreateCustom && (
                  <button
                    type="button"
                    onClick={onCreateCustom}
                    className="bank-lift inline-flex items-center gap-1.5 rounded-xl border border-indigo-500/30 bg-indigo-500/10 px-3 py-1.5 text-xs font-bold text-indigo-700 dark:text-indigo-300 hover:bg-indigo-500/20"
                  >
                    <Icon name="plus" size={13} />
                    <span>پکیج جدید</span>
                  </button>
                )
              }
            >
              {renderGrid(customBundles, customEmptyState)}
            </ProgramBankGroup>
          )}

          {showPublicGroup && (
            <ProgramBankGroup
              title="پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)"
              subtitle="پکیج‌های آماده پلتفرم بیوپاد؛ تمرین، رژیم و مکمل در یک بسته"
              icon="crown"
              badgeTone="sky"
              badgeText="بانک عمومی ادمین"
              count={publicBundles.length}
              bare
            >
              {renderGrid(publicBundles, publicEmptyState)}
            </ProgramBankGroup>
          )}
        </div>
      )}
    </div>
  )
}
