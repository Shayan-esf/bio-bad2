import { useState } from 'react'
import { Carousel, BlogCard, Icon, CardIcon } from '@shared/ui/index'
import { useCategoryArticles } from '../../today/useCategoryArticles.jsx'

const NUTRITION_EDUCATIONAL_POSTS = [
  {
    id: 'leucine-mps-threshold',
    type: 'video',
    category: 'هایپرتروفی و پروتئین',
    duration: '۰۴:۱۵',
    date: 'امروز',
    title: 'آستانه لوسین: فعال‌ساز کلیدی مسیر mTOR و سنتز عضله (MPS)',
    excerpt: 'برای شروع سنتز پروتئین عضلانی، هر وعده غذایی باید حاوی حداقل ۲.۵ تا ۳ گرم اسیدآمینه لوسین باشد.',
    gradient: 'from-amber-800 via-orange-950 to-slate-950',
    emojis: ['🥩', '⚡', '🍗'],
    author: { name: 'دکتر ارژنگ مهرابی', role: 'متخصص بیوشیمی ورزشی' },
    tags: ['لوسین', 'mTOR', 'سنتز_پروتئین', 'عضله‌سازی'],
    content: (
      <>
        <p>
          فرآیند ساخت پروتئین عضلانی مانند یک کلید قطع و وصل رفتار می‌کند. اسیدآمینه لوسین نقش ماشه را در فعال‌سازی کمپلکس آنزیمی mTORC1 ایفا می‌کند. اگر غلظت لوسین در یک وعده به آستانه مورد نیاز نرسد، سنتز پروتئین حتی با وجود دریافت کالری کافی فعال نمی‌شود.
        </p>
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border-r-4 border-amber-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-black mb-1">
            <Icon name="lightbulb" size={16} />
            <span>قاعده آستانه لوسین</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            ۳۰ گرم پروتئین وی یا ۱۴۰ گرم فیله مرغ معمولاً مقدار لوسین لازم برای فعال کردن کامل مسیر ساخت عضله را فراهم می‌کند.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'creatine-saturation',
    type: 'article',
    category: 'راهنمای مکمل‌ها',
    duration: '۳ دقیقه مطالعه',
    date: 'دیروز',
    title: 'کراتین مونوهیدرات: پروتکل بهینه بارگیری در برابر مصرف مستمر ۵ گرم',
    excerpt: 'آیا فاز بارگیری ۲۰ گرمی واقعاً لازم است یا مصرف روزانه ۵ گرم بهترین استراتژی بلندمدت است؟',
    gradient: 'from-orange-800 via-amber-950 to-slate-950',
    emojis: ['🧪', '💥', '🥛'],
    author: { name: 'کاوه انصاری', role: 'مربی تغذیه ورزشی فیتنس' },
    tags: ['کراتین', 'ATP', 'قدرت', 'فسفوکراتین'],
    content: (
      <>
        <p>
          کراتین مونوهیدرات با افزایش ذخایر فسفوکراتین درون عضلانی، تولید مجدد ATP را در ست‌های پرفشار سرعتی و قدرتی تسریع می‌کند. تحقیقات علمی اثبات کرده‌اند مصرف روزانه ۳ تا ۵ گرم بدون فاز بارگیری، طی ۳ تا ۴ هفته همان سطح اشباع سلولی را بدون عوارض گوارشی ایجاد می‌کند.
        </p>
        <div className="p-3.5 rounded-2xl bg-orange-500/10 border-r-4 border-orange-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400 font-black mb-1">
            <Icon name="bolt" size={16} />
            <span>زمان‌بندی مصرف</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            مصرف کراتین به همراه یک وعده حاوی کربوهیدرات و پروتئین پس از تمرین، به دلیل ترشح انسولین، سرعت ورود آن به فیبرهای عضلانی را بالا می‌برد.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'protein-distribution',
    type: 'article',
    category: 'زمان‌بندی تغذیه',
    duration: '۴ دقیقه مطالعه',
    date: '۳ روز پیش',
    title: 'توزیع بهینه پروتئین در ۳ تا ۵ وعده روزانه',
    excerpt: 'چرا فاصله زمانی ۳ تا ۴ ساعت میان وعده‌های پروتئینی تعادل مثبت نیتروژن را در کل شبانه‌روز حفظ می‌کند؟',
    gradient: 'from-amber-900 via-stone-900 to-slate-950',
    emojis: ['🍳', '🐟', '🥗'],
    author: { name: 'تیم علمی openGym', role: 'پژوهش فیزیولوژی' },
    tags: ['نیتروژن', 'وعده‌ها', 'آنابولیک'],
    content: (
      <>
        <p>
          پدیده Muscle Full Effect نشان می‌دهد که پس از دریافت یک وعده سرشار از پروتئین، سنتز پروتئین برای حدود ۲ ساعت اوج گرفته و سپس به سطح پایه بازمی‌گردد. بنابراین تقسیم پروتئین روزانه به جای مصرف یکجای آن در یک وعده، تحریک عضلانی را در کل روز در وضعیت فعال نگه می‌دارد.
        </p>
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border-r-4 border-amber-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-black mb-1">
            <Icon name="shield" size={16} />
            <span>تعادل نیتروژن</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            ۰.۴ تا ۰.۵ گرم پروتئین به ازای هر کیلو وزن بدن در هر وعده (۳ تا ۵ وعده در روز) نرخ بهینه ساخت عضلانی را تثبیت می‌کند.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'vitamin-synergy',
    type: 'video',
    category: 'ریزمغذی‌ها و ایمنی',
    duration: '۰۳:۲۰',
    date: '۶ روز پیش',
    title: 'هم‌افزایی ویتامین D3، منیزیم و زینک در ریکاوری و توان تستوسترون',
    excerpt: 'چگونه کمبود منیزیم می‌تواند جذب ویتامین دی را مسدود کرده و ریکاوری بافت همبند را کند کند؟',
    gradient: 'from-emerald-900 via-teal-950 to-slate-950',
    emojis: ['☀️', '💊', '🛡️'],
    author: { name: 'دکتر یاسمن فروغی', role: 'داروساز و متخصص مکمل‌ها' },
    tags: ['ویتامین_D3', 'منیزیم', 'زینک', 'ایمنی'],
  },
  {
    id: 'ashwagandha-cortisol-control',
    type: 'video',
    category: 'گیاهان آداپتوژن',
    duration: '۰۳:۴۰',
    date: 'هفته پیش',
    title: 'عصاره آشواگاندا: سرکوب کورتیزول و بهبود نسبت تستوسترون به کورتیزول',
    excerpt: 'تأثیر مصرف عصاره استاندارد با غلظت بالای ویتانولیدها در کاهش استرس تمرینی و مهار کاتابولیسم عضلانی.',
    gradient: 'from-amber-950 via-yellow-950 to-slate-950',
    emojis: ['🌿', '🧪', '🛡️'],
    author: { name: 'دکتر مسعود زرین‌کمر', role: 'متخصص داروسازی و مکمل‌ها' },
    tags: ['آشواگاندا', 'کورتیزول', 'تستوسترون', 'آداپتوژن'],
  },
  {
    id: 'post-workout-carb-timing',
    type: 'article',
    category: 'بازسازی گلیکوژن',
    duration: '۳ دقیقه مطالعه',
    date: 'هفته پیش',
    title: 'پنجره بازسازی گلیکوژن: نرخ ترشح انسولین و ورود گلوکز به عضله',
    excerpt: 'چرا مصرف کربوهیدرات‌های با شاخص گلیسمی بالا بلافاصله پس از تمرین، ناقل GLUT-4 را به حداکثر می‌رساند؟',
    gradient: 'from-orange-950 via-amber-900 to-slate-950',
    emojis: ['🍚', '⚡', '🥔'],
    author: { name: 'فرزانه افشار', role: 'کارشناس ارشد تغذیه ورزشی' },
    tags: ['گلیکوژن', 'انسولین', 'GLUT4', 'کربوهیدرات'],
  },
  {
    id: 'omega-3-anabolic-sensitivity',
    type: 'article',
    category: 'اسیدهای چرب ضروری',
    duration: '۴ دقیقه مطالعه',
    date: 'هفته پیش',
    title: 'اسیدهای چرب امگا ۳ (EPA & DHA): افزایش حساسیت غشای سلول به اسیدهای آمینه',
    excerpt: 'چگونه ترکیب EPA و DHA سیالیت غشای فیبر عضلانی را افزایش داده و سنتز پروتئین را تقویت می‌کند؟',
    gradient: 'from-amber-900 via-stone-900 to-slate-950',
    emojis: ['🐟', '🧬', '🧠'],
    author: { name: 'دکتر علی‌اکبر دانا', role: 'پژوهشگر بیولوژی مولکولی و لیپیدها' },
    tags: ['امگا۳', 'EPA', 'DHA', 'غشای_سلولی'],
  },
]

export default function NutritionBlogCard() {
  const [viewMode, setViewMode] = useState('carousel')
  const [selectedPostIndex, setSelectedPostIndex] = useState(0)
  const { posts } = useCategoryArticles('nutrition', NUTRITION_EDUCATIONAL_POSTS)

  const activePost = posts[selectedPostIndex] || posts[0]

  return (
    <div className="space-y-3 mb-4" style={{ direction: 'rtl' }}>
      {/* Header with Mode Toggle */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <CardIcon name="flame" tone="amber" size="sm" />
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
              آموزش و وبلاگ تغذیه و پروتئین
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
              سنتز پروتئین عضلانی، مکمل‌ها و هایپرتروفی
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
                ? 'bg-[var(--surface)] text-amber-600 dark:text-amber-400 font-black shadow-2xs'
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
                ? 'bg-[var(--surface)] text-amber-600 dark:text-amber-400 font-black shadow-2xs'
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
                    ? 'border-amber-500 bg-amber-500/10 text-amber-700 dark:text-amber-300 shadow-2xs font-black'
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
