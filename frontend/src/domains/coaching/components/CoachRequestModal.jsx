import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { formatToman } from '@domains/coaching/lib/format.js'

// Package picking + goal/notes for a coaching request. Lives on its own so the profile page
// and the browse panel open the exact same dialog.
export default function CoachRequestModal({ coach, isFa = true, user = null, profile = null, initialPackageId = 'monthly_plan', onClose, onSubmitted, toast }) {
  const [selectedPackageId, setSelectedPackageId] = useState(initialPackageId || 'monthly_plan')
  const [goal, setGoal] = useState(profile?.goal || '')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const packages = coach?.packages?.length
    ? coach.packages
    : [
      { id: 'single_session', title: 'جلسه تمرینی خصوصی', price: coach?.sessionPrice || 350000, desc: 'آنالیز فرم حرکات و اجرای مشترک' },
      { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: coach?.monthlyPackagePrice || 1200000, desc: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان' },
      { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: coach?.vipPackagePrice || 2400000, desc: 'پایش بیومتریک روزانه و چت مستقیم' },
    ]

  const handleSubmit = async () => {
    if (!coach || submitting) return
    const pkg = packages.find(p => p.id === selectedPackageId) || packages[0]

    setSubmitting(true)
    try {
      const res = await api('/api/coaches/request', {
        method: 'POST',
        body: JSON.stringify({
          coachId: coach.id,
          coachName: coach.name,
          packageId: pkg.id,
          packageTitle: pkg.title,
          price: pkg.price,
          goal: goal.trim(),
          note: note.trim(),
          userId: user?.id || profile?.id || '',
          userName: user?.name || profile?.name || 'ورزشکار بیو پاد',
          userPhone: user?.phone || profile?.phone || '',
          biometrics: {
            weightKg: profile?.weightKg || null,
            heightCm: profile?.heightCm || null,
            bodyFatPct: profile?.bodyFatPct || null,
            bmi: profile?.bmi || null,
          },
        }),
      })

      toast?.(
        isFa
          ? `درخواست شما برای «${coach.name}» ثبت شد. پس از بررسی و تایید مربی، شاگرد رسمی خواهید شد.`
          : `Request submitted to coach ${coach.name}. Awaiting coach approval.`
      )
      onSubmitted?.(res?.request || null)
      onClose?.()
    } catch (err) {
      toast?.(err?.message || (isFa ? 'خطا در ثبت درخواست' : 'Failed to submit request'))
    } finally {
      setSubmitting(false)
    }
  }

  if (!coach) return null

  return (
    <div className="fixed inset-0 z-[90] bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-[460px] bg-[var(--surface-card)] rounded-3xl p-5 border border-black/10 dark:border-white/10 shadow-2xl text-start animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10 mb-3.5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-stone-900 border border-amber-500/30 shrink-0">
              {coach.photoUrl ? (
                <img src={coach.photoUrl} alt={coach.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-500">
                  <Icon name="personCircle" size={22} />
                </div>
              )}
            </div>
            <div>
              <h3 className="text-[15px] font-black text-[var(--label)] flex items-center gap-1.5">
                <span>{isFa ? `درخواست از ${coach.name}` : `Consult with ${coach.name}`}</span>
                <span className="text-[9.5px] font-black px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300">
                  {isFa ? 'رسمی' : 'Verified'}
                </span>
              </h3>
              <div className="text-[11px] text-[var(--label-3)] mt-0.5">{coach.specialty}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isFa ? 'بستن' : 'Close'}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] cursor-pointer"
          >
            ✕
          </button>
        </div>

        <div className="flex-1 overflow-y-auto pe-1 space-y-3.5">
          <div>
            <label className="block text-[11.5px] font-black text-[var(--label)] mb-2">
              {isFa ? '۱. انتخاب نوع پکیج و دوره تمرینی:' : '1. Select package / training plan:'}
            </label>
            <div className="space-y-2">
              {packages.map(pkg => {
                const isPkgSelected = selectedPackageId === pkg.id
                return (
                  <div
                    key={pkg.id}
                    onClick={() => setSelectedPackageId(pkg.id)}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      isPkgSelected
                        ? 'bg-amber-500/15 border-amber-500 text-[var(--label)] shadow-xs'
                        : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:border-amber-500/40 text-[var(--label-2)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                          isPkgSelected ? 'border-amber-500 bg-amber-500 text-stone-950 font-black text-[10px]' : 'border-[var(--sep)]'
                        }`}
                      >
                        {isPkgSelected ? '✓' : ''}
                      </div>
                      <div className="min-w-0">
                        <div className="text-[12px] font-black text-[var(--label)]">{pkg.title}</div>
                        <div className="text-[10px] text-[var(--label-3)] mt-0.5">{pkg.desc}</div>
                      </div>
                    </div>
                    <div className="text-end shrink-0">
                      <div className="text-[12.5px] font-black text-amber-600 dark:text-amber-400">
                        {formatToman(pkg.price)}
                      </div>
                      <div className="text-[9px] text-[var(--label-3)]">{isFa ? 'تومان' : 'Toman'}</div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          <div>
            <label className="block text-[11px] font-black text-[var(--label-2)] mb-1">
              {isFa ? '۲. هدف ورزشی اصلی شما:' : '2. Primary fitness goal:'}
            </label>
            <input
              type="text"
              value={goal}
              onChange={e => setGoal(e.target.value)}
              placeholder={isFa ? 'مثال: هایپرتروفی عضلانی، کاهش چربی، اصلاح گودی کمر...' : 'e.g. Muscle hypertrophy, fat loss...'}
              className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-2)] text-[12px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500"
            />
          </div>

          <div>
            <label className="block text-[11px] font-black text-[var(--label-2)] mb-1">
              {isFa ? '۳. توضیحات تکمیلی یا آسیب‌دیدگی برای مربی:' : '3. Notes, injuries or preferences:'}
            </label>
            <textarea
              rows={2}
              value={note}
              onChange={e => setNote(e.target.value)}
              placeholder={isFa ? 'سوابق تمرینی، روزهای قابل تمرین، آسیب‌های مفصلی و زانو...' : 'Training background, injuries, preferred days...'}
              className="w-full px-3.5 py-2 rounded-xl bg-[var(--surface-2)] text-[12px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500 resize-none"
            />
          </div>

          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[10.5px] text-amber-800 dark:text-amber-300 leading-relaxed">
            ℹ️ {isFa
              ? 'پس از ارسال، درخواست در صف بررسی مربی قرار می‌گیرد. با تایید مربی، برنامه اختصاصی شما در بخش تمرین فعال خواهد شد.'
              : 'Your request will be sent to the coach. Once approved, your personalized plan will be activated.'}
          </div>
        </div>

        <div className="flex items-center gap-2 pt-3 border-t border-black/5 dark:border-white/10 mt-3">
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[12px] shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-[0.99]"
          >
            {submitting ? (
              <span>{isFa ? 'در حال ثبت و ارسال...' : 'Submitting...'}</span>
            ) : (
              <>
                <Icon name="chat" size={13} />
                <span>{isFa ? 'ثبت و ارسال درخواست به مربی' : 'Send to Coach'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-3 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] font-bold text-[12px] hover:bg-[var(--surface-3)] cursor-pointer"
          >
            {isFa ? 'انصراف' : 'Cancel'}
          </button>
        </div>
      </div>
    </div>
  )
}
