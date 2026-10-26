import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '../../../components/ui/Icon.jsx'
import CardIcon from '../../../components/ui/CardIcon.jsx'

export const ANATOMICAL_GUIDE_DATA = [
  {
    id: 'chest',
    tone: 'purple',
    icon: 'shield',
    tag: 'سینه و تنه',
    title: 'دور سینه (Chest)',
    placement: 'متر را در برجسته‌ترین و پهن‌ترین بخش دور سینه (مماس بر نوک سینه‌ها و از زیر بغل) عبور دهید.',
    posture: 'ایستاده و کاملاً صاف، دست‌ها آزاد در طرفین، تنفس طبیعی در انتهای یک بازدم آرام (بدون حبس نفس یا پر کردن ریه‌ها).',
    tip: 'متر باید در جلو و پشت کاملاً افقی و موازی با زمین باشد و به هیچ وجه پوست فشرده نشود.',
  },
  {
    id: 'abdomen',
    tone: 'purple',
    icon: 'ruler',
    tag: 'سینه و تنه',
    title: 'دور شکم (Abdomen)',
    placement: 'متر دقیقاً از روی ناف و عریض‌ترین نقطه برآمدگی شکم عبور کند.',
    posture: 'عضلات شکم کاملاً ریلکس و آزاد باشد. هرگز شکم را به داخل نکشید یا منقبض نکنید.',
    tip: 'بهترین زمان اندازه‌گیری صبح ناشتا پس از تخلیه است؛ پایش مستقیم چربی احشایی شکمی.',
  },
  {
    id: 'waist',
    tone: 'purple',
    icon: 'ruler',
    tag: 'سینه و تنه',
    title: 'دور کمر (Waist)',
    placement: 'باریک‌ترین بخش تنه (معمولاً ۲ الی ۳ سانتی‌متر بالاتر از ناف، میان آخرین دنده و تاج لگن).',
    posture: 'ایستاده و ریلکس، وزن مساوی روی هر دو پا، تنفس طبیعی و آرام.',
    tip: 'مهم‌ترین شاخص سلامت متابولیک؛ متر را بدون کشش و بدون فرو رفتن در پوست قرار دهید.',
  },
  {
    id: 'hip',
    tone: 'purple',
    icon: 'ruler',
    tag: 'سینه و تنه',
    title: 'دور باسن و لگن (Hips / Glutes)',
    placement: 'متر را دور برجسته‌ترین و عریض‌ترین نقطه عضلات سرینی (باسن) بپیچید.',
    posture: 'پاها و مچ‌ها کاملاً جفت و چسبیده به هم و وزن به طور مساوی روی هر دو پا تقسیم شود.',
    tip: 'در آینه چک کنید که متر در پشت افتادگی نداشته باشد و کاملاً تراز بماند.',
  },
  {
    id: 'shoulder',
    tone: 'purple',
    icon: 'shield',
    tag: 'سینه و تنه',
    title: 'دور سرشانه (Shoulders)',
    placement: 'متر دور پهن‌ترین نقطه دو طرف شانه از روی برجستگی عضلات دلتوئید و کتف‌ها.',
    posture: 'دست‌ها آزاد و آویزان در طرفین، شانه‌ها در حالت طبیعی بدون قوز یا بالا کشیدن.',
    tip: 'محور اصلی محاسبه شاخص نسبت طلایی آدونیس (نسبت ایده‌آل سرشانه به کمر ۱.۶۱۸).',
  },
  {
    id: 'neck',
    tone: 'purple',
    icon: 'shield',
    tag: 'سینه و تنه',
    title: 'دور گردن (Neck)',
    placement: 'دور قاعده گردن، درست زیر برآمدگی سیب آدم (حنجره) با شیب ملایم رو به پایین.',
    posture: 'نگاه مستقیم به افق، سر و گردن در وضعیت طبیعی بدون انقباض عضلات تراپزیوس.',
    tip: 'متر را کاملاً مماس و بدون کوچک‌ترین فشار به تنفس یا گلو نگه دارید.',
  },
  {
    id: 'arm',
    tone: 'blue',
    icon: 'dumbbell',
    tag: 'دست‌ها',
    title: 'بازوی چپ و راست (Arms)',
    placement: 'دور عریض‌ترین و حجیم‌ترین بخش بازو (اوج برجستگی عضله دوسر/بیسپس).',
    posture: 'دست را با زاویه ۹۰ درجه خم کنید (فیگور بازو) یا در حالت کشیده ریلکس (همواره یک حالت را در دفعات بعد ثابت نگه دارید).',
    tip: 'برای سنجش تقارن دوجانبه؛ اختلاف کمتر از ۰.۵ الی ۱ سانتی‌متر بین دو دست طبیعی است.',
  },
  {
    id: 'forearm',
    tone: 'blue',
    icon: 'dumbbell',
    tag: 'دست‌ها',
    title: 'ساعد چپ و راست (Forearms)',
    placement: 'پهن‌ترین نقطه ساعد، حدود ۵ سانتی‌متر پایین‌تر از مفصل آرنج.',
    posture: 'دست باز و ساعد در امتداد بازو، مچ دست آزاد و بدون مشت سفت.',
    tip: 'متر کاملاً عمود بر استخوان ساعد قرار گیرد.',
  },
  {
    id: 'thigh',
    tone: 'peach',
    icon: 'figureRun',
    tag: 'پاها',
    title: 'ران چپ و راست (Thighs)',
    placement: 'پهن‌ترین قسمت ران درست زیر خط چین باسن یا در میانه ران بین لگن و زانو.',
    posture: 'ایستاده با وزن مساوی روی هر دو پا، زانو صاف و عضلات چهارسر ریلکس بدون قفل کردن مفصل.',
    tip: 'همیشه فاصله ثابتی از بالای کشکک زانو را به عنوان مرجع اندازه‌گیری قرار دهید.',
  },
  {
    id: 'calf',
    tone: 'peach',
    icon: 'figureRun',
    tag: 'پاها',
    title: 'ساق چپ و راست (Calves)',
    placement: 'عریض‌ترین و قطورترین بخش عضله دوقلوی پشت ساق پا.',
    posture: 'ایستاده با کف پای کامل روی زمین و وزن مساوی روی هر دو پا.',
    tip: 'متر کاملاً افقی و مماس بدون فرو رفتن در بافت نرم عضله.',
  },
  {
    id: 'weight',
    tone: 'mint',
    icon: 'gauge',
    tag: 'ترکیب بدنی',
    title: 'وزن بدن (Weight)',
    placement: 'استفاده از ترازوی دیجیتال دقیق روی سطح کاملاً صاف و سخت (بدون فرش).',
    posture: 'صبح ناشتا، پس از تخلیه صبحگاهی مثانه، با لباس سبک و قبل از نوشیدن آب یا تمرین.',
    tip: 'بهترین معیار، مقایسه میانگین هفتگی وزن است تا نوسانات روزانه آب بدن شما را به اشتباه نیندازد.',
  },
  {
    id: 'height',
    tone: 'mint',
    icon: 'ruler',
    tag: 'ترکیب بدنی',
    title: 'قد ایستاده (Height)',
    placement: 'ایستاده بدون کفش کنار دیوار صاف یا قدسنج استاندارد.',
    posture: 'پاشنه‌ها، باسن و پشت شانه مماس با دیوار، نگاه کاملاً مستقیم به خط افق.',
    tip: 'اندازه‌گیری اول صبح دقیق‌ترین است، زیرا دیسک‌های ستون فقرات در بیشترین فاصله هستند.',
  },
]

export default function MeasurementsInfoDialog({ isOpen, onClose, initialTab = 'guide' }) {
  const [activeTab, setActiveTab] = useState(initialTab) // 'guide' | 'science'
  const [guideFilter, setGuideFilter] = useState('all') // 'all' | 'سینه و تنه' | 'دست‌ها' | 'پاها' | 'ترکیب بدنی'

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
      tone: 'purple',
      icon: 'ruler',
      tag: 'تناسب طلایی',
      title: '۱. نسبت طلایی سرشانه به دور کمر (Adonis Index)',
      formula: 'نسبت ایده‌آل سرشانه به کمر = ۱.۶۱۸',
      desc: 'شاخص آدونیس در آناتومی ورزشی معیاری برای تناسب V-Taper کلاسیک است. حفظ دور کمر باریک همزمان با رشد عضلات دلتوئید و پشتی بزرگ به این تقارن کلاسیک می‌انجامد.',
      chips: ['شاخص آدونیس ۱.۶۱۸', 'توسعه فرم V-Taper', 'پایش سلامت احشایی'],
    },
    {
      tone: 'blue',
      icon: 'shield',
      tag: 'تقارن دوجانبه',
      title: '۲. سنجش تقارن دوجانبه (Bilateral Symmetry)',
      formula: 'اختلاف استاندارد اندام چپ و راست < ۰.۵ تا ۱ سانتی‌متر',
      desc: 'عدم تقارن بیش از ۵٪ بین اندام راست و چپ (مانند بازو یا ران) ممکن است نشانه الگوی حرکتی نامتقارن، ضعف عصبی یا ریسک آسیب باشد. تمرین تک‌طرفه (Unilateral) این تعادل را اصلاح می‌کند.',
      chips: ['توازن دو طرفه', 'پیشگیری از آسیب اسکلتی', 'تمرینات تک‌دست و تک‌پا'],
    },
    {
      tone: 'mint',
      icon: 'gauge',
      tag: 'ترکیب بدنی',
      title: '۳. تفکیک حجم عضلانی از چربی شکمی',
      formula: 'کاهش سایز کمر همراه با ثبات یا افزایش بازو و ران',
      desc: 'ترازو تفاوت بین آب، چربی و عضله را نشان نمی‌دهد. اما کوچک شدن دور کمر همزمان با حفظ یا افزایش سایز قفسه سینه و اندام‌ها قطعی‌ترین مدرک ریکامپوزیشن (چربی‌سوزی همزمان با عضله‌سازی) است.',
      chips: ['اثبات ریکامپوزیشن', 'سایزگیری استاندارد با متر', 'پایش چربی احشایی'],
    },
    {
      tone: 'peach',
      icon: 'clock',
      tag: 'شرایط اندازه‌گیری',
      title: '۴. پروتکل استاندارد اندازه‌گیری با متر نواری',
      formula: 'متر بدون کشش، مماس بر پوست در وضعیت ریلکس (بدون دمپ)',
      desc: 'همیشه اندازه‌گیری را صبح ناشتا و در حالت آرامش عضلانی (بدون پمپ پس از تمرین) انجام دهید. متر باید افقی، بدون پیچ‌خوردگی و بدون فشردن بافت چربی روی پوست قرار گیرد.',
      chips: ['عدم اندازه‌گیری با پمپ تمرین', 'متر افقی و بدون فشار', 'ثبت در بازه‌های ۲ تا ۴ هفته'],
    },
  ]

  const filteredGuides = guideFilter === 'all'
    ? ANATOMICAL_GUIDE_DATA
    : ANATOMICAL_GUIDE_DATA.filter(g => g.tag === guideFilter)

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
          <div className="p-4 pb-2.5 flex items-center justify-between border-b border-black/5 dark:border-white/5 bg-[var(--surface-2)]">
            <div className="flex items-center gap-2.5">
              <CardIcon name="ruler" tone="purple" size="sm" />
              <div>
                <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
                  راهنمای اندازه‌گیری و آناتومی بدن
                </h3>
                <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
                  نحوه دقیق مترکشی ۱۶ عضو بدن و اصول علمی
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

          {/* Navigation Tabs (Guide vs Science) */}
          <div className="px-4 pt-3 pb-2 flex items-center gap-2 border-b border-black/5 dark:border-white/5 bg-[var(--surface-2)]">
            <button
              type="button"
              onClick={() => setActiveTab('guide')}
              className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'guide'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name="ruler" size={13} />
              <span>نحوه مترکشی هر عضو</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('science')}
              className={`flex-1 py-1.5 px-3 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeTab === 'science'
                  ? 'bg-purple-600 text-white shadow-sm'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name="sparkles" size={13} />
              <span>اصول علمی و نسبت‌ها</span>
            </button>
          </div>

          {/* Body Content */}
          <div className="p-4 space-y-3.5 overflow-y-auto no-scrollbar flex-1">
            {activeTab === 'guide' ? (
              <div className="space-y-3">
                {/* Zone Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {[
                    { id: 'all', label: 'همه بخش‌ها' },
                    { id: 'سینه و تنه', label: 'سینه و تنه' },
                    { id: 'دست‌ها', label: 'دست‌ها' },
                    { id: 'پاها', label: 'پاها' },
                    { id: 'ترکیب بدنی', label: 'وزن و قد' },
                  ].map(f => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setGuideFilter(f.id)}
                      className={`px-3 py-1 rounded-full text-[11px] font-bold shrink-0 transition-all ${
                        guideFilter === f.id
                          ? 'bg-purple-500/20 text-purple-400 border border-purple-500/40'
                          : 'bg-black/5 dark:bg-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>

                {/* Guide Cards */}
                {filteredGuides.map(item => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2 text-right"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[13px] font-black text-[var(--label)] flex items-center gap-2">
                        <span className="w-6 h-6 rounded-lg bg-purple-500/15 text-purple-400 flex items-center justify-center text-xs">
                          <Icon name={item.icon} size={13} />
                        </span>
                        <span>{item.title}</span>
                      </span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-black/5 dark:bg-white/10 text-[var(--label-2)]">
                        {item.tag}
                      </span>
                    </div>

                    {/* Placement */}
                    <div className="text-[11.5px] text-[var(--label)] leading-relaxed">
                      <strong className="text-purple-400 font-bold ml-1">محل متر:</strong>
                      {item.placement}
                    </div>

                    {/* Posture */}
                    <div className="text-[11.5px] text-[var(--label-2)] leading-relaxed">
                      <strong className="text-[var(--label)] font-bold ml-1">وضعیت بدن:</strong>
                      {item.posture}
                    </div>

                    {/* Tip */}
                    <div className="p-2 rounded-xl bg-purple-500/10 border border-purple-500/15 text-[11px] text-purple-300 font-medium flex items-start gap-1.5">
                      <Icon name="info" size={13} className="shrink-0 mt-0.5 text-purple-400" />
                      <span>{item.tip}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-3.5">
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
            )}
          </div>

          {/* Footer */}
          <div className="p-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)] flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold cursor-pointer transition-all active:scale-95 shadow-sm"
            >
              متوجه شدم
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}

