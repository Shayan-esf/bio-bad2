import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@domains/coaching/lib/format.js'
import CoachChallengePackageFormModal from '@domains/coaching/features/challenges/CoachChallengePackageFormModal.jsx'

import { fa, STATUS_META, STATUS_GROUPS, STEPS, StatTile, SearchField, StatusPill, CoachPackageCard, ReadyPackageCard, EmptyPanel } from './ChallengePackageCards.jsx'

export default function CoachChallengePackagesPage({ ct }) {
  const { activeCoach, user, toast } = ct
  const nav = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const wantsNewPackage = searchParams.get('new') === '1'

  const [submissions, setSubmissions] = useState([])
  const [catalog, setCatalog] = useState([])
  const [loading, setLoading] = useState(true)
  const [mode, setMode] = useState('mine') // 'mine' | 'presets'
  const [query, setQuery] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [seed, setSeed] = useState(null)
  const [seedKind, setSeedKind] = useState(null) // 'preset' | 'duplicate'

  const modeTouched = useRef(false)
  const coachId = activeCoach?.id || user?.coachId || ''

  const load = useCallback(() => {
    if (!coachId) {
      setSubmissions([])
      setCatalog([])
      setLoading(false)
      return
    }
    setLoading(true)
    Promise.allSettled([
      api(`/api/coach/thirty-day-challenges?coachId=${encodeURIComponent(coachId)}`),
      api('/api/thirty-day-challenges'),
    ]).then(([mineResult, catalogResult]) => {
      if (mineResult.status === 'fulfilled') {
        setSubmissions(Array.isArray(mineResult.value?.submissions) ? mineResult.value.submissions : [])
      } else {
        setSubmissions([])
        toast(mineResult.reason?.message || 'خطا در دریافت پکیج‌های چالش')
      }

      if (catalogResult.status === 'fulfilled') {
        setCatalog(Array.isArray(catalogResult.value?.challenges) ? catalogResult.value.challenges : [])
      } else {
        setCatalog([])
      }
    }).finally(() => setLoading(false))
  }, [coachId, toast])

  useEffect(() => {
    load()
  }, [load])

  useEffect(() => {
    if (!formOpen) return undefined
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [formOpen])

  // Other surfaces link here with ?new=1 after a coach presses "ساخت پکیج"; open the form
  // once and drop the flag so a refresh does not reopen it.
  useEffect(() => {
    if (!wantsNewPackage) return
    setEditing(null)
    setSeed(null)
    setSeedKind(null)
    setFormOpen(true)
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      next.delete('new')
      return next
    }, { replace: true })
  }, [wantsNewPackage, setSearchParams])

  // Official templates are the admin's active catalog entries; a published coach package carries
  // a coachId and already appears under "پکیج‌های من", so it is not offered as a template.
  const presets = useMemo(
    () => catalog.filter(item => item && item.active !== false && !item.coachId),
    [catalog]
  )

  // An empty studio opens on the ready library: it gives the coach something to start from
  // instead of a blank creation form.
  useEffect(() => {
    if (loading || modeTouched.current) return
    if (submissions.length === 0 && presets.length > 0) setMode('presets')
  }, [loading, submissions.length, presets.length])

  const stats = useMemo(() => {
    const approved = submissions.filter(item => item.status === 'approved')
    return {
      total: submissions.length,
      approved: approved.length,
      pending: submissions.filter(item => item.status === 'pending').length,
      value: approved.reduce((sum, item) => sum + (Number(item.price) || 0), 0),
    }
  }, [submissions])

  const presetCategories = useMemo(() => {
    const map = new Map()
    presets.forEach(item => {
      const id = item.category || 'general'
      if (!map.has(id)) map.set(id, item.categoryLabel || id)
    })
    return [...map.entries()].map(([id, label]) => ({ id, label }))
  }, [presets])

  const normalizedQuery = query.trim().toLowerCase()

  const filteredMine = useMemo(() => {
    if (!normalizedQuery) return submissions
    return submissions.filter(item => (
      `${item.title || ''} ${item.subtitle || ''} ${item.categoryLabel || ''} ${item.category || ''}`
        .toLowerCase()
        .includes(normalizedQuery)
    ))
  }, [submissions, normalizedQuery])

  const filteredPresets = useMemo(() => {
    let list = presets
    if (categoryFilter !== 'all') list = list.filter(item => (item.category || 'general') === categoryFilter)
    if (normalizedQuery) {
      list = list.filter(item => (
        `${item.title || ''} ${item.subtitle || ''} ${item.categoryLabel || ''} ${(item.tags || []).join(' ')}`
          .toLowerCase()
          .includes(normalizedQuery)
      ))
    }
    return list
  }, [presets, categoryFilter, normalizedQuery])

  const groupedMine = useMemo(() => (
    STATUS_GROUPS
      .map(group => ({
        ...group,
        items: filteredMine.filter(item => (STATUS_META[item.status] ? item.status : 'pending') === group.id),
      }))
      .filter(group => group.items.length > 0)
  ), [filteredMine])

  const switchMode = next => {
    modeTouched.current = true
    setMode(next)
    setQuery('')
    setCategoryFilter('all')
  }

  const openCreate = () => {
    setEditing(null)
    setSeed(null)
    setSeedKind(null)
    setFormOpen(true)
  }

  const openEdit = submission => {
    setEditing(submission)
    setSeed(null)
    setSeedKind(null)
    setFormOpen(true)
  }

  const openFromPreset = preset => {
    setEditing(null)
    setSeed(preset)
    setSeedKind('preset')
    setFormOpen(true)
  }

  const openDuplicate = submission => {
    setEditing(null)
    setSeed({ ...submission, id: undefined, title: `${submission.title} (نسخه جدید)` })
    setSeedKind('duplicate')
    setFormOpen(true)
  }

  const closeForm = () => {
    setFormOpen(false)
    setEditing(null)
    setSeed(null)
    setSeedKind(null)
  }

  const handleWithdraw = submission => {
    confirmSheet({
      title: 'حذف درخواست چالش',
      message: `درخواست «${submission.title}» از صف بررسی ادمین حذف می‌شود.`,
      confirmText: 'حذف درخواست',
      onConfirm: async () => {
        try {
          await api('/api/coach/thirty-day-challenges/withdraw', {
            method: 'POST',
            body: JSON.stringify({ id: submission.id, coachId }),
          })
          setSubmissions(prev => prev.filter(item => item.id !== submission.id))
          toast('درخواست حذف شد')
        } catch (err) {
          toast(err?.message || 'خطا در حذف درخواست')
        }
      },
    })
  }

  const openCatalog = () => nav('/thirty-day-challenges')

  const resetFilters = () => {
    setQuery('')
    setCategoryFilter('all')
  }

  const mineEmpty = !loading && submissions.length === 0
  const presetsEmpty = !loading && presets.length === 0
  const mineNoResults = !loading && submissions.length > 0 && filteredMine.length === 0
  const presetsNoResults = !loading && presets.length > 0 && filteredPresets.length === 0

  return (
    <div className="flex flex-col gap-3.5 pb-8" dir="rtl">
      <section className="relative overflow-hidden rounded-[26px] border border-amber-500/25 bg-[var(--surface)] p-4 shadow-xs">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-10 -top-14 h-36 w-36 rounded-full bg-amber-400/25 blur-3xl"
        />
        <div className="relative flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="mb-1.5 inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 px-2.5 py-1 text-[10.5px] font-black text-amber-700 dark:text-amber-300">
              <Icon name="sparkles" size={12} />
              <span>استودیوی پکیج و درآمد مربی</span>
            </div>
            <h1 className="m-0 text-lg font-black leading-tight text-[var(--label)]">
              پکیج و چالش ۳۰ روزه
            </h1>
            <p className="m-0 mt-1 max-w-lg text-[11.5px] font-bold leading-relaxed text-[var(--label-2)]">
              از قالب‌های آماده ادمین شروع کن یا پکیج اختصاصی خودت را با برنامه، گیف و قیمت بساز؛
              پس از تایید ادمین کارت آن در کاتالوگ ۳۰ روزه منتشر می‌شود.
            </p>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 sm:w-auto sm:flex-row">
            <button
              type="button"
              onClick={() => switchMode('presets')}
              className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 text-[11.5px] font-black text-[var(--label)] transition-colors hover:border-indigo-500/40"
            >
              <Icon name="crown" size={14} className="text-indigo-500" />
              <span>پکیج‌های آماده</span>
              <span className="rounded-full bg-[var(--surface)] px-1.5 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                {fa(presets.length)}
              </span>
            </button>
            <button
              type="button"
              onClick={openCreate}
              className="inline-flex h-10 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[var(--accent)] px-4 text-[11.5px] font-black text-[var(--on-acc)] shadow-md"
            >
              <Icon name="plus" size={15} />
              <span>ساخت پکیج چالش</span>
            </button>
          </div>
        </div>

        <div className="relative mt-3 grid grid-cols-3 gap-1.5">
          {STEPS.map((step, index) => (
            <div key={step.title} className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-2 py-2">
              <div className="flex items-center gap-1">
                <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--label)] text-[9px] font-black text-[var(--surface)]">
                  {fa(index + 1)}
                </span>
                <span className="truncate text-[10.5px] font-black text-[var(--label)]">{step.title}</span>
              </div>
              <div className="mt-1 truncate text-[9.5px] font-bold text-[var(--label-3)]">{step.hint}</div>
            </div>
          ))}
        </div>
      </section>

      <section aria-label="آمار پکیج‌های مربی" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatTile icon="trophy" label="پکیج‌های من" value={fa(stats.total)} tone="bg-amber-500/12 text-amber-600 dark:text-amber-300" />
        <StatTile icon="check" label="منتشرشده" value={fa(stats.approved)} tone="bg-emerald-500/12 text-emerald-600 dark:text-emerald-300" />
        <StatTile icon="clock" label="در انتظار تایید" value={fa(stats.pending)} tone="bg-sky-500/12 text-sky-600 dark:text-sky-300" />
        <StatTile icon="gem" label="ارزش منتشرشده" value={`${formatToman(stats.value)} ت`} tone="bg-violet-500/12 text-violet-600 dark:text-violet-300" />
      </section>

      <div className="grid grid-cols-2 gap-1 rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] p-1" role="tablist" aria-label="منبع پکیج‌ها">
        {[
          { id: 'mine', label: 'پکیج‌های من', icon: 'person', count: submissions.length },
          { id: 'presets', label: 'پکیج‌های آماده', icon: 'crown', count: presets.length },
        ].map(tab => {
          const active = mode === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => switchMode(tab.id)}
              className={`flex h-10 items-center justify-center gap-1.5 rounded-xl text-[11.5px] font-bold transition-all ${
                active
                  ? 'bg-[var(--surface)] font-black text-[var(--label)] shadow-sm ring-2 ring-amber-500/25'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name={tab.icon} size={14} className={active ? 'text-amber-500' : 'text-[var(--label-3)]'} />
              <span className="whitespace-nowrap">{tab.label}</span>
              <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-black ${
                active ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
              }`}>
                {fa(tab.count)}
              </span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
          {[0, 1].map(index => (
            <div key={index} className="h-64 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : mode === 'mine' ? (
        <div className="space-y-3.5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="w-full sm:max-w-sm">
              <SearchField value={query} onChange={setQuery} placeholder="جستجو در پکیج‌های من..." />
            </div>
            <span className="text-[10.5px] font-bold text-[var(--label-3)]">
              {fa(filteredMine.length)} پکیج در {fa(groupedMine.length)} وضعیت
            </span>
          </div>

          {mineEmpty ? (
            <EmptyPanel
              icon="gift"
              title="هنوز پکیجی نساخته‌ای"
              description="از یک قالب آماده ادمین شروع کن یا اولین چالش اختصاصی خودت را بساز؛ پس از تایید ادمین به اسم تو در کاتالوگ منتشر می‌شود."
              action={(
                <>
                  {presets.length > 0 && (
                    <button
                      type="button"
                      onClick={() => switchMode('presets')}
                      className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-black text-[var(--label)]"
                    >
                      <Icon name="crown" size={13} className="text-indigo-500" />
                      <span>شروع از پکیج آماده</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={openCreate}
                    className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 text-[11px] font-black text-[var(--on-acc)]"
                  >
                    <Icon name="plus" size={13} />
                    <span>ساخت از صفر</span>
                  </button>
                </>
              )}
            />
          ) : mineNoResults ? (
            <EmptyPanel
              icon="magnifier"
              title="پکیجی با این جستجو پیدا نشد"
              description="عبارت دیگری را امتحان کن یا فیلتر جستجو را پاک کن."
              action={(
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)]"
                >
                  پاک کردن جستجو
                </button>
              )}
            />
          ) : (
            groupedMine.map(group => (
              <section key={group.id} className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-1.5">
                    <span className={`h-2 w-2 shrink-0 rounded-full ${group.dot}`} />
                    <h2 className="m-0 truncate text-[12.5px] font-black text-[var(--label)]">{group.label}</h2>
                    <span className="rounded-full bg-[var(--surface-2)] px-1.5 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                      {fa(group.items.length)}
                    </span>
                  </div>
                  <span className="hidden shrink-0 text-[10px] font-bold text-[var(--label-3)] sm:inline">{group.hint}</span>
                </div>

                <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
                  {group.items.map(item => (
                    <CoachPackageCard
                      key={item.id}
                      item={item}
                      onEdit={() => openEdit(item)}
                      onWithdraw={() => handleWithdraw(item)}
                      onDuplicate={() => openDuplicate(item)}
                      onOpenCatalog={openCatalog}
                    />
                  ))}
                </div>
              </section>
            ))
          )}
        </div>
      ) : (
        <div className="space-y-3.5">
          <div className="space-y-2">
            <SearchField value={query} onChange={setQuery} placeholder="جستجو در قالب‌های آماده ادمین..." />

            {presetCategories.length > 1 && (
              <div className="bank-scroll-x -mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
                {[{ id: 'all', label: 'همه دسته‌ها' }, ...presetCategories].map(category => {
                  const active = categoryFilter === category.id
                  return (
                    <button
                      key={category.id}
                      type="button"
                      onClick={() => setCategoryFilter(category.id)}
                      aria-pressed={active}
                      className={`flex h-8 shrink-0 items-center whitespace-nowrap rounded-xl px-2.5 text-[10.5px] font-bold transition-colors ${
                        active
                          ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/25'
                          : 'border border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                      }`}
                    >
                      {category.label}
                    </button>
                  )
                })}
              </div>
            )}

            <div className="flex items-center justify-between gap-2">
              <p className="m-0 text-[10.5px] font-bold leading-relaxed text-[var(--label-3)]">
                قالب‌های رسمی ادمین را انتخاب کن؛ بعد از استفاده، مشخصات و قیمت را خودت تنظیم می‌کنی.
              </p>
              <span className="shrink-0 text-[10.5px] font-bold text-[var(--label-3)]">{fa(filteredPresets.length)} قالب</span>
            </div>
          </div>

          {presetsEmpty ? (
            <EmptyPanel
              icon="crown"
              title="ادمین هنوز قالب آماده‌ای منتشر نکرده"
              description="می‌توانی پکیج اختصاصی خودت را از صفر بسازی؛ بعد از تایید ادمین در کاتالوگ ۳۰ روزه منتشر می‌شود."
              action={(
                <button
                  type="button"
                  onClick={openCreate}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-[var(--accent)] px-3 text-[11px] font-black text-[var(--on-acc)]"
                >
                  <Icon name="plus" size={13} />
                  <span>ساخت پکیج از صفر</span>
                </button>
              )}
            />
          ) : presetsNoResults ? (
            <EmptyPanel
              icon="magnifier"
              title="قالبی با این فیلتر پیدا نشد"
              description="دسته دیگری را انتخاب کن یا عبارت جستجو را پاک کن."
              action={(
                <button
                  type="button"
                  onClick={resetFilters}
                  className="h-9 rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 text-[11px] font-bold text-[var(--label-2)]"
                >
                  نمایش همه قالب‌ها
                </button>
              )}
            />
          ) : (
            <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
              {filteredPresets.map(item => (
                <ReadyPackageCard
                  key={item.id}
                  item={item}
                  onUse={() => openFromPreset(item)}
                  onOpenCatalog={openCatalog}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {formOpen && (
        <CoachChallengePackageFormModal
          coach={activeCoach || { id: coachId, name: user?.name, userId: user?.id }}
          submission={editing}
          seed={seed}
          seedKind={seedKind}
          onClose={closeForm}
          onSaved={() => {
            closeForm()
            modeTouched.current = true
            setMode('mine')
            load()
          }}
        />
      )}
    </div>
  )
}

