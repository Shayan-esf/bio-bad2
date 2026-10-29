import { useState } from 'react'
import { Carousel, BlogCard, Icon, CardIcon } from '@shared/ui/index'
import { useCategoryArticles } from '../../today/useCategoryArticles.jsx'

const HYDRATION_EDUCATIONAL_POSTS = [
  {
    id: 'dehydration-strength-loss',
    type: 'video',
    category: 'فیزیولوژی عملکرد',
    duration: '۰۳:۳۰',
    date: 'امروز',
    title: 'چرا ۲٪ کم‌آبی توان بیشینه و استقامت عضلانی را تا ۱۵٪ کاهش می‌دهد؟',
    excerpt: 'کاهش حجم پلاسمای خون ناشی از کم‌آبی، ضربان قلب را بالا برده و راندمان انقباض فیبرهای تند-انقباض را به شدت مختل می‌کند.',
    gradient: 'from-sky-800 via-blue-950 to-slate-950',
    emojis: ['💧', '📉', '🏋️'],
    author: { name: 'دکتر نیما سرمد', role: 'متخصص فیزیولوژی ورزشی و تن‌آرامی' },
    tags: ['کم‌آبی', 'توان_عضلانی', 'پلاسما', 'استقامت'],
    content: (
      <>
        <p>
          عضلات اسکلتی حدود ۷۵ درصد از آب تشکیل شده‌اند. حتی افت خفیف آب بدن (۲ درصد وزن بدن) باعث کاهش چشمگیر فشار خون سیستولیک در عضلات کاری، کاهش تولید نیتریک اکسید و افزایش تجمع اسیدلاکتیک و خستگی زودرس می‌شود.
        </p>
        <div className="p-3.5 rounded-2xl bg-sky-500/10 border-r-4 border-sky-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-sky-700 dark:text-sky-400 font-black mb-1">
            <Icon name="lightbulb" size={16} />
            <span>شاخص پایش رنگ ادرار</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            رنگ کاهی روشن نشان‌دهنده هیدراتاسیون اپتیمال سلولی است؛ رنگ زرد تیره علامت فوری نیاز به مصرف حداقل ۵۰۰ میلی‌لیتر آب به همراه الکترولیت است.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'electrolytes-sodium-potassium',
    type: 'article',
    category: 'الکترولیت‌ها و پمپ',
    duration: '۳ دقیقه مطالعه',
    date: 'دیروز',
    title: 'پمپ عضلانی و پیشگیری از گرفتگی: توازن طلایی سدیم و پتاسیم',
    excerpt: 'سدیم آب را به فضای درون سلولی می‌کشد و انقباض عصب-عضله را ممکن می‌سازد؛ چرا رژیم بدون نمک تمرین را تخریب می‌کند؟',
    gradient: 'from-blue-800 via-cyan-950 to-slate-950',
    emojis: ['🧂', '⚡', '🥑'],
    author: { name: 'سامان فکور', role: 'مربی ملی بدنسازی' },
    tags: ['سدیم', 'پتاسیم', 'کرامپ', 'پمپ_عضله'],
    content: (
      <>
        <p>
          پمپ سدیم-پتاسیم در غشای تمام سلول‌های عضلانی فعال است. عدم مصرف سدیم کافی در روزهای تمرین سنگین و تعریق زیاد، منجر به افت حجم درون‌عروقی، گرفتگی‌های دردناک عضلانی و کاهش حجم دم عضلانی (Pump) می‌شود.
        </p>
        <div className="p-3.5 rounded-2xl bg-cyan-500/10 border-r-4 border-cyan-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-cyan-700 dark:text-cyan-400 font-black mb-1">
            <Icon name="bolt" size={16} />
            <span>نوشیدنی ورزشی خانگی</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            یک چهارم قاشق چای‌خوری نمک دریایی و یک قاشق عسل در ۵۰۰ میلی‌لیتر آب، تعادل الکترولیتی را در تمرینات پرتعریق تضمین می‌کند.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'intra-workout-protocol',
    type: 'guide',
    category: 'راهنمای حین تمرین',
    duration: '۲ دقیقه مطالعه',
    date: '۴ روز پیش',
    title: 'پروتکل هیدراتاسیون حین تمرین (Intra-Workout Hydration)',
    excerpt: 'هر ۱۵ تا ۲۰ دقیقه ۱۵۰ تا ۲۵۰ میلی‌لیتر؛ نحوه جلوگیری از سنگینی معده حین اجرای ست‌های سنگین.',
    gradient: 'from-teal-800 via-sky-950 to-slate-950',
    emojis: ['⏱️', '🥤', '💪'],
    author: { name: 'تیم علمی openGym', role: 'پژوهش تمرینی' },
    tags: ['حین_تمرین', 'معده', 'جذب_سریع'],
    content: (
      <>
        <p>
          تخلیه معده در حین تمرینات شدید کندتر صورت می‌گیرد. نوشیدن یکباره حجم زیادی از آب باعث تهوع و فشار به دیافراگم می‌شود، در حالی که جرعه‌های کوچک و پیوسته هیدراتاسیون بافت‌ها را بدون اختلال گوارشی حفظ می‌کند.
        </p>
        <div className="p-3.5 rounded-2xl bg-teal-500/10 border-r-4 border-teal-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400 font-black mb-1">
            <Icon name="timer" size={16} />
            <span>دمای بهینه آب</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            دمای خنک (حدود ۱۵ درجه سانتی‌گراد) سرعت تخلیه معده را تسریع کرده و به کاهش دمای مرکزی بدن حین تمرین کمک می‌کند.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'cellular-osmosis',
    type: 'article',
    category: 'اسمز و جذب سلولی',
    duration: '۴ دقیقه مطالعه',
    date: '۶ روز پیش',
    title: 'اشباع اسمزی سلولی در برابر احتباس آب زیرپوستی',
    excerpt: 'تفاوت تجمع آب داخل عضله (سفتی و پری فیبرها) با احتباس آب زیرپوستی ناشی از استرس و کورتیزول بالا.',
    gradient: 'from-sky-900 via-indigo-950 to-slate-950',
    emojis: ['🔬', '🌊', '🧬'],
    author: { name: 'دکتر هدی معتمد', role: 'پاتولوژیست و پژوهشگر زیست‌شناسی' },
    tags: ['اسمز', 'آب_درون_سلولی', 'کورتیزول'],
  },
  {
    id: 'glycerol-hyperhydration',
    type: 'video',
    category: 'هایپرهیدراتاسیون پیشرفته',
    duration: '۰۳:۲۰',
    date: 'هفته پیش',
    title: 'گلیسرول و احتباس اسمزی آب درون سلولی در تمرینات پرتعریق تابستان',
    excerpt: 'چگونه مصرف گلیسرول همراه با آب، حجم مایعات درون‌عروقی را قبل از شروع تمرینات شدید افزایش می‌دهد؟',
    gradient: 'from-blue-900 via-sky-950 to-slate-950',
    emojis: ['🧪', '💧', '☀️'],
    author: { name: 'دکتر شاهرخ انوری', role: 'متخصص فیزیولوژی محیطی و ورزشی' },
    tags: ['گلیسرول', 'هایپرهیدراتاسیون', 'تعریق', 'گرما'],
  },
  {
    id: 'urine-specific-gravity-chart',
    type: 'guide',
    category: 'پایش هیدراتاسیون',
    duration: '۲ دقیقه مطالعه',
    date: 'هفته پیش',
    title: 'رنگ ادرار و شاخص وزن مخصوص (USG): سنجش دقت آب‌رسانی سلولی در خانه',
    excerpt: 'جدول استاندارد آرمسترانگ برای تفکیک کم‌آبی واقعی از مصرف ویتامین B؛ چگونه از خطای بصری رنگ ادرار جلوگیری کنیم؟',
    gradient: 'from-sky-950 via-teal-950 to-slate-950',
    emojis: ['📊', '💧', '🚽'],
    author: { name: 'دکتر پریسا رادمنش', role: 'نفرولوژیست و مشاور تیم‌های ملی' },
    tags: ['USG', 'رنگ_ادرار', 'هیدراتاسیون', 'ویتامین_B'],
  },
  {
    id: 'sweat-rate-testing-protocol',
    type: 'article',
    category: 'محاسبه نرخ تعریق',
    duration: '۳ دقیقه مطالعه',
    date: 'هفته پیش',
    title: 'تست میدانی نرخ تعریق شخصی (Sweat Rate): چه مقدار آب در هر ساعت تمرین از دست می‌دهید؟',
    excerpt: 'پروتکل وزن‌کشی قبل و بعد از تمرین برای تخمین دقیق میلی‌لیتر آب مورد نیاز به ازای هر ۶۰ دقیقه ورزش سنگین.',
    gradient: 'from-cyan-900 via-blue-950 to-slate-950',
    author: { name: 'پیام فرخی', role: 'مربی تخصصی دوهای استقامت و تری‌اتلون' },
    tags: ['نرخ_تعریق', 'وزن_کشی', 'الکترولیت', 'استقامت'],
  },
]

export default function HydrationBlogCard() {
  const [viewMode, setViewMode] = useState('carousel')
  const [selectedPostIndex, setSelectedPostIndex] = useState(0)
  const { posts } = useCategoryArticles('hydration', HYDRATION_EDUCATIONAL_POSTS)

  const activePost = posts[selectedPostIndex] || posts[0]

  return (
    <div className="space-y-3 mb-4" style={{ direction: 'rtl' }}>
      {/* Header with Mode Toggle */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <CardIcon name="drop" tone="sky" size="sm" />
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
              آموزش و وبلاگ هیدراتاسیون
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
              دینامیک سیالات، الکترولیت‌ها و عملکرد عضلانی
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
                ? 'bg-[var(--surface)] text-sky-600 dark:text-sky-400 font-black shadow-2xs'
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
                ? 'bg-[var(--surface)] text-sky-600 dark:text-sky-400 font-black shadow-2xs'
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
                    ? 'border-sky-500 bg-sky-500/10 text-sky-700 dark:text-sky-300 shadow-2xs font-black'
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
