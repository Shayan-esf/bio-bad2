import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDuration, formatPrice } from '@domains/video-courses/lib/format.js'
import VideoCourseForm from '@domains/video-courses/components/VideoCourseForm.jsx'

const TABS = [
  { id: 'courses', label: 'دوره‌ها', icon: 'video' },
  { id: 'submissions', label: 'در انتظار تایید', icon: 'hourglass' },
  { id: 'purchases', label: 'خریدها', icon: 'star' },
]

const pill = 'inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black'
const inputClass =
  'h-9 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 text-[11px] font-bold text-[var(--label)] outline-hidden placeholder:text-[var(--label-3)]'

function Kpi({ label, value, tone }) {
  return (
    <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3.5 py-3">
      <div className="text-[10.5px] font-bold text-[var(--label-3)]">{label}</div>
      <div className={`mt-1 text-[20px] font-black ${tone || 'text-[var(--label)]'}`}>{value}</div>
    </div>
  )
}

/* Lives inside the shared sheet host: an admin tab may not paint a full-screen layer of its own,
   or a confirm opened from it would land underneath. */
function CourseFormPanel({ initial, onSave, onClose }) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async payload => {
    setBusy(true)
    setError('')
    try {
      await onSave(payload)
      onClose?.()
    } catch (err) {
      setError(err?.message || 'ذخیره دوره انجام نشد')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="m-0 text-[13.5px] font-black text-[var(--label)]">
            {initial?.id ? 'ویرایش دوره ویدیویی' : 'دوره ویدیویی جدید'}
          </h2>
          <p className="m-0 mt-0.5 text-[10px] font-bold text-[var(--label-3)]">
            دوره ادمین بلافاصله پس از ذخیره در کاتالوگ عضو منتشر می‌شود.
          </p>
        </div>
        <button type="button" onClick={onClose} aria-label="بستن" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)]">
          <Icon name="xmark" size={16} />
        </button>
      </div>

      {error && (
        <p className="m-0 rounded-xl bg-rose-500/10 px-3 py-2 text-[11px] font-bold text-rose-600 dark:text-rose-400">{error}</p>
      )}

      <VideoCourseForm
        mode="admin"
        initial={initial}
        onSubmit={submit}
        busy={busy}
        submitLabel={initial?.id ? 'ذخیره تغییرات' : 'انتشار دوره'}
      />
    </div>
  )
}

function CourseCard({ course, onEdit, onToggle, onDelete }) {
  const sessions = Array.isArray(course.sessions) ? course.sessions : []
  const duration = sessions.reduce((sum, session) => sum + (Number(session.durationSec) || 0), 0)
  const active = course.active !== false

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)]">
      <div className="relative h-32">
        {course.coverImage ? (
          <img src={publicMediaUrl(course.coverImage)} alt={course.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[var(--surface-2)]">
            <Icon name="video" size={26} className="text-[var(--label-3)]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />
        <div className="absolute inset-x-3 top-2.5 flex items-start justify-between gap-2">
          <span className={`${pill} ${
            active
              ? 'bg-emerald-500/85 text-white'
              : 'bg-black/55 text-white/80 backdrop-blur-md'
          }`}>
            <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : 'bg-white/60'}`} />
            {active ? 'منتشرشده' : 'پنهان'}
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-white/20 px-2 py-1 text-[10px] font-black text-white backdrop-blur-md">
            {formatPrice(course.price)}
          </span>
        </div>
        <div className="absolute inset-x-3 bottom-2.5">
          <h3 className="m-0 line-clamp-1 text-[13px] font-black text-white">{course.title}</h3>
          <p className="m-0 mt-0.5 line-clamp-1 text-[10px] font-bold text-white/70">
            {course.coachName ? `مربی: ${course.coachName}` : 'کانال رسمی بیوپاد'}
          </p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[var(--label-2)]">
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{toPersianDigits(sessions.length)} جلسه</span>
          {duration > 0 && <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{formatDuration(duration)}</span>}
          {course.categoryLabel && <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{course.categoryLabel}</span>}
          {course.level && <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{course.level}</span>}
          <span className="ms-auto rounded-full bg-[var(--surface-2)] px-2 py-0.5">
            {toPersianDigits(course.buyersCount || 0)} خرید
          </span>
        </div>

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
          <div className="flex items-center gap-1">
            <button type="button" onClick={onEdit} className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-[var(--purple)]/15 px-2.5 text-[10.5px] font-black text-[var(--purple)]">
              <Icon name="pencil" size={12} />
              <span>ویرایش</span>
            </button>
            <button type="button" onClick={onToggle} className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-[var(--surface-2)] px-2.5 text-[10.5px] font-black text-[var(--label-2)]">
              <Icon name={active ? 'hourglass' : 'checkCircle'} size={12} />
              <span>{active ? 'پنهان کن' : 'انتشار'}</span>
            </button>
          </div>
          <button type="button" onClick={onDelete} aria-label="حذف دوره" className="grid h-8 w-8 place-items-center rounded-lg text-rose-600 dark:text-rose-400">
            <Icon name="trash" size={13} />
          </button>
        </div>
      </div>
    </article>
  )
}

function SubmissionCard({ item, note, onNote, onApprove, onReject }) {
  const sessions = Array.isArray(item.sessions) ? item.sessions.length : 0
  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-amber-500/35 bg-[var(--surface)]">
      <div className="relative h-24">
        {item.coverImage ? (
          <img src={publicMediaUrl(item.coverImage)} alt={item.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover" />
        ) : (
          <div className="absolute inset-0 grid place-items-center bg-[var(--surface-2)]">
            <Icon name="video" size={24} className="text-[var(--label-3)]" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-black/5" />
        <div className="absolute inset-x-3 bottom-2">
          <h3 className="m-0 line-clamp-1 text-[12.5px] font-black text-white">{item.title}</h3>
          <p className="m-0 mt-0.5 line-clamp-1 text-[10px] font-bold text-white/70">مربی: {item.coachName || '—'}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[var(--label-2)]">
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{toPersianDigits(sessions)} جلسه</span>
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{formatPrice(item.price)}</span>
          {item.categoryLabel && <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{item.categoryLabel}</span>}
          {item.level && <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{item.level}</span>}
        </div>

        {item.subtitle && (
          <p className="m-0 line-clamp-2 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">{item.subtitle}</p>
        )}

        <input
          value={note}
          onChange={event => onNote(event.target.value)}
          className={inputClass}
          maxLength={300}
          placeholder="توضیح برای مربی (در صورت رد اجباری است)"
        />

        <div className="mt-auto flex items-center gap-2 border-t border-[var(--border)] pt-2.5">
          <button
            type="button"
            onClick={onApprove}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-emerald-500/15 text-[10.5px] font-black text-emerald-700 dark:text-emerald-300"
          >
            <Icon name="checkCircle" size={13} />
            <span>تایید و انتشار</span>
          </button>
          <button
            type="button"
            onClick={onReject}
            className="inline-flex h-8 flex-1 items-center justify-center gap-1 whitespace-nowrap rounded-lg bg-rose-500/12 text-[10.5px] font-black text-rose-700 dark:text-rose-300"
          >
            <Icon name="xmark" size={13} />
            <span>رد</span>
          </button>
        </div>
      </div>
    </article>
  )
}

function PurchaseRow({ item, note, onNote, onApprove, onReject }) {
  return (
    <article className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-3.5">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <h3 className="m-0 line-clamp-1 text-[12px] font-black text-[var(--label)]">{item.courseTitle}</h3>
          <p className="m-0 mt-0.5 text-[10px] font-bold text-[var(--label-2)]">
            {item.userName || 'کاربر بدون نام'}
            {item.userPhone ? ` · ${toPersianDigits(item.userPhone)}` : ''}
          </p>
        </div>
        <span className={`${pill} bg-[var(--green)]/12 text-[var(--green)]`}>{formatPrice(item.price)}</span>
      </div>

      {item.note && (
        <p className="m-0 mt-2 rounded-lg bg-[var(--surface-2)] px-2.5 py-2 text-[10px] font-bold leading-relaxed text-[var(--label-2)]">
          {item.note}
        </p>
      )}

      <div className="mt-2.5 flex items-center gap-2">
        <input
          value={note}
          onChange={event => onNote(event.target.value)}
          className={inputClass}
          maxLength={300}
          placeholder="توضیح برای کاربر (اختیاری)"
        />
        <button
          type="button"
          onClick={onApprove}
          className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-emerald-500/15 px-2.5 text-[10.5px] font-black text-emerald-700 dark:text-emerald-300"
        >
          <Icon name="checkCircle" size={13} />
          <span>تایید</span>
        </button>
        <button
          type="button"
          onClick={onReject}
          className="inline-flex h-9 shrink-0 items-center gap-1 whitespace-nowrap rounded-lg bg-rose-500/12 px-2.5 text-[10.5px] font-black text-rose-700 dark:text-rose-300"
        >
          <Icon name="xmark" size={13} />
          <span>رد</span>
        </button>
      </div>
    </article>
  )
}

function EmptyState({ icon, text }) {
  return (
    <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-12 text-center">
      <Icon name={icon} size={24} className="mx-auto mb-2 text-[var(--label-3)]" />
      <p className="m-0 text-[11.5px] font-bold text-[var(--label-2)]">{text}</p>
    </div>
  )
}

export default function AdminVideoCoursesTab() {
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  // A store action is stable, but a test double that builds the store object per call is not —
  // keeping it in an effect's dependency list would re-run the loaders on every render.
  const toastRef = useRef(toast)
  toastRef.current = toast
  const [tab, setTab] = useState('courses')
  const [courses, setCourses] = useState([])
  const [submissions, setSubmissions] = useState([])
  const [purchases, setPurchases] = useState([])
  const [loading, setLoading] = useState(true)
  const [notes, setNotes] = useState({})
  const [query, setQuery] = useState('')

  const loadCourses = useCallback(async () => {
    const data = await api('/api/admin/video-courses')
    setCourses(Array.isArray(data?.courses) ? data.courses : [])
  }, [])

  const loadSubmissions = useCallback(async () => {
    const data = await api('/api/admin/video-courses/submissions?status=pending')
    setSubmissions(Array.isArray(data?.submissions) ? data.submissions : [])
  }, [])

  const loadPurchases = useCallback(async () => {
    const data = await api('/api/admin/video-courses/purchases?status=pending')
    setPurchases(Array.isArray(data?.purchases) ? data.purchases : [])
  }, [])

  useEffect(() => {
    let alive = true
    setLoading(true)
    Promise.allSettled([loadCourses(), loadSubmissions(), loadPurchases()])
      .then(results => {
        if (!alive) return
        const failed = results.find(result => result.status === 'rejected')
        if (failed) toastRef.current(failed.reason?.message || 'دریافت اطلاعات دوره‌های ویدیویی ناموفق بود')
      })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [loadCourses, loadPurchases, loadSubmissions])

  const save = async (payload, existing) => {
    await api('/api/admin/video-courses/save', {
      method: 'POST',
      body: JSON.stringify({ ...payload, id: existing?.id, active: existing ? existing.active !== false : true }),
    })
    toast(existing?.id ? 'دوره ذخیره شد' : 'دوره در کاتالوگ منتشر شد')
    await loadCourses()
  }

  const openEditor = course => openSheet(
    close => <CourseFormPanel initial={course} onClose={close} onSave={payload => save(payload, course)} />,
    { kind: 'center' }
  )

  const toggleStatus = async course => {
    const next = course.active === false
    try {
      await api('/api/admin/video-courses/status', {
        method: 'POST',
        body: JSON.stringify({ id: course.id, active: next }),
      })
      setCourses(prev => prev.map(item => (item.id === course.id ? { ...item, active: next } : item)))
      toast(next ? `«${course.title}» منتشر شد` : `«${course.title}» از کاتالوگ پنهان شد`)
    } catch (err) {
      toast(err?.message || 'تغییر وضعیت دوره انجام نشد')
    }
  }

  const remove = course => {
    confirmSheet({
      title: `حذف «${course.title}»`,
      message: 'این دوره از کاتالوگ عضو حذف می‌شود. خریدهای ثبت‌شده حذف نمی‌شوند.',
      confirmText: 'حذف دوره',
      danger: true,
      onConfirm: async () => {
        try {
          await api('/api/admin/video-courses/delete', {
            method: 'POST',
            body: JSON.stringify({ id: course.id }),
          })
          setCourses(prev => prev.filter(item => item.id !== course.id))
          toast('دوره حذف شد')
        } catch (err) {
          toast(err?.message || 'حذف دوره انجام نشد')
        }
      },
    })
  }

  const reviewSubmission = (item, action) => async () => {
    const note = (notes[item.id] || '').trim()
    if (action === 'reject' && !note) {
      toast('برای رد درخواست، توضیح برای مربی الزامی است')
      return
    }
    try {
      await api('/api/admin/video-courses/submissions/review', {
        method: 'POST',
        body: JSON.stringify({ id: item.id, action, note }),
      })
      setSubmissions(prev => prev.filter(entry => entry.id !== item.id))
      setNotes(prev => { const next = { ...prev }; delete next[item.id]; return next })
      if (action === 'approve') {
        toast(`«${item.title}» تایید و در کاتالوگ منتشر شد`)
        await loadCourses()
      } else {
        toast(`درخواست «${item.title}» رد شد`)
      }
    } catch (err) {
      toast(err?.message || 'بررسی درخواست مربی انجام نشد')
    }
  }

  const reviewPurchase = (item, action) => async () => {
    try {
      await api('/api/admin/video-courses/purchases/review', {
        method: 'POST',
        body: JSON.stringify({ id: item.id, action, note: (notes[item.id] || '').trim() }),
      })
      setPurchases(prev => prev.filter(entry => entry.id !== item.id))
      setNotes(prev => { const next = { ...prev }; delete next[item.id]; return next })
      if (action === 'approve') {
        toast(`خرید «${item.courseTitle}» تایید و دسترسی فعال شد`)
        await loadCourses()
      } else {
        toast(`درخواست خرید «${item.courseTitle}» رد شد`)
      }
    } catch (err) {
      toast(err?.message || 'بررسی درخواست خرید انجام نشد')
    }
  }

  const stats = useMemo(() => {
    const active = courses.filter(course => course.active !== false).length
    const buyers = courses.reduce((sum, course) => sum + (Number(course.buyersCount) || 0), 0)
    return {
      total: courses.length,
      active,
      hidden: courses.length - active,
      pending: submissions.length,
      purchases: purchases.length,
      buyers,
    }
  }, [courses, submissions.length, purchases.length])

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase()
    if (!q) return courses
    return courses.filter(course =>
      String(course.title || '').toLowerCase().includes(q) ||
      String(course.coachName || '').toLowerCase().includes(q)
    )
  }, [courses, query])

  return (
    <div className="space-y-4" dir="rtl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <h2 className="m-0 flex items-center gap-2 text-[17px] font-black text-[var(--label)]">
            <span>مدیریت دوره‌های ویدیویی</span>
            <span className="rounded-lg bg-[var(--purple)]/12 px-2 py-0.5 text-[11px] font-black text-[var(--purple)]">
              {toPersianDigits(courses.length)} دوره
            </span>
          </h2>
          <p className="m-0 mt-1 text-[11px] font-bold text-[var(--label-3)]">
            دوره‌های ادمین مستقیم منتشر می‌شوند؛ دوره‌های مربی پس از تایید شما در کاتالوگ عضو قرار می‌گیرند.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <LinkPreviewButton />
          <button
            type="button"
            onClick={() => openEditor(null)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--purple)] px-3.5 py-2.5 text-[12px] font-black text-white active:scale-[0.98]"
          >
            <Icon name="plus" size={14} />
            <span>دوره ویدیویی جدید</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-5">
        <Kpi label="کل دوره‌ها" value={toPersianDigits(stats.total)} />
        <Kpi label="منتشرشده" value={toPersianDigits(stats.active)} tone="text-emerald-600 dark:text-emerald-400" />
        <Kpi label="پنهان" value={toPersianDigits(stats.hidden)} tone="text-[var(--label-3)]" />
        <Kpi label="در انتظار تایید" value={toPersianDigits(stats.pending)} tone="text-amber-600 dark:text-amber-400" />
        <Kpi label="درخواست خرید" value={toPersianDigits(stats.purchases)} tone="text-[var(--purple)]" />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {TABS.map(item => {
          const count = item.id === 'courses' ? courses.length : item.id === 'submissions' ? submissions.length : purchases.length
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] font-black transition-colors ${
                tab === item.id
                  ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
              }`}
            >
              <Icon name={item.icon} size={12} />
              <span>{item.label}</span>
              <span className={`rounded-full px-1.5 text-[10px] ${tab === item.id ? 'bg-white/20' : 'bg-[var(--surface-2)]'}`}>
                {toPersianDigits(count)}
              </span>
            </button>
          )
        })}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[0, 1, 2].map(index => (
            <div key={index} className="h-56 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : tab === 'courses' ? (
        <div className="space-y-3">
          <input
            value={query}
            onChange={event => setQuery(event.target.value)}
            className="h-10 w-full max-w-sm rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden placeholder:text-[var(--label-3)]"
            placeholder="جستجو در عنوان دوره یا نام مربی…"
          />
          {filtered.length === 0 ? (
            <EmptyState icon="video" text={courses.length ? 'دوره‌ای با این جستجو پیدا نشد.' : 'هنوز دوره ویدیویی ساخته نشده است.'} />
          ) : (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              {filtered.map(course => (
                <CourseCard
                  key={course.id}
                  course={course}
                  onEdit={() => openEditor(course)}
                  onToggle={() => toggleStatus(course)}
                  onDelete={() => remove(course)}
                />
              ))}
            </div>
          )}
        </div>
      ) : tab === 'submissions' ? (
        submissions.length === 0 ? (
          <EmptyState icon="hourglass" text="درخواست مربی در انتظار تایید وجود ندارد." />
        ) : (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {submissions.map(item => (
              <SubmissionCard
                key={item.id}
                item={item}
                note={notes[item.id] || ''}
                onNote={value => setNotes(prev => ({ ...prev, [item.id]: value }))}
                onApprove={reviewSubmission(item, 'approve')}
                onReject={reviewSubmission(item, 'reject')}
              />
            ))}
          </div>
        )
      ) : (
        purchases.length === 0 ? (
          <EmptyState icon="star" text="درخواست خریدی در انتظار بررسی وجود ندارد." />
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {purchases.map(item => (
              <PurchaseRow
                key={item.id}
                item={item}
                note={notes[item.id] || ''}
                onNote={value => setNotes(prev => ({ ...prev, [item.id]: value }))}
                onApprove={reviewPurchase(item, 'approve')}
                onReject={reviewPurchase(item, 'reject')}
              />
            ))}
          </div>
        )
      )}
    </div>
  )
}

function LinkPreviewButton() {
  const href = '#/video-courses'
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5 text-[11.5px] font-bold text-[var(--label-2)]"
    >
      <Icon name="arrowUpRight" size={13} />
      <span>مشاهده کاتالوگ</span>
    </a>
  )
}
