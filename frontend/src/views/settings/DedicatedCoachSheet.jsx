import React, { useState, useEffect } from 'react'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { api } from '../../lib/api/api.js'
import { profileOf, withProfileUpdated } from '../../lib/profile/profile-model.js'
import CoachWhistle3dSvg from '../../components/ui/CoachWhistle3dSvg.jsx'

export const DEFAULT_COACHES = [
  {
    id: 'c_1',
    name: 'استاد علی امینی',
    specialty: 'کراس‌فیت، پاورلیفتینگ، هایپرتروفی پیشرفته',
    phone: '۰۹۱۲۳۴۵۶۷۸۹',
    email: 'amini.coach@gmail.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 18,
    maxCapacity: 25,
    commissionPct: 20,
    classesCount: 3,
    rating: '۴.۹',
    experienceYears: 8,
    sessionPrice: 400000,
    monthlyPackagePrice: 1400000,
    vipPackagePrice: 2800000,
    joinDate: '۱۴۰۴/۰۶/۱۰',
    bio: 'مربی رسمی فدراسیون با سابقه قهرمانی کشور و هدایت بیش از ۲۰۰ ورزشکار حرفه‌ای در مسابقات کشوری و بین‌المللی',
    category: 'crossfit',
    instagram: 'coach.amini',
    telegram: 'coach_amini',
    whatsapp: '09123456789',
    bale: 'coach_amini',
    services: ['طراحی برنامه تمرینی اختصاصی', 'رژیم غذایی ماکروشمار', 'آنالیز فرم و بیومکانیک حرکات', 'پشتیبانی هفتگی در پیام‌رسان'],
    packages: [
      { id: 'single_session', title: 'جلسه تمرینی خصوصی (آنلاین/حضوری)', price: 400000, period: 'هر جلسه', desc: 'آنالیز بیومکانیک و اجرای اصلاحی حرکات زیر نظر مربی' },
      { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: 1400000, period: 'ماهانه', desc: 'برنامه اختصاصی هایپرتروفی بر مبنای تیپ بدنی + رژیم ماکروشمار' },
      { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: 2800000, period: 'ماهانه', desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم با استاد' },
    ],
  },
  {
    id: 'c_2',
    name: 'سارا احمدی',
    specialty: 'پیلاتس، اصلاحی و فانکشنال بانوان',
    phone: '۰۹۳۵۹۸۷۶۵۴۳',
    email: 'sara.ahmadi@yahoo.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 14,
    maxCapacity: 20,
    commissionPct: 15,
    classesCount: 2,
    rating: '۴.۸',
    experienceYears: 6,
    sessionPrice: 350000,
    monthlyPackagePrice: 1200000,
    vipPackagePrice: 2400000,
    joinDate: '۱۴۰۴/۰۸/۱۵',
    bio: 'متخصص حرکات اصلاحی، توانبخشی ستون فقرات و تناسب اندام بانوان با مدارک بین‌المللی ACE و فدراسیون پزشکی ورزشی',
    category: 'corrective',
    instagram: 'sara_ahmadi_fit',
    telegram: 'sara_corrective',
    whatsapp: '09359876543',
    bale: 'sara_ahmadi',
    services: ['برنامه اصلاحی ناهنجاری اسکلتی', 'پیلاتس و انعطاف‌پذیری تخصصی', 'پایش هفتگی درصد چربی', 'پشتیبانی مستقیم'],
    packages: [
      { id: 'single_session', title: 'جلسه اختصاصی حرکات اصلاحی و پیلاتس', price: 350000, period: 'هر جلسه', desc: 'بررسی وضعیت بدنی و اجرای تمرینات رفع گودی کمر و افتادگی شانه' },
      { id: 'monthly_plan', title: 'پکیج ماهانه فانکشنال و تناسب اندام بانوان', price: 1200000, period: 'ماهانه', desc: 'تمرینات فرم‌دهی، رژیم غذایی سالم و اصلاح پاسچر' },
      { id: 'vip_coaching', title: 'کوچینگ جامع توانبخشی و رژیم VIP', price: 2400000, period: 'ماهانه', desc: 'مشاوره اختصاصی آنلاین، جلسات ویدیویی هفتگی و اصلاح مداوم' },
    ],
  },
  {
    id: 'c_3',
    name: 'رضا کمالی',
    specialty: 'فیزیک کلاسیک، کات عضلانی و استیج',
    phone: '۰۹۱۹۴۴۴۳۳۲۲',
    email: 'kamali.coach@outlook.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 12,
    maxCapacity: 15,
    commissionPct: 20,
    classesCount: 1,
    rating: '۴.۷',
    experienceYears: 5,
    sessionPrice: 450000,
    monthlyPackagePrice: 1600000,
    vipPackagePrice: 3200000,
    joinDate: '۱۴۰۴/۱۱/۰۱',
    bio: 'مربی تخصصی کات عضلانی، آماده‌سازی استیج مسابقات فیزیک، پایش متابولیسم و مکمل‌های ورزشی مجاز',
    category: 'bodybuilding',
    instagram: 'reza_kamali_physique',
    telegram: 'kamali_classic',
    whatsapp: '09194443322',
    bale: 'reza_kamali',
    services: ['دوره حجم و کات علمی', 'تنظیم تخصصی مکمل‌های مجاز', 'بررسی هفتگی تصاویر تغییرات', 'برنامه تقسیم تمرینات (Split)'],
    packages: [
      { id: 'single_session', title: 'جلسه آنالیز تکنیک و فیگورینگ تخصصی', price: 450000, period: 'هر جلسه', desc: 'بررسی بالانس عضلانی، تکنیک حرکات کامپاند و فیگورهای مسابقه‌ای' },
      { id: 'monthly_plan', title: 'دوره ماهانه کات و هایپرتروفی مسابقه‌ای', price: 1600000, period: 'ماهانه', desc: 'طراحی اسپلیت تمرینی حرفه‌ای با جدول زمان‌بندی مکمل‌ها' },
      { id: 'vip_coaching', title: 'آماده‌سازی استیج و مربیگری VIP', price: 3200000, period: 'ماهانه', desc: 'آنالیز هفتگی تصاویر کالیپر، کات نهایی و نظارت مستمر ۲۴ ساعته' },
    ],
  },
]

function formatToman(num) {
  if (!num) return '۰'
  return toPersianDigits(Number(num).toLocaleString('en-US'))
}

export default function DedicatedCoachSheet({ S, update, toast, close, isFa = true, user = null }) {
  const profile = profileOf(S, user)
  const currentCoachId = profile.dedicatedCoachId || null
  const currentCoachName = profile.dedicatedCoachName || ''

  const [coaches, setCoaches] = useState(DEFAULT_COACHES)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all') // 'all' | 'crossfit' | 'corrective' | 'bodybuilding'

  // User pending / active request state
  const [myRequest, setMyRequest] = useState(null)
  const [loadingRequest, setLoadingRequest] = useState(false)
  const [cancelingRequest, setCancelingRequest] = useState(false)

  // Request modal state
  const [selectedCoachForRequest, setSelectedCoachForRequest] = useState(null)
  const [selectedPackageId, setSelectedPackageId] = useState('monthly_plan')
  const [requestGoal, setRequestGoal] = useState('')
  const [requestNote, setRequestNote] = useState('')
  const [submittingRequest, setSubmittingRequest] = useState(false)

  // Load coaches from API
  const loadCoaches = async () => {
    try {
      setLoading(true)
      const res = await api('/api/coaches')
      if (res?.coaches && Array.isArray(res.coaches) && res.coaches.length > 0) {
        const merged = res.coaches.map(c => {
          const def = DEFAULT_COACHES.find(d => d.id === c.id)
          return {
            ...def,
            ...c,
            photoUrl: c.photoUrl || def?.photoUrl || '',
            category: c.category || def?.category || 'crossfit',
            sessionPrice: c.sessionPrice || def?.sessionPrice || 350000,
            monthlyPackagePrice: c.monthlyPackagePrice || def?.monthlyPackagePrice || 1200000,
            vipPackagePrice: c.vipPackagePrice || def?.vipPackagePrice || 2400000,
            packages: c.packages || def?.packages || [],
          }
        })
        setCoaches(merged)
      } else {
        setCoaches(DEFAULT_COACHES)
      }
    } catch {
      setCoaches(DEFAULT_COACHES)
    } finally {
      setLoading(false)
    }
  }

  // Load user's latest request
  const loadMyRequest = async () => {
    try {
      setLoadingRequest(true)
      const userId = user?.id || profile?.id || ''
      const res = await api(`/api/coaches/my-request?userId=${encodeURIComponent(userId)}`)
      if (res?.request) {
        setMyRequest(res.request)
        // If request was approved and user profile doesn't have it yet, sync to store
        if (res.request.status === 'approved' && currentCoachId !== res.request.coachId) {
          update(s => {
            const next = withProfileUpdated(s, {
              dedicatedCoachId: res.request.coachId,
              dedicatedCoachName: res.request.coachName,
              dedicatedCoachSelectedAt: res.request.reviewedAt || new Date().toISOString(),
            })
            Object.assign(s, next)
          })
        }
      } else {
        setMyRequest(null)
      }
    } catch {
      setMyRequest(null)
    } finally {
      setLoadingRequest(false)
    }
  }

  useEffect(() => {
    loadCoaches()
    loadMyRequest()
  }, [])

  // Handle Cancel Pending Request
  const handleCancelRequest = async () => {
    if (!myRequest?.id) return
    if (!confirm(isFa ? 'آیا از لغو درخواست مربیگری اطمینان دارید؟' : 'Are you sure you want to cancel this request?')) return
    setCancelingRequest(true)
    try {
      await api('/api/coaches/cancel-request', {
        method: 'POST',
        body: JSON.stringify({ requestId: myRequest.id }),
      })
      toast?.(isFa ? 'درخواست مربیگری لغو شد.' : 'Coach request was canceled.')
      setMyRequest(null)
      await loadMyRequest()
    } catch (err) {
      toast?.(err?.message || (isFa ? 'خطا در لغو درخواست' : 'Failed to cancel request'))
    } finally {
      setCancelingRequest(false)
    }
  }

  // Handle Leave Current Coach
  const handleLeaveCoach = () => {
    if (!confirm(isFa ? 'آیا از اتمام دوره و لغو مربی اختصاصی خود اطمینان دارید؟' : 'Are you sure you want to release your coach?')) return
    update(s => {
      const next = withProfileUpdated(s, {
        dedicatedCoachId: null,
        dedicatedCoachName: '',
        dedicatedCoachSelectedAt: null,
      })
      Object.assign(s, next)
    })
    toast?.(isFa ? 'مربی اختصاصی لغو شد.' : 'Dedicated coach removed.')
  }

  // Dismiss Rejected Request
  const handleDismissRejected = async () => {
    if (!myRequest?.id) return
    try {
      await api('/api/coaches/dismiss-request', {
        method: 'POST',
        body: JSON.stringify({ requestId: myRequest.id }),
      })
      setMyRequest(null)
      toast?.(isFa ? 'می‌توانید مربی دیگری را انتخاب نمایید.' : 'You can now select another coach.')
    } catch {
      setMyRequest(null)
    }
  }

  // Open Request Modal
  const openRequestModal = (coach) => {
    setSelectedCoachForRequest(coach)
    setSelectedPackageId('monthly_plan')
    setRequestGoal(profile?.goal || '')
    setRequestNote('')
  }

  // Submit Request
  const handleSubmitRequest = async () => {
    if (!selectedCoachForRequest) return
    const coach = selectedCoachForRequest
    const pkg = coach.packages?.find(p => p.id === selectedPackageId) || {
      id: 'monthly_plan',
      title: 'پکیج ماهانه برنامه تمرینی و تغذیه',
      price: coach.monthlyPackagePrice || 1200000,
    }

    setSubmittingRequest(true)
    try {
      const payload = {
        coachId: coach.id,
        coachName: coach.name,
        packageId: pkg.id,
        packageTitle: pkg.title,
        price: pkg.price,
        goal: requestGoal.trim(),
        note: requestNote.trim(),
        userId: user?.id || profile?.id || '',
        userName: user?.name || profile?.name || 'ورزشکار بیو پاد',
        userPhone: user?.phone || profile?.phone || '',
        biometrics: {
          weightKg: profile?.weightKg || null,
          heightCm: profile?.heightCm || null,
          bodyFatPct: profile?.bodyFatPct || null,
          bmi: profile?.bmi || null,
        },
      }

      const res = await api('/api/coaches/request', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      if (res?.request) {
        setMyRequest(res.request)
      }

      toast?.(
        isFa
          ? `درخواست شما برای «${coach.name}» ثبت شد. پس از بررسی و تایید مربی، شاگرد رسمی خواهید شد.`
          : `Request submitted to coach ${coach.name}. Awaiting coach approval.`
      )

      setSelectedCoachForRequest(null)
      await loadMyRequest()
    } catch (err) {
      toast?.(err?.message || (isFa ? 'خطا در ثبت درخواست' : 'Failed to submit request'))
    } finally {
      setSubmittingRequest(false)
    }
  }

  // Filter coaches
  const filteredCoaches = coaches.filter(c => {
    if (selectedCategory !== 'all') {
      if (selectedCategory === 'crossfit' && !c.specialty?.includes('کراس‌فیت') && c.category !== 'crossfit') return false
      if (selectedCategory === 'corrective' && !c.specialty?.includes('اصلاحی') && !c.specialty?.includes('پیلاتس') && c.category !== 'corrective') return false
      if (selectedCategory === 'bodybuilding' && !c.specialty?.includes('فیزیک') && !c.specialty?.includes('هایپرتروفی') && c.category !== 'bodybuilding') return false
    }
    if (search.trim()) {
      const q = search.trim().toLowerCase()
      const matchName = c.name?.toLowerCase().includes(q)
      const matchSpecialty = c.specialty?.toLowerCase().includes(q)
      const matchBio = c.bio?.toLowerCase().includes(q)
      if (!matchName && !matchSpecialty && !matchBio) return false
    }
    return true
  })

  return (
    <div className="w-full max-w-[620px] mx-auto p-4 sm:p-5 text-start select-none flex flex-col max-h-[90vh]">
      {/* 1. Modal Header Bar */}
      <div className="flex items-center justify-between pb-3.5 border-b border-black/5 dark:border-white/10 mb-3.5">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/25 shadow-xs">
            <CoachWhistle3dSvg size={32} idPrefix="coachSheet" />
          </div>
          <div>
            <h2 className="text-[16px] font-black text-[var(--label)] leading-tight flex items-center gap-2">
              <span>{isFa ? 'مربیان اختصاصی بیو پاد' : 'BioPad Dedicated Coaches'}</span>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/30">
                {isFa ? 'رسمی فدراسیون' : 'Certified'}
              </span>
            </h2>
            <div className="text-[11px] text-[var(--label-3)] mt-0.5">
              {isFa
                ? 'انتخاب مربی حرفه‌ای، طراحی برنامه اختصاصی، رژیم علمی و نظارت مستمر'
                : 'Certified coaches for tailored workouts, nutrition & biometric tracking'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* 2. Active Coach Banner (When user has an approved coach) */}
      {currentCoachId && (
        <div className="mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/5 border border-emerald-500/30 flex flex-col gap-2.5 shadow-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-[14px] shrink-0 shadow-xs">
                ✓
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-black text-emerald-800 dark:text-emerald-300 truncate">
                    {isFa ? `مربی اختصاصی شما: ${currentCoachName}` : `Your Coach: ${currentCoachName}`}
                  </span>
                  <span className="text-[9.5px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                    {isFa ? 'شاگرد رسمی' : 'Active Student'}
                  </span>
                </div>
                <div className="text-[10.5px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5">
                  {isFa
                    ? 'برنامه‌های تمرینی و اصلاح تغذیه شما به صورت هفتگی توسط این مربی ارزیابی می‌شود'
                    : 'Weekly workouts and nutrition reviews managed by this coach'}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleLeaveCoach}
              className="text-[10.5px] font-black text-red-500 hover:text-red-600 dark:text-red-400 bg-red-500/10 hover:bg-red-500/15 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer shrink-0 border border-red-500/20"
            >
              {isFa ? 'اتمام دوره' : 'Leave'}
            </button>
          </div>

          {/* Post-Approval Handshake Actions */}
          <div className="pt-2 border-t border-emerald-500/20 flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => {
                close?.()
                window.location.hash = '#/today'
              }}
              className="flex-1 py-1.5 px-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-800 dark:text-emerald-200 font-extrabold text-[10.5px] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Icon name="dumbbell" size={13} />
              <span>{isFa ? 'مشاهده برنامه تمرینی فعال' : 'View Active Workout'}</span>
            </button>
            <button
              type="button"
              onClick={() => {
                const activeCoachObj = coaches.find(c => c.id === currentCoachId)
                const phone = activeCoachObj?.phone || '09120000000'
                window.open(`tel:${phone}`, '_blank')
              }}
              className="py-1.5 px-3 rounded-xl bg-[var(--surface-card)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-[10.5px] border border-black/5 dark:border-white/5 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Icon name="chat" size={13} />
              <span>{isFa ? 'پیام به مربی' : 'Message Coach'}</span>
            </button>
          </div>
        </div>
      )}

      {/* 3. Rejected Request Alert Banner */}
      {myRequest && myRequest.status === 'rejected' && (
        <div className="mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-rose-500/15 via-red-500/10 to-rose-500/5 border border-rose-500/30 flex flex-col gap-2.5 shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-rose-500 text-white flex items-center justify-center font-black text-[13px] shrink-0 shadow-xs">
                ✕
              </div>
              <div className="min-w-0">
                <div className="text-[12px] font-black text-rose-900 dark:text-rose-200 truncate">
                  {isFa
                    ? `درخواست همکاری با ${myRequest.coachName} تایید نشد`
                    : `Request for ${myRequest.coachName} was not accepted`}
                </div>
                <div className="text-[10.5px] text-rose-800/80 dark:text-rose-300/80 mt-0.5">
                  {isFa ? 'علت اعلام‌شده: ' : 'Reason: '}
                  <span className="font-semibold text-rose-950 dark:text-rose-100">
                    {myRequest.reviewNote || (isFa ? 'تکمیل ظرفیت فعلی مربی' : 'Coach current capacity full')}
                  </span>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={handleDismissRejected}
              className="text-[10.5px] font-black text-white bg-rose-600 hover:bg-rose-500 px-3 py-1.5 rounded-xl cursor-pointer shrink-0 shadow-xs transition-all"
            >
              {isFa ? 'انتخاب مربی دیگر' : 'Choose Another'}
            </button>
          </div>
        </div>
      )}

      {/* 4. Pending Coach Request Alert Banner with 3-Step Stepper */}
      {myRequest && myRequest.status === 'pending' && (
        <div className="mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-500/30 flex flex-col gap-2.5 shadow-xs animate-in fade-in duration-200">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-black text-[13px] shrink-0 shadow-xs">
                ⏳
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[12.5px] font-black text-amber-900 dark:text-amber-200 truncate">
                    {isFa ? `درخواست در صف بررسی: ${myRequest.coachName}` : `Pending Request: ${myRequest.coachName}`}
                  </span>
                  <span className="text-[9.5px] font-extrabold px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-300">
                    {isFa ? 'در انتظار تایید مربی' : 'Awaiting Approval'}
                  </span>
                </div>
                <div className="text-[10.5px] text-amber-800/80 dark:text-amber-300/80 mt-0.5 truncate">
                  {isFa
                    ? `${myRequest.packageTitle} — مبلغ: ${formatToman(myRequest.price)} تومان`
                    : `${myRequest.packageTitle} — ${formatToman(myRequest.price)} Toman`}
                </div>
              </div>
            </div>
            <button
              type="button"
              disabled={cancelingRequest}
              onClick={handleCancelRequest}
              className="text-[10.5px] font-black text-stone-700 dark:text-stone-300 hover:text-red-500 bg-black/5 dark:bg-white/10 hover:bg-red-500/15 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer shrink-0 disabled:opacity-50"
            >
              {cancelingRequest ? (isFa ? 'در حال لغو...' : 'Canceling...') : (isFa ? 'انصراف' : 'Cancel')}
            </button>
          </div>

          {/* 3-Step Visual Status Stepper */}
          <div className="pt-2 border-t border-amber-500/20 grid grid-cols-3 gap-2 text-center text-[10px]">
            <div className="flex flex-col items-center gap-1">
              <div className="w-5 h-5 rounded-full bg-emerald-500 text-white font-black flex items-center justify-center text-[9px] shadow-xs">
                ✓
              </div>
              <span className="font-bold text-emerald-800 dark:text-emerald-300">
                {isFa ? '۱. ثبت درخواست' : '1. Submitted'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-5 h-5 rounded-full bg-amber-500 text-stone-950 font-black flex items-center justify-center text-[9px] shadow-xs animate-pulse">
                ⏳
              </div>
              <span className="font-black text-amber-900 dark:text-amber-200">
                {isFa ? '۲. بررسی مربی' : '2. Under Review'}
              </span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <div className="w-5 h-5 rounded-full bg-stone-200 dark:bg-stone-700 text-stone-500 dark:text-stone-400 font-bold flex items-center justify-center text-[9px]">
                ۳
              </div>
              <span className="text-[var(--label-3)]">
                {isFa ? '۳. صدور برنامه' : '3. Final Plan'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 4. Search and Category Filter */}
      <div className="space-y-2.5 mb-3.5">
        {/* Search Field */}
        <div className="relative">
          <div className="absolute inset-y-0 start-3 flex items-center pointer-events-none text-[var(--label-3)]">
            <Icon name="magnifier" size={14} />
          </div>
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={isFa ? 'جستجو بر اساس نام مربی، تخصص یا خدمات...' : 'Search coach name, specialty or services...'}
            className="w-full ps-9 pe-8 py-2.5 rounded-2xl bg-[var(--surface-2)] text-[12.5px] text-[var(--label)] placeholder:text-[var(--label-3)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500/50 transition-colors"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute inset-y-0 end-3 flex items-center text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 text-[11px] font-extrabold">
          {[
            { id: 'all', labelFa: 'همه مربیان', labelEn: 'All Coaches' },
            { id: 'crossfit', labelFa: 'کراس‌فیت و هایپرتروفی', labelEn: 'CrossFit & Hypertrophy' },
            { id: 'corrective', labelFa: 'اصلاحی و پیلاتس', labelEn: 'Corrective & Pilates' },
            { id: 'bodybuilding', labelFa: 'فیزیک و بادی‌بیلدینگ', labelEn: 'Bodybuilding' },
          ].map(cat => {
            const active = selectedCategory === cat.id
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`px-3 py-1.5 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
                  active
                    ? 'bg-amber-500 text-stone-950 font-black shadow-xs'
                    : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                }`}
              >
                {isFa ? cat.labelFa : cat.labelEn}
              </button>
            )
          })}
        </div>
      </div>

      {/* 5. Coaches Cards List */}
      <div className="flex-1 overflow-y-auto pe-1 space-y-4">
        {loading ? (
          <div className="py-14 text-center text-[12.5px] text-[var(--label-3)]">
            {isFa ? 'در حال بارگذاری اطلاعات مربیان...' : 'Loading coaches...'}
          </div>
        ) : filteredCoaches.length === 0 ? (
          <div className="py-14 text-center text-[12.5px] text-[var(--label-3)]">
            {isFa ? 'هیچ مربی منطبق با جستجوی شما یافت نشد.' : 'No coaches matched your search.'}
          </div>
        ) : (
          filteredCoaches.map(coach => {
            const isCurrent = currentCoachId === coach.id
            const hasPendingHere = myRequest && myRequest.status === 'pending' && myRequest.coachId === coach.id
            const hasOtherPending = myRequest && myRequest.status === 'pending' && myRequest.coachId !== coach.id

            return (
              <div
                key={coach.id}
                className={`rounded-3xl border transition-all duration-300 relative overflow-hidden flex flex-col ${
                  isCurrent
                    ? 'bg-gradient-to-b from-emerald-500/10 via-[var(--surface-card)] to-[var(--surface-card)] border-emerald-500/40 shadow-sm'
                    : hasPendingHere
                    ? 'bg-gradient-to-b from-amber-500/10 via-[var(--surface-card)] to-[var(--surface-card)] border-amber-500/40 shadow-sm'
                    : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5 hover:border-amber-500/35 shadow-xs'
                }`}
              >
                {/* 5.1. Hero Large Photo Header */}
                <div className="h-44 sm:h-48 w-full relative overflow-hidden bg-stone-950 group">
                  {coach.photoUrl ? (
                    <img
                      src={coach.photoUrl}
                      alt={coach.name}
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900 flex items-center justify-center text-white/20">
                      <Icon name="personCircle" size={80} />
                    </div>
                  )}

                  {/* Dark Vignette / Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/50 to-transparent" />

                  {/* Top Badges Inside Photo */}
                  <div className="absolute top-3 inset-x-3 flex items-center justify-between gap-2 pointer-events-none">
                    {/* Federation Seal */}
                    <div className="px-2.5 py-1 rounded-xl bg-amber-500/90 text-stone-950 font-black text-[10.5px] backdrop-blur-md shadow-xs flex items-center gap-1.5">
                      <Icon name="shield" size={13} />
                      <span>{isFa ? 'مربی رسمی فدراسیون' : 'Certified Federation'}</span>
                    </div>

                    {/* Rating Pill */}
                    <div className="px-2.5 py-1 rounded-xl bg-stone-950/70 text-amber-400 font-black text-[11px] backdrop-blur-md border border-white/10 flex items-center gap-1">
                      <span>★</span>
                      <span>{isFa ? toPersianDigits(coach.rating || '۴.۹') : coach.rating}</span>
                    </div>
                  </div>

                  {/* Bottom Text Over Photo */}
                  <div className="absolute bottom-3 inset-x-3.5 flex items-end justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <h3 className="text-[17px] font-black text-white drop-shadow-md truncate">
                          {coach.name}
                        </h3>
                        <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[10px] font-black shadow-xs shrink-0">
                          ✓
                        </span>
                      </div>
                      <div className="text-[11.5px] font-bold text-amber-300 drop-shadow-sm truncate mt-0.5">
                        {coach.specialty}
                      </div>
                    </div>

                    {/* Capacity Indicator Tag */}
                    <div className="flex items-center gap-1 px-2 py-0.8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-[9.5px] font-bold shrink-0">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      <span>{isFa ? 'پذیرش فعال' : 'Open'}</span>
                    </div>
                  </div>
                </div>

                {/* 5.2. Card Body Content */}
                <div className="p-4 flex flex-col gap-3">
                  {/* Bio */}
                  <div>
                    <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed line-clamp-3">
                      {coach.bio}
                    </p>

                    {/* Social & Messaging Channels */}
                    {(coach.instagram || coach.telegram || coach.whatsapp || coach.bale) && (
                      <div className="flex items-center gap-1.5 flex-wrap pt-2">
                        {coach.instagram && (
                          <a
                            href={`https://instagram.com/${coach.instagram.replace('@', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-pink-500/10 hover:bg-pink-500/20 text-pink-600 dark:text-pink-400 border border-pink-500/20 text-[10.5px] font-bold transition-colors no-underline font-mono"
                            title="اینستاگرام مربی"
                          >
                            <Icon name="instagram" size={12} />
                            <span>@{coach.instagram.replace('@', '')}</span>
                          </a>
                        )}
                        {coach.telegram && (
                          <a
                            href={`https://t.me/${coach.telegram.replace('@', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-[10.5px] font-bold transition-colors no-underline font-mono"
                            title="تلگرام مربی"
                          >
                            <Icon name="telegram" size={12} />
                            <span>@{coach.telegram.replace('@', '')}</span>
                          </a>
                        )}
                        {coach.whatsapp && (
                          <a
                            href={`https://wa.me/${coach.whatsapp.replace(/\D/g, '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 text-[10.5px] font-bold transition-colors no-underline font-mono"
                            title="واتس‌اپ مربی"
                          >
                            <Icon name="whatsapp" size={12} />
                            <span>واتس‌اپ</span>
                          </a>
                        )}
                        {coach.bale && (
                          <a
                            href={`https://ble.ir/${coach.bale.replace('@', '')}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-teal-500/10 hover:bg-teal-500/20 text-teal-600 dark:text-teal-400 border border-teal-500/20 text-[10.5px] font-bold transition-colors no-underline font-mono"
                            title="پیام‌رسان بله مربی"
                          >
                            <Icon name="bale" size={12} />
                            <span>بله</span>
                          </a>
                        )}
                      </div>
                    )}
                  </div>

                  {/* 3-Column Metrics Ribbon */}
                  <div className="grid grid-cols-3 gap-2 text-[10.5px]">
                    <div className="flex flex-col items-center justify-center p-2 rounded-2xl bg-[var(--surface-2)] text-center">
                      <span className="text-[var(--label-3)] text-[10px]">{isFa ? 'شاگردان فعال' : 'Trainees'}</span>
                      <strong className="text-[12px] text-[var(--label)] font-black mt-0.5">
                        {isFa ? toPersianDigits(coach.activeTrainees || 15) : coach.activeTrainees}
                      </strong>
                    </div>

                    <div className="flex flex-col items-center justify-center p-2 rounded-2xl bg-[var(--surface-2)] text-center">
                      <span className="text-[var(--label-3)] text-[10px]">{isFa ? 'سابقه مربیگری' : 'Experience'}</span>
                      <strong className="text-[12px] text-[var(--label)] font-black mt-0.5">
                        {isFa ? `${toPersianDigits(coach.experienceYears || 5)} سال` : `${coach.experienceYears}y`}
                      </strong>
                    </div>

                    <div className="flex flex-col items-center justify-center p-2 rounded-2xl bg-[var(--surface-2)] text-center">
                      <span className="text-[var(--label-3)] text-[10px]">{isFa ? 'رضایت ورزشکاران' : 'Satisfaction'}</span>
                      <strong className="text-[12px] text-emerald-600 dark:text-emerald-400 font-black mt-0.5">
                        {isFa ? '۹۸٪' : '98%'}
                      </strong>
                    </div>
                  </div>

                  {/* 5.3. Transparent Pricing & Package Box */}
                  <div className="p-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-[var(--surface-2)] to-amber-500/5 border border-amber-500/20 flex flex-col gap-2">
                    <div className="flex items-center justify-between text-[11.5px]">
                      <span className="font-bold text-[var(--label-2)]">
                        {isFa ? 'نرخ هر جلسه تمرین خصوصی:' : 'Private session rate:'}
                      </span>
                      <span className="font-black text-amber-600 dark:text-amber-400 text-[13px]">
                        {formatToman(coach.sessionPrice)} {isFa ? 'تومان' : 'Toman'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-1.5 border-t border-black/5 dark:border-white/5">
                      <span className="text-[var(--label-3)]">
                        {isFa ? 'پکیج ماهانه برنامه تمرینی + تغذیه:' : 'Monthly plan & diet package:'}
                      </span>
                      <span className="font-extrabold text-[var(--label)]">
                        {formatToman(coach.monthlyPackagePrice)} {isFa ? 'تومان' : 'Toman'}
                      </span>
                    </div>
                  </div>

                  {/* Included Services Tags */}
                  {coach.services && coach.services.length > 0 && (
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {coach.services.map((srv, idx) => (
                        <span
                          key={idx}
                          className="text-[9.5px] font-bold px-2 py-0.5 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] border border-black/5 dark:border-white/5"
                        >
                          ✓ {srv}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="pt-2 border-t border-black/5 dark:border-white/10 flex items-center gap-2">
                    {isCurrent ? (
                      <div className="flex-1 py-2.5 px-3 rounded-2xl bg-emerald-600 text-white font-black text-[12px] flex items-center justify-center gap-1.5 shadow-xs">
                        <Icon name="check" size={14} />
                        <span>{isFa ? 'مربی اختصاصی شماست' : 'Your Active Coach'}</span>
                      </div>
                    ) : hasPendingHere ? (
                      <div className="flex-1 py-2.5 px-3 rounded-2xl bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/30 font-black text-[11.5px] flex items-center justify-center gap-1.5">
                        <span>⏳</span>
                        <span>{isFa ? 'درخواست در صف تایید مربی' : 'Request Pending Approval'}</span>
                      </div>
                    ) : hasOtherPending ? (
                      <button
                        type="button"
                        disabled
                        className="flex-1 py-2.5 px-3 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] font-bold text-[11.5px] opacity-60 cursor-not-allowed"
                      >
                        {isFa ? 'شما یک درخواست در جریان دارید' : 'Pending Request Active'}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openRequestModal(coach)}
                        className="flex-1 py-2.5 px-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[12px] transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs active:scale-[0.99]"
                      >
                        <Icon name="chat" size={13} />
                        <span>{isFa ? 'درخواست برنامه و همکاری' : 'Request Coaching'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* 6. Request & Package Selection Modal */}
      {selectedCoachForRequest && (
        <div className="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-[460px] bg-[var(--surface-card)] rounded-3xl p-5 border border-black/10 dark:border-white/10 shadow-2xl text-start animate-in fade-in zoom-in-95 duration-200 max-h-[92vh] flex flex-col">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10 mb-3.5">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl overflow-hidden bg-stone-900 border border-amber-500/30 shrink-0">
                  {selectedCoachForRequest.photoUrl ? (
                    <img
                      src={selectedCoachForRequest.photoUrl}
                      alt={selectedCoachForRequest.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-amber-500">
                      ★
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-[15px] font-black text-[var(--label)] flex items-center gap-1.5">
                    <span>{isFa ? `درخواست از ${selectedCoachForRequest.name}` : `Consult with ${selectedCoachForRequest.name}`}</span>
                    <span className="text-[9.5px] font-black px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-700 dark:text-amber-300">
                      {isFa ? 'رسمی' : 'Verified'}
                    </span>
                  </h3>
                  <div className="text-[11px] text-[var(--label-3)] mt-0.5">
                    {selectedCoachForRequest.specialty}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedCoachForRequest(null)}
                className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Scrollable Body */}
            <div className="flex-1 overflow-y-auto pe-1 space-y-3.5">
              {/* Package Selector */}
              <div>
                <label className="block text-[11.5px] font-black text-[var(--label)] mb-2">
                  {isFa ? '۱. انتخاب نوع پکیج و دوره تمرینی:' : '1. Select package / training plan:'}
                </label>
                <div className="space-y-2">
                  {(selectedCoachForRequest.packages || [
                    { id: 'single_session', title: 'جلسه تمرینی خصوصی', price: selectedCoachForRequest.sessionPrice || 350000, desc: 'آنالیز فرم حرکات و اجرای مشترک' },
                    { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: selectedCoachForRequest.monthlyPackagePrice || 1200000, desc: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان' },
                    { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: selectedCoachForRequest.vipPackagePrice || 2400000, desc: 'پایش بیومتریک روزانه و چت مستقیم' },
                  ]).map(pkg => {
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
                            <div className="text-[12px] font-black text-[var(--label)]">
                              {pkg.title}
                            </div>
                            <div className="text-[10px] text-[var(--label-3)] mt-0.5">
                              {pkg.desc}
                            </div>
                          </div>
                        </div>
                        <div className="text-end shrink-0">
                          <div className="text-[12.5px] font-black text-amber-600 dark:text-amber-400">
                            {formatToman(pkg.price)}
                          </div>
                          <div className="text-[9px] text-[var(--label-3)]">
                            {isFa ? 'تومان' : 'Toman'}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Goal Input */}
              <div>
                <label className="block text-[11px] font-black text-[var(--label-2)] mb-1">
                  {isFa ? '۲. هدف ورزشی اصلی شما:' : '2. Primary fitness goal:'}
                </label>
                <input
                  type="text"
                  value={requestGoal}
                  onChange={e => setRequestGoal(e.target.value)}
                  placeholder={isFa ? 'مثال: هایپرتروفی عضلانی، کاهش چربی، اصلاح گودی کمر...' : 'e.g. Muscle hypertrophy, fat loss...'}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[var(--surface-2)] text-[12px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500"
                />
              </div>

              {/* Additional Notes */}
              <div>
                <label className="block text-[11px] font-black text-[var(--label-2)] mb-1">
                  {isFa ? '۳. توضیحات تکمیلی یا آسیب‌دیدگی برای مربی:' : '3. Notes, injuries or preferences:'}
                </label>
                <textarea
                  rows={2}
                  value={requestNote}
                  onChange={e => setRequestNote(e.target.value)}
                  placeholder={isFa ? 'سوابق تمرینی، روزهای قابل تمرین، آسیب‌های مفصلی و زانو...' : 'Training background, injuries, preferred days...'}
                  className="w-full px-3.5 py-2 rounded-xl bg-[var(--surface-2)] text-[12px] text-[var(--label)] border border-black/5 dark:border-white/5 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              {/* Disclaimer */}
              <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[10.5px] text-amber-800 dark:text-amber-300 leading-relaxed">
                ℹ️ {isFa
                  ? 'پس از ارسال، درخواست در صف بررسی مربی قرار می‌گیرد. با تایید مربی، برنامه اختصاصی شما در بخش تمرین فعال خواهد شد.'
                  : 'Your request will be sent to the coach. Once approved, your personalized plan will be activated.'}
              </div>
            </div>

            {/* Modal Action Buttons */}
            <div className="flex items-center gap-2 pt-3 border-t border-black/5 dark:border-white/10 mt-3">
              <button
                type="button"
                disabled={submittingRequest}
                onClick={handleSubmitRequest}
                className="flex-1 py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-[12px] shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 active:scale-[0.99]"
              >
                {submittingRequest ? (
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
                onClick={() => setSelectedCoachForRequest(null)}
                className="py-3 px-4 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] font-bold text-[12px] hover:bg-[var(--surface-3)] cursor-pointer"
              >
                {isFa ? 'انصراف' : 'Cancel'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
