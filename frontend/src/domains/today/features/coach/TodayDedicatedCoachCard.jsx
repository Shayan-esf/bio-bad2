import { useState, useEffect, useMemo } from 'react'
import { useStore } from '../../../../store/core/useStore.js'
import { useUI } from '../../../../store/ui/useUI.js'
import Icon from '../../../../components/ui/Icon.jsx'
import DedicatedCoachSheet from '../../../../views/settings/DedicatedCoachSheet.jsx'
import WeeklyCheckinSheet from '../checkin/WeeklyCheckinSheet.jsx'
import { api } from '../../../../lib/api/api.js'
import { fetchCheckins } from '../../../../lib/checkin/checkin-api.js'
import { withProfileUpdated } from '../../../../lib/profile/profile-model.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { getLang } from '../../../../lib/i18n/i18n.js'

/**
 * TodayDedicatedCoachCard
 * ONLY displays when:
 * 1. Coach assigned a new program, directive, or left feedback/notes
 * 2. Coach in-flight request is pending review or was rejected
 * 3. After workout, coach requested progress photos / check-in
 *
 * Otherwise remains completely hidden (returns null).
 */
export default function TodayDedicatedCoachCard({ className = '', isDoneToday = false }) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const isFa = getLang() === 'fa'

  const profile = S?.profile || {}
  const activeCoachId = profile.dedicatedCoachId || user?.dedicatedCoachId
  const activeCoachName = profile.dedicatedCoachName || user?.dedicatedCoachName

  const [myRequest, setMyRequest] = useState(null)
  const [latestCheckin, setLatestCheckin] = useState(null)
  const [directive, setDirective] = useState(null)

  // Load latest weekly check-in & directive if user has an active coach
  useEffect(() => {
    if (!activeCoachId && !activeCoachName) return
    let unmounted = false
    const loadCheckin = async () => {
      const res = await fetchCheckins()
      if (!unmounted && res.ok) {
        if (res.directive) setDirective(res.directive)
        if (Array.isArray(res.checkins) && res.checkins.length > 0) {
          setLatestCheckin(res.checkins[0])
        }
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

  const today = todayISO()
  const hasWorkoutToday = Boolean(isDoneToday || (S?.workouts || []).some(w => w?.d === today))

  // Days since last checkin
  const diffDaysSinceCheckin = useMemo(() => {
    if (!latestCheckin?.createdAt) return 999
    return (Date.now() - new Date(latestCheckin.createdAt).getTime()) / (1000 * 60 * 60 * 24)
  }, [latestCheckin])

  // Did user already upload checkin/photo today?
  const checkinDoneToday = useMemo(() => {
    if (!latestCheckin?.createdAt) return false
    return latestCheckin.createdAt.startsWith(today)
  }, [latestCheckin, today])

  // 1. In-flight Pending Coach Request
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

  // 2. Rejected Request Notice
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

  // If no active coach assigned, remain completely hidden
  if (!activeCoachName) {
    return null
  }

  // 3. Coach has issued a Directive, Workout Task, or Plan Adjustment
  const hasDirective = Boolean(directive?.text || directive?.note || latestCheckin?.directive)
  if (hasDirective) {
    const directiveText = directive?.text || directive?.note || latestCheckin?.directive
    const directiveTitle = directive?.title || (isFa ? 'دستور و برنامه جدید مربی' : 'Coach Directive')

    return (
      <div
        onClick={openCheckinSheet}
        className={`mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-sky-500/15 via-blue-500/10 to-sky-500/5 border border-sky-500/30 flex items-center justify-between gap-3 shadow-xs cursor-pointer hover:border-sky-500/50 transition-all select-none text-start ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-sky-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
            📋
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-xs font-black text-sky-950 dark:text-sky-100 truncate">
                {directiveTitle}
              </span>
              <span className="text-[9px] font-extrabold px-1.5 py-0.2 rounded-md bg-sky-500/20 text-sky-800 dark:text-sky-300 shrink-0">
                {activeCoachName}
              </span>
            </div>
            <div className="text-[10.5px] text-sky-800/80 dark:text-sky-200/80 mt-0.5 truncate">
              {directiveText}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openCheckinSheet}
          className="px-3 py-1.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-xs cursor-pointer shrink-0 transition-transform active:scale-95"
        >
          {isFa ? 'مشاهده دستور' : 'View'}
        </button>
      </div>
    )
  }

  // 4. Coach reviewed athlete check-in with feedback / reviewNote
  if (latestCheckin?.status === 'reviewed' && latestCheckin?.reviewNote) {
    return (
      <div
        onClick={openCheckinSheet}
        className={`mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/5 border border-emerald-500/30 flex items-center justify-between gap-3 shadow-xs cursor-pointer hover:border-emerald-500/50 transition-all select-none text-start ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
            💬
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-xs font-black text-emerald-950 dark:text-emerald-100 truncate">
                {isFa ? `بازخورد جدید مربی (${activeCoachName})` : `Coach Feedback (${activeCoachName})`}
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 shrink-0">
                {isFa ? 'پاسخ داده شد' : 'Reviewed'}
              </span>
            </div>
            <div className="text-[10.5px] text-emerald-800/80 dark:text-emerald-200/80 mt-0.5 truncate">
              {latestCheckin.reviewNote}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openCheckinSheet}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs cursor-pointer shrink-0 transition-transform active:scale-95"
        >
          {isFa ? 'مشاهده' : 'View'}
        </button>
      </div>
    )
  }

  // 5. Check-in is in pending review
  if (latestCheckin?.status === 'pending_review') {
    return (
      <div
        onClick={openCheckinSheet}
        className={`mb-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-amber-500/25 flex items-center justify-between gap-3 shadow-2xs select-none text-start cursor-pointer hover:border-amber-500/40 transition-all active:scale-[0.99] ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center font-black text-xs shrink-0 border border-amber-500/20">
            ⏳
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-xs font-black text-[var(--label)] truncate">
                {isFa ? `مربی: ${activeCoachName}` : `Coach: ${activeCoachName}`}
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 shrink-0">
                {isFa ? 'در صف بررسی' : 'Pending'}
              </span>
            </div>
            <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">
              {isFa ? 'ارزیابی هفتگی و عکس‌ها در صف بررسی مربی است' : 'Weekly check-in pending coach review'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openCheckinSheet}
          className="px-3 py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-4)] text-[var(--label)] font-bold text-xs cursor-pointer shrink-0 transition-colors"
        >
          {isFa ? 'مشاهده فرم' : 'View'}
        </button>
      </div>
    )
  }

  // 6. After Workout: Coach requested progress photos / check-in
  const coachRequestedPhoto = Boolean(
    directive?.requestPhoto ||
    directive?.photoRequested ||
    profile.coachRequestedPhoto ||
    diffDaysSinceCheckin >= 7
  )

  if (hasWorkoutToday && coachRequestedPhoto && !checkinDoneToday) {
    return (
      <div
        onClick={openCheckinSheet}
        className={`mb-3.5 p-3.5 rounded-2xl bg-gradient-to-r from-emerald-500/15 via-teal-500/10 to-emerald-500/5 border border-emerald-500/30 flex items-center justify-between gap-3 shadow-xs cursor-pointer hover:border-emerald-500/50 transition-all select-none text-start ${className}`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-black text-xs shrink-0 shadow-xs">
            📸
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 truncate">
              <span className="text-xs font-black text-[var(--label)] truncate">
                {isFa ? `درخواست عکس بعد تمرین (${activeCoachName})` : `Post-Workout Photos: ${activeCoachName}`}
              </span>
              <span className="text-[9px] font-bold px-1.5 py-0.2 rounded-md bg-emerald-500/20 text-emerald-800 dark:text-emerald-300 shrink-0">
                {isFa ? 'اقدام لازم' : 'Action'}
              </span>
            </div>
            <div className="text-[10px] text-[var(--label-2)] mt-0.5 truncate">
              {isFa
                ? 'مربی منتظر عکس فرم بدنی و ثبت وضعیت بعد از تمرین امروز است'
                : 'Coach requested progress photos following your workout'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={openCheckinSheet}
          className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-xs cursor-pointer inline-flex items-center gap-1.5 shrink-0 transition-transform active:scale-95"
        >
          <Icon name="camera" size={13} />
          <span>{isFa ? 'ارسال عکس' : 'Send Photo'}</span>
        </button>
      </div>
    )
  }

  // In all other cases (no pending request, no directive, no photo requested), hide completely
  return null
}
