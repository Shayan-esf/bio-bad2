import { useState } from 'react'
import { Carousel, BlogCard, Icon, CardIcon } from '@shared/ui/index'
import { useCategoryArticles } from '../../today/useCategoryArticles.jsx'

const CAFFEINE_EDUCATIONAL_POSTS = [
  {
    id: 'caffeine-adenosine-blockade',
    type: 'video',
    category: 'نوروفارماکولوژی',
    duration: '۰۳:۱۵',
    date: 'امروز',
    title: 'مسدودسازی گیرنده‌های آدنوزین: چرا کافئین انرژی تولید نمی‌کند؟',
    excerpt: 'کافئین مولکول انرژی‌زا نیست، بلکه آنتاگونیست رقابتی گیرنده‌های A1 و A2A آدنوزین مغز است که سیگنال خستگی را موقتاً خاموش می‌کند.',
    gradient: 'from-amber-900 via-stone-900 to-slate-950',
    emojis: ['☕', '🧠', '⚡'],
    author: { name: 'دکتر مازیار کیان', role: 'متخصص داروشناسی و نوروفیزیولوژی' },
    tags: ['آدنوزین', 'گیرنده‌ها', 'هوشیاری', 'خستگی_عصبی'],
    content: (
      <>
        <p>
          در طول روز با سوخت‌وساز مغزی، مولکول آدنوزین در فضای سیناپسی تجمع می‌یابد تا فشار خواب ایجاد کند. ساختار شیمیایی کافئین شباهت خیره‌کننده‌ای به آدنوزین دارد و بدون فعال‌سازی گیرنده، آن را اشغال می‌کند تا مغز متوجه سیگنال انباشت خستگی نشود.
        </p>
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border-r-4 border-amber-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-black mb-1">
            <Icon name="lightbulb" size={16} />
            <span>سقوط انرژی پس از تجزیه (Caffeine Crash)</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            با پاک‌سازی کافئین توسط کبد، موج انباشته‌شده آدنوزین ناگهان گیرنده‌ها را بمباران کرده و افت شدید انرژی و خواب‌آلودگی رخ می‌دهد.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'pre-workout-timing-peak',
    type: 'guide',
    category: 'زمان‌بندی پیش از تمرین',
    duration: '۲ دقیقه مطالعه',
    date: 'دیروز',
    title: 'تایمینگ طلایی قبل از تمرین: اوج غلظت پلاسمایی در ۴۵ دقیقه',
    excerpt: 'چرا نوشیدن قهوه در رختکن باشگاه دیر است؟ راهنمای رسیدن به بیشترین انگیزش عصبی و قدرت عضلانی در سنگین‌ترین ست‌ها.',
    gradient: 'from-orange-800 via-amber-950 to-slate-950',
    emojis: ['⏱️', '🏋️', '🔥'],
    author: { name: 'آرمان فریدونی', role: 'مربی بدنسازی و وزنه‌برداری' },
    tags: ['پری_ورکاوت', 'قدرت', 'تایمینگ', 'انگیزش'],
    content: (
      <>
        <p>
          جذب کافئین از مخاط معده و روده کوچک آغاز شده و اوج غلظت آن در خون (Cmax) معمولاً بین ۴۵ تا ۶۰ دقیقه پس از مصرف رخ می‌دهد. مصرف ۳ تا ۶ میلی‌گرم به ازای هر کیلوگرم وزن بدن، بازده توان انفجاری و تحمل درد ناشی از اسیدلاکتیک را بهبود می‌بخشد.
        </p>
        <div className="p-3.5 rounded-2xl bg-orange-500/10 border-r-4 border-orange-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-orange-700 dark:text-orange-400 font-black mb-1">
            <Icon name="timer" size={16} />
            <span>فرمول دوز بهینه</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            برای یک ورزشکار ۷۵ کیلویی، ۲۰۰ تا ۲۵۰ میلی‌گرم کافئین خالص (معادل یک اسپرسوی دوبل قوی) حدود ۵۰ دقیقه قبل از ست‌های اصلی بهترین بالانس تحریک را بدون لرزش دست به همراه دارد.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'caffeine-half-life-sleep',
    type: 'article',
    category: 'بهداشت خواب و کات‌آف',
    duration: '۳ دقیقه مطالعه',
    date: '۴ روز پیش',
    title: 'نیمه‌عمر ۵ تا ۷ ساعته: چرا مصرف بعدازظهر خواب عمیق را نابود می‌کند؟',
    excerpt: 'حتی اگر راحت به خواب بروید، حضور کافئین در خون مراحل ترمیمی امواج دلتا (SWS) را تا ۳۰ درصد تخریب می‌کند.',
    gradient: 'from-rose-900 via-purple-950 to-slate-950',
    emojis: ['🌙', '⏳', '📉'],
    author: { name: 'دکتر سپهر راد', role: 'متخصص علوم اعصاب' },
    tags: ['نیمه‌عمر', 'کات‌آف', 'خواب_عمیق', 'سم‌زدایی_کبدی'],
    content: (
      <>
        <p>
          آنزیم سیتوکروم P450 1A2 در کبد مسئول متابولیسم کافئین است. با نیمه‌عمر متوسط ۶ ساعت، اگر ساعت ۱۶:۰۰ یک فنجان حاوی ۲۰۰ میلی‌گرم کافئین بنوشید، در ساعت ۲۲:۰۰ هنوز ۱۰۰ میلی‌گرم و در ساعت ۴:۰۰ صبح ۵۰ میلی‌گرم کافئین فعال در مغز شما وجود دارد که ساختار خواب عمیق را متلاشی می‌کند.
        </p>
        <div className="p-3.5 rounded-2xl bg-rose-500/10 border-r-4 border-rose-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-rose-700 dark:text-rose-400 font-black mb-1">
            <Icon name="shield" size={16} />
            <span>قاعده مرز زمانی (Cutoff Time)</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            قطع قطعی مصرف کافئین حداقل ۸ تا ۱۰ ساعت قبل از ساعت به خواب رفتن، ضامن حفظ موج ترشح هورمون رشد شبانه است.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'tolerance-reset-protocol',
    type: 'article',
    category: 'مدیریت تلرانس',
    duration: '۴ دقیقه مطالعه',
    date: '۶ روز پیش',
    title: 'پروتکل ریست گیرنده‌ها: دوره استراحت ۷ روزه از محرک‌ها',
    excerpt: 'با مصرف مداوم، بدن گیرنده‌های آدنوزین بیشتری می‌سازد؛ چگونه با کاهش تدریجی، اثر جادویی روزهای اول را بازگردانیم؟',
    gradient: 'from-stone-850 via-zinc-900 to-slate-950',
    emojis: ['🔄', '🛡️', '🌿'],
    author: { name: 'تیم پژوهشی openGym', role: 'فیزیولوژی ورزشی' },
    tags: ['تلرانس', 'ریست_کافئین', 'حساسیت'],
  },
  {
    id: 'caffeine-l-theanine-synergy',
    type: 'video',
    category: 'هم‌افزایی نوتروپیک',
    duration: '۰۳:۳۰',
    date: 'هفته پیش',
    title: 'ترکیب کافئین و ال-تئینین (L-Theanine): تمرکز لیزری بدون لرزش و تپش قلب',
    excerpt: 'چگونه نسبت طلایی ۱ به ۲ کافئین و تئینین، انگیختگی عصبی را بدون افزایش فشار خون و اضطراب حفظ می‌کند؟',
    gradient: 'from-amber-900 via-yellow-950 to-slate-950',
    emojis: ['🍵', '⚡', '🧠'],
    author: { name: 'دکتر شایان صبوری', role: 'متخصص نوروفارماکولوژی ورزشی' },
    tags: ['نوتروپیک', 'تئینین', 'کافئین', 'تمرکز_لیزری'],
  },
  {
    id: 'caffeine-cyp1a2-genetics',
    type: 'article',
    category: 'ژنتیک و متابولیسم',
    duration: '۳ دقیقه مطالعه',
    date: 'هفته پیش',
    title: 'ژن CYP1A2: آیا شما متابولیزه‌کننده سریع یا کند کافئین در کبد هستید؟',
    excerpt: 'چرا برای نیمی از افراد کافئین باعث رکوردشکنی می‌شود اما برای گروه دیگر افت توان و استرس شدید به همراه دارد؟',
    gradient: 'from-stone-900 via-amber-950 to-slate-950',
    emojis: ['🧬', '🔬', '☕'],
    author: { name: 'دکتر فرنوش دادرس', role: 'متخصص ژنتیک ورزشی' },
    tags: ['CYP1A2', 'ژنتیک', 'کبد', 'متابولیسم_کافئین'],
  },
  {
    id: 'caffeine-washout-cycling',
    type: 'guide',
    category: 'پروتکل چرخش کافئین',
    duration: '۲ دقیقه مطالعه',
    date: 'هفته پیش',
    title: 'چرخه مصرف و دوره شست‌وشو (Washout): پیشگیری از اشباع گیرنده‌ها',
    excerpt: 'پروتکل ۳ هفته مصرف و ۱ هفته کاهش تدریجی؛ نحوه بازگرداندن حساسیت گیرنده‌های مغزی به کافئین بدون سردرد خماری.',
    gradient: 'from-orange-950 via-stone-900 to-slate-950',
    emojis: ['🔄', '⏱️', '☕'],
    author: { name: 'تیم پژوهشی بیوپاد', role: 'دپارتمان فیزیولوژی' },
    tags: ['واش‌اوت', 'سیکل_کافئین', 'گیرنده‌های_مغز', 'تحمل'],
  },
]

export default function CaffeineBlogCard() {
  const [viewMode, setViewMode] = useState('carousel')
  const [selectedPostIndex, setSelectedPostIndex] = useState(0)
  const { posts } = useCategoryArticles('caffeine', CAFFEINE_EDUCATIONAL_POSTS)

  const activePost = posts[selectedPostIndex] || posts[0]

  return (
    <div className="space-y-3 mb-4" style={{ direction: 'rtl' }}>
      {/* Header with Mode Toggle */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <CardIcon name="coffee" tone="amber" size="sm" />
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
              آموزش و وبلاگ کافئین
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
              فارماکوکینتیک، تایمینگ تمرین و پنجره خواب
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
