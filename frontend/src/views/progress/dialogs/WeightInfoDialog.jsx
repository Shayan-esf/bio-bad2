import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function WeightInfoDialog({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  const pillars = [
    {
      tone: 'peach',
      icon: 'scale',
      tag: 'میانگین متحرک',
      title: '۱. تکیه بر میانگین هفتگی به جای نوسان روزانه',
      formula: 'میانگین هفتگی = مجموع وزن‌های هفته ÷ تعداد روزهای ثبت',
      desc: 'وزن بدن در طول روز بر اثر آب، سدیم، گلیکوژن و ترانزیت روده بین ۱ تا ۳ کیلوگرم نوسان می‌کند. مقایسه میانگین هفته با هفته تنها معیار واقعی تغییر توده چربی یا عضله است.',
      chips: ['کاهش خطای نوسان آب', 'میانگین متحرک ۷ روزه', 'معیار معتبر چربی‌سوزی'],
    },
    {
      tone: 'emerald',
      icon: 'trendingDown',
      tag: 'نرخ چربی‌سوزی',
      title: '۲. نرخ بهینه کاهش وزن هفتگی',
      formula: 'کاهش استاندارد = ۰.۵ تا ۱.۰ درصد وزن بدن در هفته',
      desc: 'کاهش وزن سریع‌تر از ۱٪ در هفته معمولاً ناشی از تخریب بافت عضلانی و کاهش متابولیسم پایه است. محدوده ۰.۵ تا ۱٪ توده خالص عضلانی را حفظ می‌کند.',
      chips: ['حفظ توده عضلانی', 'جلوگیری از افت تیروئید', 'ماندگاری طولانی‌مدت'],
    },
    {
      tone: 'blue',
      icon: 'clock',
      tag: 'شرایط ثبت',
      title: '۳. شرایط استاندارد توزین روزانه',
      formula: 'صبح ناشتا، پس از تخلیه و پیش از نوشیدن مایعات',
      desc: 'برای داشتن دقیق‌ترین داده، همیشه صبح بلافاصله پس از بیدار شدن و تخلیه مثانه، با لباس یکسان و روی سطح سخت و صاف وزن‌کشی کنید.',
      chips: ['توزین صبح ناشتا', 'سطح سخت و تراز', 'حذف نوسان هضم غذا'],
    },
    {
      tone: 'purple',
      icon: 'target',
      tag: 'رابطه با انرژی',
      title: '۴. رابطه وزن با ذخایر گلیکوژن',
      formula: 'هر گرم گلیکوژن عضلانی با ۳ تا ۴ گرم آب پیوند می‌خورد',
      desc: 'کاهش سریع ۲ تا ۳ کیلوگرم در ابتدای رژیم کم‌کربوهیدرات یا افزایش ناگهانی پس از وعده آزاد (Cheat Meal) نشان‌دهنده آب گلیکوژن است، نه تغییر ناگهانی چربی بدن.',
      chips: ['پیوند آب و گلیکوژن', 'تفسیر نوسانات ناگهانی', 'آرامش روانی در رژیم'],
    },
  ]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: 'rtl' }}
        onClick={onClose}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 280 }}
          onClick={e => e.stopPropagation()}
          className="w-full max-w-lg bg-[var(--surface)] rounded-t-[32px] border-t border-black/10 dark:border-white/10 shadow-2xl max-h-[88vh] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="p-4 pb-3 flex items-center justify-between border-b border-black/5 dark:border-white/5 bg-[var(--surface-2)]">
            <div className="flex items-center gap-2.5">
              <CardIcon name="scale" tone="peach" size="sm" />
              <div>
                <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
                  راهنمای علمی تحلیل وزن و متابولیسم
                </h3>
                <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
                  اصول پایش تغییرات بدنی در بیوپاد
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="iconbtn cursor-pointer"
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 space-y-3.5 overflow-y-auto no-scrollbar">
            {pillars.map((p, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2 text-right"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12.5px] font-black text-[var(--label)] flex items-center gap-2">
                    <Icon name={p.icon} size={15} />
                    <span>{p.title}</span>
                  </span>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/5 dark:bg-white/10 text-[var(--label-2)]">
                    {p.tag}
                  </span>
                </div>
                <div className="p-2 rounded-xl bg-black/[0.03] dark:bg-white/[0.04] text-[11px] font-mono text-[var(--label)] font-bold">
                  {p.formula}
                </div>
                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">
                  {p.desc}
                </p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {p.chips.map((chip, cIdx) => (
                    <span
                      key={cIdx}
                      className="px-2 py-0.5 rounded-md bg-white/70 dark:bg-black/40 text-[10px] font-medium text-[var(--label-2)] border border-black/5 dark:border-white/5"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)] flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-black/10 dark:bg-white/15 text-[var(--label)] text-xs font-bold hover:bg-black/15 cursor-pointer transition-all active:scale-95"
            >
              متوجه شدم
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
