import { useState } from 'react'
import { Carousel, BlogCard, Icon, CardIcon } from '@shared/ui/index'
import { useCategoryArticles } from '../../today/useCategoryArticles.jsx'
import { t, useLang, baseLang, getLang } from '@shared/lib/i18n/i18n.js'

const READINESS_EDUCATIONAL_POSTS = [
  {
    id: 'hrv-vagal-tone',
    type: 'video',
    category: 'سیستم خودمختار و HRV',
    duration: '۰۴:۱۰',
    date: 'امروز',
    title: 'تغییرپذیری ضربان قلب (HRV): قطب‌نمای دقیق تونوس واگ و سیستم سمپاتیک',
    excerpt: 'برخلاف تصور، فاصله بین ضربان‌های قلب یکنواخت نیست؛ تغییرپذیری بالاتر نشان‌دهنده آمادگی عصبی برای پذیرش بار تمرینی سنگین است.',
    gradient: 'from-emerald-900 via-teal-950 to-slate-950',
    emojis: ['❤️', '📈', '🧘'],
    author: { name: 'دکتر هومن شریفی', role: 'متخصص قلب و فیزیولوژی ورزشی' },
    tags: ['HRV', 'عصب_واگ', 'سمپاتیک', 'آمادگی_عصبی'],
    content: (
      <>
        <p>
          قلب انسان مانند یک مترونوم با فواصل میلی‌ثانیه‌ای کاملاً برابر نمی‌تپد. سیستم سمپاتیک (جنگ یا گریز) ضربان را شتاب می‌دهد و سیستم پاراسمپاتیک (عصب واگ) آن را مهار می‌کند. نوسان بالای این فواصل (HRV بالا) نشانه تعادل عالی و توانایی سازگاری بدن با استرس است.
        </p>
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border-r-4 border-emerald-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-black mb-1">
            <Icon name="lightbulb" size={16} />
            <span>شاخص تصمیم‌گیری تمرین (Autoregulation)</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            افت ناگهانی بیش از ۱۰ درصدی در HRV صبحگاهی نسبت به میانگین ۷ روزه، هشدار کاهش حجم تمرین یا تبدیل جلسه به ریکاوری فعال است.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'cns-fatigue-vs-peripheral',
    type: 'article',
    category: 'خستگی مرکزی و محیطی',
    duration: '۳ دقیقه مطالعه',
    date: 'دیروز',
    title: 'خستگی سیستم عصبی مرکزی (CNS) در برابر سوزش عضلانی موضعی',
    excerpt: 'عضلات آماده‌اند اما وزنه از زمین بلند نمی‌شود؛ چگونه افت فراخوانی واحدهای حرکتی مانع رسیدن به رکورد جدید می‌شود؟',
    gradient: 'from-teal-900 via-cyan-950 to-slate-950',
    emojis: ['⚡', '🧠', '🏋️'],
    author: { name: 'پرهام رزمجو', role: 'مربی تخصصی پاورلیفتینگ' },
    tags: ['CNS', 'واحدهای_حرکتی', 'نورون', 'سوزش_عضله'],
    content: (
      <>
        <p>
          خستگی محیطی ناشی از تجمع یون‌های هیدروژن در عضله است و طی چند دقیقه رفع می‌شود؛ اما خستگی CNS به معنای کاهش توانایی قشر مغز و نخاع در ارسال تکانه‌های الکتریکی پرتوان به تارهای تند-انقباض است و ممکن است ۴۸ تا ۷۲ ساعت برای ترمیم زمان ببرد.
        </p>
        <div className="p-3.5 rounded-2xl bg-teal-500/10 border-r-4 border-teal-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 font-black mb-1">
            <Icon name="bolt" size={16} />
            <span>تست چنگک (Grip Test)</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            کاهش قدرت پنجه دست در ابتدای روز، ساده‌ترین ابزار میدانی برای تشخیص خستگی حل‌نشده سیستم عصبی مرکزی است.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'allostatic-load-training',
    type: 'article',
    category: 'بار آلوستاتیک و استرس',
    duration: '۴ دقیقه مطالعه',
    date: '۳ روز پیش',
    title: 'بار آلوستاتیک: چرا استرس محیطی توان تمرینی را می‌بلعد؟',
    excerpt: 'مغز استرس کاری، کم‌خوابی و تمرین با وزنه را از هم تفکیک نمی‌کند؛ ظرفیت یکپارچه استرس و نحوه مدیریت خستگی تجمیعی.',
    gradient: 'from-cyan-950 via-slate-900 to-slate-950',
    emojis: ['⚖️', '💼', '🔋'],
    author: { name: 'دکتر فریبا بهشتی', role: 'روانشناس ورزشی و سلامت' },
    tags: ['استرس', 'کورتیزول', 'بار_آلوستاتیک', 'ظرفیت'],
    content: (
      <>
        <p>
          مفهوم Allostatic Load نشان می‌دهد تمام محرک‌های تنش‌زا (از جلسات کاری پرفشار تا اسکات سنگین) از یک مخزن انرژی و ظرفیت هورمونی مشترک برداشت می‌کنند. در روزهایی که استرس شغلی یا کم‌خوابی شدید دارید، تحمیل ست‌های سنگین تا ناتوانی خطر آسیب‌دیدگی تاندون‌ها را چندین برابر می‌کند.
        </p>
        <div className="p-3.5 rounded-2xl bg-cyan-500/10 border-r-4 border-cyan-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-black mb-1">
            <Icon name="shield" size={16} />
            <span>تنظیم بار متغیر</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            کاهش ۱۰ تا ۲۰ درصدی بار وزنه در روزهای پراسترس، سازگاری هورمونی را حفظ کرده و از بیش‌تمرینی حاد (Overtraining) پیشگیری می‌کند.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'parasympathetic-activation',
    type: 'guide',
    category: 'فعال‌سازی پاراسمپاتیک',
    duration: '۲ دقیقه مطالعه',
    date: '۵ روز پیش',
    title: 'پروتکل تنفس جعبه‌ای (Box Breathing) برای انتقال سریع به فاز آنابولیک',
    excerpt: 'چهار ثانیه دم، چهار ثانیه حبس، چهار ثانیه بازدم و چهار ثانیه حبس بلافاصله پس از آخرین ست تمرین برای مهار کورتیزول.',
    gradient: 'from-emerald-950 via-green-950 to-slate-950',
    emojis: ['🌬️', '⏱️', '🧘'],
    author: { name: 'تیم پژوهشی openGym', role: 'متدهای ریکاوری' },
    tags: ['تنفس', 'پاراسمپاتیک', 'ریکاوری_سریع'],
  },
  {
    id: 'rpe-rir-autoregulation',
    type: 'video',
    category: 'تنظیم خودکار بار (Autoregulation)',
    duration: '۰۳:۵۰',
    date: '۶ روز پیش',
    title: 'مقیاس RPE و RIR: مدیریت بار تمرینی بر اساس آمادگی عصبی روزانه',
    excerpt: 'چرا وزنه ثابت در روزهای خستگی CNS به پارگی عضله و بیش‌تمرینی منجر می‌شود؟ تنظیم هوشمند تکرارهای ذخیره.',
    gradient: 'from-emerald-950 via-teal-900 to-slate-950',
    emojis: ['🎯', '⚖️', '🏋️'],
    author: { name: 'دکتر کیوان سرلک', role: 'مربی ارشد بیومکانیک ورزشی' },
    tags: ['RPE', 'RIR', 'اتورگولیشن', 'بار_تمرینی'],
  },
  {
    id: 'delayed-onset-muscle-soreness',
    type: 'article',
    category: 'درد عضلانی تاخیری (DOMS)',
    duration: '۴ دقیقه مطالعه',
    date: 'هفته پیش',
    title: 'رمزگشایی DOMS: آیا درد عضلانی نشانه حتمی پیشرفت و رشد عضله است؟',
    excerpt: 'سوزش عضلانی ۲۴ تا ۴۸ ساعت پس از تمرین، ناشی از ریزآسیب‌های سارکومر است نه اسید لاکتیک؛ راهکارهای ریکاوری فعال.',
    gradient: 'from-teal-950 via-slate-900 to-emerald-950',
    emojis: ['🩹', '🧬', '🚴'],
    author: { name: 'مهندس آرش شایگان', role: 'فیزیولوژیست تمرینات قدرتی' },
    tags: ['DOMS', 'اسید_لاکتیک', 'ریکاوری_فعال', 'سارکومر'],
  },
  {
    id: 'cold-water-immersion-hypertrophy',
    type: 'video',
    category: 'حوضچه یخ و هایپرتروفی',
    duration: '۰۳:۱۵',
    date: 'هفته پیش',
    title: 'غوطه‌وری در آب سرد (Ice Bath): چرا بلافاصله پس از تمرین عضله‌سازی را کند می‌کند؟',
    excerpt: 'سرکوب مسیر سیگنال‌دهی آنزیم‌های التهابی لازم برای هایپرتروفی؛ زمان‌بندی صحیح استفاده از سرما‌درمانی.',
    gradient: 'from-cyan-950 via-teal-950 to-slate-950',
    emojis: ['🧊', '⏱️', '🧬'],
    author: { name: 'دکتر نیلوفر امینی', role: 'متخصص طب ورزش و توانبخشی' },
    tags: ['حوضچه_یخ', 'التهاب', 'هایپرتروفی', 'سرما_درمانی'],
  },
]

export default function ReadinessBlogCard() {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const [viewMode, setViewMode] = useState('carousel')
  const [selectedPostIndex, setSelectedPostIndex] = useState(0)
  const { posts } = useCategoryArticles('readiness', READINESS_EDUCATIONAL_POSTS)

  const activePost = posts[selectedPostIndex] || posts[0]

  return (
    <div className="space-y-3 mb-4 text-start" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      {/* Header with Mode Toggle */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <CardIcon name="heart" tone="emerald" size="sm" />
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
              {t('Readiness & Recovery Education')}
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
              {t('Central nervous system, HRV & circadian recovery science')}
            </span>
          </div>
        </div>

        {/* Mode Switcher */}
        <div className="p-0.5 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center gap-0.5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setViewMode('carousel')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === 'carousel'
                ? 'bg-[var(--surface)] text-emerald-600 dark:text-emerald-400 font-black shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="grid" size={13} />
            <span>{t('Carousel')}</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('blog')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === 'blog'
                ? 'bg-[var(--surface)] text-emerald-600 dark:text-emerald-400 font-black shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="note" size={13} />
            <span>{t('Blog mode')}</span>
          </button>
        </div>
      </div>

      {/* Carousel Mode */}
      {viewMode === 'carousel' && (
        <Carousel
          items={posts}
          showDots
          showArrows
          itemClassName="w-[88%] sm:w-[90%] flex-shrink-0"
          renderItem={(post, idx) => (
            <BlogCard
              key={post.id}
              mode="card"
              title={post.title}
              category={post.category}
              type={post.type}
              duration={post.duration}
              date={post.date}
              author={post.author}
              gradient={post.gradient}
              emojis={post.emojis}
              excerpt={post.excerpt}
              content={post.content}
              tags={post.tags}
              onOpen={() => {
                setSelectedPostIndex(idx)
                setViewMode('blog')
              }}
            />
          )}
        />
      )}

      {/* Blog Article Reader Mode */}
      {viewMode === 'blog' && (
        <div className="space-y-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {posts.map((post, idx) => (
              <button
                key={post.id}
                type="button"
                onClick={() => setSelectedPostIndex(idx)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all border cursor-pointer ${
                  selectedPostIndex === idx
                    ? 'border-emerald-500 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 shadow-2xs font-black'
                    : 'border-black/5 dark:border-white/5 bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                {post.category}
              </button>
            ))}
          </div>

          <BlogCard
            mode="blog"
            title={activePost.title}
            category={activePost.category}
            type={activePost.type}
            duration={activePost.duration}
            date={activePost.date}
            author={activePost.author}
            gradient={activePost.gradient}
            emojis={activePost.emojis}
            excerpt={activePost.excerpt}
            content={activePost.content}
            tags={activePost.tags}
          />
        </div>
      )}
    </div>
  )
}
