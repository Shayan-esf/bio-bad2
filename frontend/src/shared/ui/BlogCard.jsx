import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from './Icon.jsx'

/**
 * Universal Blog / Article / Video Media Component
 * Modes:
 * - 'card': Compact card for carousels, lists, and feeds
 * - 'blog': Full standalone blog article view with rich typography & callouts
 * Also supports interactive click-to-expand into full blog reading modal.
 */
export default function BlogCard({
  title = '',
  category = 'تغذیه ورزشی',
  type = 'article', // 'article' | 'video' | 'guide' | 'tip'
  duration = '۳ دقیقه مطالعه',
  date = 'امروز',
  author = { name: 'تیم علمی openGym', role: 'متخصص تغذیه' },
  image,
  gradient = 'from-emerald-800 via-teal-900 to-slate-900',
  emojis = ['🥗', '🥑', '🥩'],
  excerpt = '',
  content,
  tags = [],
  mode = 'card', // 'card' | 'blog'
  className = '',
  onOpen,
}) {
  const [isOpenModal, setIsOpenModal] = useState(false)

  const isVideo = type === 'video'

  const handleCardClick = () => {
    if (onOpen) {
      onOpen()
    } else {
      setIsOpenModal(true)
    }
  }

  // Standalone full blog article mode
  if (mode === 'blog') {
    return (
      <article className={`card select-none overflow-hidden p-0 ${className}`}>
        {/* Blog Hero Header */}
        <div className={`relative h-48 w-full bg-gradient-to-br ${gradient} flex items-center justify-center p-6 text-white overflow-hidden`}>
          {image && <img src={image} alt="" className="absolute inset-0 size-full object-cover" />}
          {!image && <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />}
          <div className={`flex items-center gap-6 opacity-30 pointer-events-none ${image ? 'hidden' : ''}`}>
            {emojis.map((emoji, i) => (
              <span key={i} className="text-4xl">{emoji}</span>
            ))}
          </div>

          <div className="absolute top-4 right-4 flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-[11px] font-bold">
              {category}
            </span>
            <span className="px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-md text-[11px] font-mono">
              {duration}
            </span>
          </div>

          {isVideo && (
            <div className="relative w-14 h-14 rounded-full bg-white/90 text-emerald-800 flex items-center justify-center shadow-lg">
              <Icon name="play" size={26} className="mr-0.5" />
            </div>
          )}
        </div>

        {/* Blog Content Body */}
        <div className="p-5" style={{ direction: 'rtl' }}>
          <div className="flex items-center justify-between text-xs text-[var(--label-2)] mb-3">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 font-bold flex items-center justify-center text-[10px]">
                {author.name[0]}
              </span>
              <span className="font-bold">{author.name}</span>
              <span>•</span>
              <span>{author.role}</span>
            </div>
            <span>{date}</span>
          </div>

          <h1 className="text-lg font-black text-[var(--label)] leading-snug mb-3">
            {title}
          </h1>

          {excerpt && (
            <p className="text-xs text-[var(--label-2)] leading-relaxed mb-4 pb-3 border-b border-black/5 dark:border-white/5 font-medium">
              {excerpt}
            </p>
          )}

          {/* Formatted Content Area */}
          <div className="space-y-4 text-xs text-[var(--label)] leading-loose">
            {content || (
              <>
                <p>
                  در مسیر تناسب اندام، مدیریت انرژی و تغذیه اصولی تعیین‌کننده سلامت هورمونی و حفظ بافت خالص عضلانی است. شمارش کالری به تنهایی تضمین‌کننده نتیجه پایدار نیست؛ نسبت درشت‌مغذی‌ها و زمان‌بندی مصرف نقشی کلیدی در بازدهی متابولیک ایفا می‌کنند.
                </p>

                {/* Key Insight Callout */}
                <div className="p-3.5 rounded-2xl bg-emerald-500/10 border-r-4 border-emerald-500 text-[var(--label)] my-3">
                  <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-black mb-1">
                    <Icon name="lightbulb" size={16} />
                    <span>نکته کلیدی علمی</span>
                  </div>
                  <p className="text-[11.5px] leading-relaxed text-[var(--label)]">
                    کمبود پروتئین در دوران کسر کالری باعث کاهش ترشح هورمون‌های سیری و افت سرعت متابولیسم پایه (BMR) تا بیش از ۱۵٪ می‌شود.
                  </p>
                </div>

                <h3 className="text-xs font-black text-[var(--label)] pt-2">
                  راهکارهای عملی:
                </h3>
                <ul className="space-y-1.5 list-disc pr-4 text-[11.5px] text-[var(--label-2)]">
                  <li>در هر وعده حداقل ۲۵ تا ۳۵ گرم پروتئین خالص دریافت کنید.</li>
                  <li>بیشترین سهم کربوهیدرات را در پنجره ۲ ساعت قبل و بعد از تمرین قرار دهید.</li>
                  <li>چربی‌های غیراشباع (زیتون، گردو، آووکادو) را برای تنظیم هورمونی حذف نکنید.</li>
                </ul>
              </>
            )}
          </div>

          {/* Tags */}
          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-5 pt-3 border-t border-black/5 dark:border-white/5">
              {tags.map((tag, i) => (
                <span
                  key={i}
                  className="px-2.5 py-1 rounded-lg bg-[var(--surface-2)] text-[10.5px] text-[var(--label-2)] font-bold"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>
    )
  }

  // Default 'card' mode
  return (
    <>
      <div
        onClick={handleCardClick}
        className={`card select-none overflow-hidden group p-3.5 hover:shadow-md transition-all duration-300 cursor-pointer ${className}`}
        style={{ direction: 'rtl' }}
      >
        {/* Thumbnail Hero Box */}
        <div className="relative h-36 w-full rounded-2xl overflow-hidden group-hover:scale-[1.01] transition-transform duration-300">
          <div className={`absolute inset-0 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            {image && <img src={image} alt="" className="absolute inset-0 size-full object-cover" />}
            {/* Ambient pattern */}
            {!image && <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />}

            {/* Emojis / silhouette visual */}
            <div className={`flex items-center gap-6 opacity-30 text-white pointer-events-none ${image ? 'hidden' : ''}`}>
              {emojis.map((emoji, i) => (
                <span key={i} className="text-4xl">{emoji}</span>
              ))}
            </div>
          </div>

          {/* Dark Glass Overlay */}
          <div className={`absolute inset-0 transition-colors ${image ? 'bg-black/10' : 'bg-black/40 group-hover:bg-black/30'}`} />

          {/* Center Icon badge */}
          <div className="absolute inset-0 flex items-center justify-center">
            {isVideo ? (
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="w-12 h-12 rounded-full bg-white/90 backdrop-blur-md text-emerald-800 flex items-center justify-center shadow-lg"
              >
                <Icon name="play" size={22} className="mr-0.5" />
              </motion.div>
            ) : !image ? (
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                className="w-10 h-10 rounded-full bg-white/80 dark:bg-black/70 backdrop-blur-md text-emerald-600 dark:text-emerald-400 flex items-center justify-center shadow-md"
              >
                <Icon name="note" size={18} />
              </motion.div>
            ) : null}
          </div>

          {/* Category Chip */}
          <div className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] font-bold">
            {category}
          </div>

          {/* Duration Badge */}
          <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-black/70 backdrop-blur-sm text-white text-[10px] font-mono font-bold flex items-center gap-1">
            {isVideo && <Icon name="play" size={9} />}
            <span>{duration}</span>
          </div>
        </div>

        {/* Text Details */}
        <div className="pt-3 pb-1 px-1 text-right">
          <div className="flex items-center justify-between text-[10.5px] text-[var(--label-2)] mb-1">
            <span className="font-bold">{author.name}</span>
            <span>{date}</span>
          </div>

          <h4 className="text-[13px] font-black text-[var(--label)] tracking-tight leading-snug line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
            {title}
          </h4>

          {excerpt && (
            <p className="text-[11px] text-[var(--label-2)] leading-relaxed line-clamp-2 mt-1">
              {excerpt}
            </p>
          )}

          {/* Read / Watch Footer Link */}
          <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
            <span>{isVideo ? 'تماشای ویدیو' : 'مطالعه مقاله کامل'}</span>
            <Icon name="chevronLeft" size={13} />
          </div>
        </div>
      </div>

      {/* Interactive Blog Reading Modal ("حالت وبلاگی") */}
      <AnimatePresence>
        {isOpenModal && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
            style={{ direction: 'rtl' }}
            onClick={() => setIsOpenModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ duration: 0.22, ease: 'easeOut' }}
              onClick={e => e.stopPropagation()}
              className="card select-none max-w-lg w-full max-h-[88vh] overflow-y-auto shadow-2xl p-0 my-auto"
            >
              {/* Modal Top Sticky Header */}
              <div className="sticky top-0 z-10 px-4 py-3 bg-[var(--surface)]/95 backdrop-blur-md flex items-center justify-between border-b border-black/5 dark:border-white/5">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10.5px] font-bold">
                    {category}
                  </span>
                  <span className="text-[11px] text-[var(--label-2)] font-mono">
                    {duration}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsOpenModal(false)}
                  className="iconbtn cursor-pointer"
                >
                  <Icon name="xmark" size={16} />
                </button>
              </div>

              {/* Modal Hero Visual */}
              <div className={`relative h-44 w-full bg-gradient-to-br ${gradient} flex items-center justify-center text-white p-6`}>
                {image && <img src={image} alt="" className="absolute inset-0 size-full object-cover" />}
                {!image && <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />}
                <div className={`flex items-center gap-6 opacity-35 pointer-events-none ${image ? 'hidden' : ''}`}>
                  {emojis.map((emoji, i) => (
                    <span key={i} className="text-4xl">{emoji}</span>
                  ))}
                </div>
                {isVideo && (
                  <div className="relative w-14 h-14 rounded-full bg-white/95 text-emerald-800 flex items-center justify-center shadow-xl">
                    <Icon name="play" size={26} className="mr-0.5" />
                  </div>
                )}
              </div>

              {/* Modal Full Article Body */}
              <div className="p-5 text-right">
                <h2 className="text-base font-black text-[var(--label)] leading-snug mb-2">
                  {title}
                </h2>

                <div className="flex items-center gap-2 text-xs text-[var(--label-2)] pb-3 mb-4 border-b border-black/5 dark:border-white/5">
                  <span className="font-bold text-[var(--label)]">{author.name}</span>
                  <span>•</span>
                  <span>{author.role}</span>
                  <span>•</span>
                  <span>{date}</span>
                </div>

                {excerpt && (
                  <p className="text-xs text-[var(--label-2)] leading-relaxed mb-4 p-3 rounded-xl bg-black/[0.02] dark:bg-white/[0.03]">
                    {excerpt}
                  </p>
                )}

                <div className="space-y-4 text-xs text-[var(--label)] leading-loose">
                  {content || (
                    <>
                      <p>
                        شمارش کالری نقطه شروع مناسبی برای کنترل وزن است، اما کیفیت ترکیبات غذایی و تناسب درشت‌مغذی‌ها فاکتور تعیین‌کننده در احساس گرسنگی، انرژی روزانه و حفظ تراکم عضلانی هستند.
                      </p>

                      <div className="p-3.5 rounded-2xl bg-emerald-500/10 border-r-4 border-emerald-500 text-[var(--label)] my-3">
                        <div className="flex items-center gap-2 text-emerald-700 dark:text-emerald-400 font-black mb-1">
                          <Icon name="lightbulb" size={16} />
                          <span>نکته کلیدی علمی</span>
                        </div>
                        <p className="text-[11.5px] leading-relaxed text-[var(--label)]">
                          پروتئین دارای بالاترین اثر گرمازایی غذا (TEF) است؛ یعنی ۲۰ تا ۳۰ درصد کالری آن صرف فرآیند هضم و جذب در بدن می‌شود.
                        </p>
                      </div>

                      <h3 className="text-xs font-black text-[var(--label)] pt-2">
                        دستورالعمل اجرایی روزانه:
                      </h3>
                      <ul className="space-y-1.5 list-disc pr-4 text-[11.5px] text-[var(--label-2)]">
                        <li>به ازای هر کیلوگرم وزن بدن، ۱.۶ تا ۲.۲ گرم پروتئین در نظر بگیرید.</li>
                        <li>وعده‌ها را به جای تک‌وعده‌های سنگین، در ۳ تا ۴ بخش با فواصل ۳-۴ ساعته پخش کنید.</li>
                        <li>روزانه حداقل ۸ تا ۱۰ لیوان آب برای سنتز بهینه گلیکوژن مصرف کنید.</li>
                      </ul>
                    </>
                  )}
                </div>

                {/* Footer Action */}
                <div className="pt-6 mt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
                  <span className="text-[11px] text-[var(--label-3)]">
                    محتوای آموزشی تاییدشده openGym
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsOpenModal(false)}
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black cursor-pointer shadow-sm transition-all active:scale-95"
                  >
                    متوجه شدم
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  )
}
