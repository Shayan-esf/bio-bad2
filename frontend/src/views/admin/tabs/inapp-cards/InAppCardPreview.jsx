import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function InAppCardPreview({ c, page, toggleStatus, deleteCard, openFormModal }) {
  const isVideo = c.type === 'video'
  const emojis = Array.isArray(c.emojis) && c.emojis.length > 0 ? c.emojis : page.defaultEmojis
  const gradient = c.gradient || page.gradient

  return (
    <div
      className={`rounded-2xl overflow-hidden bg-[var(--surface-1)] border transition-all flex flex-col justify-between shadow-2xs hover:shadow-md ${
        c.featured
          ? 'border-amber-500/40 ring-1 ring-amber-500/25'
          : 'border-black/7 dark:border-white/7'
      }`}
    >
      {/* Visual Banner Preview matching BlogCard */}
      <div className={`relative h-44 w-full bg-gradient-to-br ${gradient} flex items-center justify-center p-4 text-white overflow-hidden`}>
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:14px_14px]" />

        {/* Floating Emojis in background */}
        <div className="flex items-center gap-5 opacity-30 pointer-events-none">
          {emojis.map((emoji, i) => (
            <span key={i} className="text-3xl select-none">
              {emoji}
            </span>
          ))}
        </div>

        {/* Play Button if Video */}
        {isVideo && (
          <div className="relative z-10 w-12 h-12 rounded-full bg-white/90 text-emerald-900 flex items-center justify-center shadow-lg">
            <Icon name="play" size={22} className="mr-0.5" />
          </div>
        )}

        {/* Top Badges */}
        <div className="absolute top-2.5 inset-x-2.5 flex items-center justify-between gap-1.5">
          <span className="px-2.5 py-1 rounded-lg bg-black/40 backdrop-blur-md text-[10.5px] font-black text-white border border-white/10 shadow-sm">
            {c.categoryTitleFa || page.sampleCat}
          </span>

          <div className="flex items-center gap-1">
            {c.featured && (
              <span className="px-2 py-0.8 rounded-md bg-amber-500 text-white text-[10px] font-black flex items-center gap-1 shadow-sm">
                <Icon name="star" size={9} />
                <span>ویژه</span>
              </span>
            )}
            <span className="px-2 py-0.8 rounded-md bg-black/40 backdrop-blur-md text-[10px] font-mono text-white/90">
              {c.duration || `${toPersianDigits(c.readTime || 4)} دقیقه`}
            </span>
          </div>
        </div>

        {/* Bottom Author */}
        <div className="absolute bottom-2 inset-x-2.5 flex items-center justify-between text-[11px] font-semibold text-white/95 drop-shadow-sm">
          <span className="truncate max-w-[70%]">
            {c.author?.name || 'تیم علمی بیوپاد'}
          </span>
          <span className="text-[10px] opacity-80">
            {isVideo ? 'ویدیو آموزشی' : 'مقاله کوتاه'}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-3.5 flex-1 flex flex-col justify-between">
        <div>
          <div className="mb-1.5 flex items-center gap-1 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
            <Icon name="bolt" size={10} />
            <span>نمایش در: {page.componentName} ({page.route})</span>
          </div>

          <h3 className="text-sm font-black text-[var(--label)] m-0 mb-1.5 leading-snug line-clamp-2">
            {c.title}
          </h3>
          <p className="text-xs text-[var(--label-2)] m-0 leading-relaxed line-clamp-2 font-medium">
            {c.summary}
          </p>
        </div>

        {/* Tags */}
        {Array.isArray(c.tags) && c.tags.length > 0 && (
          <div className="flex items-center gap-1 flex-wrap mt-3">
            {c.tags.slice(0, 3).map((t, idx) => (
              <span
                key={idx}
                className="px-1.5 py-0.5 rounded-md bg-[var(--surface-2)] text-[10px] font-semibold text-[var(--label-3)] border border-black/4 dark:border-white/4"
              >
                #{t}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Symmetrical Action Footer */}
      <div className="p-2.5 px-3 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)]/60 flex items-center justify-between gap-2">
        {/* Start (Right in RTL): Status & Star Toggle */}
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={() => toggleStatus(c.id, 'published', c.published)}
            className={`inline-flex items-center gap-1 px-2 py-0.8 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
              c.published
                ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/20'
                : 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border border-rose-500/20'
            }`}
            title={c.published ? 'مخفی کردن از صفحه اپ' : 'نمایش در کاروسل اپ'}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${c.published ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            <span>{c.published ? 'فعال در اپ' : 'پیش‌نویس'}</span>
          </button>

          <button
            type="button"
            onClick={() => toggleStatus(c.id, 'featured', c.featured)}
            className={`p-1 rounded-lg transition-all cursor-pointer ${
              c.featured
                ? 'text-amber-500 bg-amber-500/15 border border-amber-500/20'
                : 'text-[var(--label-3)] hover:text-amber-500'
            }`}
            title={c.featured ? 'حذف از ویژه' : 'انتخاب به عنوان کارت اول ویژه'}
            aria-label="نشان ویژه"
          >
            <Icon name="star" size={13} />
          </button>
        </div>

        {/* Center: Views & Likes */}
        <div className="flex items-center gap-2 text-[11px] font-semibold text-[var(--label-3)] tabular-nums">
          <span className="flex items-center gap-1" title="بازدید">
            <Icon name="magnifier" size={11} />
            <span>{toPersianDigits(c.views || 0)}</span>
          </span>
          <span className="flex items-center gap-1" title="پسند">
            <Icon name="heart" size={11} />
            <span>{toPersianDigits(c.likes || 0)}</span>
          </span>
        </div>

        {/* End (Left in RTL): Edit & Delete */}
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => openFormModal(c, page)}
            className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[var(--surface-1)] hover:bg-[var(--surface-3)] border border-black/8 dark:border-white/8 text-[11px] font-bold text-[var(--label)] transition-all cursor-pointer shadow-2xs"
          >
            <Icon name="note" size={11} />
            <span>ویرایش</span>
          </button>

          <button
            type="button"
            onClick={() => deleteCard(c.id, c.title)}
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