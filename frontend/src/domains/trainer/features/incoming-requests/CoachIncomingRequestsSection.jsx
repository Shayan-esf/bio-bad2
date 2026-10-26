import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

export default function CoachIncomingRequestsSection({
  requests = [],
  loading = false,
  onApprove,
  onReject,
  onRefresh,
}) {
  const [filterStatus, setFilterStatus] = useState('pending')
  const [activeModalRequest, setActiveModalRequest] = useState(null)
  const [actionType, setActionType] = useState('approve') // 'approve' | 'reject'
  const [actionNote, setActionNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const filteredRequests = requests.filter(r => {
    if (filterStatus === 'all') return true
    return r.status === filterStatus
  })

  const pendingCount = requests.filter(r => r.status === 'pending').length

  const openActionModal = (request, type) => {
    setActiveModalRequest(request)
    setActionType(type)
    if (type === 'approve') {
      setActionNote('درخواست شما تایید شد. برنامه تمرینی و تغذیه اختصاصی شما به زودی بارگذاری می‌شود.')
    } else {
      setActionNote('به دلیل تکمیل ظرفیت سانس‌های نظارتی، امکان پذیرش در این دوره میسر نشد.')
    }
  }

  const handleConfirmAction = async () => {
    if (!activeModalRequest) return
    try {
      setSubmitting(true)
      if (actionType === 'approve') {
        await onApprove?.(activeModalRequest, actionNote)
      } else {
        await onReject?.(activeModalRequest, actionNote)
      }
      setActiveModalRequest(null)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-4">
      {/* Header and Filter Ribbon */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-purple-500/20 to-indigo-500/20 text-purple-600 dark:text-purple-400 border border-purple-500/30 flex items-center justify-center shrink-0">
            <Icon name="bell" size={20} />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                درخواست‌های مربیگری اختصاصی
              </h2>
              {pendingCount > 0 && (
                <span className="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10.5px] font-black animate-pulse">
                  {toPersianDigits(pendingCount)} جدید
                </span>
              )}
            </div>
            <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
              مدیریت و پذیرش شاگردان جدید، مشاهده مشخصات فیزیکی و اهداف ورزشی
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Status Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold">
            {[
              { id: 'pending', label: 'در انتظار بررسی' },
              { id: 'approved', label: 'تاییدشده' },
              { id: 'rejected', label: 'ردشده' },
              { id: 'all', label: 'همه' },
            ].map(tab => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterStatus(tab.id)}
                className={`py-1 px-2.5 rounded-lg transition-all cursor-pointer ${
                  filterStatus === tab.id
                    ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs font-black'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={onRefresh}
            className="p-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer transition-colors"
            title="به‌روزرسانی درخواست‌ها"
          >
            <Icon name="refresh" size={14} className={loading ? 'animate-spin' : ''} />
          </button>
        </div>
      </div>

      {/* Requests Listing */}
      {filteredRequests.length === 0 ? (
        <div className="p-8 sm:p-12 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-500 mx-auto flex items-center justify-center text-xl">
            📬
          </div>
          <h3 className="text-sm font-black text-[var(--label)] m-0">درخواستی در این وضعیت یافت نشد</h3>
          <p className="text-xs text-[var(--label-3)] m-0 max-w-sm mx-auto">
            {filterStatus === 'pending'
              ? 'در حال حاضر هیچ درخواست جدیدی در انتظار بررسی مربی وجود ندارد.'
              : 'موردی با فیلتر انتخابی موجود نیست.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredRequests.map(req => {
            const isPending = req.status === 'pending'
            const isApproved = req.status === 'approved'
            const isRejected = req.status === 'rejected'

            return (
              <motion.div
                key={req.id}
                layout
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border shadow-xs space-y-3.5 transition-all ${
                  isPending ? 'border-purple-500/40 hover:border-purple-500' : 'border-[var(--sep)]'
                }`}
              >
                {/* Header: User avatar, name, package */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white font-black text-sm flex items-center justify-center shrink-0 shadow-xs">
                      {(req.userName || 'ش').slice(0, 2)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
                          {req.userName || 'متقاضی ناشناس'}
                        </h3>
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded-full border ${
                          isApproved
                            ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
                            : isRejected
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/30'
                            : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30'
                        }`}>
                          {isApproved ? 'تایید شده' : isRejected ? 'رد شده' : 'در انتظار بررسی'}
                        </span>
                      </div>
                      <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5 truncate">
                        تلفن: {req.userPhone ? toPersianDigits(req.userPhone) : 'ثبت نشده'} · بسته: {req.packageTitle || 'پکیج مربیگری اختصاصی'}
                      </p>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold text-[var(--label-3)] shrink-0">
                    {req.createdAt ? new Date(req.createdAt).toLocaleDateString('fa-IR') : 'امروز'}
                  </span>
                </div>

                {/* Details Grid: Goal, Biometrics, Injuries */}
                <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 text-xs">
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-[var(--label-3)] shrink-0 font-medium">هدف اصلی:</span>
                    <span className="text-[var(--label)] font-black text-end truncate">
                      {req.goal || 'تناسب اندام و فرم‌دهی'}
                    </span>
                  </div>

                  {req.biometrics && (
                    <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[var(--sep)]/60 text-center">
                      <div className="p-1 rounded bg-[var(--surface)]">
                        <span className="block text-[9.5px] text-[var(--label-3)]">وزن</span>
                        <span className="text-[11px] font-black text-[var(--label)]">
                          {toPersianDigits(req.biometrics.weightKg || '–')} kg
                        </span>
                      </div>
                      <div className="p-1 rounded bg-[var(--surface)]">
                        <span className="block text-[9.5px] text-[var(--label-3)]">چربی بدن</span>
                        <span className="text-[11px] font-black text-[var(--label)]">
                          {toPersianDigits(req.biometrics.bodyFatPct || '–')} ٪
                        </span>
                      </div>
                      <div className="p-1 rounded bg-[var(--surface)]">
                        <span className="block text-[9.5px] text-[var(--label-3)]">شاخص BMI</span>
                        <span className="text-[11px] font-black text-[var(--label)]">
                          {toPersianDigits(req.biometrics.bmi || '–')}
                        </span>
                      </div>
                    </div>
                  )}

                  {req.userNote && (
                    <div className="pt-1.5 border-t border-[var(--sep)]/60 text-[11px] text-[var(--label-2)] leading-relaxed">
                      <span className="font-bold text-[var(--label)]">یادداشت متقاضی: </span>
                      {req.userNote}
                    </div>
                  )}

                  {req.reviewNote && (
                    <div className="pt-1.5 border-t border-[var(--sep)]/60 text-[11px] text-purple-600 dark:text-purple-400 leading-relaxed">
                      <span className="font-bold">پاسخ مربی: </span>
                      {req.reviewNote}
                    </div>
                  )}
                </div>

                {/* Actions */}
                {isPending && (
                  <div className="flex items-center gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => openActionModal(req, 'approve')}
                      className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-black text-xs shadow-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Icon name="check" size={14} />
                      <span>پذیرش شاگرد</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => openActionModal(req, 'reject')}
                      className="py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 border border-rose-500/25 font-bold text-xs cursor-pointer flex items-center justify-center gap-1.5 transition-all"
                    >
                      <Icon name="xmark" size={14} />
                      <span>رد درخواست</span>
                    </button>
                  </div>
                )}
              </motion.div>
            )
          })}
        </div>
      )}

      {/* Action Confirmation Modal */}
      <AnimatePresence>
        {activeModalRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[var(--surface)] border border-[var(--sep)] shadow-xl rounded-2xl p-5 w-full max-w-md space-y-4"
            >
              <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
                <div className="flex items-center gap-2">
                  <span className={`text-base ${actionType === 'approve' ? 'text-emerald-500' : 'text-rose-500'}`}>
                    {actionType === 'approve' ? '✓' : '✕'}
                  </span>
                  <h3 className="text-sm font-black text-[var(--label)] m-0">
                    {actionType === 'approve'
                      ? `پذیرش شاگرد: ${activeModalRequest.userName}`
                      : `رد درخواست: ${activeModalRequest.userName}`}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveModalRequest(null)}
                  className="p-1 rounded-lg text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
                >
                  <Icon name="x" size={17} />
                </button>
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-[var(--label-2)]">
                  {actionType === 'approve' ? 'پیام خوش‌آمد و توضیحات مربی به شاگرد:' : 'علت عدم پذیرش جهت ارسال به کاربر:'}
                </label>
                <textarea
                  rows={3}
                  value={actionNote}
                  onChange={e => setActionNote(e.target.value)}
                  placeholder="متن پیام خود را اینجا بنویسید..."
                  className="w-full p-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-medium text-[var(--label)] focus:outline-none focus:border-purple-500 transition-colors resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => setActiveModalRequest(null)}
                  className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
                >
                  انصراف
                </button>
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleConfirmAction}
                  className={`px-4 py-1.5 rounded-xl text-white text-xs font-black shadow-xs cursor-pointer transition-all ${
                    actionType === 'approve'
                      ? 'bg-emerald-600 hover:bg-emerald-500'
                      : 'bg-rose-600 hover:bg-rose-500'
                  }`}
                >
                  {submitting ? 'در حال ثبت...' : actionType === 'approve' ? 'تایید و افزودن به شاگردان' : 'ثبت رد درخواست'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  )
}
