import React, { useState, useMemo } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'

export function InAppCardFormSheet({ close, card = null, targetPage, onSaved, pages = [] }) {
  const toast = useUI(s => s.toast)
  const [selectedPageId, setSelectedPageId] = useState(card?.category || targetPage?.id || 'readiness')
  const [title, setTitle] = useState(card?.title || '')
  const [categoryTitleFa, setCategoryTitleFa] = useState(card?.categoryTitleFa || targetPage?.sampleCat || '')
  const [type, setType] = useState(card?.type || 'video') // video | article | guide | tip
  const [duration, setDuration] = useState(card?.duration || '۰۳:۳۰')
  const [readTime, setReadTime] = useState(card?.readTime || 4)
  const [authorName, setAuthorName] = useState(card?.author?.name || 'دکتر هومن شریفی')
  const [authorRole, setAuthorRole] = useState(card?.author?.role || 'متخصص فیزیولوژی ورزشی')
  const [emojisStr, setEmojisStr] = useState((card?.emojis || targetPage?.defaultEmojis || ['⚡', '🧠', '🔋']).join(' '))
  const [summary, setSummary] = useState(card?.summary || '')
  const [content, setContent] = useState(card?.content || '')
  const [tagsStr, setTagsStr] = useState((card?.tags || []).join('، '))
  const [published, setPublished] = useState(card ? card.published : true)
  const [featured, setFeatured] = useState(card ? !!card.featured : false)
  const [submitting, setSubmitting] = useState(false)

  const activePage = useMemo(() => {
    return pages.find(p => p.id === selectedPageId) || pages[0]
  }, [selectedPageId])

  const handleSubmit = async e => {
    e.preventDefault()
    if (!title.trim()) return toast('عنوان آموزش الزامی است.')

    try {
      setSubmitting(true)
      const tags = tagsStr.split(/[,،]/).map(t => t.trim()).filter(Boolean)
      const emojis = emojisStr.split(/\s+/).map(e => e.trim()).filter(Boolean)

      await api('/api/admin/articles/save', {
        method: 'POST',
        body: JSON.stringify({
          id: card?.id,
          title: title.trim(),
          category: activePage.id,
          categoryTitleFa: categoryTitleFa.trim() || activePage.sampleCat,
          type,
          duration: duration.trim(),
          readTime: Number(readTime) || 4,
          author: { name: authorName.trim(), role: authorRole.trim() },
          emojis: emojis.length > 0 ? emojis : activePage.defaultEmojis,
          gradient: card?.gradient || activePage.gradient,
          summary: summary.trim(),
          content: content.trim(),
          tags,
          published,
          featured,
        }),
      })
      toast(card ? 'کارت آموزشی با موفقیت بروزرسانی شد ✅' : 'کارت آموزشی جدید به کاروسل اضافه شد ✅')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت کارت')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-2 sm:p-3 text-start max-h-[82vh] overflow-y-auto">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-black/5 dark:border-white/5">
        <div>
          <h3 className="text-base font-black text-[var(--label)] m-0">
            {card ? 'ویرایش کارت آموزشی' : `افزودن آموزش به انتهای صفحه «${activePage.title}»`}
          </h3>
          <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold block mt-0.5">
            کامپوننت هدف: {activePage.componentName} ({activePage.route})
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Destination Page Selector */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            صفحه هدف اپلیکیشن (محل نمایش کارت در کاروسل)
          </label>
          <select
            value={selectedPageId}
            onChange={e => {
              setSelectedPageId(e.target.value)
              const newP = pages.find(p => p.id === e.target.value)
              if (newP && !categoryTitleFa) setCategoryTitleFa(newP.sampleCat)
            }}
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] outline-none"
          >
            {pages.map(p => (
              <option key={p.id} value={p.id}>
                {p.title} ({p.componentName} - {p.route})
              </option>
            ))}
          </select>
        </div>

        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            عنوان کارت آموزشی
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="مثال: تغییرپذیری ضربان قلب (HRV): قطب‌نمای دقیق سیستم عصبی"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none focus:border-emerald-500"
          />
        </div>

        {/* Category Label Chip & Type */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              برچسب بالای کارت (Category Pill)
            </label>
            <input
              type="text"
              value={categoryTitleFa}
              onChange={e => setCategoryTitleFa(e.target.value)}
              placeholder="مثال: سیستم خودمختار و HRV"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              نوع رسانه و فرمت
            </label>
            <select
              value={type}
              onChange={e => setType(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] outline-none"
            >
              <option value="video">ویدیو آموزشی (با دکمه پلی در کاور)</option>
              <option value="article">مقاله متنی تحلیلی</option>
              <option value="guide">راهنما و پروتکل گام‌به‌گام</option>
              <option value="tip">نکته کوتاه و کلیدی</option>
            </select>
          </div>
        </div>

        {/* Duration & Emojis */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              مدت زمان یا مطالعه (نمایش روی کاور)
            </label>
            <input
              type="text"
              value={duration}
              onChange={e => setDuration(e.target.value)}
              placeholder="مثال: ۰۴:۱۰ یا ۳ دقیقه مطالعه"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none tabular-nums"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              ایموجی‌های شناور پس‌زمینه (با فاصله)
            </label>
            <input
              type="text"
              value={emojisStr}
              onChange={e => setEmojisStr(e.target.value)}
              placeholder="⚡ 🧠 🔋"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
            />
          </div>
        </div>

        {/* Author Details */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              نام متخصص یا مربی
            </label>
            <input
              type="text"
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
              placeholder="مثال: دکتر هومن شریفی"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              سمت علمی
            </label>
            <input
              type="text"
              value={authorRole}
              onChange={e => setAuthorRole(e.target.value)}
              placeholder="مثال: متخصص قلب و فیزیولوژی ورزشی"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none"
            />
          </div>
        </div>

        {/* Summary */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            خلاصه کارت (نمایش در کاروسل)
          </label>
          <textarea
            rows="2"
            value={summary}
            onChange={e => setSummary(e.target.value)}
            placeholder="توضیح کوتاه و جذاب برای خواننده..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none resize-vertical leading-relaxed"
          />
        </div>

        {/* Full Content */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            متن تفصیلی آموزش (نمایش در حالت مطالعه وبلاگی)
          </label>
          <textarea
            rows="5"
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="محتوای علمی، پروتکل اجرایی و توصیه‌ها..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none resize-vertical leading-relaxed"
          />
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            برچسب‌ها (با کاما یا ویرگول جدا کنید)
          </label>
          <input
            type="text"
            value={tagsStr}
            onChange={e => setTagsStr(e.target.value)}
            placeholder="HRV، عصب_واگ، سمپاتیک"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none"
          />
        </div>

        {/* Toggles */}
        <div className="flex items-center gap-4 p-3 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex-wrap">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--label)]">
            <input
              type="checkbox"
              checked={published}
              onChange={e => setPublished(e.target.checked)}
              className="accent-emerald-600 rounded"
            />
            <span>فعال و قابل نمایش در کاروسل اپلیکیشن</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-600 dark:text-amber-400">
            <input
              type="checkbox"
              checked={featured}
              onChange={e => setFeatured(e.target.checked)}
              className="accent-amber-500 rounded"
            />
            <span>کارت ویژه (اولین اسلاید کاروسل)</span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs shadow-md transition-all active:scale-98 cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'درحال ثبت...' : card ? 'ذخیره تغییرات کارت' : 'انتشار کارت در اپلیکیشن'}
          </button>
          <button
            type="button"
            onClick={close}
            className="px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] font-bold text-xs transition-all cursor-pointer"
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  )
}
