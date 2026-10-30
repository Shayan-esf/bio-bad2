import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { profileOf, withProfileUpdated } from '@shared/lib/profile/profile-model.js'
import { formatToman } from '@domains/coaching/lib/format.js'
import { suggestCoach } from '@domains/coaching/lib/coach-match.js'
import SuggestedCoachCard from './SuggestedCoachCard.jsx'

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
    gallery: [
      { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=70', caption: 'سالن تمرین قدرتی' },
      { url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=70', caption: 'پلتفرم کراس‌فیت' },
      { url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=70', caption: 'جلسه آنالیز فرم' },
      { url: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=900&q=70', caption: 'تمرین آزاد' },
      { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=70', caption: 'کلاس گروهی' },
    ],
    certificates: [
      { title: 'مدرک مربیگری درجه ۱ فدراسیون بدنسازی', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۱' },
      { title: 'گواهی بین‌المللی CrossFit Level 2', issuer: 'CrossFit Inc.', year: '۱۴۰۲' },
      { title: 'قهرمانی کشور کراس‌فیت', issuer: 'فدراسیون ورزش‌های همگانی', year: '۱۴۰۲' },
    ],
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
    gallery: [
      { url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=70', caption: 'سالن پیلاتس و کشش' },
      { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=70', caption: 'جلسه اصلاح پاسچر' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تمرین با تجهیزات' },
      { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=70', caption: 'جلسه گروهی بانوان' },
      { url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=70', caption: 'تمرین انعطاف‌پذیری' },
    ],
    certificates: [
      { title: 'گواهی بین‌المللی ACE', issuer: 'American Council on Exercise', year: '۱۴۰۰' },
      { title: 'مدرک حرکات اصلاحی', issuer: 'فدراسیون پزشکی ورزشی', year: '۱۴۰۱' },
      { title: 'دوره تخصصی پیلاتس و اصلاح پاسچر', issuer: 'آکادمی پیلاتس ایران', year: '۱۴۰۳' },
    ],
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
    gallery: [
      { url: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=900&q=70', caption: 'دستگاه‌های بدنسازی' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تمرین عضلات هدف' },
      { url: 'https://images.unsplash.com/photo-1550345332-09e3ac987658?auto=format&fit=crop&w=900&q=70', caption: 'سالن تمرین گروهی' },
      { url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=70', caption: 'قفسه‌های وزنه' },
      { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=70', caption: 'آماده‌سازی مسابقه' },
    ],
    certificates: [
      { title: 'مدرک مربیگری حرفه‌ای فدراسیون', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۰' },
      { title: 'گواهی آماده‌سازی استیج IFBB', issuer: 'IFBB Academy', year: '۱۴۰۲' },
      { title: 'مقام کشوری فیزیک کلاسیک', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۳' },
    ],
    packages: [
      { id: 'single_session', title: 'جلسه آنالیز تکنیک و فیگورینگ تخصصی', price: 450000, period: 'هر جلسه', desc: 'بررسی بالانس عضلانی، تکنیک حرکات کامپاند و فیگورهای مسابقه‌ای' },
      { id: 'monthly_plan', title: 'دوره ماهانه کات و هایپرتروفی مسابقه‌ای', price: 1600000, period: 'ماهانه', desc: 'طراحی اسپلیت تمرینی حرفه‌ای با جدول زمان‌بندی مکمل‌ها' },
      { id: 'vip_coaching', title: 'آماده‌سازی استیج و مربیگری VIP', price: 3200000, period: 'ماهانه', desc: 'آنالیز هفتگی تصاویر کالیپر، کات نهایی و نظارت مستمر ۲۴ ساعته' },
    ],
  },
]

// The cover is full-bleed and dissolves into the card body, the same way a partnered gym's
// cover does on the gyms page.
const PHOTO_FADE = {
  WebkitMaskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
  maskImage: 'linear-gradient(to top, transparent 0%, #000 34%)',
}

const CATEGORIES = [
  { id: 'all', labelFa: 'همه مربیان', labelEn: 'All Coaches' },
  { id: 'crossfit', labelFa: 'کراس‌فیت و هایپرتروفی', labelEn: 'CrossFit & Hypertrophy' },
  { id: 'corrective', labelFa: 'اصلاحی و پیلاتس', labelEn: 'Corrective & Pilates' },
  { id: 'bodybuilding', labelFa: 'فیزیک و بادی‌بیلدینگ', labelEn: 'Bodybuilding' },
]

export default function CoachBrowsePanel({ S, update, toast, close, isFa = true, user = null }) {
  const nav = useNavigate()
  const profile = profileOf(S, user)
  const currentCoachId = profile.dedicatedCoachId || null
  const currentCoachName = profile.dedicatedCoachName || ''

  const [coaches, setCoaches] = useState(DEFAULT_COACHES)
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedCategory, setSelectedCategory] = useState('all')

  // User pending / active request state
  const [myRequest, setMyRequest] = useState(null)
  const [loadingRequest, setLoadingRequest] = useState(false)
  const [cancelingRequest, setCancelingRequest] = useState(false)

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

  const loadMyRequest = async () => {
    try {
      setLoadingRequest(true)
      const userId = user?.id || profile?.id || ''
      const res = await api(`/api/coaches/my-request?userId=${encodeURIComponent(userId)}`)
      if (res?.request) {
        setMyRequest(res.request)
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

  // The card itself is the entry to the coach's profile — a sheet that opened this list
  // (Today's coach card) closes first so the page is not left behind a backdrop.
  const openProfile = (coach) => {
    close?.()
    nav(`/coaches/${encodeURIComponent(coach.id)}`)
  }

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

  const activeFilterCount = selectedCategory !== 'all' ? 1 : 0
  const resetFilters = () => {
    setSelectedCategory('all')
    setSearch('')
  }

  // The one coach worth putting first, derived from the profile answers — skipped once the user
  // already has a coach or a request in review, because those banners say more than a guess.
  const suggestion = suggestCoach(coaches, profile, { isFa })
  const showSuggestion = !loading && Boolean(suggestion) && !currentCoachId && myRequest?.status !== 'pending'

  return (
    <>
      {/* Active Coach Banner */}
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

      {/* Rejected Request Alert Banner */}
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

      {/* Pending Coach Request Alert Banner */}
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

      {/* Suggested coach — above the search/filter bar, so the first thing a user sees is a face */}
      {showSuggestion && (
        <SuggestedCoachCard
          coach={suggestion.coach}
          matchPct={suggestion.matchPct}
          reasons={suggestion.reasons}
          personalized={suggestion.personalized}
          isFa={isFa}
          onOpen={openProfile}
        />
      )}

      {/* Search & category filter bar, shaped like the gyms page's */}
      <div className="rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden">
        <div className="p-3 flex items-center gap-2">
          <div className="flex items-center gap-2 flex-1 min-w-0 px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] transition-all focus-within:border-amber-500/50 focus-within:ring-2 focus-within:ring-amber-500/15">
            <Icon name="magnifier" size={16} className="text-[var(--label-3)] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={e => setSearch(e.target.value)}
              placeholder={isFa ? 'نام مربی، تخصص یا خدمات…' : 'Coach name, specialty or services…'}
              className="w-full bg-transparent border-0 outline-none text-xs text-[var(--label)] placeholder:text-[var(--label-3)]"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={isFa ? 'پاک کردن جستجو' : 'Clear search'}
                className="text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
              >
                <Icon name="xmark" size={13} />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowFilters(v => !v)}
            aria-expanded={showFilters}
            className={`relative px-3.5 py-2.5 rounded-xl border transition-all active:scale-95 cursor-pointer shrink-0 ${
              showFilters || activeFilterCount > 0
                ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/35'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="filter" size={16} />
            {activeFilterCount > 0 && (
              <span className="absolute -top-1.5 -end-1.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-500 text-stone-950 text-[9px] font-black flex items-center justify-center">
                {toPersianDigits(activeFilterCount)}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="px-3 pb-3 space-y-3 border-t border-[var(--sep)] pt-3">
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <div className="text-[10.5px] font-black text-[var(--label-3)]">{isFa ? 'تخصص' : 'Specialty'}</div>
                {(selectedCategory !== 'all' || search) && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="text-[11px] font-bold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer"
                  >
                    {isFa ? 'حذف همه فیلترها' : 'Clear filters'}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none py-0.5">
                {CATEGORIES.map(cat => {
                  const active = selectedCategory === cat.id
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all shrink-0 cursor-pointer ${
                        active
                          ? 'bg-amber-500 text-stone-950 shadow-md shadow-amber-500/20'
                          : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      {isFa ? cat.labelFa : cat.labelEn}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Result count */}
      {!loading && filteredCoaches.length > 0 && (
        <div className="mt-3 px-1 flex items-center justify-between text-[10.5px] font-bold text-[var(--label-3)]">
          <span>
            {isFa ? 'نمایش ' : 'Showing '}
            <span className="text-amber-600 dark:text-amber-400">{toPersianDigits(filteredCoaches.length)}</span>
            {isFa ? ' از ' : ' of '}
            {toPersianDigits(coaches.length)}
            {isFa ? ' مربی' : ' coaches'}
          </span>
        </div>
      )}

      {/* Coach cards, shaped like the partnered gym cards */}
      <div className="mt-3 grid grid-cols-1 sm:grid-cols-2 gap-3">
        {loading ? (
          [0, 1].map(i => (
            <div key={i} className="rounded-[26px] bg-[var(--surface)] border border-[var(--sep)] overflow-hidden animate-pulse">
              <div className="h-48 bg-[var(--surface-3)]" />
              <div className="px-3.5 pt-1 pb-3 space-y-2">
                <div className="h-3 rounded-lg bg-[var(--surface-3)] w-2/3" />
                <div className="h-2.5 rounded-lg bg-[var(--surface-3)] w-1/2" />
                <div className="flex items-stretch gap-2 pt-1">
                  <div className="h-11 flex-1 rounded-2xl bg-[var(--surface-3)]" />
                  <div className="h-11 w-[76px] rounded-2xl bg-[var(--surface-3)]" />
                </div>
              </div>
            </div>
          ))
        ) : filteredCoaches.length === 0 ? (
          <div className="sm:col-span-2 p-10 text-center rounded-3xl bg-[var(--surface)] border border-[var(--sep)]">
            <div className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] text-[var(--label-3)] flex items-center justify-center mx-auto mb-3">
              <Icon name="magnifier" size={22} />
            </div>
            <div className="text-xs font-black text-[var(--label)]">
              {isFa ? 'مربی‌ای با این مشخصات پیدا نشد' : 'No coaches matched your search'}
            </div>
            <div className="text-[10.5px] text-[var(--label-3)] mt-1 font-medium">
              {isFa ? 'فیلترها را تغییر بده یا جستجو را پاک کن' : 'Change the filters or clear the search'}
            </div>
          </div>
        ) : (
          filteredCoaches.map(coach => {
            const isCurrent = currentCoachId === coach.id
            const hasPendingHere = myRequest && myRequest.status === 'pending' && myRequest.coachId === coach.id
            const price = coach.monthlyPackagePrice || coach.sessionPrice || 0

            return (
              <div
                key={coach.id}
                role="button"
                tabIndex={0}
                onClick={() => openProfile(coach)}
                onKeyDown={e => {
                  if (e.key !== 'Enter' && e.key !== ' ') return
                  e.preventDefault()
                  openProfile(coach)
                }}
                className={`relative rounded-[26px] overflow-hidden transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-amber-500/15 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/60 ${
                  isCurrent
                    ? 'border border-emerald-500/55 ring-2 ring-emerald-500/20 bg-gradient-to-b from-emerald-500/[0.10] via-[var(--surface)] to-[var(--surface)]'
                    : hasPendingHere
                    ? 'border border-amber-500/55 ring-2 ring-amber-500/20 bg-gradient-to-b from-amber-500/[0.10] via-[var(--surface)] to-[var(--surface)]'
                    : 'border border-[var(--sep)] bg-gradient-to-b from-[var(--surface-2)] via-[var(--surface)] to-[var(--surface)] hover:border-amber-500/35'
                }`}
              >
                <div className="pointer-events-none absolute -top-10 end-4 w-36 h-36 rounded-full bg-amber-500/[0.10] blur-3xl" />
                <div className="pointer-events-none absolute -bottom-10 start-2 w-40 h-28 rounded-full bg-orange-500/[0.08] blur-3xl" />

                {/* Cover — full-bleed, dissolving into the card body */}
                <div className="relative h-48">
                  {coach.photoUrl ? (
                    <img
                      src={coach.photoUrl}
                      alt={coach.name}
                      className="absolute inset-0 w-full h-full object-cover object-[center_18%] transition-transform duration-700 hover:scale-[1.06]"
                      style={PHOTO_FADE}
                      loading="lazy"
                    />
                  ) : (
                    <div
                      className="absolute inset-0 bg-gradient-to-br from-amber-600 via-orange-700 to-stone-900 flex items-center justify-center text-white/20"
                      style={PHOTO_FADE}
                    >
                      <Icon name="personCircle" size={70} />
                    </div>
                  )}
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent"
                    style={PHOTO_FADE}
                  />

                  {isCurrent ? (
                    <span className="absolute top-3 start-3 text-[9px] font-black px-2 py-1 rounded-full bg-emerald-600/85 text-white shadow-md backdrop-blur-md border border-white/15 inline-flex items-center gap-1">
                      <Icon name="checkCircle" size={9} />
                      {isFa ? 'مربی اختصاصی شما' : 'Your coach'}
                    </span>
                  ) : hasPendingHere ? (
                    <span className="absolute top-3 start-3 text-[9px] font-black px-2 py-1 rounded-full bg-amber-500/90 text-stone-950 shadow-md backdrop-blur-md inline-flex items-center gap-1">
                      <span>⏳</span>
                      {isFa ? 'در انتظار تایید' : 'Pending'}
                    </span>
                  ) : (
                    <span className="absolute top-3 start-3 text-[9px] font-black px-2 py-1 rounded-full bg-amber-500/90 text-stone-950 shadow-md backdrop-blur-md inline-flex items-center gap-1">
                      <Icon name="shield" size={9} />
                      {isFa ? 'مربی رسمی فدراسیون' : 'Certified'}
                    </span>
                  )}

                  <div className="absolute bottom-3 inset-x-3.5 text-white min-w-0">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <span className="text-[15px] font-black truncate drop-shadow-sm">{coach.name}</span>
                      <span className="w-4 h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] font-black shadow-xs shrink-0">
                        ✓
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-[10px] font-bold text-amber-200/95 min-w-0 mt-0.5">
                      <Icon name="dumbbell" size={9} className="shrink-0" />
                      <span className="truncate">{coach.specialty}</span>
                    </div>
                  </div>
                </div>

                {/* Body */}
                <div className="px-3.5 pt-1 pb-3">
                  <p className="text-[11px] text-[var(--label-2)] leading-relaxed line-clamp-2 m-0">
                    {coach.bio}
                  </p>

                  <div className="mt-2.5 flex items-stretch gap-2">
                    {/* Price tile — the card's hero number */}
                    <div
                      className="relative flex-1 min-w-0 overflow-hidden rounded-2xl border border-amber-500/30 bg-gradient-to-br from-amber-500/[0.18] via-orange-500/[0.09] to-transparent px-3 py-2"
                      title={isFa ? `${formatToman(price)} تومان در ماه` : `${formatToman(price)} Toman / month`}
                    >
                      <span className="pointer-events-none absolute inset-x-3 top-0 h-px bg-gradient-to-r from-transparent via-white/70 to-transparent" />
                      <span className="pointer-events-none absolute -top-6 -end-4 w-16 h-16 rounded-full bg-amber-500/25 blur-xl" />
                      <span className="pointer-events-none absolute -end-1 bottom-0 text-amber-600/[0.09] dark:text-amber-400/[0.12] rotate-[-12deg]">
                        <Icon name="tag" size={44} />
                      </span>

                      <div className="relative flex items-center justify-between gap-2 leading-none">
                        <span className="text-[8.5px] font-bold text-[var(--label-3)]">
                          {isFa ? 'شهریه ماهانه' : 'Monthly'}
                        </span>
                      </div>
                      <div className="relative flex items-baseline gap-1 mt-1 min-w-0">
                        <span className="text-[16px] font-black text-[var(--label)] tabular-nums leading-none truncate">
                          {formatToman(price)}
                        </span>
                        <span className="text-[8px] font-bold text-[var(--label-3)] shrink-0">
                          {isFa ? 'تومان / ماه' : 'Toman / mo'}
                        </span>
                      </div>
                    </div>

                    {/* Trainees tile — same two-row rhythm as the fee tile */}
                    <div className="relative shrink-0 w-[76px] overflow-hidden rounded-2xl border border-[var(--sep)] bg-gradient-to-b from-[var(--surface-2)] to-[var(--surface)] px-2.5 py-2 flex flex-col justify-between">
                      <span className="pointer-events-none absolute inset-x-2.5 top-0 h-px bg-gradient-to-r from-transparent via-white/60 to-transparent" />
                      <div className="text-[8.5px] font-bold text-[var(--label-3)] leading-none text-center">
                        {isFa ? 'شاگردان' : 'Trainees'}
                      </div>
                      <div className="flex items-center justify-center gap-1 mt-1 leading-none">
                        <Icon name="users" size={12} className="text-amber-500 dark:text-amber-300" />
                        <span className="text-[15px] font-black text-[var(--label)] tabular-nums leading-none">
                          {toPersianDigits(coach.activeTrainees || 0)}
                        </span>
                      </div>
                    </div>
                  </div>

                  
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Trust strip */}
      {!loading && filteredCoaches.length > 0 && (
        <div className="mt-3 rounded-2xl bg-gradient-to-br from-amber-500/10 via-[var(--surface-2)] to-orange-500/8 border border-amber-500/20 px-4 py-3 flex items-center gap-3">
          <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-300 flex items-center justify-center shrink-0">
            <Icon name="shieldCheck" size={15} />
          </span>
          <p className="text-[10.5px] text-[var(--label-2)] font-medium m-0 leading-relaxed">
            {isFa
              ? 'همه‌ی مربیان فهرست‌شده دارای مدرک رسمی فدراسیون هستند و برنامه، رژیم و پایش هفتگی را زیر نظر بیوپاد ارائه می‌کنند.'
              : 'Every listed coach holds a federation certificate and delivers plans, nutrition and weekly reviews through BioPad.'}
          </p>
        </div>
      )}

      {loadingRequest && (
        <span className="sr-only">{isFa ? 'در حال بررسی درخواست شما' : 'Checking your request'}</span>
      )}
    </>
  )
}
