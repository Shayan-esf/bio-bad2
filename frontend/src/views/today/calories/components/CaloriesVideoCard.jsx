import { useState } from 'react'
import { Carousel, BlogCard, Icon, CardIcon } from '../../../../components/ui'

const EDUCATIONAL_POSTS = [
  {
    id: 'protein-science',
    type: 'video',
    category: 'تغذیه ورزشی',
    duration: '۰۴:۲۵',
    date: 'امروز',
    title: 'چرا شمردن کالری بدون پروتئین کافی جواب نمی‌دهد؟',
    excerpt: 'بدون دریافت پروتئین کافی در دوران کسر کالری، وزن از دست رفته بیشتر از بافت عضلانی است تا چربی خالص.',
    gradient: 'from-emerald-800 via-teal-900 to-slate-900',
    emojis: ['🥩', '🥗', '🥑'],
    author: { name: 'دکتر آرش کیانی', role: 'متخصص فیزیولوژی تغذیه' },
    tags: ['پروتئین', 'کسر_کالری', 'متابولیسم', 'عضله'],
    content: (
      <>
        <p>
          شمارش کالری اصل پایه تعادل انرژی است، اما کیفیت کالری تعیین می‌کند که چه بافتی در بدن سوزانده یا ساخته شود. کسر کالری بدون پروتئین کافی (حداقل ۱.۸ تا ۲.۲ گرم به ازای هر کیلو وزن بدن) سیستم ایمنی را ضعیف کرده و باعث افت نرخ سوخت‌وساز پایه می‌شود.
        </p>
        <div className="p-3.5 rounded-2xl bg-emerald-500/10 border-r-4 border-emerald-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-black mb-1">
            <Icon name="lightbulb" size={16} />
            <span>نکته کلیدی علمی</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            اثر ترموژنیک پروتئین (TEF) تا ۳ برابر بیشتر از چربی و کربوهیدرات است؛ یعنی هضم پروتئین خود کالری می‌سوزاند.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'carb-timing',
    type: 'article',
    category: 'راهنمای کاربردی',
    duration: '۳ دقیقه مطالعه',
    date: 'دیروز',
    title: 'زمان‌بندی مصرف کربوهیدرات در روزهای تمرین پرفشار',
    excerpt: 'استراتژی جای‌گذاری کربوهیدرات در پنجره قبل و بعد تمرین برای پر کردن ذخایر گلیکوژن و ترشح انسولین بهینه.',
    gradient: 'from-amber-700 via-orange-900 to-slate-900',
    emojis: ['🍚', '🍌', '⚡'],
    author: { name: 'سارا رهنما', role: 'مربی بدنسازی و تغذیه' },
    tags: ['کربوهیدرات', 'گلیکوژن', 'ریکاوری'],
    content: (
      <>
        <p>
          کربوهیدرات دشمن چربی‌سوزی نیست؛ ابزار عملکرد تمرینی است. مصرف کربوهیدرات‌های پیچیده ۲ ساعت قبل از تمرین توان خروجی را تضمین کرده و مصرف کربوهیدرات با شاخص گلیسمی بالاتر بعد از تمرین جذب اسیدهای آمینه را تسریع می‌کند.
        </p>
        <div className="p-3.5 rounded-2xl bg-amber-500/10 border-r-4 border-amber-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-amber-700 dark:text-amber-400 font-black mb-1">
            <Icon name="bolt" size={16} />
            <span>پنجره آنابولیک</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            پس از تمرین سنگین، حساسیت عضلات به انسولین به اوج می‌رسد و کربوهیدرات مستقیماً به گلیکوژن عضلانی تبدیل می‌شود.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'healthy-fats',
    type: 'article',
    category: 'هورمون و سلامت',
    duration: '۴ دقیقه مطالعه',
    date: '۳ روز پیش',
    title: 'نقش چربی‌های مفید در تنظیم تستوسترون و سیری پایدار',
    excerpt: 'چرا رساندن چربی رژیم به زیر ۱۵ درصد کالری کل می‌تواند ریکاوری و سطح انرژی را نابود کند؟',
    gradient: 'from-purple-800 via-indigo-950 to-slate-900',
    emojis: ['🥑', '🥜', '🫒'],
    author: { name: 'تیم علمی openGym', role: 'پژوهش فیزیولوژی' },
    tags: ['چربی_سالم', 'هورمون', 'تستوسترون'],
    content: (
      <>
        <p>
          کلسترول و اسیدهای چرب امگا-۳ پیش‌ساز هورمون‌های استروئیدی مانند تستوسترون هستند. افت شدید چربی در رژیم غذایی باعث پرخوری ناخواسته ناشی از عدم ترشح هورمون‌های سیری (لپتین) می‌شود.
        </p>
        <div className="p-3.5 rounded-2xl bg-purple-500/10 border-r-4 border-purple-500 text-[var(--label)] my-3">
          <div className="flex items-center gap-2 text-purple-700 dark:text-purple-400 font-black mb-1">
            <Icon name="shield" size={16} />
            <span>سلامت هورمونی</span>
          </div>
          <p className="text-[11.5px] leading-relaxed">
            حداقل ۰.۸ گرم چربی به ازای هر کیلوگرم وزن بدن برای عملکرد طبیعی غدد درون‌ریز ضروری است.
          </p>
        </div>
      </>
    ),
  },
  {
    id: 'hydration-metabolism',
    type: 'video',
    category: 'الکترولیت و متابولیسم',
    duration: '۰۳:۱۰',
    date: '۵ روز پیش',
    title: 'هیدراتاسیون و دفع سدیم: کلید کات عضلانی بدون افت قدرت',
    excerpt: 'نحوه هماهنگ‌سازی مصرف آب با شدت تعریق و میزان بارگیری نمک برای برجسته‌تر شدن رگ‌ها و عضلات.',
    gradient: 'from-sky-800 via-blue-950 to-slate-900',
    emojis: ['💧', '🧂', '🧊'],
    author: { name: 'امیر رضایی', role: 'مربی ملی پرورش اندام' },
    tags: ['آب', 'سدیم', 'کات_عضلانی'],
  },
]

export default function CaloriesVideoCard() {
  // Display mode: 'carousel' (cards slider) | 'blog' (full article reader view)
  const [viewMode, setViewMode] = useState('carousel')
  const [selectedPostIndex, setSelectedPostIndex] = useState(0)

  const activePost = EDUCATIONAL_POSTS[selectedPostIndex] || EDUCATIONAL_POSTS[0]

  return (
    <div className="space-y-3" style={{ direction: 'rtl' }}>
      {/* Header with Mode Toggle Button */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2.5">
          <CardIcon name="lightbulb" tone="emerald" size="sm" />
          <div>
            <h3 className="text-sm font-black text-[var(--label)] m-0 leading-tight">
              آموزش و وبلاگ تغذیه
            </h3>
            <span className="text-[11px] font-medium text-[var(--label-2)] block mt-0.5">
              محتوای علمی و تجربیات قهرمانان
            </span>
          </div>
        </div>

        {/* Mode Switcher: Carousel vs Blog Reader */}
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
            <span>کاروسل</span>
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
            <span>حالت وبلاگی</span>
          </button>
        </div>
      </div>

      {/* Carousel View */}
      {viewMode === 'carousel' && (
        <Carousel
          items={EDUCATIONAL_POSTS}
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

      {/* Full Blog Article Reader Mode ("حالت وبلاگی") */}
      {viewMode === 'blog' && (
        <div className="space-y-3">
          {/* Post Selector Tabs in Blog Mode */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
            {EDUCATIONAL_POSTS.map((post, idx) => (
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

          {/* Full Article Card */}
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
