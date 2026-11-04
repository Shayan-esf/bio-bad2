import { useNavigate } from 'react-router-dom'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function TemperatureAssistantCard({
  deltaCelsius = 0.2,
  nightAvg = 0.28,
  insight = null,
  hasData = true,
}) {
  const nav = useNavigate()
  const isFa = baseLang(getLang()) === 'fa'

  const messageTitle = !hasData
    ? (isFa ? 'نیاز به ثبت داده دمای پوست' : 'Temperature Telemetry Required')
    : deltaCelsius > 0.4
    ? (isFa ? 'دمای پوستت کمی بالاتر از معمول است' : 'Skin temperature slightly elevated')
    : (isFa ? 'دمای پوستت در بازه بهینه پایش شد' : 'Skin temperature optimal')

  const messageBody = !hasData
    ? (isFa
        ? 'برای تحلیل هوشمند تعادل حرارتی، دفع گرما در خواب عمیق و ریکاوری، نیاز به ثبت داده‌های شبانه دمای پوست است.'
        : 'Record nightly skin temperature to generate AI thermal balance and recovery insights.')
    : insight || (deltaCelsius > 0.4
    ? (isFa
        ? 'دمای پوستت دیشب کمی بالاتر از محدوده همیشگی‌ات بوده. این تغییر کوچک بوده و همراه با فعالیت بدنی یا خستگی عضلانی ثبت شده است.'
        : 'Wrist skin temperature was slightly above baseline last night, correlating with training fatigue.')
    : (isFa
        ? 'سیستم دفع حرارت فیزیولوژیک در خواب عمیق عملکرد پایداری داشته و نشانه‌ای از فشار التهابی دیده نمی‌شود.'
        : 'Physiological cooling and deep sleep vasodilation functioned stably with no signs of systemic strain.'))

  const handleOpenAssistant = () => {
    nav('/assistant', {
      state: {
        initialPrompt: isFa
          ? `دمای پوستم دیشب ${deltaCelsius > 0 ? '+' : ''}${deltaCelsius} درجه نسبت به خط پایه تغییر داشته. آیا نیاز به تنظیم بار تمرین یا ریکاوری دارم؟`
          : `My wrist skin temp was ${deltaCelsius > 0 ? '+' : ''}${deltaCelsius}°C vs baseline. How should I adjust my training recovery?`
      }
    })
  }

  return (
    <div className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/70 dark:border-white/10 shadow-xs p-4 relative overflow-hidden text-start">
      {/* 1. Ambient Glow Spots */}
      <div className="absolute -top-8 -right-8 w-36 h-32 bg-amber-100/30 dark:bg-amber-950/20 rounded-full pointer-events-none" />
      <div className="absolute -top-8 -left-2 w-32 h-32 bg-orange-100/20 dark:bg-orange-950/20 rounded-full pointer-events-none" />

      {/* 2. AI Card Header */}
      <div className="relative z-10 flex items-center justify-between gap-2 mb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-2xl bg-white/90 dark:bg-slate-800/90 border border-slate-200/60 dark:border-white/10 flex items-center justify-center text-amber-500 shadow-xs shrink-0">
            <span className="text-base">✨</span>
          </div>
          <div>
            <h4 className="text-sm font-bold text-slate-900 dark:text-white m-0 leading-tight">
              {isFa ? 'تحلیل هوشمند دمای پوست' : 'Skin Temperature Analysis'}
            </h4>
            <span className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
              {isFa ? 'پایش ریکاوری و تعادل حرارتی' : 'Circadian recovery & thermal balance'}
            </span>
          </div>
        </div>

        {/* Tag for Delta */}
        <div className="px-2.5 py-1 rounded-full text-[11px] font-black bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200/50">
          {!hasData || deltaCelsius == null ? '-- °C' : `${deltaCelsius > 0 ? '+' : ''}${toPersianDigits(deltaCelsius.toFixed(1))} °C`}
        </div>
      </div>

      {/* 3. AI Bubble Message */}
      <div className="relative z-10 p-3.5 rounded-2xl bg-slate-50/80 dark:bg-slate-800/50 border border-slate-200/60 dark:border-white/5 mb-3">
        <div className="text-xs font-bold text-slate-800 dark:text-slate-100 mb-1">
          {messageTitle}
        </div>
        <div className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
          {messageBody}
        </div>
      </div>

      {/* 4. Action Button */}
      <button
        type="button"
        onClick={handleOpenAssistant}
        className="w-full py-2.5 px-3 rounded-2xl bg-slate-900 hover:bg-slate-800 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-900 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-xs active:scale-[0.99]"
      >
        <span>{isFa ? 'گفت‌وگو با مربی هوشمند درباره ریکاوری' : 'Ask AI Coach about Thermal Recovery'}</span>
        <Icon name="arrowLeft" size={13} className="rtl:rotate-0 ltr:rotate-180" />
      </button>
    </div>
  )
}
