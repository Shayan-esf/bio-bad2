import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatDuration, formatPrice } from '@domains/video-courses/lib/format.js'
import VideoCourseForm from '@domains/video-courses/components/VideoCourseForm.jsx'
import VideoCourseDetail from '@domains/video-courses/features/detail/VideoCourseDetail.jsx'

const STATUS = {
  pending: { label: 'در انتظار تایید', dot: '#f59e0b', bg: '#fef3c7', text: '#b45309' },
  approved: { label: 'منتشرشده', dot: '#22c55e', bg: '#eaf9f1', text: '#15803d' },
  rejected: { label: 'نیازمند اصلاح', dot: '#ef4444', bg: '#fee2e2', text: '#b91c1c' },
}

function StatTile({ icon, label, value, bg, color }) {
  return (
    <div className="flex items-center gap-3 rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-3 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.03)]">
      <span
        className="grid h-10 w-10 shrink-0 place-items-center rounded-[14px]"
        style={{ backgroundColor: bg, color }}
      >
        <Icon name={icon} size={18} />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[11px] font-bold text-[var(--label-3)]">{label}</div>
        <div className="mt-0.5 truncate text-[18px] font-black leading-tight text-[var(--label)]">{value}</div>
      </div>
    </div>
  )
}

function toPreviewCourse(item, activeCoach) {
  const sessions = (Array.isArray(item.sessions) ? item.sessions : []).map((s, i) => ({
    ...s,
    id: s.id || `prev_s_${i + 1}`,
    locked: false,
    hasVideo: !!s.videoUrl,
    hasText: !!s.textContent,
    hasAttachment: !!s.attachmentUrl,
  }))
  const totalDurationSec = sessions.reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0)
  return {
    ...item,
    id: item.courseId || item.id || 'draft-preview',
    title: item.title || 'پیش‌نمایش دوره بدون عنوان',
    access: Number(item.price) > 0 ? 'purchased' : 'free',
    source: 'coach',
    coachId: activeCoach?.id || item.coachId || '',
    coachName: activeCoach?.name || item.coachName || 'مربی دوره',
    coachPhoto: activeCoach?.photoUrl || item.coachPhoto || '',
    sessionCount: sessions.length,
    totalDurationSec,
    sessions,
    attachments: (Array.isArray(item.attachments) ? item.attachments : []).map((a, i) => ({
      ...a,
      id: a.id || `prev_att_${i + 1}`,
      locked: false,
    })),
  }
}

function SubmissionCard({ item, onEdit, onWithdraw, onPreview, onDuplicate }) {
  const meta = STATUS[item.status] || STATUS.pending
  const approved = item.status === 'approved'
  const sessions = Array.isArray(item.sessions) ? item.sessions : []
  const totalDuration = sessions.reduce((sum, s) => sum + (Number(s.durationSec) || 0), 0)
  const previewCount = sessions.filter(s => s.isPreview).length

  return (
    <article className="flex flex-col overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04),0_2px_6px_-1px_rgba(0,0,0,0.02)]">
      {/* Cover */}
      <div className="relative h-36">
        {item.coverImage ? (
          <img
            src={publicMediaUrl(item.coverImage)}
            alt={item.title}
            className="absolute inset-0 h-full w-full object-cover"
            loading="lazy"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-[#155dfc]/30 via-[#155dfc]/10 to-[var(--surface-2)]">
            <Icon name="video" size={30} className="text-[var(--brand-blue)]/65" />
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/88 via-black/30 to-black/15" />

        <div className="absolute inset-x-3.5 top-3 flex items-start justify-between gap-2">
          <span
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-[10.5px] font-black shadow-xs"
            style={{ backgroundColor: meta.bg, color: meta.text }}
          >
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.dot }} />
            <span>{meta.label}</span>
          </span>
          <span className="whitespace-nowrap rounded-full border border-white/15 bg-black/55 px-2.5 py-1 text-[10.5px] font-black text-white backdrop-blur-md">
            {formatPrice(item.price)}
          </span>
        </div>

        <div className="absolute inset-x-3.5 bottom-3">
          <h3 className="m-0 line-clamp-1 text-[15px] font-black text-white">{item.title}</h3>
          <p className="m-0 mt-0.5 line-clamp-1 text-[11px] font-bold text-white/75">{item.subtitle || 'بدون زیرعنوان'}</p>
        </div>
      </div>

      {/* Meta & Actions */}
      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex flex-wrap items-center gap-1.5 text-[10.5px] font-bold text-[var(--label-2)]">
          <span className="rounded-full bg-[var(--surface-3)] px-2.5 py-1">{toPersianDigits(sessions.length)} جلسه</span>
          {totalDuration > 0 && (
            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--surface-3)] px-2.5 py-1">
              <Icon name="clock" size={10} />
              <span>{formatDuration(totalDuration)}</span>
            </span>
          )}
          {previewCount > 0 && (
            <span className="rounded-full bg-[#eaf9f1] px-2.5 py-1 text-[#15803d]">
              {toPersianDigits(previewCount)} پیش‌نمایش
            </span>
          )}
          {item.categoryLabel && <span className="rounded-full bg-[var(--surface-3)] px-2.5 py-1">{item.categoryLabel}</span>}
          {item.level && <span className="rounded-full bg-[var(--surface-3)] px-2.5 py-1">{item.level}</span>}
        </div>

        {item.status === 'rejected' && item.adminNote && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/20 bg-rose-500/8 px-3 py-2.5">
            <Icon name="info" size={14} className="mt-0.5 shrink-0 text-rose-500" />
            <div className="min-w-0">
              <div className="text-[11px] font-black text-rose-700 dark:text-rose-300">نظر ادمین برای اصلاح</div>
              <p className="m-0 mt-0.5 line-clamp-3 text-[11.5px] font-medium leading-relaxed text-[var(--label-2)]">{item.adminNote}</p>
            </div>
          </div>
        )}

        {/* Quick Utility Row (Preview + Duplicate) */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onPreview}
            className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-2)] px-3 text-[11px] font-extrabold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)]"
          >
            <Icon name="play" size={12} className="text-[var(--brand-blue)]" />
            <span>پیش‌نمایش</span>
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            className="inline-flex min-h-[36px] flex-1 items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-2)] px-3 text-[11px] font-extrabold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)]"
          >
            <Icon name="copy" size={12} className="text-[var(--label-2)]" />
            <span>کپی دوره</span>
          </button>
        </div>

        {/* Footer Primary Actions */}
        <div className="mt-auto flex items-center justify-between gap-2 border-t border-[var(--border)] pt-3">
          {approved ? (
            item.courseId ? (
              <Link
                to={`/video-courses/${item.courseId}`}
                className="inline-flex items-center gap-1.5 text-[12px] font-black text-[#15803d] dark:text-emerald-300"
              >
                <span>مشاهده در کاتالوگ</span>
                <Icon name="chevronLeft" size={14} />
              </Link>
            ) : (
              <span className="text-[11px] font-bold text-[var(--label-3)]">در کاتالوگ منتشر شد</span>
            )
          ) : (
            <>
              <button
                type="button"
                onClick={onWithdraw}
                className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl px-2 text-[11.5px] font-bold text-rose-600 hover:bg-rose-500/8 dark:text-rose-400"
              >
                <Icon name="trash" size={13} />
                <span>حذف درخواست</span>
              </button>
              <button
                type="button"
                onClick={onEdit}
                className="inline-flex min-h-[36px] items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#0a090a] px-3.5 text-[11.5px] font-black text-white transition-transform active:scale-95 dark:bg-white dark:text-[#0a090a]"
              >
                <Icon name="pencil" size={12} />
                <span>{item.status === 'rejected' ? 'اصلاح و ارسال مجدد' : 'ویرایش'}</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  )
}

function FormModal({ initial, onSubmit, onPreview, onClose, busy }) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [])

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 p-0 backdrop-blur-xs sm:items-center sm:p-4" role="dialog" aria-modal="true">
      <div className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[var(--bg)] shadow-2xl sm:rounded-3xl">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3.5">
          <div>
            <h2 className="m-0 text-[15px] font-black text-[var(--label)]">
              {initial?.id ? 'ویرایش دوره ویدیویی' : 'دوره ویدیویی جدید'}
            </h2>
            <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-3)]">
              پس از ارسال، ادمین محتوای دوره را بررسی و منتشر می‌کند.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-2xl bg-[var(--surface-3)] text-[var(--label-2)] transition-transform active:scale-95"
          >
            <Icon name="xmark" size={17} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-4 pb-[calc(16px+env(safe-area-inset-bottom))] sm:pb-4">
          <VideoCourseForm
            mode="coach"
            initial={initial}
            onSubmit={onSubmit}
            onPreview={onPreview}
            busy={busy}
            submitLabel={initial?.id ? 'ذخیره و ارسال دوباره' : 'ارسال برای تایید'}
          />
        </div>
      </div>
    </div>
  )
}

function PreviewModal({ course, onClose }) {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = event => { if (event.key === 'Escape') onClose?.() }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previous
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  return (
    <div className="fixed inset-0 z-[75] flex flex-col bg-[var(--bg)]" role="dialog" aria-modal="true" aria-label="پیش‌نمایش شاگرد">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] bg-[var(--surface)] px-4 py-3 pt-[max(12px,env(safe-area-inset-top,0px))]">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e0f2fe] px-2.5 py-1 text-[10.5px] font-black text-[#0369a1]">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#0ea5e9]" />
            <span>حالت پیش‌نمایش شاگرد</span>
          </span>
          <span className="hidden text-[11.5px] font-bold text-[var(--label-3)] sm:inline">
            نمایش دقیق صفحه دوره پیش از انتشار
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#0a090a] px-3.5 text-[11.5px] font-black text-white dark:bg-white dark:text-[#0a090a]"
        >
          <Icon name="xmark" size={14} />
          <span>بستن پیش‌نمایش</span>
        </button>
      </div>
      <div className="flex-1 overflow-y-auto px-3 pb-10">
        <VideoCourseDetail course={course} previewMode />
      </div>
    </div>
  )
}

export default function CoachVideoStudioPage({ ct }) {
  const { activeCoach, user, toast } = ct
  const toastRef = useRef(toast)
  toastRef.current = toast
  const coachId = activeCoach?.id || user?.coachId || ''
  const [submissions, setSubmissions] = useState([])
  const [loading, setLoading] = useState(true)
  const [statusFilter, setStatusFilter] = useState('all')
  const [formOpen, setFormOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [previewCourse, setPreviewCourse] = useState(null)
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
  const openDuplicate = item => {
    const { id: _dropId, status: _dropStatus, adminNote: _dropNote, courseId: _dropCourseId, ...rest } = item
    setEditing({ ...rest, title: item.title ? `${item.title} (کپی)` : '' })
    setFormOpen(true)
  }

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
      <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-14 text-center shadow-xs">
        <Icon name="video" size={28} className="mx-auto mb-2.5 text-[var(--label-3)]" />
        <p className="m-0 text-[13px] font-bold text-[var(--label-2)]">
          برای ساخت دوره ویدیویی، ابتدا پروفایل مربی خود را تکمیل کنید.
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* Studio Header Card */}
      <div className="relative overflow-hidden rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04)]">
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -end-10 -top-12 h-36 w-36 rounded-full opacity-75 blur-3xl dark:opacity-20"
          style={{ background: 'radial-gradient(circle, #f3e8ff 0%, transparent 72%)' }}
        />
        <div className="relative flex flex-wrap items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-[14px] bg-[#f3e8ff] text-[#7131f5] dark:bg-purple-500/15 dark:text-purple-300">
              <Icon name="video" size={20} />
            </span>
            <div className="min-w-0">
              <h1 className="m-0 text-[18px] font-black text-[var(--label)]">استودیو دوره ویدیویی</h1>
              <p className="m-0 mt-0.5 text-[12px] font-medium text-[var(--label-2)]">
                دوره بساز، پیش‌نمایش شاگرد را ببین و برای انتشار به ادمین بفرست.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={openNew}
            className="inline-flex min-h-[46px] shrink-0 items-center gap-2 rounded-2xl bg-[#0a090a] px-4 py-2.5 text-[12.5px] font-black text-white shadow-sm transition-transform active:scale-[0.98] dark:bg-white dark:text-[#0a090a]"
          >
            <Icon name="plus" size={15} />
            <span>دوره جدید</span>
          </button>
        </div>
      </div>

      {/* 4-Metric Stat Grid */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <StatTile icon="video" label="کل دوره‌ها" value={toPersianDigits(stats.total)} bg="#f3e8ff" color="#7131f5" />
        <StatTile icon="checkCircle" label="منتشرشده" value={toPersianDigits(stats.approved)} bg="#dcfce7" color="#15803d" />
        <StatTile icon="hourglass" label="در انتظار" value={toPersianDigits(stats.pending)} bg="#fef3c7" color="#b45309" />
        <StatTile icon="warning" label="نیازمند اصلاح" value={toPersianDigits(stats.rejected)} bg="#fee2e2" color="#b91c1c" />
      </div>

      {/* Filter Pills */}
      <div className="flex flex-wrap gap-2">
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
            className={`min-h-[38px] rounded-full border px-3.5 py-1.5 text-[11.5px] font-extrabold transition-colors ${
              statusFilter === tab.id
                ? 'border-[#0a090a] bg-[#0a090a] text-white dark:border-white dark:bg-white dark:text-[#0a090a]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {[0, 1, 2].map(index => (
            <div key={index} className="h-64 animate-pulse rounded-3xl border border-[var(--border)] bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-14 text-center shadow-xs">
          <Icon name="video" size={28} className="mx-auto mb-2.5 text-[var(--label-3)]" />
          <p className="m-0 text-[13px] font-bold text-[var(--label-2)]">
            {submissions.length ? 'دوره‌ای با این وضعیت وجود ندارد.' : 'هنوز دوره‌ای نساخته‌اید. با «دوره جدید» شروع کنید.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {visible.map(item => (
            <SubmissionCard
              key={item.id}
              item={item}
              onEdit={() => openEdit(item)}
              onWithdraw={() => withdraw(item)}
              onPreview={() => setPreviewCourse(toPreviewCourse(item, activeCoach))}
              onDuplicate={() => openDuplicate(item)}
            />
          ))}
        </div>
      )}

      {formOpen && (
        <FormModal
          initial={editing}
          onSubmit={submit}
          onPreview={draft => setPreviewCourse(toPreviewCourse(draft, activeCoach))}
          busy={busy}
          onClose={() => { setFormOpen(false); setEditing(null) }}
        />
      )}

      {previewCourse && (
        <PreviewModal course={previewCourse} onClose={() => setPreviewCourse(null)} />
      )}
    </div>
  )
}
