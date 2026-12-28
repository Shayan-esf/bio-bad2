import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits, formatJalaliNumeric } from '@shared/lib/i18n/persian-date.js'

function formatToman(n) {
  if (!n && n !== 0) return '–'
  return toPersianDigits(Number(n).toLocaleString('fa-IR')) + ' تومان'
}

export default function AdminCoachProRequestsPanel({ toast, onRefresh }) {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('pending')
  const [busyId, setBusyId] = useState(null)
  const [rejectId, setRejectId] = useState(null)
  const [rejectReason, setRejectReason] = useState('')
  const [expandedId, setExpandedId] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const res = await api('/api/admin/coach-subscriptions/requests')
      if (res?.ok && Array.isArray(res.requests)) {
        setRequests(res.requests)
      }
    } catch {
      /* noop */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const pendingCount = useMemo(() => {
    return requests.filter(r => r.status === 'pending').length
  }, [requests])

  const filteredRequests = useMemo(() => {
    if (filter === 'all') return requests
    return requests.filter(r => r.status === filter)
  }, [requests, filter])

  const handleApprove = async reqItem => {
    if (busyId) return
    setBusyId(reqItem.id)
    try {
      const res = await api('/api/admin/coach-subscriptions/review', {
        method: 'POST',
        body: JSON.stringify({ requestId: reqItem.id, action: 'approve' }),
      })
      if (res?.ok) {
        toast?.(`اشتراک PRO برای مربی «${reqItem.coachName}» با موفقیت فعال شد! 🎉`)
        await load()
        onRefresh?.()
      } else {
        toast?.(res?.error || 'خطا در تایید درخواست')
      }
    } catch {
      toast?.('خطا در برقراری ارتباط با سرور')
    } finally {
      setBusyId(null)
    }
  }

  const handleReject = async reqItem => {
    if (busyId) return
    setBusyId(reqItem.id)
    try {
      const res = await api('/api/admin/coach-subscriptions/review', {
        method: 'POST',
        body: JSON.stringify({
          requestId: reqItem.id,
          action: 'reject',
          rejectReason: rejectReason.trim() || 'عدم تطابق فیش واریزی یا مبلغ',
        }),
      })
      if (res?.ok) {
        toast?.('درخواست با موفقیت رد شد')
        setRejectId(null)
        setRejectReason('')
        await load()
        onRefresh?.()
      } else {
        toast?.(res?.error || 'خطا در رد درخواست')
      }
    } catch {
      toast?.('خطا در برقراری ارتباط با سرور')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div dir="rtl" className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--sep)] pb-3">
        <div className="flex items-center gap-2.5">
          <span
            className="grid h-8 w-8 place-items-center rounded-xl text-white"
            style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)' }}
          >
            <Icon name="creditCard" size={16} />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-[13.5px] font-black text-[var(--label)]">صف واریزی‌های کارت‌به‌کارت PRO</h3>
              {pendingCount > 0 && (
                <span className="rounded-full bg-amber-500/20 px-2 py-0.5 text-[10.5px] font-black text-amber-700 dark:text-amber-300">
                  {toPersianDigits(pendingCount)} در انتظار بررسی
                </span>
              )}
            </div>
            <p className="text-[11px] font-bold text-[var(--label-3)]">
              بررسی فیش‌های واریزی مربیان و فعال‌سازی فوری اشتراک PRO
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 rounded-xl bg-[var(--surface-2)] p-1 text-[11px] font-bold">
          {[
            { id: 'pending', label: 'در انتظار', badge: pendingCount },
            { id: 'approved', label: 'تایید شده' },
            { id: 'rejected', label: 'رد شده' },
            { id: 'all', label: 'همه' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 transition-colors ${
                filter === tab.id
                  ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black'
                  : 'text-[var(--label-3)] hover:text-[var(--label)]'
              }`}
            >
              <span>{tab.label}</span>
              {tab.badge != null && tab.badge > 0 && (
                <span className="rounded-full bg-amber-500 px-1.5 py-0.2 text-[9px] font-black text-white">
                  {toPersianDigits(tab.badge)}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="py-8 text-center text-[12px] font-bold text-[var(--label-3)]">
          در حال بارگذاری درخواست‌ها...
        </div>
      )}

      {/* Empty state */}
      {!loading && filteredRequests.length === 0 && (
        <div className="flex flex-col items-center justify-center py-10 text-center">
          <Icon name="checkCircle" size={32} className="text-emerald-500/60 mb-2" />
          <span className="text-[12.5px] font-black text-[var(--label)]">هیچ درخواستی در این بخش وجود ندارد</span>
          <span className="text-[10.5px] text-[var(--label-3)]">
            {filter === 'pending' ? 'همه فیش‌های ارسالی بررسی شده‌اند.' : 'موردی یافت نشد.'}
          </span>
        </div>
      )}

      {/* Requests list */}
      {!loading && filteredRequests.length > 0 && (
        <div className="flex flex-col gap-3">
          {filteredRequests.map(r => {
            const isPending = r.status === 'pending'
            const isApproved = r.status === 'approved'
            const isRejected = r.status === 'rejected'
            const isBusy = busyId === r.id
            const isRejecting = rejectId === r.id

            return (
              <div key={r.id} className="flex flex-col gap-2">
                <div className="flex flex-col gap-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3.5 transition-colors sm:flex-row sm:items-center sm:justify-between">
                {/* Info */}
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {/* Slip Thumbnail */}
                  {r.receiptImage ? (
                    <button
                      type="button"
                      onClick={() => setExpandedId(curr => curr === r.id ? null : r.id)}
                      className="group relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]"
                      title={expandedId === r.id ? 'بستن پیش‌نمایش' : 'مشاهده تصویر بزرگ'}
                    >
                      <img src={r.receiptImage} alt="فیش" className="h-full w-full object-cover transition-transform group-hover:scale-105" />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Icon name="search" size={14} className="text-white" />
                      </div>
                    </button>
                  ) : (
                    <div className="grid h-16 w-16 shrink-0 place-items-center rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[var(--label-3)]">
                      <Icon name="creditCard" size={20} />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[12.5px] font-black text-[var(--label)]">{r.coachName || 'مربی'}</span>
                      {r.coachPhone && (
                        <span dir="ltr" className="font-mono text-[11px] text-[var(--label-3)]">
                          {r.coachPhone}
                        </span>
                      )}
                      <span
                        className={`rounded-full px-2 py-0.5 text-[9.5px] font-black ${
                          isPending
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                            : isApproved
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                            : 'bg-rose-500/15 text-rose-600 dark:text-rose-400'
                        }`}
                      >
                        {isPending ? 'در انتظار بررسی' : isApproved ? 'تایید و فعال شد' : 'رد شده'}
                      </span>
                    </div>

                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-bold text-[var(--label-2)]">
                      <span>دوره: <strong>{r.cycle === 'halfYear' ? '۶ ماهه' : '۱ ماهه'}</strong></span>
                      <span>مبلغ: <strong>{formatToman(r.amount)}</strong></span>
                      <span>کد پیگیری: <strong dir="ltr" className="font-mono text-[var(--label)]">{r.refNumber || '–'}</strong></span>
                      {r.createdAt && (
                        <span className="text-[10px] text-[var(--label-3)]">
                          تاریخ: {formatJalaliNumeric(r.createdAt)}
                        </span>
                      )}
                    </div>

                    {r.note && (
                      <p className="mt-1 text-[10.5px] font-bold text-[var(--label-3)]">
                        یادداشت مربی: «{r.note}»
                      </p>
                    )}

                    {isRejected && r.rejectReason && (
                      <p className="mt-1 text-[10.5px] font-bold text-rose-600 dark:text-rose-400">
                        دلیل رد: {r.rejectReason}
                      </p>
                    )}
                  </div>
                </div>

                {/* Actions */}
                {isPending && (
                  <div className="flex flex-col gap-2 shrink-0 sm:items-end">
                    {isRejecting ? (
                      <div className="flex flex-col gap-1.5 rounded-xl border border-rose-500/30 bg-[var(--surface)] p-2">
                        <input
                          type="text"
                          value={rejectReason}
                          onChange={e => setRejectReason(e.target.value)}
                          placeholder="دلیل رد واریز..."
                          className="h-8 w-48 rounded-lg border border-[var(--border)] bg-[var(--surface-2)] px-2 text-[11px] text-[var(--label)] outline-hidden focus:border-rose-500"
                        />
                        <div className="flex items-center gap-1 justify-end">
                          <button
                            type="button"
                            onClick={() => setRejectId(null)}
                            className="rounded-lg px-2 py-1 text-[10px] font-bold text-[var(--label-3)]"
                          >
                            انصراف
                          </button>
                          <button
                            type="button"
                            onClick={() => handleReject(r)}
                            disabled={isBusy}
                            className="rounded-lg bg-rose-600 px-2.5 py-1 text-[10px] font-black text-white"
                          >
                            تایید رد
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setRejectId(r.id)}
                          disabled={isBusy}
                          className="rounded-xl border border-rose-500/30 bg-[var(--surface)] px-3 py-1.5 text-[11px] font-black text-rose-600 hover:bg-rose-500/10 dark:text-rose-400 transition-colors"
                        >
                          رد فیش
                        </button>
                        <button
                          type="button"
                          onClick={() => handleApprove(r)}
                          disabled={isBusy}
                          className="flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-1.5 text-[11px] font-black text-white hover:bg-emerald-700 transition-colors active:scale-95"
                        >
                          <Icon name="check" size={13} />
                          <span>{isBusy ? 'در حال فعال‌سازی...' : 'تایید و فعال‌سازی PRO'}</span>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {expandedId === r.id && r.receiptImage && (
                <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3">
                  <div className="mb-2 flex items-center justify-between">
                    <span className="text-[11px] font-bold text-[var(--label-2)]">تصویر بزرگ فیش واریزی:</span>
                    <button
                      type="button"
                      onClick={() => setExpandedId(null)}
                      className="rounded-md px-2 py-0.5 text-[10px] font-bold text-[var(--label-3)] hover:bg-[var(--surface-2)]"
                    >
                      بستن
                    </button>
                  </div>
                  <img src={r.receiptImage} alt="فیش واریزی" className="max-h-[60vh] w-auto max-w-full rounded-lg object-contain" />
                </div>
              )}
            </div>
          )
        })}
      </div>
    )}
  </div>
)
}
