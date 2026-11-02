import { useState } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import OxygenDroplet3dSvg from '../../components/OxygenDroplet3dSvg.jsx'

export default function OxygenShareModal({
  isOpen,
  onClose,
  spo2 = 98,
  minNightSpo2 = 94,
  minSpo2,
  statusLabel = 'اشباع بهینه و عالی',
  avgToday = 96,
  avgSpo2,
  durationUnder90 = 6,
  dropsCount = 1,
  onCopySuccess
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  const effectiveMinNight = minSpo2 ?? minNightSpo2
  const effectiveAvg = avgSpo2 ?? avgToday

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`

  const shareText = `کارنامه پایش اکسیژن خون (SpO2) در BioPad:
تاریخ: ${dateFormatted}
درصد اشباع اکسیژن: ${toPersianDigits(spo2)}٪ (${statusLabel})
کمینه شبانه حین خواب: ${toPersianDigits(effectiveMinNight)}٪
میانگین کل روز: ${toPersianDigits(effectiveAvg)}٪
مدت افت زیر ۹۰٪: ${toPersianDigits(durationUnder90)} دقیقه (${toPersianDigits(dropsCount)} بار)
پایش تنفس و سلامت زیستی • بیوپاد`

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      if (onCopySuccess) onCopySuccess()
      setTimeout(() => setCopied(false), 2500)
    } catch {
      // Fallback
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-2xl overflow-hidden text-start">
        {/* Header */}
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Icon name="share" size={16} />
            </div>
            <h3 className="text-[14px] font-black text-[var(--label)] m-0">
              {isFa ? 'اشتراک‌گذاری گزارش اکسیژن' : 'Share SpO2 Report'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Card Preview */}
        <div className="p-4">
          <div className="p-4 rounded-2xl bg-gradient-to-br from-cyan-500/10 via-sky-500/5 to-blue-500/10 border border-cyan-500/20 text-start space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] text-cyan-700 dark:text-cyan-300 font-bold">
                  {dateFormatted}
                </span>
                <h4 className="text-[15px] font-black text-[var(--label)] m-0">
                  {isFa ? 'کارنامه اشباع اکسیژن' : 'Oxygen Saturation Card'}
                </h4>
              </div>
              <OxygenDroplet3dSvg spo2={spo2} size={40} />
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-[32px] font-black text-[var(--label)] font-mono leading-none">
                {toPersianDigits(spo2)}٪
              </span>
              <span className="text-[12px] font-bold text-cyan-600 dark:text-cyan-400">
                {statusLabel}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-cyan-500/20 text-[11px]">
              <div>
                <span className="text-[var(--label-2)] block">{isFa ? 'کمینه شبانه:' : 'Night Min:'}</span>
                <span className="font-bold text-[var(--label)] font-mono">{toPersianDigits(minNightSpo2)}٪</span>
              </div>
              <div>
                <span className="text-[var(--label-2)] block">{isFa ? 'افت زیر ۹۰٪:' : 'Under 90%:'}</span>
                <span className="font-bold text-rose-600 dark:text-rose-400 font-mono">{toPersianDigits(durationUnder90)} دقیقه</span>
              </div>
            </div>
          </div>

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            className="w-full mt-4 py-2.5 px-4 rounded-2xl bg-cyan-600 hover:bg-cyan-500 text-white font-bold text-[13px] flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md active:scale-98"
          >
            <Icon name={copied ? 'check' : 'copy'} size={16} />
            <span>{copied ? (isFa ? 'کپی شد!' : 'Copied!') : (isFa ? 'کپی متن گزارش' : 'Copy Text')}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
