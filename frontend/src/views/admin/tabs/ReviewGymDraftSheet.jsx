import React, { useState } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'

export function ReviewGymDraftSheet({ gym, close, onSaved }) {
  const toast = useUI(s => s.toast)
  const [submitting, setSubmitting] = useState(false)
  const [rejectionReason, setRejectionReason] = useState('')
  const [showRejectInput, setShowRejectInput] = useState(false)

  const draft = gym?.pendingDraft || {}
  const changes = draft.changes || {}

  const handleApprove = async () => {
    try {
      setSubmitting(true)
      const res = await api('/api/admin/gyms/approve-draft', {
        method: 'POST',
        body: JSON.stringify({ id: gym.id })
      })
      if (res?.ok) {
        toast(res.message || `تغییرات باشگاه «${gym.name}» تایید و به صورت زنده منتشر گردید.`)
        if (onSaved) await onSaved()
        close()
      } else {
        toast(res?.error || 'خطا در تایید تغییرات')
      }
    } catch (err) {
      toast(err.message || 'خطا در برقراری ارتباط')
    } finally {
      setSubmitting(false)
    }
  }

  const handleReject = async () => {
    try {
      setSubmitting(true)
      const res = await api('/api/admin/gyms/reject-draft', {
        method: 'POST',
        body: JSON.stringify({ id: gym.id, reason: rejectionReason })
      })
      if (res?.ok) {
        toast(res.message || 'تغییرات باشگاه رد شد.')
        if (onSaved) await onSaved()
        close()
      } else {
        toast(res?.error || 'خطا در رد تغییرات')
      }
    } catch (err) {
      toast(err.message || 'خطا در برقراری ارتباط')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex flex-col gap-4 font-sans text-start p-1" style={{ direction: 'rtl' }}>
      <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
        <div>
          <h3 className="text-base font-black text-[var(--label)]">
            بررسی و تایید تغییرات: {gym.name}
          </h3>
          <p className="text-xs text-[var(--label-2)] mt-0.5">
            ارسال شده توسط {draft.submittedBy || 'مدیر باشگاه'} در تاریخ{' '}
            {draft.submittedAt ? new Date(draft.submittedAt).toLocaleDateString('fa-IR') : 'به تازگی'}
          </p>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
          در انتظار تایید ادمین
        </span>
      </div>

      {draft.notes && (
        <div className="p-3 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-[var(--sep)]">
          <strong className="text-[var(--label-2)]">یادداشت مدیر: </strong>
          <span>{draft.notes}</span>
        </div>
      )}

      {/* Changes Comparison */}
      <div className="flex flex-col gap-2">
        <h4 className="text-xs font-black text-[var(--label-2)]">فیلدهای تغییر یافته:</h4>
        <div className="flex flex-col divide-y divide-[var(--sep)] border border-[var(--sep)] rounded-2xl bg-[var(--surface-2)] p-2 text-xs">
          {Object.keys(changes).length === 0 ? (
            <div className="p-4 text-center text-[var(--label-3)]">هیچ تغییری یافت نشد.</div>
          ) : (
            Object.entries(changes).map(([field, newVal]) => {
              const oldVal = gym[field]
              return (
                <div key={field} className="py-2.5 px-2 flex flex-col gap-1">
                  <div className="font-bold text-[var(--label)] text-xs">{field}</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 rounded-lg bg-[var(--surface)] text-[var(--label-3)]">
                      <span className="block text-[10px] text-rose-500 font-bold mb-0.5">مقدار قبلی (زنده):</span>
                      <span className="font-mono">{typeof oldVal === 'object' ? JSON.stringify(oldVal) : String(oldVal ?? '–')}</span>
                    </div>
                    <div className="p-2 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-800 dark:text-teal-200">
                      <span className="block text-[10px] text-teal-600 dark:text-teal-400 font-bold mb-0.5">پیشنهاد جدید:</span>
                      <span className="font-mono">{typeof newVal === 'object' ? JSON.stringify(newVal) : String(newVal ?? '–')}</span>
                    </div>
                  </div>
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Rejection input */}
      {showRejectInput && (
        <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex flex-col gap-2">
          <label className="text-xs font-bold text-rose-700 dark:text-rose-300">
            علت رد درخواست (برای مدیر باشگاه نمایش داده می‌شود):
          </label>
          <input
            type="text"
            value={rejectionReason}
            onChange={e => setRejectionReason(e.target.value)}
            placeholder="مثال: عکس کاور ناخوانا است یا ساعات اعلامی با ضوابط همخوانی ندارد..."
            className="w-full px-3 py-2 rounded-lg bg-[var(--surface)] border border-rose-500/30 text-xs text-[var(--label)] outline-none"
          />
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex items-center gap-2.5 pt-3 border-t border-[var(--sep)]">
        <button
          type="button"
          onClick={handleApprove}
          disabled={submitting}
          className="flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black bg-teal-600 hover:bg-teal-700 text-white shadow-sm cursor-pointer transition-transform active:scale-95 disabled:opacity-50"
        >
          {submitting ? 'در حال اعمال...' : 'تایید و انتشار زنده'}
        </button>

        {!showRejectInput ? (
          <button
            type="button"
            onClick={() => setShowRejectInput(true)}
            className="py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold border border-rose-500/30 text-rose-600 hover:bg-rose-500/10 cursor-pointer"
          >
            رد درخواست
          </button>
        ) : (
          <button
            type="button"
            onClick={handleReject}
            disabled={submitting}
            className="py-2.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-rose-600 text-white hover:bg-rose-700 cursor-pointer disabled:opacity-50"
          >
            تایید رد تغییرات
          </button>
        )}

        <button
          type="button"
          onClick={close}
          className="py-2.5 px-4 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs sm:text-sm font-bold text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer"
        >
          بستن
        </button>
      </div>
    </div>
  )
}
