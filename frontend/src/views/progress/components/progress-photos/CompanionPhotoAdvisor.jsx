import React, { useMemo } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import CompanionBadge from '../../../../domains/companion/components/CompanionBadge.jsx'
import { useCompanionStore, COMPANION_PALETTES } from '../../../../domains/companion/store/companion-store.js'
import { getPhotoMeta } from '../../lib/progress-photos-meta.js'
import { todayISO, fmtDate } from '../../../../lib/i18n/format.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'

export default function CompanionPhotoAdvisor({
  allPhotos = [],
  S,
  onUpload,
  isFa = true,
  busy = false,
  className = '',
}) {
  const companion = useCompanionStore(s => s.companion) || {
    name: 'فندق',
    colorKey: 'blue',
    level: 1,
  }
  const palette = COMPANION_PALETTES[companion.colorKey] || COMPANION_PALETTES.blue

  const advice = useMemo(() => {
    const today = todayISO()
    const hasTrainedToday = (S?.workouts || []).some(w => w?.d === today)
    const currentHour = new Date().getHours()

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

    // 3. Recommended Pose & Advice
    let recommendedPose = 'front'
    let poseLabel = isFa ? 'زاویه روبرو (تمام‌قد)' : 'Front Pose'
    let speechText = ''
    let conditionTag = ''
    let conditionTip = ''

    if (allPhotos.length === 0) {
      recommendedPose = 'front'
      poseLabel = isFa ? 'زاویه روبرو (تمام‌قد)' : 'Front Pose'
      speechText = isFa
        ? `سلام قهرمان! برای شروع، بهترین کار ثبت یک عکس تمام‌قد از زاویه روبروست تا به عنوان نقطه شروع (Baseline) داشته باشیم.`
        : 'Welcome! Start by taking a full-length front photo to establish your baseline.'
    } else if (lastPose === 'front') {
      recommendedPose = 'back'
      poseLabel = isFa ? 'زاویه پشت (Back / Lat Spread)' : 'Back / Lats'
      speechText = isFa
        ? `آخرین عکست از روبرو بوده! برای سنجش رشد عضلات زیربغل، کول و فیله، الان بهترین زمان برای ثبت عکس از زاویه پشت است.`
        : 'Your last photo was from the front. Take a back pose now to check lats and posterior chain symmetry.'
    } else if (lastPose === 'back') {
      recommendedPose = 'side_left'
      poseLabel = isFa ? 'زاویه نیم‌رخ / پهلو (Side Profile)' : 'Side Profile'
      speechText = isFa
        ? `زاویه پشت رو داریم؛ پیشنهاد می‌کنم یک فیگور نیم‌رخ پهلو بگیری تا ضخامت سینه، فرم بازوها و تفکیک شکم مشخص بشه.`
        : 'Back pose is logged. Try a side profile now to evaluate chest thickness and abdominal definition.'
    } else {
      recommendedPose = 'front'
      poseLabel = isFa ? 'فیگور روبرو یا انقباض بازو' : 'Front / Biceps'
      speechText = isFa
        ? `برای مقایسه دقیق تغییرات، یک تصویر جدید روبرو با انقباض متمرکز عضلات ثبت کن.`
        : 'Take a focused front pose to track your latest hypertrophy progress.'
    }

    // 4. Condition & State evaluation
    if (hasTrainedToday) {
      conditionTag = isFa ? '🔥 وضعیت: پمپ عضلانی پس از تمرین' : 'Pump Active (Post-workout)'
      conditionTip = isFa
        ? 'عضلاتت الان بیشترین حجم و پمپ خونی رو دارن؛ نور از بالا یا مایل بهترین تفکیک عضلانی رو نشون می‌ده.'
        : 'Muscles are pumped! Angled overhead lighting highlights definition.'
    } else if (currentHour < 12) {
      conditionTag = isFa ? '🌅 وضعیت: فرم پایه و ناشتا' : 'Fasted Baseline'
      conditionTip = isFa
        ? 'صبح ناشتا واقعی‌ترین حالت بدنی بدون احتباس آب یا سنگینی معده است.'
        : 'Morning fasted state shows true baseline without water retention.'
    } else {
      conditionTag = isFa ? '⚖️ وضعیت: شرایط پایدار روزمره' : 'Steady State'
      conditionTip = isFa
        ? 'دوربین رو هم‌ارتفاع با قفسه سینه در فاصله ۲ متری قرار بده تا نسبت‌های بدنی دقیق باشن.'
        : 'Keep camera at chest level about 2m away for accurate perspective.'
    }

    return {
      recommendedPose,
      poseLabel,
      speechText,
      conditionTag,
      conditionTip,
      daysDiff,
    }
  }, [allPhotos, S, isFa])

  return (
    <div
      className={`relative overflow-hidden rounded-3xl p-4 sm:p-5 mb-5 transition-all border ${className}`}
      style={{
        background: `linear-gradient(135deg, color-mix(in srgb, ${palette.primary} 12%, var(--surface)) 0%, color-mix(in srgb, ${palette.glow} 5%, var(--surface)) 60%, var(--surface) 100%)`,
        borderColor: `color-mix(in srgb, ${palette.primary} 26%, var(--border))`,
        boxShadow: `0 10px 30px -10px color-mix(in srgb, ${palette.primary} 20%, transparent)`,
      }}
    >
      {/* Background ambient lighting */}
      <div
        className="absolute -top-12 -right-12 w-36 h-36 rounded-full pointer-events-none opacity-20 blur-2xl"
        style={{ background: palette.glow }}
      />
      <div
        className="absolute -bottom-10 -left-10 w-28 h-28 rounded-full pointer-events-none opacity-15 blur-xl"
        style={{ background: palette.secondary }}
      />

      <div className="relative z-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        {/* Left / Top: Mascot & Suggestion */}
        <div className="flex items-start gap-3.5 flex-1 min-w-0">
          <div className="relative flex-none shrink-0 pt-0.5">
            <CompanionBadge
              name={companion.name}
              colorKey={companion.colorKey}
              level={companion.level}
              size={52}
            />
            <span
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full border-2 border-[var(--surface)] flex items-center justify-center"
              style={{ background: palette.primary }}
              title="پیشنهاد هوشمند"
            >
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
            </span>
          </div>

          <div className="min-w-0 flex-1">
            {/* Companion Name & Tag */}
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className="text-xs font-black tracking-tight"
                style={{ color: palette.primary }}
              >
                {companion.name} (همراه ورزشی)
              </span>

              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-white/70 dark:bg-white/10 text-[var(--label-2)] border border-black/5 dark:border-white/10">
                <span>{advice.conditionTag}</span>
              </span>

              {advice.daysDiff !== null && advice.daysDiff > 0 && (
                <span className="text-[10.5px] text-[var(--label-3)] font-medium">
                  {isFa
                    ? `· آخرین ثبت: ${toPersianDigits(advice.daysDiff)} روز پیش`
                    : `· ${advice.daysDiff}d ago`}
                </span>
              )}
            </div>

            {/* Advice speech */}
            <p className="text-[12.5px] text-[var(--label-1)] font-semibold leading-relaxed m-0 mb-2">
              {advice.speechText}
            </p>

            {/* Sub-tip badge */}
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--label-2)] font-medium">
              <Icon name="sparkles" style={{ fontSize: 13, color: palette.primary }} />
              <span>{advice.conditionTip}</span>
            </div>
          </div>
        </div>

        {/* Right / Action button: Add Photo */}
        <div className="w-full sm:w-auto flex-none shrink-0 flex sm:flex-col items-center justify-end gap-2 pt-1 sm:pt-0">
          <button
            type="button"
            disabled={busy}
            onClick={onUpload}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-black text-white shadow-lg cursor-pointer transition-all transform active:scale-95 disabled:opacity-50 whitespace-nowrap"
            style={{
              background: `linear-gradient(135deg, ${palette.primary}, ${palette.secondary})`,
              boxShadow: `0 6px 20px -4px color-mix(in srgb, ${palette.primary} 45%, transparent)`,
            }}
          >
            <Icon name="camera" style={{ fontSize: 16 }} />
            <span>{isFa ? 'افزودن عکس پیشرفت' : 'Add Photo'}</span>
          </button>

          <div className="text-[10.5px] text-[var(--label-3)] font-bold text-center hidden sm:block">
            {isFa ? `پیشنهادی: ${advice.poseLabel}` : advice.poseLabel}
          </div>
        </div>
      </div>
    </div>
  )
}
