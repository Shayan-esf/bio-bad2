import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function InAppArticleCard({ a, page, toggleStatus, openFormModal, deleteArticle }) {
    const isVideo = a.type === 'video'
    const emojis = Array.isArray(a.emojis) && a.emojis.length > 0 ? a.emojis : page.defaultEmojis
    const gradient = a.gradient || page.gradient
    const durationLabel = a.duration || `${toPersianDigits(a.readTime || 3)} دقیقه مطالعه`

    return (
      <div
        key={a.id}
        className={`rounded-2xl overflow-hidden bg-[var(--surface-1)] border transition-all flex flex-col justify-between shadow-2xs hover:shadow-md ${
          a.featured
            ? 'border-amber-500/40 ring-1 ring-amber-500/25'
            : 'border-black/7 dark:border-white/7'
        }`}
      >
        {/* Luxury BlogCard-Matched Visual Preview */}
        <div className={`relative h-44 w-full bg-gradient-to-br ${gradient} flex items-center justify-center p-4 text-white overflow-hidden select-none`}>
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:14px_14px]" />

          {/* Floating Emojis */}
          <div className="flex items-center gap-5 opacity-30 pointer-events-none">
            {emojis.map((emoji, i) => (
              <span key={i} className="text-3xl select-none">{emoji}</span>
            ))}
          </div>

          {/* Video Play Overlay */}
          {isVideo && (
            <div className="relative z-10 w-12 h-12 rounded-full bg-white/95 text-emerald-950 flex items-center justify-center shadow-lg">
              <Icon name="play" size={20} className="mr-0.5" />
            </div>
          )}

          {/* Top Badges */}
          <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1.5">
            <span className="px-2.5 py-1 rounded-lg bg-black/50 backdrop-blur-md text-[10.5px] font-black text-white border border-white/10 shadow-sm">
              {a.categoryTitleFa || page.sampleCat}
            </span>

            <div className="flex items-center gap-1.5">
              {a.featured && (
                <span className="px-2 py-0.5 rounded-lg bg-amber-500 text-white text-[10px] font-black flex items-center gap-1 shadow-sm">
                  <Icon name="star" size={10} />
                  <span>ویژه</span>
                </span>
              )}
              <span className="px-2 py-0.5 rounded-md bg-white/20 backdrop-blur-sm text-white text-[9.5px] font-bold">
                {isVideo ? 'ویدیو آموزشی' : 'مقاله تخصصی'}
              </span>
            </div>
          </div>

          {/* Cover Bottom: Author & Duration */}
          <div className="absolute bottom-2.5 inset-x-3 flex items-center justify-between text-white text-xs font-semibold">
            <span className="truncate max-w-[65%] drop-shadow-sm font-bold">
              {a.author?.name || 'تیم علمی بیوپاد'}
            </span>
            <span className="text-[11px] drop-shadow-sm text-white/90 tabular-nums font-bold">
              {durationLabel}
            </span>
          </div>
        </div>

        {/* Card Body */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <div className="mb-1.5 flex items-center gap-1.5 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
              <Icon name="bolt" size={10} />
              <span>کاروسل صفحه: {page.componentName}</span>
            </div>

            <h4 className="text-sm sm:text-[14.5px] font-black text-[var(--label)] m-0 mb-1.5 leading-snug line-clamp-2">
              {a.title}
            </h4>

            <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed line-clamp-2 font-medium">
              {a.summary}
            </p>
          </div>

          {/* Tags */}
          {Array.isArray(a.tags) && a.tags.length > 0 && (
            <div className="flex items-center gap-1 flex-wrap mt-3">
              {a.tags.slice(0, 3).map((t, idx) => (
                <span
                  key={idx}
                  className="px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[10px] font-semibold text-[var(--label-3)]"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Symmetrical 3-Zone Action Footer */}
        <div className="p-2.5 px-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)]/60 flex items-center justify-between gap-2">
          {/* Start (Right in RTL): Status & Featured Star */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleStatus(a.id, 'published', a.published)}
              className={`inline-flex items-center gap-1 px-2 py-0.8 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                a.published
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20'
              }`}
              title={a.published ? 'مخفی کردن از کاروسل اپ' : 'انتشار در کاروسل اپ'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${a.published ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span>{a.published ? 'فعال در اپ' : 'پیش‌نویس'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleStatus(a.id, 'featured', a.featured)}
              className={`p-1 rounded-lg transition-all cursor-pointer ${
                a.featured
                  ? 'text-amber-500 bg-amber-500/15 border border-amber-500/20'
                  : 'text-[var(--label-3)] hover:text-amber-500'
              }`}
              title={a.featured ? 'حذف از ویژه' : 'انتخاب به عنوان کارت اول ویژه'}
              aria-label="نشان ویژه"
            >
              <Icon name="star" size={13} />
            </button>
          </div>

          {/* Center: Views & Likes */}
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--label-3)] tabular-nums">
            <span className="flex items-center gap-1" title="بازدید">
              <Icon name="magnifier" size={11} />
              <span>{toPersianDigits(a.views || 0)}</span>
            </span>
            <span className="flex items-center gap-1" title="پسند">
              <Icon name="heart" size={11} />
              <span>{toPersianDigits(a.likes || 0)}</span>
            </span>
          </div>

          {/* End (Left in RTL): Edit & Delete */}
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => openFormModal(a, a.category)}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[11px] font-bold text-[var(--label)] transition-all cursor-pointer shadow-2xs"
            >
              <Icon name="note" size={11} />
              <span>ویرایش</span>
            </button>

            <button
              type="button"
              onClick={() => deleteArticle(a.id, a.title)}
              className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-all cursor-pointer"
              title="حذف کارت"
              aria-label="حذف کارت"
            >
              <Icon name="trash" size={13} />
            </button>
          </div>
        </div>
      </div>
    )
  }
