import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import HeartCardHeader from './HeartCardHeader.jsx'

export default function HeartBreathingAssistantCard({
  avgBpm = 76,
  restingBpm = 64,
  hasData = true,
  onAssistantClick
}) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  const handleOpenChat = () => {
    if (onAssistantClick) {
      onAssistantClick()
      return
    }
    nav('/assistant')
  }

  return (
    <section className="p-4 sm:p-5 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs text-start relative overflow-hidden">
      {/* Subtle atmospheric corner glow */}
      <div
        className="pointer-events-none absolute -top-12 -start-12 w-40 h-40 rounded-full bg-rose-500/10 dark:bg-rose-500/15 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative z-10">
        <HeartCardHeader
          icon="sparkles"
          tone="rose"
          title={isFa ? 'تحلیل ضربان قلب و ریکاوری هوشمند' : 'AI Cardio & Recovery Coach'}
          className="mb-3"
          action={
            <button
              type="button"
              onClick={handleOpenChat}
              className="min-h-[34px] px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-[11.5px] font-bold transition-all active:scale-95 cursor-pointer inline-flex items-center gap-1.5 shadow-xs whitespace-nowrap"
            >
              <Icon name="chat" size={13} />
              <span>{isFa ? 'گفت‌وگو' : 'Chat'}</span>
            </button>
          }
        />

        <p className="text-[13px] leading-relaxed text-slate-600 dark:text-slate-300 m-0 mb-3.5">
          {!hasData
            ? (isFa
                ? 'برای تحلیل هوشمند بار قلبی، ریتم استراحت و ریکاوری، نیاز به ثبت داده‌های ضربان قلب است.'
                : 'Record heart rate telemetry to generate AI cardio coaching & recovery insights.')
            : (isFa
                ? 'ضربان قلبت در بیشتر طول روز نزدیک به محدوده بهینه بوده و نوسان‌های رخ‌داده با تمرین و استرس مقطعی سازگار است. تنفس ریتمیک به بازگشت سریع‌تر به بیس‌لاین کمک می‌کند.'
                : 'Your heart rate remained stable throughout the day. Short elevations correlate with physical training and temporary sympathetic arousal.')}
        </p>

        {/* Clean metric chips */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11.5px] font-bold bg-rose-50 dark:bg-rose-500/12 text-rose-700 dark:text-rose-300 border border-rose-200/70 dark:border-rose-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            <span>
              {!hasData || avgBpm == null
                ? (isFa ? 'میانگین روز: --' : 'Avg: --')
                : (isFa ? `میانگین روز: ${toPersianDigits(avgBpm)} BPM` : `Avg: ${avgBpm} BPM`)}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11.5px] font-bold bg-purple-50 dark:bg-purple-500/12 text-purple-700 dark:text-purple-300 border border-purple-200/70 dark:border-purple-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
            <span>
              {!hasData || restingBpm == null
                ? (isFa ? 'استراحت پایه: --' : 'Resting: --')
                : (isFa ? `استراحت پایه: ${toPersianDigits(restingBpm)} BPM` : `Resting: ${restingBpm} BPM`)}
            </span>
          </span>
        </div>
      </div>
    </section>
  )
}
