import React, { useMemo } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { getPhotoMeta } from '../../lib/progress-photos-meta.js'
import { todayISO } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'

export default function CompanionPhotoAdvisor({
  allPhotos = [],
  S,
  onUpload,
  isFa = true,
  busy = false,
  className = '',
}) {
  const advice = useMemo(() => {
    const today = todayISO()
    const hasTrainedToday = (S?.workouts || []).some(w => w?.d === today)

    // 1. Analyze existing poses in recent photos
    const recentPhotos = (allPhotos || []).slice(0, 4)
    const recentPoses = recentPhotos.map(p => getPhotoMeta(S, p.key)?.pose || 'front')
    const lastPose = recentPoses[0] || null

    // 2. Days elapsed since latest photo
    let daysDiff = null
    if (allPhotos.length > 0 && allPhotos[0]?.d) {
      const lastDate = new Date(allPhotos[0].d + 'T12:00:00')
      const nowDate = new Date(today + 'T12:00:00')
      daysDiff = Math.max(0, Math.round((nowDate - lastDate) / (1000 * 60 * 60 * 24)))
    }

    // 3. Recommended Pose & Short Crisp Advice
    let recommendedPose = 'front'
    let poseLabel = isFa ? 'روبرو (تمام‌قد)' : 'Front'
    let shortText = ''

    if (allPhotos.length === 0) {
      recommendedPose = 'front'
      poseLabel = isFa ? 'روبرو (تمام‌قد)' : 'Front'
      shortText = isFa
        ? 'ثبت نمای تمام‌قد روبرو برای تعیین وضعیت مبنا'
        : 'Log full-length front photo for baseline'
    } else if (lastPose === 'front') {
      recommendedPose = 'back'
      poseLabel = isFa ? 'پشت (زیربغل و کول)' : 'Back / Lats'
      shortText = isFa
        ? 'عکس قبلی از روبرو بود؛ زاویه پشت را برای بررسی تقارن ثبت کن'
        : 'Previous photo was front. Take back pose to check symmetry'
    } else if (lastPose === 'back') {
      recommendedPose = 'side'
      poseLabel = isFa ? 'نیم‌رخ / پهلو' : 'Side'
      shortText = isFa
        ? 'زاویه نیم‌رخ برای سنجش ضخامت سینه و تفکیک شکم'
        : 'Log side profile to evaluate chest thickness and core'
    } else {
      recommendedPose = 'front'
      poseLabel = isFa ? 'روبرو (انقباض)' : 'Front'
      shortText = isFa
        ? 'ثبت تصویر جدید روبرو برای مقایسه روند هایپرتروفی'
        : 'Update front pose to compare hypertrophy progress'
    }

    const conditionTag = hasTrainedToday
      ? (isFa ? '🔥 پمپ پس از تمرین' : 'Post-workout')
      : null

    return {
      recommendedPose,
      poseLabel,
      shortText,
      conditionTag,
      daysDiff,
    }
  }, [allPhotos, S, isFa])

  return (
    <div
      className={`rounded-2xl p-3 sm:p-3.5 mb-4 bg-gradient-to-r from-emerald-500/[0.08] via-[var(--surface)] to-teal-500/[0.04] border border-emerald-500/20 shadow-2xs text-start ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        {/* Left: Clean Icon & Compact Text */}
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
            <Icon name="camera" size={16} />
          </div>

          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 flex-wrap">
              <span className="text-[12px] font-black text-[var(--label)] leading-tight">
                {isFa ? `پیشنهاد: ${advice.poseLabel}` : `Suggested: ${advice.poseLabel}`}
              </span>

              {advice.conditionTag && (
                <span className="text-[9.5px] font-bold px-1.5 py-0.5 rounded-md bg-orange-500/10 text-orange-600 dark:text-orange-400 border border-orange-500/20 leading-none">
                  {advice.conditionTag}
                </span>
              )}

              {advice.daysDiff !== null && advice.daysDiff > 0 && (
                <span className="text-[10px] text-[var(--label-3)] font-medium">
                  {isFa
                    ? `· ${toPersianDigits(advice.daysDiff)} روز پیش`
                    : `· ${advice.daysDiff}d ago`}
                </span>
              )}
            </div>

            <p className="text-[11px] text-[var(--label-2)] font-medium truncate m-0">
              {advice.shortText}
            </p>
          </div>
        </div>

        {/* Right: Quick Action Button */}
        <button
          type="button"
          disabled={busy}
          onClick={onUpload}
          className="px-3.5 py-2 rounded-xl text-xs font-black bg-emerald-600 hover:bg-emerald-500 text-white shadow-xs cursor-pointer transition-all active:scale-95 disabled:opacity-50 shrink-0 flex items-center gap-1.5 whitespace-nowrap"
        >
          <Icon name="plus" size={13} />
          <span>{isFa ? 'ثبت عکس' : 'Add Photo'}</span>
        </button>
      </div>
    </div>
  )
}
