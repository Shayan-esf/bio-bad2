import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { OXYGEN_STATUSES } from '../../lib/oxygen/oxygen-helper.js'

export default function OxygenInfoModal({ isOpen, onClose }) {
  const isFa = baseLang(getLang()) === 'fa'

  if (!isOpen) return null

  const ranges = [
    {
      status: OXYGEN_STATUSES.optimal,
      rangeText: '۹۷٪ تا ۱۰۰٪',
      rangeTextEn: '97% - 100%',
      descFa: 'سطح اکسیژن در ایده‌آل‌ترین وضعیت ممکن است. تهویه آلوئولار کامل و بافت‌های ماهیچه‌ای از بالاترین ظرفیت اکسیداسیون بهره‌مند هستند.',
      descEn: 'Optimal blood oxygenation with peak mitochondrial respiration.'
    },
    {
      status: OXYGEN_STATUSES.normal,
      rangeText: '۹۵٪ تا ۹۶٪',
      rangeTextEn: '95% - 96%',
      descFa: 'محدوده کاملاً طبیعی و استاندارد برای اکثر افراد بالغ سالم در حالت استراحت و فعالیت‌های روزمره.',
      descEn: 'Clinically standard saturation for healthy adults at rest.'
    },
    {
      status: OXYGEN_STATUSES.attention,
      rangeText: '۹۰٪ تا ۹۴٪',
      rangeTextEn: '90% - 94%',
      descFa: 'کاهش نسبی اشباع اکسیژن. ممکن است ناشی از گرفتگی بینی، هوای بسته اتاق خواب، انقباض عروقی دست یا شل بودن بند ساعت باشد.',
      descEn: 'Mild desaturation; verify room ventilation and sensor fit.'
    },
    {
      status: OXYGEN_STATUSES.low,
      rangeText: 'کمتر از ۹۰٪',
      rangeTextEn: 'Below 90%',
      descFa: 'آستانه هشدار هیپوکسی (کم‌اکسیژنی). افت‌های مکرر زیر ۹۰٪ حین خواب نشانه احتمالی آپنه تنفسی یا اختلالات مجاری تنفسی است.',
      descEn: 'Hypoxemia threshold requiring clinical attention if persistent.'
    }
  ]

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="w-full max-w-md rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-2xl overflow-hidden text-start max-h-[85vh] flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-[var(--border)] flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
              <Icon name="info" size={16} />
            </div>
            <h3 className="text-[14px] font-black text-[var(--label)] m-0">
              {isFa ? 'راهنمای بالینی اشباع اکسیژن خون (SpO2)' : 'SpO2 Clinical Reference Guide'}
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

        {/* Content list */}
        <div className="p-4 space-y-3 overflow-y-auto">
          {ranges.map((r, i) => (
            <div
              key={i}
              className="p-3 rounded-2xl border border-slate-200/70 dark:border-white/10 bg-[var(--surface-2)] space-y-1.5"
            >
              <div className="flex items-center justify-between">
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${r.status.badgeBg}`}
                >
                  {isFa ? r.status.labelFa : r.status.labelEn}
                </span>
                <span className="text-[12px] font-bold text-[var(--label)] font-mono">
                  {isFa ? r.rangeText : r.rangeTextEn}
                </span>
              </div>
              <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">
                {isFa ? r.descFa : r.descEn}
              </p>
            </div>
          ))}

          <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-900 dark:text-amber-200 leading-relaxed">
            <strong className="font-bold">{isFa ? 'نکته پزشکی: ' : 'Medical Note: '}</strong>
            {isFa
              ? 'سنسورهای نوری ساعت‌های هوشمند برای پایش عمومی سلامت و آگاهی زیستی طراحی شده‌اند و جایگزین تشخیص قطعی پزشکی نیستند.'
              : 'Consumer wearable optical sensors are designed for general wellness tracking and do not constitute a medical diagnosis.'}
          </div>
        </div>
      </div>
    </div>
  )
}
