import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { TEMPERATURE_STATUSES } from '../../lib/temperature/temperature-helper.js'

export default function TemperatureInfoModal({ isOpen, onClose }) {
  const isFa = baseLang(getLang()) === 'fa'

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-2xl overflow-hidden max-h-[85vh] flex flex-col text-start">
        {/* Header */}
        <div className="p-4 border-b border-slate-200/60 dark:border-white/10 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Icon name="info" size={16} />
            </div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white m-0">
              {isFa ? 'راهنمای بالینی و محدودیت‌های حسگر' : 'Clinical Guide & Sensor Limits'}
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

        {/* Content */}
        <div className="p-4 overflow-y-auto space-y-4 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          {/* Important Medical Disclaimer */}
          <div className="p-3 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60 dark:border-amber-500/20 text-amber-800 dark:text-amber-300">
            <div className="font-bold flex items-center gap-1.5 mb-1">
              <Icon name="alertTriangle" size={14} />
              <span>{isFa ? 'نکته مهم: تفاوت دمای مچ دست با دمای دهانی' : 'Wrist Skin vs Oral Core Temp'}</span>
            </div>
            <p className="text-[11px] leading-relaxed">
              {isFa
                ? 'سنسورهای ساعت هوشمند دمای پوست مچ دست را پایش می‌کنند که وابسته به جریان خون مویرگی محیطی است و دماسنج پزشکی نیست. تغییرات ثبت‌شده برای ارزیابی ریکاوری، ریتم شبانه‌روزی و بار تمرینی طراحی شده‌اند.'
                : 'Smartwatch sensors track peripheral wrist skin temperature, which reflects microvascular blood flow rather than oral core body temperature.'}
            </p>
          </div>

          {/* Health Connect Limitations */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-1.5">
              {isFa ? 'محدودیت‌های گوگل Health Connect و ساعت‌ها' : 'Health Connect & Wearable Limitations'}
            </h4>
            <p className="text-slate-500 dark:text-slate-400 text-[11px] leading-relaxed">
              {isFa
                ? 'پلتفرم Health Connect اندروید و حسگرهای مچ دست، داده‌های دمای پوست را معمولاً فقط در حین خواب شبانه (حداقل ۴ ساعت خواب پیوسته) محاسبه و همگام می‌کنند. به همین دلیل در طول روز داده‌های پیوسته زنده توسط خود ساعت ارسال نمی‌شود و برآورد ریتم شبانه‌روزی فعال می‌گردد.'
                : 'Health Connect primarily records skin temperature deviation during sleep (4+ hours needed). Continuous daytime wrist temperature is rarely emitted by wearables to conserve power and avoid thermal noise.'}
            </p>
          </div>

          {/* Zones */}
          <div>
            <h4 className="text-xs font-bold text-slate-900 dark:text-white mb-2">
              {isFa ? 'دسته‌بندی انحراف دما (Delta Ranges)' : 'Temperature Deviation Ranges'}
            </h4>
            <div className="space-y-2">
              {Object.values(TEMPERATURE_STATUSES).map(s => (
                <div key={s.id} className="p-2.5 rounded-xl border border-slate-200/60 dark:border-white/5 bg-slate-50/50 dark:bg-slate-800/40">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-bold text-slate-800 dark:text-slate-200">{isFa ? s.labelFa : s.labelEn}</span>
                    <span className="px-2 py-0.5 rounded-md text-[10px] font-bold" style={{ backgroundColor: s.bg, color: s.color }}>
                      {s.id === 'stable' ? '[-0.4, +0.4] °C' : s.id === 'elevated' ? '> +0.4 °C' : s.id === 'high_fever' ? '> +1.0 °C' : '< -0.4 °C'}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400">
                    {isFa ? s.insightFa : s.insightEn}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
