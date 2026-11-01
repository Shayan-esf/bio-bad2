import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CATEGORY_MAP } from '@data/admin/articles-meta.js'

export default function CmsArticleCard({ a, toggleStatus, openFormModal, deleteArticle }) {
    const catInfo = CATEGORY_MAP[a.category] || CATEGORY_MAP.article
    const isPodcast = a.category === 'podcast'
    const durationLabel = isPodcast
      ? (a.duration || `${toPersianDigits(a.readTime)} دقیقه`)
      : `${toPersianDigits(a.readTime)} دقیقه مطالعه`

    return (
      <div
        key={a.id}
        className={`rounded-2xl overflow-hidden bg-[var(--surface-1)] border transition-all flex flex-col justify-between shadow-2xs hover:shadow-md ${
          a.featured
            ? 'border-amber-500/40 ring-1 ring-amber-500/25'
            : 'border-black/7 dark:border-white/7'
        }`}
      >
        {/* 1. Card Media Cover */}
        <div className="relative h-44 w-full bg-[var(--surface-2)] overflow-hidden">
          <img
            src={a.coverImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'}
            alt={a.title}
            className="w-full h-full object-cover select-none pointer-events-none"
            onError={e => {
              e.target.style.display = 'none'
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-black/10" />

          {/* Top Badges */}
          <div className="absolute top-2.5 start-2.5 flex items-center gap-1.5 flex-wrap">
            <span
              className="px-2.5 py-1 rounded-lg backdrop-blur-md text-[10.5px] font-black flex items-center gap-1.5 shadow-sm border border-white/15"
              style={{
                backgroundColor: 'rgba(0,0,0,0.65)',
                color: catInfo.color,
              }}
            >
              <Icon name={catInfo.icon} size={11} />
              <span>{catInfo.label}</span>
            </span>

            {a.featured && (
              <span className="px-2 py-1 rounded-lg bg-amber-500 text-white text-[10.5px] font-black flex items-center gap-1 shadow-sm">
                <Icon name="star" size={10} />
                <span>ویژه</span>
              </span>
            )}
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

        {/* 2. Card Body Content */}
        <div className="p-3.5 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="text-sm sm:text-[14.5px] font-black text-[var(--label)] m-0 mb-1.5 leading-snug line-clamp-2">
              {a.title}
            </h3>

            <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed line-clamp-2">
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

        {/* 3. Card Symmetrical Footer */}
        <div className="p-2.5 px-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)]/60 flex items-center justify-between gap-2">
          {/* Start (Right in RTL): Status & Star Toggle */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => toggleStatus(a.id, 'published', a.published)}
              className={`inline-flex items-center gap-1 px-2 py-0.8 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                a.published
                  ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                  : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20'
              }`}
              title={a.published ? 'تغییر به پیش‌نویس' : 'انتشار عمومی'}
            >
              <span className={`w-1.5 h-1.5 rounded-full ${a.published ? 'bg-emerald-500' : 'bg-rose-500'}`} />
              <span>{a.published ? 'منتشر شده' : 'پیش‌نویس'}</span>
            </button>

            <button
              type="button"
              onClick={() => toggleStatus(a.id, 'featured', a.featured)}
              className={`p-1 rounded-lg transition-all cursor-pointer ${
                a.featured
                  ? 'text-amber-500 bg-amber-500/15 border border-amber-500/20'
                  : 'text-[var(--label-3)] hover:text-amber-500'
              }`}
              title={a.featured ? 'حذف از ویژه' : 'انتخاب به عنوان ویژه'}
              aria-label="نشان ویژه"
            >
              <Icon name="star" size={13} />
            </button>
          </div>

          {/* Center: Views & Likes Counter */}
          <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--label-3)] tabular-nums">
            <span className="flex items-center gap-1" title="تعداد مشاهده">
              <Icon name="magnifier" size={11} />
              <span>{toPersianDigits(a.views || 0)}</span>
            </span>
            <span className="flex items-center gap-1" title="تعداد پسندها">
              <Icon name="heart" size={11} />
              <span>{toPersianDigits(a.likes || 0)}</span>
            </span>
          </div>

          {/* End (Left in RTL): Edit & Delete Actions */}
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
              title="حذف محتوا"
              aria-label="حذف محتوا"
            >
              <Icon name="trash" size={13} />
            </button>
          </div>
        </div>
      </div>
    )
  }
