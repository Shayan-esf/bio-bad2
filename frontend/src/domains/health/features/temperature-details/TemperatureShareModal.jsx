import { useState } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import ThermalCapsule3dSvg from '../../components/ThermalCapsule3dSvg.jsx'

export default function TemperatureShareModal({
  isOpen,
  onClose,
  deltaCelsius = 0.2,
  baselineCelsius = 36.6,
  statusLabel = 'پایدار در محدوده همیشگی',
  nightAvg = 0.28,
  dayAvg = -0.05
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const currentTemp = baselineCelsius != null && deltaCelsius != null ? Number((baselineCelsius + deltaCelsius).toFixed(1)) : null
  const formattedDelta = value => value == null ? '—' : `${value > 0 ? '+' : ''}${toPersianDigits(value.toFixed(2))} °C`

  const shareText = `🌡️ کارنامه پایش دمای پوست (Wrist Skin Temp) در BioPad:
📅 تاریخ: ${dateFormatted}
🔥 انحراف نسبت به پایه: ${formattedDelta(deltaCelsius)} (${statusLabel})
🌙 دمای برآورد خواب: ${currentTemp == null ? '—' : toPersianDigits(currentTemp)} °C (پایه: ${baselineCelsius == null ? '—' : toPersianDigits(baselineCelsius)} °C)
🛌 میانگین انحراف خواب شب: ${formattedDelta(nightAvg)}
☀️ میانگین انحراف بیداری: ${formattedDelta(dayAvg)}
🧬 پایش ریکاوری و ریتم زیستی • بیوپاد`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-2xl overflow-hidden text-start">
        {/* Header */}
        <div className="p-4 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Icon name="share" size={16} />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white m-0">
              {isFa ? 'اشتراک‌گذاری گزارش دما' : 'Share Temperature Report'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 flex items-center justify-center transition-colors cursor-pointer"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Preview Card */}
        <div className="p-4">
          <div className="p-4 rounded-2xl bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-500/20 text-center relative overflow-hidden mb-4">
            <div className="flex justify-center mb-2">
              <ThermalCapsule3dSvg delta={deltaCelsius} tempCelsius={currentTemp} size={70} />
            </div>
            <div className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
              {formattedDelta(deltaCelsius)}
            </div>
            <div className="text-xs font-bold text-amber-600 dark:text-amber-400 mt-0.5">
              {statusLabel}
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {isFa ? `پایه فیزیولوژیک خواب: ${baselineCelsius == null ? '—' : toPersianDigits(baselineCelsius)}°C` : `Circadian Baseline: ${baselineCelsius ?? '—'}°C`}
            </div>
          </div>

          <div className="space-y-2 text-xs font-semibold text-slate-600 dark:text-slate-300 mb-4">
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <span>{isFa ? 'میانگین انحراف شبانه' : 'Nightly Mean Delta'}</span>
              <span className="font-bold text-slate-900 dark:text-white font-mono">
                {formattedDelta(nightAvg)}
              </span>
            </div>
            <div className="flex items-center justify-between p-2 rounded-xl bg-slate-50 dark:bg-slate-800/60">
              <span>{isFa ? 'میانگین انحراف روزانه' : 'Daytime Mean Delta'}</span>
              <span className="font-bold text-slate-900 dark:text-white font-mono">
                {formattedDelta(dayAvg)}
              </span>
            </div>
          </div>

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            className={`w-full py-3 rounded-2xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.98] ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:opacity-90'
            }`}
          >
            <Icon name={copied ? 'check' : 'copy'} size={15} />
            <span>{copied ? (isFa ? 'متن گزارش کپی شد!' : 'Report Copied!') : (isFa ? 'کپی متن گزارش برای مربی / پزشک' : 'Copy Report Summary')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
