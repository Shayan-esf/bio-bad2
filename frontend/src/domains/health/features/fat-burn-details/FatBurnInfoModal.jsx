import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export default function FatBurnInfoModal({ isOpen, onClose }) {
  const isFa = baseLang(getLang()) === 'fa'
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 p-5 shadow-2xl text-start max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center">
              <Icon name="info" size={16} />
            </span>
            <h3 className="text-sm font-bold text-slate-900 dark:text-white m-0">
              {isFa ? 'راهنمای بالینی زون‌های تمرینی و استقامت هوازی' : 'Zone 2 & Aerobic Base Clinical Guide'}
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

        <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed mb-4">
          <p>
            {isFa
              ? 'تمرین در زون ۲ (بازه ۶۰٪ تا ۷۰٪ ضربان قلب ذخیره یا Karvonen HRR) آستانه بهینه ساخت پایه هوازی و تکثیر میتوکندری‌ها در فیبرهای عضلانی است.'
              : 'Zone 2 training (60-70% Heart Rate Reserve) is the scientific benchmark for mitochondrial biogenesis and cardiovascular base development.'}
          </p>

          <div className="p-3 rounded-2xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200/50 text-emerald-900 dark:text-emerald-200">
            <strong>{isFa ? 'استاندارد فیزیولوژیک زون ۲:' : 'Zone 2 Physiological Standard:'}</strong>{' '}
            {isFa
              ? 'شدتی از فعالیت که در آن جریان تنفس منظم بوده، توانایی صحبت بدون نفس‌نفس وجود دارد و سلول‌ها بدون انباشت اسید لاکتات، حداکثر اکسیداسیون چربی را برای تولید انرژی به کار می‌گیرند.'
              : 'An exertion level where breathing is controlled (the talk test passes), lactate remains low, and mitochondrial oxidative capacity is maximized.'}
          </div>

          <div className="p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/30 border border-teal-200/50 text-teal-900 dark:text-teal-200">
            <strong>{isFa ? 'هدف‌گذاری هفتگی (WHO / ACSM):' : 'Weekly Guideline:'}</strong>{' '}
            {isFa
              ? 'سازمان بهداشت جهانی ثبت حداقل ۱۵۰ تا ۲۵۰ دقیقه فعالیت در محدوده زون ۲ در طول هفته را برای سلامت عروق، مدیریت انسولین و پایداری قلبی توصیه می‌کند.'
              : 'Health organizations recommend 150-250 minutes weekly in Zone 2 for cardiovascular longevity, insulin sensitivity, and endurance.'}
          </div>

          <div className="p-3 rounded-2xl bg-slate-100 dark:bg-slate-800/60 border border-slate-200/60 text-slate-600 dark:text-slate-400 text-[11px]">
            <strong>{isFa ? 'شفافیت علمی سنجش:' : 'Scientific Note:'}</strong>{' '}
            {isFa
              ? 'ساعت‌های هوشمند با حسگر نوری (PPG) ضربان قلب شما را در زون‌های تمرینی پایش می‌کنند. سنجش گرم دقیق سوخت چربی نیازمند آزمایش اسپیرومتری و ماسک تبادل گازی (RER) در آزمایشگاه ورزشی است.'
              : 'Smartwatches track heart rate zones via PPG sensors. Exact gram-level substrate oxidation requires laboratory gas exchange calorimetry.'}
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full py-2.5 rounded-2xl bg-slate-900 dark:bg-white text-white dark:text-slate-900 font-bold text-xs hover:opacity-90 cursor-pointer shadow-xs"
        >
          {isFa ? 'متوجه شدم' : 'Understood'}
        </button>
      </div>
    </div>
  )
}
