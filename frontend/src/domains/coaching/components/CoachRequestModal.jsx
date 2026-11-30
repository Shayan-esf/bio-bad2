import { publicMediaUrl } from '@shared/api/public-media-url.js'
import React, { useState, useEffect, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { formatToman } from '@domains/coaching/lib/format.js'
import { withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { RequestPackagePicker } from './request-modal/RequestPackagePicker.jsx'
import { RequestTraineeForm } from './request-modal/RequestTraineeForm.jsx'

export default function CoachRequestModal({
  coach,
  packages: propPackages,
  isFa = true,
  user = null,
  profile = null,
  update = null,
  initialPackageId = 'monthly_plan',
  onClose,
  onSubmitted,
  toast,
}) {
  const allPackages = useMemo(() => {
    const list = Array.isArray(propPackages) && propPackages.length > 0
      ? [...propPackages]
      : (Array.isArray(coach?.packages) && coach.packages.length > 0 ? [...coach.packages] : [
        { id: 'single_session', title: isFa ? 'جلسه تمرینی خصوصی' : 'Private Training Session', price: coach?.sessionPrice || 350000, desc: isFa ? 'آنالیز فرم حرکات و اجرای مشترک' : 'Form analysis and co-execution', category: 'in_person' },
        { id: 'monthly_plan', title: isFa ? 'پکیج ماهانه برنامه تمرینی و تغذیه' : 'Monthly Workout & Diet Plan', price: coach?.monthlyPackagePrice || 1200000, desc: isFa ? 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان' : 'Custom routine with messenger support', category: 'online' },
        { id: 'vip_coaching', title: isFa ? 'کوچینگ VIP تمام‌عیار بیوپاد' : 'VIP All-Inclusive Coaching', price: coach?.vipPackagePrice || 2400000, desc: isFa ? 'پایش بیومتریک روزانه و چت مستقیم' : 'Daily biometric tracking & direct chat', category: 'online' },
      ])

    if (Array.isArray(coach?.gymClasses)) {
      coach.gymClasses.forEach(gc => {
        if (!list.some(p => p.id === gc.id)) {
          list.push({ ...gc, category: 'in_person' })
        }
      })
    }

    if (initialPackageId && !list.some(p => p.id === initialPackageId)) {
      if (initialPackageId === 'class_session_1') {
        list.push({
          id: 'class_session_1',
          title: isFa ? 'سانس نیمه‌خصوصی هایپرتروفی و بدنسازی' : 'Semi-Private Hypertrophy Session',
          price: 1800000,
          schedule: isFa ? 'شنبه، دوشنبه، چهارشنبه • ۰۸:۰۰ الی ۰۹:۳۰' : 'Sat, Mon, Wed • 08:00 - 09:30',
          category: 'in_person',
        })
      } else if (initialPackageId === 'class_session_2') {
        list.push({
          id: 'class_session_2',
          title: isFa ? 'سانس کراس‌فیت و توان هوازی' : 'CrossFit & Conditioning Class',
          price: 1500000,
          schedule: isFa ? 'یکشنبه، سه‌شنبه، پنجشنبه • ۱۷:۰۰ الی ۱۸:۳۰' : 'Sun, Tue, Thu • 17:00 - 18:30',
          category: 'in_person',
        })
      }
    }
    return list
  }, [propPackages, coach, isFa, initialPackageId])

  const [selectedPackageId, setSelectedPackageId] = useState(() => {
    if (initialPackageId && allPackages.some(p => p.id === initialPackageId)) return initialPackageId
    return initialPackageId || allPackages[0]?.id || 'monthly_plan'
  })

  useEffect(() => {
    if (initialPackageId) setSelectedPackageId(initialPackageId)
  }, [initialPackageId])

  // Trainee info & biometrics
  const [userName, setUserName] = useState(user?.name || profile?.name || '')
  const [userPhone, setUserPhone] = useState(user?.phone || profile?.phone || '')
  const [weightKg, setWeightKg] = useState(profile?.weightKg || profile?.weight || '')
  const [heightCm, setHeightCm] = useState(profile?.heightCm || profile?.height || '')

  // Training preferences
  const [goal, setGoal] = useState(profile?.goal || '')
  const [fitnessLevel, setFitnessLevel] = useState('intermediate')
  const [daysPerWeek, setDaysPerWeek] = useState(4)
  const [injuries, setInjuries] = useState('')
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const selectedPkg = allPackages.find(p => p.id === selectedPackageId) || allPackages[0]

  const handleSubmit = async () => {
    if (!coach || submitting) return

    if (!userName.trim()) {
      toast?.(isFa ? 'لطفاً نام و نام خانوادگی خود را وارد کنید' : 'Please enter your name')
      return
    }
    if (!userPhone.trim()) {
      toast?.(isFa ? 'لطفاً شماره تماس جهت هماهنگی مربی را وارد کنید' : 'Please enter your phone number')
      return
    }

    setSubmitting(true)
    try {
      const res = await api('/api/coaches/request', {
        method: 'POST',
        body: JSON.stringify({
          coachId: coach.id,
          coachName: coach.name,
          packageId: selectedPkg.id,
          packageTitle: selectedPkg.title,
          price: selectedPkg.price,
          goal: goal.trim(),
          note: note.trim(),
          fitnessLevel,
          daysPerWeek: Number(daysPerWeek) || 4,
          injuries: injuries.trim(),
          userId: user?.id || profile?.id || '',
          userName: userName.trim(),
          userPhone: userPhone.trim(),
          biometrics: {
            weightKg: Number(weightKg) || null,
            heightCm: Number(heightCm) || null,
            bodyFatPct: profile?.bodyFatPct || null,
            bmi: profile?.bmi || null,
          },
        }),
      })

      if (update) {
        update(s => {
          const next = withProfileUpdated(s, {
            phone: userPhone.trim(),
            name: userName.trim(),
            weightKg: Number(weightKg) || s.profile?.weightKg,
            heightCm: Number(heightCm) || s.profile?.heightCm,
          })
          Object.assign(s, next)
        })
      }

      toast?.(
        isFa
          ? `درخواست شما برای «${coach.name}» ثبت شد. پس از بررسی و تایید مربی، برنامه فعال می‌شود.`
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
    <div className="fixed inset-0 z-[140] bg-black/65 backdrop-blur-xs flex items-center justify-center p-2.5 sm:p-4">
      <div className="w-full max-w-[480px] bg-[var(--surface-card)] rounded-2xl sm:rounded-3xl p-3.5 sm:p-5 border border-black/10 dark:border-white/10 shadow-2xl text-start animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between pb-2.5 sm:pb-3 border-b border-black/5 dark:border-white/10 mb-3 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl overflow-hidden bg-stone-900 border border-amber-500/30 shrink-0">
              {(coach.cardPhotoUrl || coach.photoUrl) ? (
                <img src={publicMediaUrl(coach.cardPhotoUrl || coach.photoUrl)} alt={coach.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-amber-500">
                  <Icon name="personCircle" size={22} />
                </div>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="text-sm sm:text-[15px] font-black text-[var(--label)] flex items-center gap-1.5 truncate">
                <span className="truncate">{isFa ? `درخواست مربیگری از ${coach.name}` : `Consult with ${coach.name}`}</span>
                <span className="text-[9px] font-black px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300 shrink-0">
                  {isFa ? 'رسمی' : 'Verified'}
                </span>
              </h3>
              <div className="text-[10px] sm:text-[11px] text-[var(--label-3)] mt-0.5 truncate">{coach.specialty}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isFa ? 'بستن' : 'Close'}
            className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Form Body */}
        <div className="flex-1 overflow-y-auto pe-1 space-y-3.5">
          <RequestPackagePicker
            packages={allPackages}
            selectedPackageId={selectedPackageId}
            onSelectPackage={setSelectedPackageId}
            isFa={isFa}
          />

          <RequestTraineeForm
            isFa={isFa}
            userName={userName}
            setUserName={setUserName}
            userPhone={userPhone}
            setUserPhone={setUserPhone}
            weightKg={weightKg}
            setWeightKg={setWeightKg}
            heightCm={heightCm}
            setHeightCm={setHeightCm}
            fitnessLevel={fitnessLevel}
            setFitnessLevel={setFitnessLevel}
            daysPerWeek={daysPerWeek}
            setDaysPerWeek={setDaysPerWeek}
            goal={goal}
            setGoal={setGoal}
            note={note}
            setNote={setNote}
          />

          {/* Coach queue disclaimer */}
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[10.5px] text-amber-800 dark:text-amber-300 leading-relaxed">
            ℹ️ {isFa
              ? 'پس از ثبت، درخواست در پنل اختصاصی مربی قرار می‌گیرد. با تایید مربی، برنامه اختصاصی شما در بخش تمرین فعال و چت باز خواهد شد.'
              : 'Your request will be sent to the coach. Once approved, your personalized plan will be activated.'}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center gap-2 pt-3 border-t border-black/5 dark:border-white/10 mt-3 shrink-0">
          <button
            type="button"
            disabled={submitting}
            onClick={handleSubmit}
            className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[12px] shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-[0.99]"
          >
            {submitting ? (
              <span>{isFa ? 'در حال ارسال درخواست...' : 'Submitting...'}</span>
            ) : (
              <>
                <Icon name="chat" size={13} />
                <span>{isFa ? `ثبت درخواست (${formatToman(selectedPkg?.price || 0)} تومان)` : `Send Request (${formatToman(selectedPkg?.price || 0)})`}</span>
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
