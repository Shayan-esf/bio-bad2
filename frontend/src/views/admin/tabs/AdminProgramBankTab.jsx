import { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import {
  fetchAdminDietTemplates,
  saveAdminDietTemplate,
  deleteAdminDietTemplate,
} from '@domains/nutrition/lib/diet/diet-api.js'
import {
  fetchAdminSupplementStacks,
  saveAdminSupplementStack,
  deleteAdminSupplementStack,
} from '@domains/nutrition/lib/supplements/supplement-api.js'
import CreateCustomDietModal from '@domains/coaching/features/program-bank/components/CreateCustomDietModal.jsx'
import CreateCustomSupplementModal from '@domains/coaching/features/program-bank/components/CreateCustomSupplementModal.jsx'
import {
  dietDraftFromTemplate,
  dietTemplateFromDraft,
  supplementDraftFromStack,
  supplementStackFromDraft,
} from '@domains/coaching/features/program-bank/lib/public-program-bank.js'
import '@app/styles/coach-bank.css'

const fa = toPersianDigits

const KINDS = [
  { id: 'diet', label: 'بانک عمومی رژیم', icon: 'apple', addLabel: 'طراحی رژیم عمومی جدید' },
  { id: 'supplement', label: 'بانک عمومی مکمل', icon: 'pill', addLabel: 'طراحی استک عمومی جدید' },
]

const STATUS_FILTERS = [
  { id: 'all', label: 'همه' },
  { id: 'published', label: 'موارد عمومی ادمین' },
  { id: 'draft', label: 'پکیج‌های خصوصی ادمین' },
]

const isPublished = item => item.published !== false
const itemTitle = item => item.title || item.name || 'بدون نام'

/* The admin's publishing desk for the two public banks. Records saved here are what every
 * coach sees in the «بانک عمومی ادمین» half of their diet/supplement bank; a draft stays
 * invisible until it is published. The designers are the same full-screen pages the coach
 * uses, in admin mode with the publish switch. */
export default function AdminProgramBankTab({ kind: initialKind = 'diet' }) {
  const toast = useUI(s => s.toast)
  const [kind, setKind] = useState(initialKind)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [designer, setDesigner] = useState(null) // { initial: draft | null, existing: record | null }
  const [saving, setSaving] = useState(false)
  const [togglingId, setTogglingId] = useState(null)

  const load = useCallback(async activeKind => {
    setLoading(true)
    setError('')
    const res = activeKind === 'diet' ? await fetchAdminDietTemplates() : await fetchAdminSupplementStacks()
    if (res?.ok) {
      setItems((activeKind === 'diet' ? res.templates : res.stacks) || [])
    } else {
      setItems([])
      setError(res?.error || 'دریافت بانک عمومی ممکن نشد.')
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    setKind(initialKind)
  }, [initialKind])

  useEffect(() => {
    setQuery('')
    setStatusFilter('all')
    setDesigner(null)
    load(kind)
  }, [kind, load])

  const publishedCount = useMemo(() => items.filter(isPublished).length, [items])

  const filtered = useMemo(() => {
    let list = items
    if (statusFilter === 'published') list = list.filter(isPublished)
    else if (statusFilter === 'draft') list = list.filter(item => !isPublished(item))
    const q = query.trim().toLowerCase()
    if (q) {
      list = list.filter(item =>
        itemTitle(item).toLowerCase().includes(q) ||
        (item.generalNotes || item.desc || item.target || '').toLowerCase().includes(q)
      )
    }
    return list
  }, [items, statusFilter, query])

  const openDesigner = (record = null) => {
    if (!record) {
      setDesigner({ initial: null, existing: null })
      return
    }
    setDesigner({
      initial: kind === 'diet' ? dietDraftFromTemplate(record) : supplementDraftFromStack(record),
      existing: record,
    })
  }

  const handleSave = async draft => {
    setSaving(true)
    const existing = designer?.existing || null
    const res = kind === 'diet'
      ? await saveAdminDietTemplate(dietTemplateFromDraft(draft, existing))
      : await saveAdminSupplementStack(supplementStackFromDraft(draft, existing))
    setSaving(false)
    if (!res?.ok) {
      toast(res?.error || 'ذخیره در بانک عمومی ممکن نشد؛ دوباره تلاش کنید.')
      return
    }
    setDesigner(null)
    toast(
      draft.published === false
        ? `«${draft.title}» به‌صورت پیش‌نویس ذخیره شد؛ پس از انتشار برای مربیان نمایش داده می‌شود.`
        : `«${draft.title}» در بانک عمومی ${kind === 'diet' ? 'رژیم' : 'مکمل'} منتشر شد.`
    )
    load(kind)
  }

  const handleTogglePublish = async record => {
    setTogglingId(record.id)
    const nextPublished = !isPublished(record)
    const res = kind === 'diet'
      ? await saveAdminDietTemplate({ ...record, published: nextPublished })
      : await saveAdminSupplementStack({ ...record, published: nextPublished })
    setTogglingId(null)
    if (!res?.ok) {
      toast(res?.error || 'تغییر وضعیت انتشار ممکن نشد.')
      return
    }
    toast(nextPublished ? `«${itemTitle(record)}» برای همه مربیان منتشر شد.` : `«${itemTitle(record)}» از بانک عمومی خارج شد.`)
    load(kind)
  }

  const handleDelete = record => {
    confirmSheet({
      title: `حذف «${itemTitle(record)}»`,
      message: 'این مورد برای همیشه از بانک عمومی حذف می‌شود و دیگر برای هیچ مربی نمایش داده نمی‌شود.',
      confirmText: 'حذف قطعی',
      onConfirm: async () => {
        const res = kind === 'diet'
          ? await deleteAdminDietTemplate(record.id)
          : await deleteAdminSupplementStack(record.id)
        if (!res?.ok) {
          toast(res?.error || 'حذف ممکن نشد.')
          return
        }
        toast(`«${itemTitle(record)}» از بانک عمومی حذف شد.`)
        load(kind)
      },
    })
  }

  const activeKind = KINDS.find(k => k.id === kind)
  const accentSolid = kind === 'diet'
    ? 'bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/25'
    : 'bg-violet-600 hover:bg-violet-500 shadow-violet-600/25'

  return (
    <div className="adm-tab-pane" dir="rtl">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="m-0 flex items-center gap-2 text-lg font-black text-[var(--label)]">
            <span className={`grid h-9 w-9 place-items-center rounded-2xl text-white shadow-md ${accentSolid}`}>
              <Icon name="crown" size={17} />
            </span>
            بانک عمومی رژیم و مکمل
          </h2>
          <p className="m-0 mt-1 text-[11px] font-bold text-[var(--label-3)]">
            آنچه اینجا منتشر کنید، در بخش «بانک عمومی ادمین»ِ بانک رژیم و مکمل همه مربیان دیده می‌شود.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openDesigner()}
          className={`bank-lift inline-flex h-11 items-center gap-1.5 rounded-2xl px-4 text-xs font-black text-white shadow-md ${accentSolid}`}
        >
          <Icon name="plus" size={15} />
          <span>{activeKind.addLabel}</span>
        </button>
      </div>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <div className="flex items-center gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1">
          {KINDS.map(k => {
            const isActive = kind === k.id
            return (
              <button
                key={k.id}
                type="button"
                onClick={() => setKind(k.id)}
                aria-pressed={isActive}
                className={`bank-lift flex h-9 items-center gap-1.5 rounded-xl px-3 text-[11px] font-bold ${
                  isActive
                    ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-sm'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <Icon name={k.icon} size={14} className={isActive ? (k.id === 'diet' ? 'text-emerald-500' : 'text-violet-500') : 'text-[var(--label-3)]'} />
                <span>{k.label}</span>
              </button>
            )
          })}
        </div>

        <div className="relative min-w-[12rem] flex-1">
          <Icon name="magnifier" size={14} className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]" />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder={kind === 'diet' ? 'جستجو در رژیم‌های عمومی...' : 'جستجو در استک‌های عمومی...'}
            className="h-10 w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface)] pe-9 ps-3 text-xs text-[var(--label)] outline-none placeholder:text-[var(--label-3)] focus:border-[var(--label-3)]"
          />
        </div>

        <div className="flex items-center gap-1">
          {STATUS_FILTERS.map(filter => {
            const isActive = statusFilter === filter.id
            const count = filter.id === 'all' ? items.length : filter.id === 'published' ? publishedCount : items.length - publishedCount
            return (
              <button
                key={filter.id}
                type="button"
                onClick={() => setStatusFilter(filter.id)}
                aria-pressed={isActive}
                className={`bank-lift flex h-9 items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold ${
                  isActive
                    ? 'bg-[var(--label)] text-[var(--surface)]'
                    : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                }`}
              >
                <span>{filter.label}</span>
                <span className={`rounded-full px-1.5 text-[10px] font-black ${isActive ? 'bg-[var(--surface)]/20' : 'bg-[var(--surface-2)] text-[var(--label-3)]'}`}>
                  {fa(count)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {[0, 1, 2, 3].map(i => (
            <div key={i} className="h-40 animate-pulse rounded-3xl border border-[var(--sep)] bg-[var(--surface-2)]/60" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-dashed border-rose-500/35 bg-rose-500/5 px-5 py-10 text-center">
          <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-rose-500/12 text-rose-500">
            <Icon name="bolt" size={20} />
          </span>
          <p className="m-0 text-xs font-black text-[var(--label)]">بانک عمومی از سرور دریافت نشد</p>
          <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">{error}</p>
          <button
            type="button"
            onClick={() => load(kind)}
            className="bank-lift mt-3 inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[11px] font-black text-[var(--label-2)]"
          >
            <Icon name="undo" size={13} />
            <span>تلاش دوباره</span>
          </button>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--sep)] bg-[var(--surface)] px-5 py-10 text-center">
          <span className="mx-auto mb-2 grid h-11 w-11 place-items-center rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)]">
            <Icon name={activeKind.icon} size={20} />
          </span>
          <p className="m-0 text-xs font-black text-[var(--label)]">
            {items.length === 0 ? 'بانک عمومی هنوز خالی است' : 'موردی با این فیلتر پیدا نشد'}
          </p>
          <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">
            {items.length === 0
              ? `با دکمه «${activeKind.addLabel}» اولین مورد را طراحی و منتشر کنید.`
              : 'عبارت جستجو یا فیلتر وضعیت را تغییر دهید.'}
          </p>
        </div>
      ) : (
        <div className="bank-stagger grid grid-cols-1 gap-3 lg:grid-cols-2">
          {filtered.map((item, idx) => {
            const published = isPublished(item)
            const busy = togglingId === item.id
            return (
              <article
                key={item.id}
                style={{ '--i': idx }}
                className="bank-card flex flex-col gap-3 rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-4 shadow-sm"
              >
                <div className="flex items-start gap-2.5">
                  <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-2xl text-white shadow-md ${accentSolid}`}>
                    <Icon name={activeKind.icon} size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="m-0 line-clamp-2 text-[13px] font-black leading-5 text-[var(--label)]">{itemTitle(item)}</h3>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-black ${
                          published
                            ? 'border-emerald-500/25 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                            : 'border-amber-500/25 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {published ? 'منتشرشده · برای همه مربیان' : 'پیش‌نویس · فقط ادمین'}
                      </span>
                      {kind === 'diet' && item.goalLabel && (
                        <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-bold text-[var(--label-2)]">
                          {item.goalLabel}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {kind === 'diet' ? (
                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 px-3 py-2 text-[11px] font-bold text-[var(--label-2)]">
                    <span className="font-black text-[var(--label)]">{fa(item.targetCalories || 0)} kcal</span>
                    <span>پروتئین {fa(item.proteinGrams || 0)}g</span>
                    <span>کربو {fa(item.carbsGrams || 0)}g</span>
                    <span>چربی {fa(item.fatsGrams || 0)}g</span>
                    <span className="text-[var(--label-3)]">
                      {fa((item.meals || []).reduce((sum, meal) => sum + (meal.items?.length || 0), 0))} ماده غذایی
                    </span>
                  </div>
                ) : (
                  <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 px-3 py-2">
                    <p className="m-0 line-clamp-1 text-[11px] font-bold text-[var(--label-2)]">{item.target || item.desc || 'استک مکمل عمومی'}</p>
                    <p className="m-0 mt-1 line-clamp-1 text-[10px] text-[var(--label-3)]">
                      {fa(item.supplements?.length || 0)} مکمل: {(item.supplements || []).map(s => s.name).slice(0, 4).join('، ')}
                    </p>
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-[var(--sep)] pt-3">
                  <button
                    type="button"
                    onClick={() => handleTogglePublish(item)}
                    disabled={busy}
                    className={`bank-lift inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-[11px] font-black disabled:opacity-50 ${
                      published
                        ? 'border border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300'
                        : `text-white shadow-sm ${accentSolid}`
                    }`}
                  >
                    <Icon name={published ? 'lock' : 'globe'} size={13} />
                    <span>{busy ? 'در حال اعمال…' : published ? 'لغو انتشار' : 'انتشار در بانک عمومی'}</span>
                  </button>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => openDesigner(item)}
                      title="ویرایش"
                      aria-label={`ویرایش ${itemTitle(item)}`}
                      className="bank-lift grid h-9 w-9 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]"
                    >
                      <Icon name="pencil" size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(item)}
                      title="حذف"
                      aria-label={`حذف ${itemTitle(item)}`}
                      className="bank-lift grid h-9 w-9 place-items-center rounded-xl text-rose-500 hover:bg-rose-500/10"
                    >
                      <Icon name="trash" size={14} />
                    </button>
                  </div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {kind === 'diet' ? (
        <CreateCustomDietModal
          isOpen={Boolean(designer)}
          onClose={() => setDesigner(null)}
          onSave={handleSave}
          initialItem={designer?.initial || null}
          mode="admin"
          saving={saving}
        />
      ) : (
        <CreateCustomSupplementModal
          isOpen={Boolean(designer)}
          onClose={() => setDesigner(null)}
          onSave={handleSave}
          initialItem={designer?.initial || null}
          mode="admin"
          saving={saving}
        />
      )}
    </div>
  )
}