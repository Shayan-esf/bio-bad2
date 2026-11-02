import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { copyText } from '@app/lib/clipboard.js'
import Icon from '@shared/ui/Icon.jsx'

export default function FatBurnShareModal({ isOpen, onClose, data, onCopySuccess }) {
  const isFa = baseLang(getLang()) === 'fa'
  const [copied, setCopied] = useState(false)

  if (!isOpen || !data) return null

  const z2Mins = data.fatBurnMinutes || 0
  const aerobicCalories = data.totalFatCalories || Math.round(z2Mins * 5.2)

  const summaryText = isFa
    ? `🔥 گزارش زون ۲ و استقامت هوازی بیوپاد (${data.date})
• زمان در زون ۲ هوازی: ${toPersianDigits(z2Mins)} دقیقه
• محدوده ضربان بهینه: ${toPersianDigits(110)} تا ${toPersianDigits(135)} BPM
• کالری فاز هوازی: ${toPersianDigits(aerobicCalories)} kcal
• نمره پایداری هوازی: ${toPersianDigits(data.qualityScore || 85)}/۱۰۰
• ثبت‌شده با سنسور ضربان قلب Health Connect`
    : `🔥 BioPad Zone 2 Aerobic Base Report (${data.date})
• Time in Zone 2: ${z2Mins} min
• Target Heart Rate: 110 - 135 BPM
• Aerobic Energy: ${aerobicCalories} kcal
• Aerobic Stability Score: ${data.qualityScore || 85}/100
• Monitored via Health Connect Heart Rate`

  const handleCopy = async () => {
    await copyText(summaryText)
    setCopied(true)
    if (onCopySuccess) onCopySuccess()
    setTimeout(() => {
      setCopied(false)
      onClose()
    }, 1200)
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 shadow-2xl text-start">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center">
              <Icon name="share" size={16} />
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white m-0">
              {isFa ? 'اشتراک‌گذاری گزارش زون ۲' : 'Share Zone 2 Report'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 flex items-center justify-center cursor-pointer"
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/60 dark:border-white/5 font-mono text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed mb-4">
          {summaryText}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            className="flex-1 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs active:scale-98"
          >
            <Icon name={copied ? 'check' : 'copy'} size={14} />
            <span>{copied ? (isFa ? 'کپی شد!' : 'Copied!') : (isFa ? 'کپی متن گزارش' : 'Copy Text')}</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-bold text-xs hover:bg-slate-200 cursor-pointer"
          >
            {isFa ? 'بستن' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  )
}
