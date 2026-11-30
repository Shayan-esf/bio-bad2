import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatPrice } from '@domains/video-courses/lib/format.js'
import VideoCourseForm from '@domains/video-courses/components/VideoCourseForm.jsx'

const STATUS = {
  pending: { label: 'در انتظار تایید', dot: 'bg-amber-500', tone: 'bg-amber-500/12 text-amber-700 dark:text-amber-300' },
  approved: { label: 'منتشرشده', dot: 'bg-emerald-500', tone: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' },
  rejected: { label: 'نیازمند اصلاح', dot: 'bg-rose-500', tone: 'bg-rose-500/12 text-rose-700 dark:text-rose-300' },
}

function StatTile({ icon, label, value, tone }) {
  return (
    <div className="flex items-center gap-2.5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-3 py-2.5">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl ${tone}`}>
        <Icon name={icon} size={16} />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[10px] font-bold text-[var(--label-3)]">{label}</div>
        <div className="mt-0.5 truncate text-[13px] font-black text-[var(--label)]">{value}</div>
      </div>
    </div>
  )
}

function SubmissionCard({ item, onEdit, onWithdraw }) {
  const meta = STATUS[item.status] || STATUS.pending
  const approved = item.status === 'approved'
  const sessions = Array.isArray(item.sessions) ? item.sessions.length : 0

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-xs">
      <div className="relative h-28">
        {item.coverImage ? (
          <img src={publicMediaUrl(item.coverImage)} alt={item.title} className="absolute inset-0 h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[var(--purple)]/25 via-[var(--purple)]/10 to-[var(--surface-2)]">
            <Icon name="video" size={26} className="text-[var(--purple)]/70" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/5" />
        <div className="absolute inset-x-3 top-2.5 flex items-start justify-between gap-2">
          <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-full bg-black/45 px-2 py-1 text-[10px] font-black text-white backdrop-blur-md">
            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
            {meta.label}
          </span>
          <span className="whitespace-nowrap rounded-full bg-white/20 px-2 py-1 text-[10px] font-black text-white backdrop-blur-md">
            {formatPrice(item.price)}
          </span>
        </div>
        <div className="absolute inset-x-3 bottom-2.5">
          <h3 className="m-0 line-clamp-1 text-[13px] font-black text-white">{item.title}</h3>
          <p className="m-0 mt-0.5 line-clamp-1 text-[10px] font-bold text-white/70">{item.subtitle || 'بدون زیرعنوان'}</p>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-2.5 p-3.5">
        <div className="flex flex-wrap items-center gap-1.5 text-[10px] font-bold text-[var(--label-2)]">
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{toPersianDigits(sessions)} جلسه</span>
          {item.categoryLabel && <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{item.categoryLabel}</span>}
          {item.level && <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5">{item.level}</span>}
        </div>

        {item.status === 'rejected' && item.adminNote && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-500/20 bg-rose-500/8 px-2.5 py-2">
            <Icon name="info" size={13} className="mt-0.5 shrink-0 text-rose-500" />
            <div className="min-w-0">
              <div className="text-[10px] font-black text-rose-700 dark:text-rose-300">نظر ادمین</div>
              <p className="m-0 mt-0.5 line-clamp-2 text-[10.5px] font-bold leading-relaxed text-[var(--label-2)]">{item.adminNote}</p>
            </div>
          </div>
        )}

        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border)] pt-2.5">
          {approved ? (
            item.courseId ? (
              <Link to={`/video-courses/${item.courseId}`} className="inline-flex items-center gap-1 text-[11px] font-black text-emerald-700 dark:text-emerald-300">
                <Icon name="chevronLeft" size={13} />
                <span>مشاهده در کاتالوگ</span>
              </Link>
            ) : (
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">در کاتالوگ منتشر شد</span>
            )
          ) : (
            <>
              <button type="button" onClick={onWithdraw} className="inline-flex items-center gap-1 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                <Icon name="trash" size={13} />
                <span>حذف درخواست</span>
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex h-8 items-center gap-1 whitespace-nowrap rounded-lg bg-[var(--purple)]/15 px-2.5 text-[10.5px] font-black text-[var(--purple)]"
              >
                <Icon name="pencil" size={12} />
                <span>{item.status === 'rejected' ? 'اصلاح دوره' : 'ویرایش'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function FormModal({ initial, onSubmit, onClose, busy }) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [])

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/45 p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-[var(--bg)] shadow-2xl sm:rounded-2xl">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3">
          <div>
            <h2 className="m-0 text-[13.5px] font-black text-[var(--label)]">{initial?.id ? 'ویرایش دوره ویدیویی' : 'دوره ویدیویی جدید'}</h2>
            <p className="m-0 mt-0.5 text-[10px] font-bold text-[var(--label-3)]">پس از ارسال، ادمین محتوای دوره را بررسی می‌کند.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="بستن" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)]">
            <Icon name="xmark" size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:pb-4">
          <VideoCourseForm mode="coach" initial={initial} onSubmit={onSubmit} busy={busy} submitLabel={initial?.id ? 'ذخیره و ارسال دوباره' : 'ارسال برای تایید'} />
        </div>
      </div>
    </div>
  )
}

export default function CoachVideoStudioPage({ ct }) {
  const { activeCoach, user, toast } = ct
  // The store action is stable; a per-call test double is not, and it must not re-trigger the load.
  const toastRef = useRef(toast)
  toastRef.current = toast
  const coachId = activeCoach?.id || user?.coachId || ''
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [busy, setBusy] = useState(false)

  const load = useCallback(() => {
    if (!coachId) { setSubmissions([]); setLoading(false); return }
    setLoading(true)
    api(`/api/coach/video-courses?coachId=${encodeURIComponent(coachId)}`)
      .then(data => setSubmissions(Array.isArray(data?.submissions) ? data.submissions : []))
      .catch(err => { setSubmissions([]); toastRef.current(err?.message || 'دریافت دوره‌ها ناموفق بود') })
      .finally(() => setLoading(false))
  }, [coachId])

  useEffect(() => { load() }, [load])

  const stats = useMemo(() => ({
    total: submissions.length,
    approved: submissions.filter(item => item.status === 'approved').length,
    pending: submissions.filter(item => item.status === 'pending').length,
    rejected: submissions.filter(item => item.status === 'rejected').length,
  }), [submissions])

  const visible = useMemo(
    () => (statusFilter === 'all' ? submissions : submissions.filter(item => item.status === statusFilter)),
    [submissions, statusFilter]
  )

  const openNew = () => { setEditing(null); setFormOpen(true) }
  const openEdit = item => { setEditing(item); setFormOpen(true) }

  const submit = async payload => {
    setBusy(true)
    try {
      await api('/api/coach/video-courses/submit', {
        method: 'POST',
        body: JSON.stringify({ ...payload, id: editing?.id, coachId, userId: user?.id || '' }),
      })
      toast(editing?.id ? 'تغییرات دوره برای بررسی ارسال شد.' : 'دوره برای بررسی ادمین ارسال شد.')
      setFormOpen(false)
      setEditing(null)
      load()
    } catch (err) {
      toast(err?.message || 'ارسال دوره انجام نشد')
    } finally {
      setBusy(false)
    }
  }

  const withdraw = item => {
    confirmSheet({
      title: `حذف «${item.title}»`,
      message: 'این درخواست از فهرست دوره‌های شما حذف می‌شود. اگر تایید نشده باشد، محتوایش از بین می‌رود.',
      confirmText: 'حذف درخواست',
      danger: true,
      onConfirm: async () => {
        try {
          await api('/api/coach/video-courses/withdraw', {
            method: 'POST',
            body: JSON.stringify({ id: item.id, coachId }),
          })
          setSubmissions(prev => prev.filter(entry => entry.id !== item.id))
          toast('درخواست حذف شد')
        } catch (err) {
          toast(err?.message || 'حذف درخواست انجام نشد')
        }
      },
    })
  }

  if (!coachId) {
    return (
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-14 text-center">
        <Icon name="video" size={26} className="mx-auto mb-2 text-[var(--label-3)]" />
        <p className="m-0 text-xs font-bold text-[var(--label-2)]">برای ساخت دوره ویدیویی، ابتدا پروفایل مربی خود را تکمیل کنید.</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="m-0 text-[15px] font-black text-[var(--label)]">استودیو دوره ویدیویی</h1>
          <p className="m-0 mt-0.5 text-[10.5px] font-bold text-[var(--label-3)]">
            دوره بساز، جلسه‌ها را بچین و برای انتشار به ادمین بفرست.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[var(--purple)] px-3 py-2.5 text-[11px] font-black text-white active:scale-[0.98]"
        >
          <Icon name="plus" size={14} />
          <span>دوره جدید</span>
        </button>
      </div>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <StatTile icon="video" label="کل دوره‌ها" value={toPersianDigits(stats.total)} tone="bg-[var(--purple)]/12 text-[var(--purple)]" />
        <StatTile icon="checkCircle" label="منتشرشده" value={toPersianDigits(stats.approved)} tone="bg-emerald-500/12 text-emerald-600 dark:text-emerald-400" />
        <StatTile icon="hourglass" label="در انتظار" value={toPersianDigits(stats.pending)} tone="bg-amber-500/12 text-amber-600 dark:text-amber-400" />
        <StatTile icon="warning" label="نیازمند اصلاح" value={toPersianDigits(stats.rejected)} tone="bg-rose-500/12 text-rose-600 dark:text-rose-400" />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {[
          { id: 'all', label: `همه (${toPersianDigits(stats.total)})` },
          { id: 'approved', label: `منتشرشده (${toPersianDigits(stats.approved)})` },
          { id: 'pending', label: `در انتظار (${toPersianDigits(stats.pending)})` },
          { id: 'rejected', label: `اصلاح (${toPersianDigits(stats.rejected)})` },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setStatusFilter(tab.id)}
            className={`rounded-full border px-3 py-1.5 text-[10.5px] font-bold transition-colors ${
              statusFilter === tab.id
                ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {[0, 1, 2].map(index => (
            <div key={index} className="h-56 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] px-4 py-14 text-center">
          <Icon name="video" size={26} className="mx-auto mb-2 text-[var(--label-3)]" />
          <p className="m-0 text-xs font-bold text-[var(--label-2)]">
            {submissions.length ? 'دوره‌ای با این وضعیت وجود ندارد.' : 'هنوز دوره‌ای نساخته‌اید. با «دوره جدید» شروع کنید.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {visible.map(item => (
            <SubmissionCard key={item.id} item={item} onEdit={() => openEdit(item)} onWithdraw={() => withdraw(item)} />
          ))}
        </div>
      )}

      {formOpen && (
        <FormModal initial={editing} onSubmit={submit} busy={busy} onClose={() => { setFormOpen(false); setEditing(null) }} />
      )}
    </div>
  )
}
