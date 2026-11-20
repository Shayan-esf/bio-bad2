import { useState, useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { formatToman } from '@shared/lib/i18n/format.js'
import { CharacterAvatar } from '@domains/companion/index.js'

export default function CoachStudentRequestsSection({
  coachId,
  coachName,
  onTraineeApproved,
  toast,
}) {
  const [requests, setRequests] = useState([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('pending') // 'pending' | 'approved' | 'rejected' | 'all'
  const [actionInProgressId, setActionInProgressId] = useState(null)

  // Rejection Reason Modal
  const [rejectionModalRequest, setRejectionModalRequest] = useState(null)
  const [rejectionReason, setRejectionReason] = useState('')
  const [selectedPresetReason, setSelectedPresetReason] = useState('تکمیل ظرفیت فعلی مربی')

  const PRESET_REJECTION_REASONS = [
    'تکمیل ظرفیت فعلی مربی',
    'عدم تطابق اهداف ورزشی با تخصص مربی',
    'نیاز به مشاوره حضوری یا آزمایش پزشکی پیش از شروع',
  ]

  const loadRequests = async () => {
    try {
      setLoading(true)
      const res = await api(`/api/coach/requests?coachId=${encodeURIComponent(coachId || '')}`)
      if (Array.isArray(res?.requests)) {
        setRequests(res.requests)
      }
    } catch {
      // quiet fallback
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadRequests()
  }, [coachId])

  const handleApprove = async (request) => {
    setActionInProgressId(request.id)
    try {
      const res = await api('/api/coach/requests/action', {
        method: 'POST',
        body: JSON.stringify({
          requestId: request.id,
          action: 'approve',
          note: 'درخواست شما توسط مربی تایید شد و برنامه شما در پنل فعال گردید.',
        }),
      })

      if (res?.ok) {
        toast?.(
          request.serviceType === 'solar'
            ? `درخواست پکیج سولار «${request.userName}» تایید شد و در صفحه سولار او فعال می‌شود.`
            : `شاگرد «${request.userName}» تایید و به لیست شاگردان شما اضافه شد.`
        )
        await loadRequests()
        onTraineeApproved?.()
      }
    } catch (err) {
      toast?.(err?.message || 'خطا در تایید درخواست شاگرد')
    } finally {
      setActionInProgressId(null)
    }
  }

  const openRejectModal = (request) => {
    setRejectionModalRequest(request)
    setSelectedPresetReason(PRESET_REJECTION_REASONS[0])
    setRejectionReason('')
  }

  const handleConfirmReject = async () => {
    if (!rejectionModalRequest) return
    const finalReason = rejectionReason.trim() || selectedPresetReason

    setActionInProgressId(rejectionModalRequest.id)
    try {
      const res = await api('/api/coach/requests/action', {
        method: 'POST',
        body: JSON.stringify({
          requestId: rejectionModalRequest.id,
          action: 'reject',
          note: finalReason,
        }),
      })

      if (res?.ok) {
        toast?.(`درخواست «${rejectionModalRequest.userName}» رد شد و علت برای شاگرد ارسال گردید.`)
        setRejectionModalRequest(null)
        await loadRequests()
      }
    } catch (err) {
      toast?.(err?.message || 'خطا در ثبت رد درخواست')
    } finally {
      setActionInProgressId(null)
    }
  }

  const pendingCount = requests.filter(r => r.status === 'pending').length
  const filteredRequests = requests.filter(r => {
    if (filter === 'all') return true
    return r.status === filter
  })

  return (
    <div className="space-y-4 text-start font-sans">
      {/* Header and Controls */}
      <div className="p-4 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex items-center justify-between gap-3 flex-wrap">
        <div>
          <h3 className="text-base font-black text-[var(--label)] flex items-center gap-2 m-0">
            <span>درخواست‌های همکاری شاگردان</span>
            {pendingCount > 0 && (
              <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 animate-pulse">
                {toPersianDigits(pendingCount)} در انتظار بررسی
              </span>
            )}
          </h3>
          <div className="text-xs text-[var(--label-3)] mt-1">
            ورزشکارانی که شما را به عنوان مربی اختصاصی خود برگزیده‌اند. پس از تایید، به پرونده شاگردان اضافه می‌شوند.
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[var(--surface-2)] text-xs font-bold">
          {[
            { id: 'pending', label: 'در انتظار بررسی', count: pendingCount },
            { id: 'approved', label: 'تایید شده' },
            { id: 'rejected', label: 'رد شده' },
            { id: 'all', label: 'همه' },
          ].map(tab => {
            const active = filter === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 ${
                  active
                    ? 'bg-amber-500 text-stone-950 font-black shadow-xs'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <span>{tab.label}</span>
                {tab.count != null && tab.count > 0 && (
                  <span className={`text-[10px] px-1.5 rounded-full font-black ${active ? 'bg-stone-950/20 text-stone-950' : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'}`}>
                    {toPersianDigits(tab.count)}
                  </span>
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Requests List */}
      {loading ? (
        <div className="p-8 text-center text-xs text-[var(--label-3)]">
          در حال بارگذاری درخواست‌ها...
        </div>
      ) : filteredRequests.length === 0 ? (
        <div className="p-8 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] text-center text-xs text-[var(--label-3)]">
          {filter === 'pending'
            ? 'درخواست جدیدی در صف انتظار وجود ندارد.'
            : 'هیچ درخواستی در این بخش یافت نشد.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredRequests.map(r => {
            const isPending = r.status === 'pending'
            const isApproved = r.status === 'approved'
            const isRejected = r.status === 'rejected'
            const isBusy = actionInProgressId === r.id
            const bio = r.biometrics || {}

            return (
              <div
                key={r.id}
                className={`p-4 rounded-3xl border transition-all flex flex-col justify-between gap-3 shadow-xs ${
                  isPending
                    ? 'bg-gradient-to-br from-amber-500/5 via-[var(--surface)] to-[var(--surface)] border-amber-500/30'
                    : isApproved
                    ? 'bg-[var(--surface)] border-emerald-500/30'
                    : 'bg-[var(--surface)] border-black/5 dark:border-white/5 opacity-80'
                }`}
              >
                <div>
                  {/* Card Header */}
                  <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-[var(--sep)]">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {(() => {
                        const photo = r.userPhotoUrl || r.photoUrl || (typeof r.avatar === 'string' && (r.avatar.startsWith('data:') || r.avatar.includes('/') || r.avatar.startsWith('http')) ? r.avatar : null)
                        const avatarId = r.userAvatarId || r.avatarId || (!photo && typeof r.avatar === 'string' && !r.avatar.includes('/') ? r.avatar : null)
                        return (
                          <div className="w-10 h-10 rounded-2xl bg-amber-500/15 text-amber-700 dark:text-amber-300 font-black text-sm flex items-center justify-center shrink-0 border border-amber-500/20 overflow-hidden">
                            {photo ? (
                              <img src={photo} alt={r.userName} className="w-full h-full object-cover" />
                            ) : avatarId ? (
                              <CharacterAvatar id={avatarId} size={40} ring={false} />
                            ) : (
                              r.userName?.slice(0, 2) || 'ش‌ج'
                            )}
                          </div>
                        )
                      })()}
                      <div className="min-w-0">
                        <div className="text-sm font-black text-[var(--label)] truncate">
                          {r.userName}
                        </div>
                        <div className="text-[11px] font-mono text-[var(--label-3)] mt-0.5" dir="ltr">
                          {r.userPhone || '—'}
                        </div>
                      </div>
                    </div>

                    <div className="shrink-0">
                      {isPending && (
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                          ⏳ در انتظار تایید
                        </span>
                      )}
                      {isApproved && (
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                          ✓ تایید شده
                        </span>
                      )}
                      {isRejected && (
                        <span className="text-[10px] font-black px-2.5 py-1 rounded-full bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/30">
                          ✕ رد شده
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Package & Pricing Box */}
                  <div className="mt-3 p-2.5 rounded-2xl bg-[var(--surface-2)] flex items-center justify-between gap-2">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-black text-[var(--label)]">
                        {r.serviceType === 'solar' && (
                          <span className="rounded-full bg-amber-500/20 px-1.5 py-0.5 text-[9px] font-black text-amber-700 dark:text-amber-300">
                            سولار
                          </span>
                        )}
                        {r.packageTitle || 'پکیج مربیگری اختصاصی'}
                      </div>
                      <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                        {r.serviceType === 'solar' ? 'درخواست پکیج سولار' : 'نوع درخواست شاگرد'}
                      </div>
                    </div>
                    <div className="text-end">
                      <div className="text-xs font-black text-amber-600 dark:text-amber-400">
                        {formatToman(r.price)} تومان
                      </div>
                    </div>
                  </div>

                  {/* Goal & Biometrics */}
                  <div className="mt-3 space-y-1.5 text-xs">
                    {r.goal && (
                      <div className="flex items-start gap-1.5 text-[var(--label-2)]">
                        <span className="font-extrabold text-[var(--label)] shrink-0">🎯 هدف:</span>
                        <span className="font-medium text-[var(--label)]">{r.goal}</span>
                      </div>
                    )}

                    {/* Biometrics Snapshot */}
                    {(bio.weightKg || bio.heightCm || bio.bodyFatPct || bio.bmi) && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-1 text-[10.5px]">
                        {bio.weightKg && (
                          <span className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] font-bold text-[var(--label-2)]">
                            وزن: {toPersianDigits(bio.weightKg)} kg
                          </span>
                        )}
                        {bio.heightCm && (
                          <span className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] font-bold text-[var(--label-2)]">
                            قد: {toPersianDigits(bio.heightCm)} cm
                          </span>
                        )}
                        {bio.bodyFatPct && (
                          <span className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] font-bold text-[var(--label-2)]">
                            چربی: {toPersianDigits(bio.bodyFatPct)}٪
                          </span>
                        )}
                        {bio.bmi && (
                          <span className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] font-bold text-[var(--label-2)]">
                            BMI: {toPersianDigits(bio.bmi)}
                          </span>
                        )}
                      </div>
                    )}

                    {r.note && (
                      <div className="mt-2 p-2 rounded-xl bg-black/5 dark:bg-white/5 text-[11px] text-[var(--label-2)] leading-relaxed">
                        <span className="font-bold text-[var(--label)]">📝 توضیحات شاگرد: </span>
                        {r.note}
                      </div>
                    )}

                    {isRejected && r.reviewNote && (
                      <div className="mt-2 p-2 rounded-xl bg-rose-500/10 text-[10.5px] text-rose-800 dark:text-rose-200">
                        <span className="font-bold">علت رد: </span>
                        {r.reviewNote}
                      </div>
                    )}
                  </div>
                </div>

                {/* Actions Footer */}
                {isPending && (
                  <div className="flex items-center gap-2 pt-3 border-t border-[var(--sep)] mt-2">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleApprove(r)}
                      className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 shadow-xs"
                    >
                      <Icon name="check" size={13} />
                      <span>{isBusy ? 'در حال تایید...' : 'تایید شاگرد'}</span>
                    </button>
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => openRejectModal(r)}
                      className="py-2 px-3 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 dark:text-rose-400 font-bold text-xs transition-all cursor-pointer disabled:opacity-50"
                    >
                      رد درخواست
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}

      {/* Rejection Reason Modal */}
      {rejectionModalRequest && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[460px] bg-[var(--surface-card)] rounded-3xl p-5 border border-black/10 dark:border-white/10 shadow-2xl space-y-4 text-start font-sans">
            <div>
              <h3 className="text-base font-black text-[var(--label)] flex items-center gap-2 m-0">
                <span className="text-rose-500">✕</span>
                <span>رد درخواست شاگرد: {rejectionModalRequest.userName}</span>
              </h3>
              <p className="text-xs text-[var(--label-3)] mt-1">
                علت رد برای شاگرد ارسال می‌شود تا بتواند مربی دیگری را برگزیند یا شرایط را اصلاح کند.
              </p>
            </div>

            {/* Preset Reason Chips */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-[var(--label-2)] block">
                علت آماده:
              </label>
              <div className="flex flex-col gap-1.5">
                {PRESET_REJECTION_REASONS.map((reason, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setSelectedPresetReason(reason)
                      setRejectionReason(reason)
                    }}
                    className={`text-start text-xs p-2 rounded-xl border transition-all cursor-pointer ${
                      selectedPresetReason === reason
                        ? 'bg-rose-500/15 border-rose-500 text-rose-900 dark:text-rose-200 font-bold'
                        : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 text-[var(--label-2)]'
                    }`}
                  >
                    {reason}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom Reason Field */}
            <div>
              <label className="text-xs font-bold text-[var(--label-2)] block mb-1">
                توضیح دلخواه مربی:
              </label>
              <textarea
                rows={2}
                value={rejectionReason}
                onChange={e => setRejectionReason(e.target.value)}
                placeholder="توضیح بیشتر برای شاگرد..."
                className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-rose-500 resize-none"
              />
            </div>

            {/* Modal Buttons */}
            <div className="flex items-center gap-2 pt-2 border-t border-[var(--sep)]">
              <button
                type="button"
                onClick={handleConfirmReject}
                className="flex-1 py-2.5 px-4 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs cursor-pointer shadow-xs transition-all"
              >
                ثبت رد درخواست
              </button>
              <button
                type="button"
                onClick={() => setRejectionModalRequest(null)}
                className="py-2.5 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] font-bold text-xs hover:bg-[var(--surface-3)] cursor-pointer"
              >
                انصراف
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
