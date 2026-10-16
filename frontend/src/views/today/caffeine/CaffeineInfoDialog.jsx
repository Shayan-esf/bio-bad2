import { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export default function CaffeineInfoDialog({ isOpen, onClose }) {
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
      tone: 'coffee',
      icon: 'clock',
      tag: 'فارماکوکینتیک',
      title: '۱. دینامیک نیمه‌عمر کافئین و غلظت پلاسمایی (Half-life)',
      formula: 'T(1/2) = ۵ الی ۷ ساعت (پاکسازی کامل: تا ۱۰ الی ۱۲ ساعت)',
      desc: 'کافئین در کبد توسط آنزیم سیتوکروم CYP1A2 متابولیزه می‌شود. مصرف ۲۰۰ میلی‌گرم کافئین در ساعت ۴ بعدازظهر به این معنی است که حدود ۵۰ میلی‌گرم آن تا نیمه‌شب هنوز در گردش خون فعال است.',
      chips: ['آنزیم CYP1A2', 'نیمه‌عمر ۵-۷ ساعت', 'تخلیه متابولیک'],
    },
    {
      tone: 'purple',
      icon: 'moon',
      tag: 'معماری خواب',
      title: '۲. سقف بالینی ۵۰ میلی‌گرم قبل از خواب (Bedtime Threshold)',
      formula: 'غلظت فعال > ۵۰mg = سرکوب امواج آهسته دلتا و خواب عمیق',
      desc: 'حتی اگر بتوانید با کافئین بخوابید، مقادیر بالاتر از ۵۰ میلی‌گرم کیفیت خواب ترمیمی NREM و ترشح هورمون رشد شبانه را به شدت کاهش داده و ضربان قلب پایه (RHR) را بالا نگه می‌دارد.',
      chips: ['سرکوب خواب عمیق', 'کاهش هورمون رشد', 'افزایش ضربان پایه خواب'],
    },
    {
      tone: 'amber',
      icon: 'bolt',
      tag: 'بیوشیمی مغز',
      title: '۳. آنتاگونیسم گیرنده‌های آدنوزین (Adenosine Antagonism)',
      formula: 'مولکول کافئین گیرنده‌های A1 و A2A را مسدود می‌کند نه خستگی را',
      desc: 'کافئین خستگی بیولوژیک را از بین نمی‌برد؛ بلکه موقتاً مانع از اتصال مولکول‌های آدنوزین به گیرنده‌ها می‌شود. با افت غلظت کافئین، هجوم یکباره آدنوزین باعث افت ناگهانی انرژی (Caffeine Crash) می‌شود.',
      chips: ['مسدودسازی گیرنده‌های A1/A2A', 'فشار خواب زیستی', 'پیشگیری از افت ناگهانی'],
    },
    {
      tone: 'emerald',
      icon: 'dumbbell',
      tag: 'پرفورمنس ورزشی',
      title: '۴. زمان‌بندی طلایی مصرف قبل تمرین (Pre-Workout Timing)',
      formula: '۳ الی ۶ میلی‌گرم به ازای هر کیلوگرم وزن، ۴۵ تا ۶۰ دقیقه قبل تمرین',
      desc: 'اوج غلظت پلاسمایی کافئین ۴۵ تا ۶۰ دقیقه پس از بلع حاصل می‌شود. این زمان‌بندی خستگی عضلانی را به تعویق انداخته، فراخوانی واحدهای حرکتی را تقویت و اکسیداسیون چربی را تسریع می‌کند.',
      chips: ['دوز ۳-۶ mg/kg', 'پیک ۴۵-۶۰ دقیقه', 'فراخوانی فیبرهای عضلانی'],
    },
  ]

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: 'rtl' }}
        onClick={e => {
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
          <div
            className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-4 flex-shrink-0 cursor-pointer"
            onClick={onClose}
          />

          <div className="flex items-start justify-between pb-4 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <div className="flex items-center gap-3">
              <CardIcon name="coffee" tone="coffee" size="lg" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-full bg-[#A77450]/15 text-[#8C5835] dark:text-[#C49B7A] text-[10.5px] font-black border border-[#A77450]/30">
                    سیستم سلامت بیوپاد
                  </span>
                  <span className="text-[11px] text-[var(--label-3)] font-mono font-bold">فارماکولوژی کافئین</span>
                </div>
                <h3 className="text-base font-black text-[var(--label)] m-0 mt-1 leading-tight">
                  مبانی علمی کافئین و بهینه‌سازی خواب
                </h3>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-all cursor-pointer"
              aria-label="بستن"
            >
              <Icon name="xmark" size={16} />
            </button>
          </div>

          <div className="my-4 p-3.5 rounded-2xl bg-gradient-to-r from-[#A77450]/15 via-amber-500/10 to-[#804D2E]/10 border border-[#A77450]/30 flex-shrink-0">
            <div className="flex items-center justify-between text-xs font-black text-[var(--label)] mb-1">
              <span>قانون بیولوژیک پنجره کافئین بیوپاد:</span>
              <span className="font-mono text-[#8C5835] dark:text-[#C49B7A]">Focus without Sleeplessness</span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed m-0">
              مدیریت ساعت قطع مصرف (Cutoff) و محاسبهٔ نیمه‌عمر کافئین به شما اجازه می‌دهد از تمرکز و بازدهی ورزشی آن بهره‌مند شوید بدون اینکه خواب عمیق شبانه تخریب شود.
            </p>
          </div>

          <div className="space-y-3.5 pb-4">
            {pillars.map((sec, idx) => (
              <div
                key={idx}
                className="p-4 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 transition-all shadow-2xs"
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2.5">
                    <CardIcon name={sec.icon} tone={sec.tone} size="sm" />
                    <h4 className="text-[13px] font-black text-[var(--label)] m-0">{sec.title}</h4>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--surface)] text-[var(--label-2)] border border-black/5 dark:border-white/5">
                    {sec.tag}
                  </span>
                </div>

                <div className="bg-[var(--surface)] px-3 py-1.5 rounded-xl border border-black/5 dark:border-white/5 mb-2.5 flex items-center gap-1.5">
                  <span className="text-[#A77450] font-bold text-xs">✦</span>
                  <span className="text-[11px] font-mono font-bold text-[var(--label)]">{sec.formula}</span>
                </div>

                <p className="text-[11.5px] text-[var(--label-2)] leading-relaxed m-0">{sec.desc}</p>

                <div className="flex items-center gap-1.5 flex-wrap mt-3 pt-2.5 border-t border-black/5 dark:border-white/5">
                  {sec.chips.map((chip, cIdx) => (
                    <span
                      key={cIdx}
                      className="text-[10px] font-bold text-[var(--label-2)] bg-[var(--surface-3)] px-2 py-0.5 rounded-md"
                    >
                      {chip}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-black/5 dark:border-white/5 flex-shrink-0 mt-auto">
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#A77450] to-[#804D2E] hover:from-[#94613D] hover:to-[#6E3F22] text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-[#A77450]/25 active:scale-98 transition-all cursor-pointer"
            >
              <Icon name="check" size={16} />
              <span>متوجه شدم • بازگشت به کافئین</span>
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
