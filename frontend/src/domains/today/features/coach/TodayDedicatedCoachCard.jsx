import { useState, useEffect } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CoachWhistle3dSvg from '../../../../components/ui/CoachWhistle3dSvg.jsx'
import DedicatedCoachSheet from '../../../../views/settings/DedicatedCoachSheet.jsx'
import WeeklyCheckinSheet from '../checkin/WeeklyCheckinSheet.jsx'
import { api } from '../../../../lib/api/api.js'
import { fetchCheckins } from '../../../../lib/checkin/checkin-api.js'
import { withProfileUpdated } from '../../../../lib/profile/profile-model.js'
import { formatToman } from '../../../../lib/i18n/format.js'
import { getLang } from '../../../../lib/i18n/i18n.js'

export default function TodayDedicatedCoachCard({ className = '' }) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const isFa = getLang() === 'fa'

  const profile = S?.profile || {}
  const activeCoachId = profile.dedicatedCoachId || user?.dedicatedCoachId
  const activeCoachName = profile.dedicatedCoachName || user?.dedicatedCoachName

  const [myRequest, setMyRequest] = useState(null)
  const [loadingRequest, setLoadingRequest] = useState(false)
  const [latestCheckin, setLatestCheckin] = useState(null)

  // Load latest weekly check-in if user has an active coach
  useEffect(() => {
    if (!activeCoachId && !activeCoachName) return
    let unmounted = false
    const loadCheckin = async () => {
      const res = await fetchCheckins()
      if (!unmounted && res.ok && Array.isArray(res.checkins) && res.checkins.length > 0) {
        setLatestCheckin(res.checkins[0])
      }
    }
    loadCheckin()
    return () => { unmounted = true }
  }, [activeCoachId, activeCoachName])

  // Load in-flight coach request
  useEffect(() => {
    let unmounted = false
    const fetchRequest = async () => {
      try {
        setLoadingRequest(true)
        const res = await api('/api/coaches/my-request')
        if (!unmounted && res) {
          const reqData = res.request || null
          setMyRequest(reqData)
          if (reqData?.status === 'approved' && reqData.coachId) {
            if (profile.dedicatedCoachId !== reqData.coachId) {
              update(s => {
                const next = withProfileUpdated(s, {
                  dedicatedCoachId: reqData.coachId,
                  dedicatedCoachName: reqData.coachName,
                  dedicatedCoachSelectedAt: reqData.reviewedAt || new Date().toISOString(),
                })
                Object.assign(s, next)
              })
            }
          }
        }
      } catch {
        // quiet fallback
      } finally {
        if (!unmounted) setLoadingRequest(false)
      }
    }
    fetchRequest()
    return () => { unmounted = true }
  }, [activeCoachId])

  const openSheet = () => {
    useUI.getState().openSheet(close => (
      <DedicatedCoachSheet
        S={S}
        update={update}
        close={close}
        isFa={isFa}
        user={user}
      />
    ))
  }

  const openCheckinSheet = (e) => {
    e?.stopPropagation()
    useUI.getState().openSheet(close => (
      <WeeklyCheckinSheet
        S={S}
        user={user}
        close={close}
        coachName={activeCoachName}
        coachId={activeCoachId}
        existingCheckin={latestCheckin}
        onCheckinSuccess={newChk => setLatestCheckin(newChk)}
      />
    ))
  }

  // 1. Case: In-flight Pending Coach Request
  if (myRequest && myRequest.status === 'pending') {
    return (
      <div
        onClick={openSheet}
        className={`mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-orange-500/10 to-amber-500/5 border border-amber-500/30 flex flex-col gap-2.5 shadow-xs cursor-pointer hover:border-amber-500/50 transition-all select-none text-start ${className}`}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-amber-500 text-stone-950 flex items-center justify-center font-black text-[13px] shrink-0 shadow-xs">
              ⏳
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-[12px] font-black text-amber-900 dark:text-amber-200 truncate">
                  {isFa ? `درخواست در صف بررسی: ${myRequest.coachName}` : `Request Pending: ${myRequest.coachName}`}
                </span>
                <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-300 shrink-0">
                  {isFa ? 'بررسی مربی' : 'Reviewing'}
                </span>
              </div>
              <div className="text-[10px] text-amber-800/80 dark:text-amber-300/80 mt-0.5 truncate">
                {myRequest.packageTitle}
              </div>
            </div>
          </div>

          <div className="text-[10.5px] font-black text-amber-700 dark:text-amber-300 flex items-center gap-1 shrink-0">
            <span>{isFa ? 'پیگیری' : 'Track'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </div>
        </div>

        {/* 3-Step Stepper */}
        <div className="pt-2 border-t border-amber-500/20 grid grid-cols-3 gap-1.5 text-center text-[9.5px]">
          <div className="flex flex-col items-center gap-0.5">
            <div className="w-4 h-4 rounded-full bg-emerald-500 text-white font-black flex items-center justify-center text-[8px]">
              ✓
            </div>
            <span className="font-bold text-emerald-800 dark:text-emerald-300">
              {isFa ? 'ثبت درخواست' : 'Sent'}
            </span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <div className="w-4 h-4 rounded-full bg-amber-500 text-stone-950 font-black flex items-center justify-center text-[8px] animate-pulse">
              ⏳
            </div>
            <span className="font-black text-amber-900 dark:text-amber-200">
              {isFa ? 'بررسی مربی' : 'Review'}
            </span>
          </div>
          <div className="flex flex-col items-center gap-0.5">
            <div className="w-4 h-4 rounded-full bg-stone-200 dark:bg-stone-700 text-stone-400 font-bold flex items-center justify-center text-[8px]">
              ۳
            </div>
            <span className="text-[var(--label-3)]">
              {isFa ? 'صدور برنامه' : 'Plan'}
            </span>
          </div>
        </div>
      </div>
    )
  }

  // 2. Case: Rejected Request Notice
  if (myRequest && myRequest.status === 'rejected') {
    return (
      <div
        onClick={openSheet}
        className={`mb-3.5 p-3 rounded-2xl bg-gradient-to-r from-rose-500/15 via-red-500/10 to-rose-500/5 border border-rose-500/30 flex items-center justify-between gap-3 shadow-xs cursor-pointer hover:border-rose-500/50 transition-all select-none text-start ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-rose-500 text-white flex items-center justify-center font-black text-[12px] shrink-0 shadow-xs">
            ✕
          </div>
          <div className="min-w-0">
            <div className="text-[11.5px] font-black text-rose-900 dark:text-rose-200 truncate">
              {isFa ? `درخواست ${myRequest.coachName} تایید نشد` : `Request not accepted`}
            </div>
            <div className="text-[10px] text-rose-800/80 dark:text-rose-300/80 mt-0.5 truncate">
              {myRequest.reviewNote || (isFa ? 'تکمیل ظرفیت فعلی مربی' : 'Capacity full')}
            </div>
          </div>
        </div>
        <span className="text-[10.5px] font-black text-rose-700 dark:text-rose-300 shrink-0">
          {isFa ? 'انتخاب مربی دیگر' : 'Choose another'}
        </span>
      </div>
    )
  }

  // 3. Case: Active Dedicated Coach
  if (activeCoachName) {
    const isPending = latestCheckin?.status === 'pending_review'
    const isReviewed = latestCheckin?.status === 'reviewed'

    return (
      <div
        className={`mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/5 border border-emerald-500/30 flex flex-col gap-3 shadow-xs select-none text-start ${className}`}
      >
        <div
          onClick={openSheet}
          className="flex items-center justify-between gap-3 cursor-pointer"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-[14px] shrink-0 shadow-xs">
              ✓
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-[12.5px] font-black text-emerald-800 dark:text-emerald-300 truncate">
                  {isFa ? `مربی اختصاصی شما: ${activeCoachName}` : `Coach: ${activeCoachName}`}
                </span>
                <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-700 dark:text-emerald-300">
                  {isFa ? 'شاگرد رسمی' : 'Active'}
                </span>
              </div>
              <div className="text-[10px] text-emerald-700/80 dark:text-emerald-400/80 mt-0.5 truncate">
                {isFa ? 'نظارت مستمر بر روند تمرینات، حجم و تغذیه' : 'Active training & progress oversight'}
              </div>
            </div>
          </div>

          <div className="text-[10.5px] font-black text-emerald-700 dark:text-emerald-300 flex items-center gap-1 shrink-0">
            <span>{isFa ? 'مدیریت' : 'Manage'}</span>
            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
          </div>
        </div>

        {/* Weekly Check-in Action Strip */}
        <div className="pt-2.5 border-t border-emerald-500/20 flex items-center justify-between flex-wrap gap-2 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <span className="text-base shrink-0">📋</span>
            <div className="min-w-0">
              <span className="font-bold text-xs text-[var(--label)] block truncate">
                {isPending
                  ? `ارزیابی هفته ${toPersianDigits(latestCheckin.weekNumber || 1)} در صف بررسی مربی`
                  : isReviewed
                  ? `ارزیابی هفته ${toPersianDigits(latestCheckin.weekNumber || 1)} تایید شد`
                  : 'ارزیابی هفتگی هوشمند (Weekly Check-in)'}
              </span>
              <span className="text-[10px] text-[var(--label-3)] block truncate">
                {isPending
                  ? 'عکس‌های ۴ جهت، خواب و سلامت مفاصل ارسال شد ⏳'
                  : isReviewed
                  ? (latestCheckin.coachFeedback?.comment || 'تایید شده توسط مربی ✅')
                  : 'عکس فیگور ۴ جهت، وزن ناشتا و سلامت مفاصل'}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={openCheckinSheet}
            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[11px] shadow-xs cursor-pointer inline-flex items-center gap-1 shrink-0 transition-transform active:scale-95"
          >
            <Icon name="camera" size={12} />
            <span>{isPending ? 'مشاهده فرم ارسالی' : 'ثبت ارزیابی هفتگی'}</span>
          </button>
        </div>
      </div>
    )
  }

  // 4. Default: Invite user to select a certified coach
  return (
    <div
      onClick={openSheet}
      className={`mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-[var(--surface-2)] to-orange-500/5 border border-amber-500/25 flex items-center justify-between gap-3 shadow-2xs cursor-pointer hover:border-amber-500/40 transition-all select-none text-start group ${className}`}
    >
      <div className="flex items-center gap-3 min-w-0">
        <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0 border border-amber-500/25">
          <CoachWhistle3dSvg size={26} idPrefix="todayCoachWhistle" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-[12.5px] font-black text-[var(--label)]">
              {isFa ? 'مربی اختصاصی بیو پاد' : 'BioPad Dedicated Coach'}
            </span>
            <span className="text-[9px] font-black px-1.5 py-0.2 rounded-md bg-amber-500/20 text-amber-800 dark:text-amber-300">
              {isFa ? 'رسمی فدراسیون' : 'Certified'}
            </span>
          </div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 truncate">
            {isFa
              ? 'طراحی برنامه اختصاصی، رژیم غذایی و نظارت مستمر'
              : 'Custom program, nutrition and weekly oversight'}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 text-[11px] font-black text-amber-600 dark:text-amber-400 shrink-0 group-hover:translate-x-[-2px] transition-transform">
        <span>{isFa ? 'مشاهده' : 'Browse'}</span>
        <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={12} />
      </div>
    </div>
  )
}
