import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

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
  filteredBundles,
  handleOpenAssignModal,
  setPreviewDetailItem,
  categoryFilter = 'all',
  setCategoryFilter,
}) {
  return (
    <div className="space-y-3.5">
      <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
        <h3 className="m-0 flex items-center gap-2 text-sm font-black text-[var(--label)]">
          <span className="grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-indigo-500/12 text-indigo-600 dark:text-indigo-400">
            <Icon name="rocket" size={16} />
          </span>
          <span>پکیج‌های جامع ۳۶۰ درجه (تمرین + رژیم + مکمل)</span>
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

      {filteredBundles.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sep)] bg-[var(--surface)] px-5 py-10 text-center">
          <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
            <Icon name="layers" size={20} />
          </span>
          <p className="m-0 text-xs font-black text-[var(--label)]">پکیجی با این فیلتر پیدا نشد</p>
          <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">دسته دیگری را انتخاب کنید یا عبارت جستجو را پاک کنید.</p>
          {categoryFilter !== 'all' && (
            <button
              type="button"
              onClick={() => setCategoryFilter?.('all')}
              className="bank-lift mt-3 h-9 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)]"
            >
              نمایش همه پکیج‌ها
            </button>
          )}
        </div>
      ) : (
        <div key={categoryFilter} className="bank-stagger grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filteredBundles.map((bundle, idx) => (
            <article
              key={bundle.id}
              style={{ '--i': idx }}
              className="bank-card relative flex flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-sm hover:border-indigo-500/40"
            >
              <div className={`relative overflow-hidden bg-gradient-to-l ${bundle.color} px-4 pb-3 pt-4 text-white`}>
                <span aria-hidden="true" className="bank-aurora pointer-events-none absolute -top-10 end-0 h-28 w-28 rounded-full bg-white/25 blur-2xl" />
                <div className="relative flex items-start gap-3">
                  <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white/15 ring-1 ring-white/30 backdrop-blur-sm">
                    <span aria-hidden="true" className="bank-halo absolute inset-0 rounded-2xl border-2 border-white/50" />
                    <Icon name={bundle.icon} size={20} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1">
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-black ring-1 ring-white/25">
                        {bundle.badge}
                      </span>
                      <span className="rounded-full bg-black/15 px-2 py-0.5 text-[10px] font-bold">
                        {bundle.duration}
                      </span>
                    </div>
                    <h4 className="m-0 mt-1.5 line-clamp-2 text-[13px] font-black leading-5 sm:text-sm">
                      {bundle.title}
                    </h4>
                  </div>
                </div>
              </div>

              <div className="flex flex-1 flex-col gap-3 p-4">
                <p className="m-0 line-clamp-2 text-[11px] leading-5 text-[var(--label-2)]">{bundle.subtitle}</p>

                <div className="flex flex-wrap items-center gap-1">
                  <span className="rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                    سطح: {bundle.level}
                  </span>
                  <span className="rounded-lg border border-indigo-500/25 bg-indigo-500/10 px-2 py-0.5 text-[10px] font-black text-indigo-700 dark:text-indigo-300">
                    ۳ بخش هم‌زمان
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {PILLARS.map((pillar, pillarIndex) => {
                    const value =
                      pillar.id === 'workout'
                        ? bundle.workout.splitTitle
                        : pillar.id === 'nutrition'
                          ? `${fa(bundle.nutrition.targetKcal)} kcal`
                          : `${fa(bundle.supplements.items.length)} مکمل`
                    const note =
                      pillar.id === 'workout'
                        ? `${fa(bundle.workout.daysCount)} روز در هفته`
                        : pillar.id === 'nutrition'
                          ? `${fa(bundle.nutrition.proteinG)}g پروتئین`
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
                    onClick={() => setPreviewDetailItem({ type: 'bundle', item: bundle })}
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
          ))}
        </div>
      )}
    </div>
  )
}
