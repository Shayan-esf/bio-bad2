import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function StructuralBalanceInfoDialog({ isOpen, onClose }) {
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
      tone: 'blue',
      icon: 'scale',
      tag: 'نظریه پولی‌کین',
      title: '۱. تئوری تعادل ساختاری (Structural Balance)',
      formula: 'قدرت مفاصل باید متناسب با نسبت‌های بیومکانیکی استاندارد باشد',
      desc: 'چارلز پولی‌کین اثبات کرد که اگر نسبت قدرت بین عضلات موافق و مخالف (آگونیست و آنتاگونیست) رعایت نشود، مغز برای محافظت از مفصل خروجی عصبی عضلات قوی‌تر را خاموش می‌کند.',
      chips: ['پیشگیری از آسیب مفصلی', 'آزادسازی سقف قدرت', 'تثبیت مفصل شانه و زانو'],
    },
    {
      tone: 'mint',
      icon: 'check',
      tag: 'حرکت لنگر',
      title: '۲. نقش حرکت لنگر (Anchor Lift)',
      formula: 'تمام نسبت‌ها بر مبنای ۱ تکرار بیشینه حرکت لنگر سنجیده می‌شوند',
      desc: 'حرکات پایه مانند پرس سینه دست‌جمع یا اسکات از پشت به عنوان لنگر ۱۰۰٪ عمل می‌کنند. سایر حرکات (مانند پرس بالا سینه، پرس سرشانه یا بارفیکس) باید درصد معینی از این لنگر باشند.',
      chips: ['محاسبه نسبت درصدی', 'حرکت مرجع استاندارد', 'شناسایی حلقه‌های ضعیف'],
    },
    {
      tone: 'peach',
      icon: 'alertCircle',
      tag: 'حلقه ضعیف زنجیره',
      title: '۳. شناسایی حلقه ضعیف (The Weak Link)',
      formula: 'حرکت با نسبت کمتر از ۹۰٪ استاندارد = اولویت تمرینی',
      desc: 'اگر رکورد پرس سینه شما بالا باشد اما روتیتور کاف یا عضلات پشت ضعیف باشند، مفصل شانه آسیب‌پذیر شده و رکورد پرس سینه متوقف می‌شود. تقویت حلقه ضعیف رکورد اصلی را ناگهان جهش می‌دهد.',
      chips: ['رفع استپ رکورد', 'تقویت زنجیره حرکتی', 'تقویت عضلات ثبات‌دهنده'],
    },
    {
      tone: 'purple',
      icon: 'sparkles',
      tag: 'تعادل قدامی/خلفی',
      title: '۴. تعادل قدامی و خلفی بدن (Anterior/Posterior)',
      formula: 'نسبت حجم و قدرت عضلات پشتی باید برابر یا بیشتر از جلوی بدن باشد',
      desc: 'به دلیل الگوهای نشستن پشت میز و رانندگی، عضلات جلوی شانه کوتاه و عضلات بالای پشت ضعیف می‌شوند. پایش این نسبت‌ها به اصلاح پاسچر، قوز پشتی و درد گردن کمک شایانی می‌کند.',
      chips: ['اصلاح پاسچر و قوس شانه', 'کاهش سندرم شانه منجمد', 'توازن ارگونومیک بدن'],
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
              <CardIcon name="scale" tone="blue" size="sm" />
              <div>
                <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
                  راهنمای علمی تعادل ساختاری عضلات
                </h3>
                <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
                  بیومکانیک نسبت‌های استاندارد و پیشگیری از آسیب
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
