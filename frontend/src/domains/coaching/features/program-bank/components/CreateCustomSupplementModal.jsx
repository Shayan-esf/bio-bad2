import { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  SUPPLEMENT_STACKS,
  SUPPLEMENT_CATALOG,
  filterSupplements,
} from '@domains/nutrition/lib/supplements/supplement-catalog.js'
import BankOverlay from './BankOverlay.jsx'

const fa = toPersianDigits

const createDraft = () => ({
  title: '',
  desc: '',
  target: '',
  supplements: [],
  published: true,
})

const cloneSupplements = list => JSON.parse(JSON.stringify(list || []))

const blankSupplement = () => ({
  id: `sup_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
  name: '',
  dosage: '',
  timing: '',
  method: '',
})

/* The supplement designer: full-viewport page like the routine and diet designers. Rows come from
 * the scientific catalog (with its default dose/timing/method) or are typed by hand. mode 'admin'
 * adds the publish switch and leaves saving/closing to the admin tab. */
export default function CreateCustomSupplementModal({
  isOpen,
  onClose,
  onSave,
  initialItem = null,
  mode = 'coach',
  saving = false,
}) {
  const [draft, setDraft] = useState(createDraft)
  const [searchQuery, setSearchQuery] = useState('')
  const [error, setError] = useState('')

  const isEdit = Boolean(initialItem?.id)
  const isAdmin = mode === 'admin'

  useEffect(() => {
    if (!isOpen) return
    setDraft(
      initialItem
        ? { ...createDraft(), ...initialItem, supplements: cloneSupplements(initialItem.supplements) }
        : createDraft()
    )
    setSearchQuery('')
    setError('')
  }, [isOpen, initialItem])

  const searchResults = useMemo(() => {
    const q = searchQuery.trim()
    if (q.length < 2) return []
    return filterSupplements(SUPPLEMENT_CATALOG, q, 'all').slice(0, 8)
  }, [searchQuery])

  const patchSupplement = (index, patch) =>
    setDraft(current => ({
      ...current,
      supplements: current.supplements.map((item, i) => (i === index ? { ...item, ...patch } : item)),
    }))

  const handleAddFromCatalog = catalogItem => {
    setDraft(current => ({
      ...current,
      supplements: [
        ...current.supplements,
        {
          id: `sup_${catalogItem.id}_${Date.now()}`,
          name: catalogItem.name,
          dosage: catalogItem.defaultDosage || '',
          timing: catalogItem.defaultTiming || '',
          method: catalogItem.defaultMethod || '',
        },
      ],
    }))
    setSearchQuery('')
    setError('')
  }

  const handleAddManual = () =>
    setDraft(current => ({ ...current, supplements: [...current.supplements, blankSupplement()] }))

  const handleRemove = index =>
    setDraft(current => ({ ...current, supplements: current.supplements.filter((_, i) => i !== index) }))

  const handleMove = (index, dir) => {
    const target = index + dir
    if (target < 0 || target >= draft.supplements.length) return
    setDraft(current => {
      const next = [...current.supplements]
      ;[next[index], next[target]] = [next[target], next[index]]
      return { ...current, supplements: next }
    })
  }

  const handleLoadTemplate = stackId => {
    const stack = SUPPLEMENT_STACKS.find(s => s.id === stackId)
    if (!stack) return
    setDraft(current => ({
      ...current,
      title: current.title.trim() ? current.title : stack.name,
      desc: current.desc.trim() ? current.desc : stack.desc || '',
      target: current.target.trim() ? current.target : stack.target || '',
      supplements: cloneSupplements(stack.supplements),
    }))
    setError('')
  }

  const handleSubmit = event => {
    event.preventDefault()
    if (saving) return
    const title = draft.title.trim()
    if (!title) {
      setError('نام استک را وارد کنید تا در بانک ذخیره شود.')
      return
    }
    if (!draft.supplements.some(s => s.name?.trim())) {
      setError('حداقل یک مکمل به استک اضافه کنید.')
      return
    }
    onSave?.({ ...draft, title, ...(isEdit ? { id: initialItem.id } : {}) })
  }

  return (
    <BankOverlay open={isOpen} onClose={onClose} label={isEdit ? 'ویرایش استک مکمل' : 'طراحی استک مکمل جدید'} full>
      <form onSubmit={handleSubmit} className="flex h-full min-h-0 flex-col">
        <header className="flex items-center gap-3 border-b border-[var(--sep)] bg-gradient-to-l from-violet-500/12 via-transparent to-transparent px-4 pb-3 pt-[calc(var(--sat)+12px)] sm:px-6">
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن صفحه طراحی"
            className="bank-lift grid h-10 w-10 shrink-0 place-items-center rounded-2xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]"
          >
            <Icon name="xmark" size={16} />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="m-0 truncate text-sm font-black text-[var(--label)] sm:text-base">
              {isEdit
                ? isAdmin ? 'ویرایش استک عمومی' : 'ویرایش استک سفارشی مربی'
                : isAdmin ? 'طراحی استک مکمل عمومی جدید' : 'طراحی استک مکمل جدید مربی'}
            </h2>
            <p className="m-0 mt-0.5 truncate text-[11px] font-bold text-[var(--label-3)]">
              {fa(draft.supplements.length)} مکمل ·{' '}
              {isAdmin ? 'بانک عمومی مکمل ادمین' : 'ذخیره در بانک مکمل مربی'}
            </p>
          </div>
          <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-violet-500/25 bg-violet-500/10 px-2.5 py-1 text-[10px] font-black text-violet-700 dark:text-violet-300 sm:inline-flex">
            <Icon name="sparkles" size={12} />
            پیش‌نویس زنده
          </span>
        </header>

        <div className="bank-scroll-y min-h-0 flex-1 overflow-y-auto overscroll-contain">
          <div className="mx-auto w-full max-w-3xl space-y-4 px-4 py-4 sm:px-6 sm:py-6">
            <section className="bank-rise space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm">
              <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
                <span className="grid h-7 w-7 place-items-center rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400">
                  <Icon name="bookmark" size={14} />
                </span>
                <span>شناسنامه استک</span>
              </div>

              <div>
                <label htmlFor="stack-title" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                  نام استک *
                </label>
                <input
                  id="stack-title"
                  type="text"
                  value={draft.title}
                  onChange={event => {
                    setDraft(current => ({ ...current, title: event.target.value }))
                    setError('')
                  }}
                  placeholder="مثال: استک حجم خشک و هایپرتروفی"
                  className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[13px] font-bold text-[var(--label)] outline-none transition-colors placeholder:font-medium placeholder:text-[var(--label-3)] focus:border-violet-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div>
                  <label htmlFor="stack-desc" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                    ترکیب کلی
                  </label>
                  <input
                    id="stack-desc"
                    type="text"
                    value={draft.desc}
                    onChange={event => setDraft(current => ({ ...current, desc: event.target.value }))}
                    placeholder="مثال: پروتئین وی + کراتین + مولتی ویتامین"
                    className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label)] outline-none focus:border-violet-500"
                  />
                </div>
                <div>
                  <label htmlFor="stack-target" className="mb-1 block text-[11px] font-bold text-[var(--label-2)]">
                    هدف و کاربرد
                  </label>
                  <input
                    id="stack-target"
                    type="text"
                    value={draft.target}
                    onChange={event => setDraft(current => ({ ...current, target: event.target.value }))}
                    placeholder="مثال: افزایش حجم عضلانی خالص بدون چربی"
                    className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-xs text-[var(--label)] outline-none focus:border-violet-500"
                  />
                </div>
              </div>

              {!isEdit && (
                <div className="rounded-2xl border border-dashed border-violet-500/35 bg-violet-500/5 p-3">
                  <label htmlFor="stack-template" className="mb-1.5 flex items-center gap-1.5 text-[11px] font-black text-violet-700 dark:text-violet-300">
                    <Icon name="bolt" size={13} />
                    <span>شروع سریع از استک پایه</span>
                  </label>
                  <select
                    id="stack-template"
                    value=""
                    onChange={event => handleLoadTemplate(event.target.value)}
                    className="h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label-2)] outline-none focus:border-violet-500"
                  >
                    <option value="">یک استک آماده را به‌عنوان پیش‌نویس بارگذاری کنید…</option>
                    {SUPPLEMENT_STACKS.map(stack => (
                      <option key={stack.id} value={stack.id}>
                        {stack.name}
                      </option>
                    ))}
                  </select>
                  <p className="m-0 mt-1.5 text-[10px] leading-4 text-[var(--label-3)]">
                    مکمل‌ها و دوزهای استک انتخابی در پیش‌نویس کپی می‌شود؛ سپس آزادانه ویرایش کنید.
                  </p>
                </div>
              )}

              {isAdmin && (
                <button
                  type="button"
                  onClick={() => setDraft(current => ({ ...current, published: !(current.published !== false) }))}
                  aria-pressed={draft.published !== false}
                  className={`bank-lift flex w-full items-center justify-between gap-2 rounded-2xl border px-3 py-2.5 text-start ${
                    draft.published !== false
                      ? 'border-violet-500/35 bg-violet-500/8'
                      : 'border-[var(--sep)] bg-[var(--surface-2)]'
                  }`}
                >
                  <span className="min-w-0">
                    <span className="block text-[11px] font-black text-[var(--label)]">انتشار عمومی برای همه مربیان</span>
                    <span className="mt-0.5 block text-[10px] text-[var(--label-3)]">
                      {draft.published !== false ? 'در بانک عمومی مکمل همه مربیان دیده می‌شود.' : 'پیش‌نویس؛ فقط در پنل ادمین دیده می‌شود.'}
                    </span>
                  </span>
                  <span className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${draft.published !== false ? 'bg-violet-600' : 'bg-[var(--sep)]'}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${draft.published !== false ? 'start-[22px]' : 'start-0.5'}`} />
                  </span>
                </button>
              )}
            </section>

            <section className="bank-rise space-y-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm" style={{ animationDelay: '60ms' }}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-black text-[var(--label)]">
                  <span className="grid h-7 w-7 place-items-center rounded-xl bg-violet-500/12 text-violet-600 dark:text-violet-400">
                    <Icon name="pill" size={14} />
                  </span>
                  <span>مکمل‌های استک ({fa(draft.supplements.length)})</span>
                </div>
                <button
                  type="button"
                  onClick={handleAddManual}
                  className="bank-lift inline-flex h-8 items-center gap-1 rounded-xl border border-violet-500/30 bg-violet-500/10 px-2.5 text-[10px] font-black text-violet-700 dark:text-violet-300"
                >
                  <Icon name="plus" size={12} />
                  <span>مکمل دستی</span>
                </button>
              </div>

              <div>
                <label htmlFor="supplement-search" className="mb-1 block text-[10px] font-bold text-[var(--label-3)]">
                  جستجو و افزودن از کاتالوگ علمی مکمل‌ها
                </label>
                <div className="relative">
                  <Icon
                    name="magnifier"
                    size={15}
                    className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
                  />
                  <input
                    id="supplement-search"
                    type="text"
                    value={searchQuery}
                    onChange={event => setSearchQuery(event.target.value)}
                    placeholder="کراتین، وی، امگا ۳... (حداقل ۲ حرف)"
                    className="h-11 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] pe-3 ps-9 text-xs font-bold text-[var(--label)] outline-none focus:border-violet-500"
                  />
                </div>

                {searchResults.length > 0 && (
                  <div className="bank-bump mt-1.5 max-h-56 space-y-0.5 overflow-y-auto rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-1 shadow-lg">
                    {searchResults.map(item => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleAddFromCatalog(item)}
                        className="bank-lift flex w-full items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-start text-xs font-bold text-[var(--label)] hover:bg-violet-500/10 hover:text-violet-700 dark:hover:text-violet-300"
                      >
                        <span className="min-w-0 flex-1 truncate">{item.name}</span>
                        <span className="shrink-0 text-[10px] font-medium text-[var(--label-3)]">{item.defaultDosage}</span>
                        <span className="flex shrink-0 items-center gap-1 text-[10px] font-medium text-[var(--label-3)]">
                          <Icon name="plus" size={11} />
                          افزودن
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {searchQuery.trim().length >= 2 && searchResults.length === 0 && (
                  <p className="mt-1.5 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-[11px] font-bold text-[var(--label-3)]">
                    مکملی با این نام پیدا نشد؛ می‌توانید مکمل دستی اضافه کنید.
                  </p>
                )}
              </div>

              {draft.supplements.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-8 text-center">
                  <Icon name="pill" size={22} className="mx-auto mb-2 text-[var(--label-3)]" />
                  <p className="m-0 text-xs font-bold text-[var(--label-2)]">هنوز مکملی اضافه نشده است</p>
                  <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">از کاتالوگ بالا جستجو کنید یا مکمل دستی بسازید.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {draft.supplements.map((item, index) => (
                    <div key={item.id || index} className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/50 p-3">
                      <div className="flex items-start gap-2">
                        <span className="grid h-6 w-6 shrink-0 place-items-center rounded-lg bg-violet-500/12 text-[11px] font-black text-violet-600 dark:text-violet-400">
                          {fa(index + 1)}
                        </span>
                        <input
                          type="text"
                          value={item.name}
                          onChange={event => patchSupplement(index, { name: event.target.value })}
                          placeholder="نام مکمل"
                          aria-label={`نام مکمل ${index + 1}`}
                          className="h-9 min-w-0 flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] font-black text-[var(--label)] outline-none focus:border-violet-500"
                        />
                        <div className="flex shrink-0 items-center gap-0.5">
                          <button
                            type="button"
                            onClick={() => handleMove(index, -1)}
                            disabled={index === 0}
                            aria-label={`جابجایی ${item.name || `مکمل ${index + 1}`} به بالا`}
                            className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-[var(--label-3)] hover:bg-[var(--surface)] hover:text-[var(--label)] disabled:cursor-not-allowed disabled:opacity-25"
                          >
                            <Icon name="chevronUp" size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleMove(index, 1)}
                            disabled={index === draft.supplements.length - 1}
                            aria-label={`جابجایی ${item.name || `مکمل ${index + 1}`} به پایین`}
                            className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-[var(--label-3)] hover:bg-[var(--surface)] hover:text-[var(--label)] disabled:cursor-not-allowed disabled:opacity-25"
                          >
                            <Icon name="chevronDown" size={12} />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleRemove(index)}
                            aria-label={`حذف ${item.name || `مکمل ${index + 1}`}`}
                            className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-rose-500 hover:bg-rose-500/10"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
                        <input
                          type="text"
                          value={item.dosage}
                          onChange={event => patchSupplement(index, { dosage: event.target.value })}
                          placeholder="دوز (مثال: ۵ گرم)"
                          aria-label={`دوز ${item.name || `مکمل ${index + 1}`}`}
                          className="h-9 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-none focus:border-violet-500"
                        />
                        <input
                          type="text"
                          value={item.timing}
                          onChange={event => patchSupplement(index, { timing: event.target.value })}
                          placeholder="زمان مصرف (مثال: بعد از تمرین)"
                          aria-label={`زمان مصرف ${item.name || `مکمل ${index + 1}`}`}
                          className="h-9 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] text-[var(--label)] outline-none focus:border-violet-500"
                        />
                        <input
                          type="text"
                          value={item.method}
                          onChange={event => patchSupplement(index, { method: event.target.value })}
                          placeholder="روش مصرف (مثال: حل در آب خنک)"
                          aria-label={`روش مصرف ${item.name || `مکمل ${index + 1}`}`}
                          className="h-9 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-[11px] text-[var(--label)] outline-none focus:border-violet-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>

        <footer className="border-t border-[var(--sep)] bg-[var(--surface)]/95 px-4 pb-[calc(12px+var(--sab))] pt-3 backdrop-blur-md sm:px-6">
          <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-2">
            {error && (
              <p role="alert" className="m-0 me-auto w-full text-[11px] font-bold text-rose-500 sm:w-auto">
                {error}
              </p>
            )}
            <button
              type="button"
              onClick={onClose}
              className="bank-lift h-11 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-bold text-[var(--label-2)]"
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={saving}
              className="bank-lift inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-violet-600 px-5 text-xs font-black text-white shadow-md shadow-violet-600/25 hover:bg-violet-500 disabled:cursor-not-allowed disabled:opacity-50 sm:flex-none"
            >
              <Icon name={saving ? 'clock' : 'check'} size={15} />
              <span>
                {saving
                  ? 'در حال ذخیره…'
                  : isEdit
                    ? 'ذخیره تغییرات استک'
                    : isAdmin ? 'ذخیره در بانک عمومی مکمل' : 'ذخیره در بانک مکمل‌ها'}
              </span>
            </button>
          </div>
        </footer>
      </form>
    </BankOverlay>
  )
}