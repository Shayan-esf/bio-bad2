import { useState } from 'react'
import { Carousel, BlogCard, Icon, CardIcon } from '@shared/ui/index'
import { useCategoryArticles } from '../../today/useCategoryArticles.jsx'

const SLEEP_EDUCATIONAL_POSTS = [
  {
    id: 'deep-sleep-gh',
    type: 'video',
    category: 'هورمون و بازسازی',
    duration: '۰۳:۴۵',
    date: 'امروز',
    title: 'چرا خواب عمیق (SWS) کارخانه اصلی ترشح هورمون رشد است؟',
    excerpt: 'بیش از ۷۰ درصد هورمون رشد روزانه (GH) در مراحل امواج آهسته خواب دلتا ترشح شده و بافت‌های آسیب‌دیده عضلانی را ترمیم می‌کند.',
    gradient: 'from-indigo-900 via-purple-950 to-slate-950',
    emojis: ['🌙', '🧠', '🧬'],
    author: { name: 'دکتر سپهر راد', role: 'متخصص علوم اعصاب و خواب' },
    tags: ['خواب_عمیق', 'هورمون_رشد', 'ریکاوری', 'امواج_دلتا'],
    content: (
      <>
        <p>
          خواب عمیق (Slow-Wave Sleep) دوره‌ای است که امواج مغزی دلتا به کندترین فرکانس خود می‌رسند. در این فاز، فشار خون کاهش یافته، خون‌رسانی به عضلات افزایش می‌یابد و غده هیپوفیز موج عظیمی از هورمون رشد ترشح می‌کند که آنابولیک‌ترین پنجره ریکاوری ۲۴ ساعت شبانه‌روز است.
        </p>
        <div className="p-3.5 rounded-2xl bg-indigo-500/10 border-r-4 border-indigo-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-indigo-700 dark:text-indigo-400 font-black mb-1">
            <Icon name="lightbulb" size={16} />
            <span>نکته کلیدی خواب عمیق</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            ورود به خواب عمیق عمدتاً در ثلث اول شب (قبل از ساعت ۲ بامداد) رخ می‌دهد؛ بیدار ماندن تا دیروقت ترشح GH را تا ۶۰ درصد سرکوب می‌کند.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'rem-motor-memory',
    type: 'article',
    category: 'سیستم عصبی مرکزی',
    duration: '۳ دقیقه مطالعه',
    date: 'دیروز',
    title: 'نقش خواب رویا (REM) در تثبیت تکنیک‌های حرکتی سنگین',
    excerpt: 'چگونه مغز الگوهای حرکتی اسکات، لیفت و واکنش‌های ورزشی را در طول خواب REM کدگذاری و ماندگار می‌کند؟',
    gradient: 'from-purple-900 via-violet-950 to-slate-950',
    emojis: ['⚡', '🏋️', '🛌'],
    author: { name: 'مهسا بهرامی', role: 'نوروفیزیولوژیست ورزشی' },
    tags: ['خواب_REM', 'حافظه_عضلانی', 'CNS', 'تکنیک'],
    content: (
      <>
        <p>
          در مرحله REM، عضلات اسکلتی در وضعیت آتونی (فلج موقت محافظتی) قرار می‌گیرند، در حالی که قشر حرکتی مغز اتصالات عصبی-عضلانی جدید را تقویت می‌کند. مهارت‌های ظریف تکنیکی و فراخوانی واحدهای حرکتی سنگین در این مرحله تثبیت می‌شوند.
        </p>
        <div className="p-3.5 rounded-2xl bg-purple-500/10 border-r-4 border-purple-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-black mb-1">
            <Icon name="bolt" size={16} />
            <span>تثبیت الگوهای عصبی</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            کسری خواب REM دقت تکنیک‌های انفجاری و رکوردگیری‌های بیشینه (1RM) را به شدت تخریب می‌کند.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'power-nap-recovery',
    type: 'article',
    category: 'راهنمای چرت روزانه',
    duration: '۲ دقیقه مطالعه',
    date: '۳ روز پیش',
    title: 'چرت بیست‌دقیقه‌ای (Power Nap): ریست هوشمند خستگی عصبی',
    excerpt: 'بهترین زمان و مدت چرت نیمروزی برای افزایش توان خروجی بدون احساس گیجی بعد از بیداری (Sleep Inertia).',
    gradient: 'from-blue-900 via-indigo-950 to-slate-950',
    emojis: ['⏱️', '🔋', '☕'],
    author: { name: 'تیم علمی openGym', role: 'پژوهش ریکاوری' },
    tags: ['چرت_نیمروزی', 'ریکاوری', 'انرژی'],
    content: (
      <>
        <p>
          چرت ۲۰ دقیقه‌ای فقط تا انتهای مرحله ۲ خواب سبک پیش می‌رود و وارد خواب عمیق نمی‌شود؛ این یعنی شما بدون احساس لختی و منگی بیدار می‌شوید و پاک‌سازی آدنوزین مغزی بلافاصله تمرکز را بازمی‌گرداند.
        </p>
        <div className="p-3.5 rounded-2xl bg-blue-500/10 border-r-4 border-blue-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-blue-700 dark:text-blue-400 font-black mb-1">
            <Icon name="timer" size={16} />
            <span>زمان طلایی چرت</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            بین ساعت ۱۳:۰۰ تا ۱۵:۰۰ بهترین بازه چرت نیمروزی است و نباید بعد از ساعت ۱۶:۰۰ انجام شود تا ریتم خواب شبانه مختل نشود.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'circadian-blue-light',
    type: 'video',
    category: 'ریتم شبانه‌روزی',
    duration: '۰۲:۵۰',
    date: '۵ روز پیش',
    title: 'کاهش نور آبی و افت دمای محیط: محرک ترشح ملاتونین طبیعی',
    excerpt: 'راهکار عملی خنک کردن اتاق تا ۱۹ درجه و حذف نمایشگرها ۱ ساعت قبل از خواب برای کوتاه کردن زمان به خواب رفتن.',
    gradient: 'from-slate-900 via-indigo-950 to-purple-950',
    emojis: ['🌡️', '📵', '🕯️'],
    author: { name: 'دکتر ارسلان شمس', role: 'متخصص طب پیشگیرانه' },
    tags: ['ملاتونین', 'نور_آبی', 'بهداشت_خواب'],
  },
  {
    id: 'magnesium-glycinate-sleep',
    type: 'article',
    category: 'مکمل‌های پیش از خواب',
    duration: '۳ دقیقه مطالعه',
    date: '۶ روز پیش',
    title: 'منیزیم گلیسینات و ل-تئینین: آرام‌سازی سیستم گابا (GABA) برای خواب عمیق',
    excerpt: 'چرا منیزیم گلیسینات با فعال‌سازی گیرنده‌های GABA مغزی، اضطراب شبانه را کاهش و فاز خواب دلتا را افزایش می‌دهد؟',
    gradient: 'from-purple-950 via-indigo-900 to-slate-950',
    emojis: ['💊', '🧠', '🌙'],
    author: { name: 'دکتر سهراب معتمدی', role: 'داروساز و محقق علوم اعصاب' },
    tags: ['منیزیم', 'گابا', 'تئینین', 'خواب_عمیق'],
  },
  {
    id: 'sleep-temperature-regulation',
    type: 'video',
    category: 'ترمودینامیک خواب',
    duration: '۰۲:۴۵',
    date: 'هفته پیش',
    title: 'افت دمای مرکزی بدن (Core Temp): محرک بیولوژیک ورود به فاز خواب عمیق',
    excerpt: 'دوش آب گرم ۹۰ دقیقه قبل از خواب چگونه با هدایت خون به محیط پوست، دمای مرکزی را خنک می‌کند؟',
    gradient: 'from-indigo-950 via-slate-900 to-purple-950',
    emojis: ['🌡️', '🚿', '❄️'],
    author: { name: 'دکتر بهاره رادپور', role: 'متخصص فیزیولوژی محیطی' },
    tags: ['دمای_بدن', 'وازودیلاتاسیون', 'بیوریتم', 'خواب'],
  },
  {
    id: 'mouth-taping-nasal-breathing',
    type: 'article',
    category: 'تنفس بینی در خواب',
    duration: '۴ دقیقه مطالعه',
    date: 'هفته پیش',
    title: 'تنفس بینی در طول خواب: افزایش نیتریک اکسید و پیشگیری از هایپوکسی شبانه',
    excerpt: 'تفاوت تنفس دهانی با تنفس بینی در حفظ ریتم قلبی، ترشح بزاق و جلوگیری از خروپف و افت اشباع اکسیژن.',
    gradient: 'from-slate-900 via-purple-950 to-indigo-950',
    emojis: ['👃', '🌬️', '💤'],
    author: { name: 'دکتر امیرحسین پارسا', role: 'متخصص گوش و حلق و پزشکی خواب' },
    tags: ['تنفس_بینی', 'نیتریک_اکسید', 'آپنه', 'اکسیژن'],
  },
]

export default function SleepBlogCard() {
  const [viewMode, setViewMode] = useState('carousel')
  const [selectedPostIndex, setSelectedPostIndex] = useState(0)
  const { posts } = useCategoryArticles('sleep', SLEEP_EDUCATIONAL_POSTS)

  const activePost = posts[selectedPostIndex] || posts[0]

  return (
    <div className="space-y-3 mb-4" style={{ direction: 'rtl' }}>
      {/* Header with Mode Toggle */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <CardIcon name="moon" tone="purple" size="sm" />
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
              آموزش و وبلاگ خواب
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
              علوم اعصاب، امواج دلتا و ریکاوری هورمونی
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
                ? 'bg-[var(--surface)] text-purple-600 dark:text-purple-400 font-black shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="grid" size={13} />
            <span>کاروسل</span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode('blog')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
              viewMode === 'blog'
                ? 'bg-[var(--surface)] text-purple-600 dark:text-purple-400 font-black shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <Icon name="note" size={13} />
            <span>حالت وبلاگی</span>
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
                    ? 'border-purple-500 bg-purple-500/10 text-purple-700 dark:text-purple-300 shadow-2xs font-black'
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
