import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function DietRegimenInfoModal({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  const sections = [
    {
      tone: 'emerald',
      icon: 'sparkles',
      tag: 'سقف کالری و چرخش انرژی',
      title: '۱. سقف محدودیت کالری و چرخش کربوهیدرات (Calorie Cycling)',
      formula: 'کالری روز تمرین > کالری روز استراحت',
      desc: 'در برنامه‌ریزی هفتگی، کالری هر روز بر اساس بار تمرینی تنظیم می‌شود. در روزهای تمرین سنگین (مانند پا یا بالاتنه)، سقف کالری و کربوهیدرات برای حمایت از سنتز گلیکوژن بالاتر است و در روزهای استراحت، با کاهش ملایم کالری، اکسیداسیون چربی حفظ می‌شود.',
      chips: ['چرخش کالری تمرینی/استراحت', 'همگام‌سازی مستقیم با کالری‌شمار', 'تغذیه هدفمند عضلات'],
    },
    {
      tone: 'amber',
      icon: 'scale',
      tag: 'درشت‌مغذی‌ها',
      title: '۲. توزیع هدفمند ماکروها بر اساس هدف مربی',
      formula: 'پروتئین (۱.۶ - ۲.۲g/kg) • تعادل چربی‌های مفید • کربوهیدرات زمان‌بندی‌شده',
      desc: 'هر روز برنامه شامل اهداف تفکیک‌شده پروتئین، کربوهیدرات و چربی است. با تغییر سقف کالری، نسبت‌های مغذی متناسب با هدف هایپرتروفی یا کات بازتنظیم می‌شوند.',
      chips: ['ثبات تعادل مثبت نیتروژن', 'سوخت‌رسانی پیرامون تمرین (Peri-workout)', 'حفظ بازده هورمونی'],
    },
    {
      tone: 'blue',
      icon: 'clipboard',
      tag: 'وعده‌بندی و دفترچه',
      title: '۳. انتقال وعده‌ها به کالری‌شمار روزانه با یک لمس',
      formula: 'برنامه غذایی هفتگی ➔ لاگ روزانه کالری‌شمار',
      desc: 'غذاها و مقادیر تعیین‌شده در ۴ وعده (صبحانه، ناهار، شام، میان‌وعده) را می‌توانید مستقیماً به عنوان غذای مصرف‌شده امروز در کالری‌شمار ذخیره کنید، بدون نیاز به ثبت دستی تکراری.',
      chips: ['ثبت خودکار ۴ وعده', 'محاسبه دقیق ماکروهای وعده', 'پیشگیری از فراموشی ثبت'],
    },
    {
      tone: 'purple',
      icon: 'clock',
      tag: 'ریتم زیستی و سوخت‌وساز',
      title: '۴. زمان‌بندی وعده‌ها و پاسخ به انسولین',
      formula: 'صبحانه ۲۵٪ • ناهار ۳۵٪ • شام ۲۵٪ • میان‌وعده ۱۵٪',
      desc: 'توزیع انرژی در ۴ زمان مشخص مانع از افت قند خون یا ذخیره چربی ناشی از وعده‌های سنگین دیروقت می‌شود.',
      chips: ['پیشگیری از پرخوری شبانه', 'توزیع یکنواخت پروتئین', 'حفظ هورمون رشد'],
    },
  ]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: 'rtl' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="w-full max-w-lg bg-[var(--surface)] rounded-t-[32px] p-6 max-h-[90vh] overflow-y-auto border-t border-black/10 dark:border-white/10 shadow-2xl flex flex-col"
        >
          {/* Top Sheet Drag Handle */}
          <div
            className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4 flex-shrink-0 cursor-pointer"
            onClick={onClose}
          />

          {/* Header Area */}
          <div className="flex items-start justify-between pb-4 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <div className="flex items-center gap-3">
              <CardIcon name="clipboard" tone="emerald" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-black border border-emerald-500/20">
                    سیستم سلامت بیوپاد
                  </span>
                  <span className="text-[11px] text-[var(--label-3)] font-mono font-bold">رژیم تخصصی</span>
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 leading-tight">
                  راهنمای علمی رژیم هفتگی و سقف کالری
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer"
              aria-label="بستن"
            >
              <Icon name="xmark" style={{ fontSize: 13 }} />
            </button>
          </div>

          {/* Content Scrollable List */}
          <div className="space-y-4 my-5 flex-1">
            {sections.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                    {sec.tag}
                  </span>
                  <span className="text-[10px] font-mono text-[var(--label-3)]">
                    بخش {idx + 1}
                  </span>
                </div>

                <h4 className="text-xs font-black text-[var(--label)] m-0 leading-snug">
                  {sec.title}
                </h4>

                <div className="p-2 rounded-xl bg-black/5 dark:bg-white/5 font-mono text-[11px] font-bold text-emerald-600 dark:text-emerald-400 text-center">
                  {sec.formula}
                </div>

                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">
                  {sec.desc}
                </p>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {sec.chips.map((chip, cIdx) => (
                    <span
                      key={cIdx}
                      className="text-[10px] px-2 py-0.5 rounded-lg bg-[var(--surface-1)] text-[var(--label-3)] font-medium border border-black/5 dark:border-white/5"
                    >
                      ✓ {chip}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer Action */}
          <div className="pt-3 border-t border-black/5 dark:border-white/5 flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs transition-colors cursor-pointer shadow-md shadow-emerald-500/20"
            >
              متوجه شدم
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
