import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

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
    <div className="p-4 rounded-3xl bg-gradient-to-br from-rose-500/10 via-purple-500/8 to-transparent border border-rose-500/20 shadow-xs text-start relative overflow-hidden">
      <div className="flex items-center justify-between mb-2.5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-rose-500/20 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Icon name="sparkles" size={16} />
          </div>
          <div>
            <h4 className="text-[13px] font-black text-[var(--label)] m-0">
              {isFa ? 'تحلیل ضربان قلب و ریکاوری هوشمند' : 'AI Cardio & Recovery Coach'}
            </h4>
            <div className="text-[10.5px] text-[var(--label-2)]">
              {isFa ? 'ارزیابی بار قلبی، انطباق تمرینی و استرس زیستی' : 'Physiological workload & stress evaluation'}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleOpenChat}
          className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition-all active:scale-95 cursor-pointer flex items-center gap-1 shadow-xs"
        >
          <Icon name="chat" size={13} />
          <span>{isFa ? 'گفت‌وگو' : 'Chat'}</span>
        </button>
      </div>

      <div className="text-[12px] leading-relaxed text-[var(--label)] mb-3">
        {!hasData
          ? (isFa
              ? 'برای تحلیل هوشمند بار قلبی، ریتم استراحت و ریکاوری، نیاز به ثبت داده‌های ضربان قلب است.'
              : 'Record heart rate telemetry to generate AI cardio coaching & recovery insights.')
          : (isFa
              ? 'ضربان قلبت در بیشتر طول روز نزدیک به محدوده بهینه بوده و نوسان‌های رخ‌داده با تمرین و استرس مقطعی سازگار است. تنفس ریتمیک به بازگشت سریع‌تر به بیس‌لاین کمک می‌کند.'
              : 'Your heart rate remained stable throughout the day. Short elevations correlate with physical training and temporary sympathetic arousal.')}
      </div>

      {/* Metric chips */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20">
          {!hasData || avgBpm == null
            ? (isFa ? 'میانگین روز: --' : 'Avg: --')
            : (isFa ? `میانگین روز: ${toPersianDigits(avgBpm)} BPM` : `Avg: ${avgBpm} BPM`)}
        </span>
        <span className="px-2.5 py-1 rounded-xl text-[11px] font-bold bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/20">
          {!hasData || restingBpm == null
            ? (isFa ? 'استراحت پایه: --' : 'Resting: --')
            : (isFa ? `استراحت پایه: ${toPersianDigits(restingBpm)} BPM` : `Resting: ${restingBpm} BPM`)}
        </span>
      </div>
    </div>
  )
}
