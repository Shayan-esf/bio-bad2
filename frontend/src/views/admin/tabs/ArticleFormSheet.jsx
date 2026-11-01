import React, { useState } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'

export function ArticleFormSheet({ close, article = null, initialCategory = 'article', onSaved }) {
  const toast = useUI(s => s.toast)
  const [title, setTitle] = useState(article?.title || '')
  const [slug, setSlug] = useState(article?.slug || '')
  const [category, setCategory] = useState(article?.category || initialCategory || 'article')
  const [readTime, setReadTime] = useState(article?.readTime || 5)
  const [duration, setDuration] = useState(article?.duration || '')
  const [coverImage, setCoverImage] = useState(article?.coverImage || '')
  const [audioUrl, setAudioUrl] = useState(article?.audioUrl || '')
  const [authorName, setAuthorName] = useState(article?.author?.name || 'دکتر رستگار')
  const [authorRole, setAuthorRole] = useState(article?.author?.role || 'مربی ارشد فیزیولوژی')
  const [summary, setSummary] = useState(article?.summary || '')
  const [content, setContent] = useState(article?.content || '')
  const [tagsStr, setTagsStr] = useState((article?.tags || []).join('، '))
  const [published, setPublished] = useState(article ? article.published : true)
  const [featured, setFeatured] = useState(article ? !!article.featured : false)
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async e => {
    e.preventDefault()
    if (!title.trim()) return toast('عنوان محتوا الزامی است.')

    try {
      setSubmitting(true)
      const tags = tagsStr.split(/[,،]/).map(t => t.trim()).filter(Boolean)
      await api('/api/admin/articles/save', {
        method: 'POST',
        body: JSON.stringify({
          id: article?.id,
          title: title.trim(),
          slug: slug.trim(),
          category,
          readTime: Number(readTime) || 5,
          duration: duration.trim(),
          coverImage: coverImage.trim(),
          audioUrl: audioUrl.trim(),
          author: { name: authorName.trim(), role: authorRole.trim() },
          summary: summary.trim(),
          content,
          tags,
          published,
          featured,
        }),
      })
      toast(article ? 'محتوا با موفقیت ویرایش شد ✅' : 'محتوای جدید با موفقیت منتشر شد ✅')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت محتوا')
    } finally {
      setSubmitting(false)
    }
  }

  const isPodcast = category === 'podcast'
  const isInApp = ['readiness', 'sleep', 'nutrition', 'caffeine', 'hydration'].includes(category)

  return (
    <div className="p-2 sm:p-3 text-start max-h-[82vh] overflow-y-auto">
      <div className="flex items-center justify-between pb-3 mb-4 border-b border-black/5 dark:border-white/5">
        <div>
          <h3 className="text-base font-black text-[var(--label)] m-0">
            {article ? 'ویرایش محتوا یا آموزش' : 'انتشار محتوای جدید یا آموزش پایین صفحه'}
          </h3>
          <p className="text-xs text-[var(--label-2)] m-0 mt-0.5">
            {isInApp ? 'این محتوا در کاروسل انتهای صفحه مشخص‌شده نمایش داده خواهد شد.' : 'این محتوا در مرکز وبلاگ و مقالات در دسترس عموم قرار می‌گیرد.'}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Title */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            عنوان مطلب یا آموزش
          </label>
          <input
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="مثال: اصول بیومکانیک اسکوات در بدنسازی"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none focus:border-indigo-500"
          />
        </div>

        {/* Category & Placement Selector */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              دسته‌بندی و جایگاه انتشار
            </label>
            <select
              value={category}
              onChange={e => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] outline-none"
            >
              <optgroup label="مقالات و پادکست‌های جامع وبلاگ">
                <option value="article">مقاله علمی و تحلیلی</option>
                <option value="podcast">پادکست صوتی (Audio Podcast)</option>
                <option value="workout_guide">راهنمای تخصصی تمرین</option>
              </optgroup>
              <optgroup label="آموزش‌های درون‌برنامه‌ای (پایین صفحات)">
                <option value="readiness">⚡ آمادگی بدنی و ریکاوری (ReadinessBlogCard)</option>
                <option value="sleep">🌙 خواب و بیوریتم (SleepBlogCard)</option>
                <option value="nutrition">🥩 تغذیه و مکمل‌ها (NutritionBlogCard)</option>
                <option value="caffeine">☕ کافئین و هشیاری (CaffeineBlogCard)</option>
                <option value="hydration">💧 آب‌رسانی و الکترولیت (HydrationBlogCard)</option>
              </optgroup>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              {isPodcast ? 'مدت زمان پادکست' : 'مدت مطالعه (دقیقه)'}
            </label>
            {isPodcast ? (
              <input
                type="text"
                value={duration}
                onChange={e => setDuration(e.target.value)}
                placeholder="مثال: ۱۸ دقیقه"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
              />
            ) : (
              <input
                type="number"
                value={readTime}
                onChange={e => setReadTime(e.target.value)}
                min="1"
                max="120"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none tabular-nums"
              />
            )}
          </div>
        </div>

        {/* Audio URL if podcast */}
        {isPodcast && (
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              لینک مستقیم فایل صوتی پادکست (Audio MP3 URL)
            </label>
            <input
              type="url"
              dir="ltr"
              value={audioUrl}
              onChange={e => setAudioUrl(e.target.value)}
              placeholder="https://domain.com/podcast/ep1.mp3"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none text-left"
            />
          </div>
        )}

        {/* Cover Image URL */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            آدرس تصویر بنر کاور (Image URL)
          </label>
          <input
            type="url"
            dir="ltr"
            value={coverImage}
            onChange={e => setCoverImage(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none text-left"
          />
        </div>

        {/* Author Name and Role */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              نویسنده یا گوینده
            </label>
            <input
              type="text"
              value={authorName}
              onChange={e => setAuthorName(e.target.value)}
              placeholder="نام مولف"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              سمت یا تخصص
            </label>
            <input
              type="text"
              value={authorRole}
              onChange={e => setAuthorRole(e.target.value)}
              placeholder="مثال: متخصص فیزیولوژی ورزشی"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            برچسب‌ها (با ویرگول یا کاما جدا کنید)
          </label>
          <input
            type="text"
            value={tagsStr}
            onChange={e => setTagsStr(e.target.value)}
            placeholder="HRV، ریکاوری، اسکوات، تستوسترون"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-sm text-[var(--label)] outline-none"
          />
        </div>

        {/* Summary */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            خلاصه مطلب (نمایش در کارت کاروسل)
          </label>
          <textarea
            rows="2"
            value={summary}
            onChange={e => setSummary(e.target.value)}
            placeholder="یک یا دو جمله توضیح کلیدی برای کارت..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none resize-vertical leading-relaxed"
          />
        </div>

        {/* Full Content */}
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            متن کامل مقاله یا سرفصل‌های آموزشی
          </label>
          <textarea
            rows="6"
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="متن کامل محتوا، توضیحات علمی و پروتکل‌های اجرایی..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs text-[var(--label)] outline-none resize-vertical leading-relaxed"
          />
        </div>

        {/* Published & Featured Toggles */}
        <div className="flex items-center gap-4 p-3 rounded-xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex-wrap">
          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--label)]">
            <input
              type="checkbox"
              checked={published}
              onChange={e => setPublished(e.target.checked)}
              className="accent-emerald-600 rounded"
            />
            <span>انتشار عمومی در اپلیکیشن</span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-amber-600 dark:text-amber-400">
            <input
              type="checkbox"
              checked={featured}
              onChange={e => setFeatured(e.target.checked)}
              className="accent-amber-500 rounded"
            />
            <span>محتوای ویژه (نمایش برجسته)</span>
          </label>
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs shadow-md transition-all active:scale-98 cursor-pointer disabled:opacity-50"
          >
            {submitting ? 'درحال ثبت...' : article ? 'ذخیره تغییرات' : 'انتشار رسمی مطلب'}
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
