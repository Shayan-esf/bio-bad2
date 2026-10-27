import React, { useMemo } from 'react'
import { motion } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import { progressPhotosOf, getPhotoMeta, POSE_ANGLES } from '../../../../views/progress/lib/progress-photos-meta.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { todayISO } from '../../../../lib/i18n/format.js'

/**
 * Smart recommendation engine determining which progress photo angle
 * is most critical for the user to take right now based on:
 * 1. Logged workout muscle zones (push/pull/legs/etc.)
 * 2. Missing pose angles never taken
 * 3. Pose angles with oldest timestamps (> 14-30 days)
 * 4. Post-workout pump vs morning fasted condition
 */
export function evaluatePhotoRecommendation(S, isFa = true) {
  const allPhotos = progressPhotosOf(S)
  const today = todayISO()
  const workouts = Array.isArray(S?.workouts) ? S.workouts : []
  const todayWorkout = workouts.find(w => w.d === today)
  const recentWorkouts = workouts.slice(0, 3)

  // Track latest timestamp per pose angle
  const poseTimestamps = {
    front: null,
    back: null,
    side: null,
    detail: null,
  }

  for (const p of allPhotos) {
    const meta = getPhotoMeta(S, p.key)
    const pose = meta?.pose || 'front'
    if (pose in poseTimestamps && !poseTimestamps[pose]) {
      poseTimestamps[pose] = p.d || today
    }
  }

  // Check recent exercises / muscle groups
  const recentExerciseNames = recentWorkouts
    .flatMap(w => (w.entries || []).map(e => (e.name || '').toLowerCase()))
    .join(' ')

  const isBackDay =
    recentExerciseNames.includes('زیربغل') ||
    recentExerciseNames.includes('پشت') ||
    recentExerciseNames.includes('lat') ||
    recentExerciseNames.includes('row') ||
    recentExerciseNames.includes('pull') ||
    recentExerciseNames.includes('ددلیفت')

  const isChestOrArmsDay =
    recentExerciseNames.includes('سینه') ||
    recentExerciseNames.includes('پرس') ||
    recentExerciseNames.includes('bench') ||
    recentExerciseNames.includes('بایسپس') ||
    recentExerciseNames.includes('بازو') ||
    recentExerciseNames.includes('push')

  const isLegsDay =
    recentExerciseNames.includes('پا') ||
    recentExerciseNames.includes('اسکات') ||
    recentExerciseNames.includes('squat') ||
    recentExerciseNames.includes('leg')

  // Rule 1: Never took any photo yet
  if (allPhotos.length === 0) {
    return {
      pose: 'front',
      label: isFa ? 'روبرو (تمام‌قد)' : 'Full Front',
      icon: 'person',
      badgeColor: 'emerald',
      reasonFa: 'هنوز هیچ عکس پیشرفتی ثبت نشده است. ثبت نمای تمام‌قد روبرو به عنوان مبنای مقایسه ضروری است.',
      reasonEn: 'No progress photos logged yet. Front pose serves as your primary baseline.',
      priority: 'high',
      totalPhotos: 0,
    }
  }

  // Rule 2: Post-workout active pump matching exercise type
  if (todayWorkout && isBackDay && (!poseTimestamps.back || poseTimestamps.back !== today)) {
    return {
      pose: 'back',
      label: isFa ? 'پشت و زیربغل (Back)' : 'Back / Lats',
      icon: 'figureStrength',
      badgeColor: 'purple',
      reasonFa: 'امروز تمرین عضلات پشت/زیربغل داشتی و عضلات در اوج پمپ خونی هستند؛ بهترین زمان برای ثبت عکس از پشت است.',
      reasonEn: 'Back workout logged today. Perfect timing to capture lat width & traps while pumped.',
      priority: 'high',
      totalPhotos: allPhotos.length,
    }
  }

  if (todayWorkout && isChestOrArmsDay && (!poseTimestamps.front || poseTimestamps.front !== today)) {
    return {
      pose: 'front',
      label: isFa ? 'روبرو (سینه و بازو)' : 'Front / Chest',
      icon: 'person',
      badgeColor: 'emerald',
      reasonFa: 'پس از تمرین پرسی و جلو بازو، عضلات سینه و سرشانه تفکیک عالی دارند؛ زاویه روبرو را ثبت کن.',
      reasonEn: 'Chest/arms trained today. Great definition to record front view.',
      priority: 'high',
      totalPhotos: allPhotos.length,
    }
  }

  // Rule 3: Missing poses that were never logged
  if (!poseTimestamps.back) {
    return {
      pose: 'back',
      label: isFa ? 'پشت (Back Spread)' : 'Back View',
      icon: 'figureStrength',
      badgeColor: 'purple',
      reasonFa: 'تاکنون هیچ عکسی از زاویه پشت ثبت نکرده‌ای. برای سنجش قرینگی کول و زیربغل نیاز به ثبت این زاویه داری.',
      reasonEn: 'No back pose logged yet. Crucial for assessing posterior chain and lat symmetry.',
      priority: 'medium',
      totalPhotos: allPhotos.length,
    }
  }

  if (!poseTimestamps.side) {
    return {
      pose: 'side',
      label: isFa ? 'نیم‌رخ / پهلو (Side Profile)' : 'Side Profile',
      icon: 'figureRun',
      badgeColor: 'amber',
      reasonFa: 'زاویه نیم‌رخ برای سنجش ضخامت بالاتنه، قوس کمر و تفکیک عضلات شکم ثبت نشده است.',
      reasonEn: 'Side profile is missing. Needed for core thickness and torso posture review.',
      priority: 'medium',
      totalPhotos: allPhotos.length,
    }
  }

  if (!poseTimestamps.detail && (isChestOrArmsDay || isBackDay || isLegsDay)) {
    return {
      pose: 'detail',
      label: isFa ? 'عضلات اختصاصی (Close-up Detail)' : 'Muscle Detail',
      icon: 'sparkles',
      badgeColor: 'cyan',
      reasonFa: 'عکس زوم از تفکیک فیبرهای عضلانی فیگور انتخابی ثبت نشده است.',
      reasonEn: 'Close-up detail photo recommended for muscle fiber definition.',
      priority: 'medium',
      totalPhotos: allPhotos.length,
    }
  }

  // Rule 4: Stalest pose (longest days since recorded)
  const nowMs = new Date(today + 'T12:00:00').getTime()
  const poseAges = Object.entries(poseTimestamps).map(([pose, d]) => {
    const ageDays = d ? Math.round((nowMs - new Date(d + 'T12:00:00').getTime()) / 86400000) : 999
    return { pose, ageDays, date: d }
  })

  poseAges.sort((a, b) => b.ageDays - a.ageDays)
  const stalest = poseAges[0]

  const poseObj = POSE_ANGLES.find(p => p.id === stalest.pose) || { labelFa: 'روبرو', labelEn: 'Front', icon: 'person' }

  return {
    pose: stalest.pose,
    label: isFa ? poseObj.labelFa : poseObj.labelEn,
    icon: poseObj.icon || 'camera',
    badgeColor: stalest.pose === 'back' ? 'purple' : stalest.pose === 'side' ? 'amber' : 'emerald',
    reasonFa: stalest.ageDays > 0
      ? `آخرین عکس زاویه «${poseObj.labelFa}» بیش از ${toPersianDigits(stalest.ageDays)} روز پیش ثبت شده؛ ثبت تصویر جدید برای مقایسه روند توصیه می‌شود.`
      : `برای پایش تغییرات جدید، ثبت تصویر از زاویه «${poseObj.labelFa}» پیشنهاد می‌شود.`,
    reasonEn: `Last ${poseObj.labelEn} photo was logged ${stalest.ageDays} days ago. Update now to keep progress curve accurate.`,
    priority: stalest.ageDays >= 14 ? 'high' : 'normal',
    totalPhotos: allPhotos.length,
  }
}

export default function WeightProgressPhotoCtaCard({
  S,
  onOpenUpload,
  isFa = true,
}) {
  const recommendation = useMemo(() => evaluatePhotoRecommendation(S, isFa), [S, isFa])

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full rounded-2xl sm:rounded-3xl p-4 sm:p-5 bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface-card)] to-teal-500/[0.04] border border-emerald-500/25 shadow-2xs mb-4 text-start relative overflow-hidden"
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3.5">
        {/* Left: Icon & Recommendation Summary */}
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-10 h-10 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0 shadow-2xs mt-0.5">
            <Icon name="camera" size={20} />
          </div>

          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-[13.5px] sm:text-[14px] font-black text-[var(--label)] m-0 leading-tight">
                {isFa ? 'پایش تصویری تغییرات بدنی' : 'Visual Progress Photo'}
              </h3>
              <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30">
                <Icon name={recommendation.icon} size={11} />
                <span>{isFa ? `پیشنهاد: ${recommendation.label}` : `Suggested: ${recommendation.label}`}</span>
              </span>
            </div>

            <p className="text-[11.5px] text-[var(--label-2)] font-medium leading-relaxed m-0 line-clamp-2">
              {isFa ? recommendation.reasonFa : recommendation.reasonEn}
            </p>
          </div>
        </div>

        {/* Right: Action CTA Button */}
        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0 justify-end pt-1 sm:pt-0 border-t sm:border-t-0 border-[var(--sep)]">
          <button
            type="button"
            onClick={() => onOpenUpload(recommendation.pose)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[12px] shadow-sm cursor-pointer transition-all active:scale-95 whitespace-nowrap"
          >
            <Icon name="camera" size={15} />
            <span>{isFa ? 'افزودن عکس پیشرفت' : 'Add Progress Photo'}</span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}
