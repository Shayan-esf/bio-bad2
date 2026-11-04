import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

/**
 * Replicates Flutter's StressBreathingAssistantCard with topic: bloodOxygen
 * Features ambient glow blobs, AI sparkle header, glassmorphic message panel with
 * RTL speech bubble corner, and cyan/sky metric tags.
 */
export default function OxygenAssistantCard({
  avgSpo2 = 93,
  minSpo2 = 86,
  insight = null,
  hasData = true,
}) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  const messageTitle = !hasData
    ? (isFa ? 'نیاز به ثبت داده اکسیژن' : 'Oxygen Data Required')
    : (isFa ? 'اکسیژن خونت در محدوده خوبه' : 'Blood oxygen in healthy range')

  const messageBody = !hasData
    ? (isFa
        ? 'برای تحلیل هوشمند اشباع اکسیژن و پایش تهویه تنفسی، نیاز به ثبت داده‌های مداوم پایشگر است.'
        : 'Continuous monitoring is required to generate blood oxygen and respiration insights.')
    : insight || (isFa
    ? 'اکسیژن خونت بیشتر روز در محدوده مناسب بوده؛ افت کوتاه صبح دوباره به سطح قبلی برگشته.'
    : 'Oxygen saturation tracked optimal baselines; brief morning dip recovered promptly.')

  const handleOpenAssistant = () => {
    nav('/assistant', {
      state: {
        initialPrompt: isFa
          ? 'تحلیل اکسیژن خون امروز را بررسی کن.'
          : 'Analyze my blood oxygen saturation and sleep respiratory trends.'
      }
    })
  }

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 relative overflow-hidden text-start">
      {/* 1. Ambient Glow Spots (matching Flutter's _StressAiGlow) */}
      <div className="absolute -top-8 -right-8 w-36 h-32 bg-[#EEE9FF] dark:bg-purple-950/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -top-8 -left-2 w-32 h-32 bg-[#FFF5E5] dark:bg-amber-950/20 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -top-8 left-1/2 -translate-x-1/2 w-32 h-32 bg-[#FFE7EF] dark:bg-rose-950/20 rounded-full blur-2xl pointer-events-none" />

      {/* 2. AI Card Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/80 dark:bg-slate-800/80 border border-slate-200/60 dark:border-white/10 flex items-center justify-center shadow-xs shrink-0">
            <Icon name="sparkles" size={18} className="text-amber-500" />
          </div>
          <div>
            <h4 className="text-[14px] font-bold text-[#0A090A] dark:text-white m-0 leading-tight">
              {isFa ? 'تحلیل اکسیژن خون' : 'Blood Oxygen Analysis'}
            </h4>
            <span className="text-[10px] text-[#777677] dark:text-slate-400 block mt-0.5">
              {isFa ? 'دستیار زیست‌سنجی' : 'Biometric Assistant'}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenAssistant}
          className="w-10 h-10 rounded-2xl bg-white/80 dark:bg-slate-800/80 hover:bg-white dark:hover:bg-slate-700 text-[#0A090A] dark:text-white border border-slate-200/60 dark:border-white/10 flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-xs"
          title={isFa ? 'باز کردن تحلیل اکسیژن خون' : 'Open Blood Oxygen Analysis'}
        >
          <Icon name="messageSquare" size={17} className="opacity-80" />
        </button>
      </div>

      {/* 3. Assistant Message Glass Panel (matching AssistantMessageGlassPanel) */}
      <div className="relative z-10 rounded-2xl rounded-tr-none bg-white/70 dark:bg-slate-800/60 backdrop-blur-md border border-white/90 dark:border-white/10 p-3.5 shadow-xs">
        <h5 className="text-[12px] font-semibold text-[#0A090A] dark:text-white m-0 leading-snug">
          {messageTitle}
        </h5>
        <p className="text-[10px] text-[#777677] dark:text-slate-300 leading-[1.6] m-0 mt-1">
          {messageBody}
        </p>

        {/* Metric Badges */}
        <div className="flex items-center gap-2 flex-wrap mt-3">
          <div className="px-2.5 py-1 rounded-xl bg-[#EDF8FF] dark:bg-sky-950/40 text-[#1976B5] dark:text-sky-300 text-[10.5px] font-bold flex items-center gap-1.5 border border-sky-200/40 dark:border-sky-800/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#41B0F1] shrink-0" />
            <span>{isFa ? 'میانگین:' : 'Average:'}</span>
            <span className="font-mono">{!hasData || avgSpo2 == null ? '--' : `${toPersianDigits(avgSpo2)}٪`}</span>
          </div>

          <div className="px-2.5 py-1 rounded-xl bg-[#EDF8FF] dark:bg-sky-950/40 text-[#1976B5] dark:text-sky-300 text-[10.5px] font-bold flex items-center gap-1.5 border border-sky-200/40 dark:border-sky-800/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#41B0F1] shrink-0" />
            <span>{isFa ? 'کمینه:' : 'Minimum:'}</span>
            <span className="font-mono">{!hasData || minSpo2 == null ? '--' : `${toPersianDigits(minSpo2)}٪`}</span>
          </div>
        </div>
      </div>
    </div>
  )
}
