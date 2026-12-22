import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { BANNER_GRADIENTS } from '@domains/plan/index.js'
import { AVAILABLE_ICONS } from './banner-constants.js'

export default function BannerSlideEditor({
  editingSlide, setEditingSlide, handleSlideChange, meta, handleSaveSlide, cancelEdit,
}) {
  if (!editingSlide) return null
  return (
        <div className="p-5 rounded-2xl bg-[var(--surface)] border-2 border-blue-500/40 shadow-sm flex flex-col gap-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
              <h3 className="text-sm font-black text-[var(--label)]">
                ویرایش اسلاید: {editingSlide.title || 'اسلاید بدون عنوان'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setEditingSlide(null)}
              className="text-xs text-[var(--label-3)] hover:text-[var(--label)] font-bold px-2 py-1"
            >
              انصراف
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Title */}
            <div>
              <label className="block text-xs font-bold text-[var(--label)] mb-1">
                عنوان اصلی بنر *
              </label>
              <input
                type="text"
                value={editingSlide.title}
                onChange={e => handleSlideChange('title', e.target.value)}
                placeholder="مثال: هدفت رو به مربی حرفه‌ای بسپار"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
              />
            </div>

            {/* Tag */}
            {meta.supportsTag && (
              <div>
                <label className="block text-xs font-bold text-[var(--label)] mb-1">
                  تگ بالای بنر
                </label>
                <input
                  type="text"
                  value={editingSlide.tag || ''}
                  onChange={e => handleSlideChange('tag', e.target.value)}
                  placeholder="مثال: مربیان رسمی و تخصصی"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                />
              </div>
            )}

            {/* Subtitle */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[var(--label)] mb-1">
                توضیحات و متن معرفی
              </label>
              <textarea
                rows={2}
                value={editingSlide.subtitle || ''}
                onChange={e => handleSlideChange('subtitle', e.target.value)}
                placeholder="متن جذاب و ترغیب‌کننده برای کاربر..."
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-medium leading-relaxed focus:outline-hidden focus:border-blue-500"
              />
            </div>

            {/* Badge */}
            {meta.supportsBadge && (
              <div>
                <label className="block text-xs font-bold text-[var(--label)] mb-1">
                  نشانک ویژه (اختیاری)
                </label>
                <input
                  type="text"
                  value={editingSlide.badge || ''}
                  onChange={e => handleSlideChange('badge', e.target.value)}
                  placeholder="مثال: برنامه اختصاصی یا ۳۰ روزه"
                  className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                />
              </div>
            )}

            {meta.bilingual && (
              <>
                {meta.supportsTag && (
                  <div>
                    <label className="block text-xs font-bold text-[var(--label)] mb-1">
                      Tag (English)
                    </label>
                    <input
                      type="text"
                      dir="ltr"
                      value={editingSlide.tagEn || ''}
                      onChange={e => handleSlideChange('tagEn', e.target.value)}
                      placeholder="e.g. BioPad coaches"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                    />
                  </div>
                )}
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    Title (English)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingSlide.titleEn || ''}
                    onChange={e => handleSlideChange('titleEn', e.target.value)}
                    placeholder="e.g. Federation-certified coaches"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    Subtitle (English)
                  </label>
                  <input
                    type="text"
                    dir="ltr"
                    value={editingSlide.subtitleEn || ''}
                    onChange={e => handleSlideChange('subtitleEn', e.target.value)}
                    placeholder="e.g. Every listed coach is certified..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-medium focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </>
            )}

            {meta.supportsCta && (
              <>
                {/* Button Text */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    متن دکمه اقدام (CTA)
                  </label>
                  <input
                    type="text"
                    value={editingSlide.ctaText || ''}
                    onChange={e => handleSlideChange('ctaText', e.target.value)}
                    placeholder="مثال: مشاهده لیست مربیان"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                {/* Action Type */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    نوع اکشن با کلیک دکمه
                  </label>
                  <select
                    value={editingSlide.ctaAction}
                    onChange={e => handleSlideChange('ctaAction', e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold focus:outline-hidden"
                  >
                    <option value="route">انتقال به صفحه داخل اپ (Route)</option>
                    <option value="starter_plans">باز کردن برگه برنامه‌های آماده تمرینی</option>
                    <option value="external_url">لینک خارجی به وبسایت دیگر</option>
                  </select>
                </div>

                {/* Action Target */}
                <div>
                  <label className="block text-xs font-bold text-[var(--label)] mb-1">
                    مقصد اکشن / مسیر (Route Path یا URL)
                  </label>
                  <input
                    type="text"
                    value={editingSlide.ctaTarget || ''}
                    disabled={editingSlide.ctaAction === 'starter_plans'}
                    onChange={e => handleSlideChange('ctaTarget', e.target.value)}
                    placeholder={editingSlide.ctaAction === 'route' ? 'مثال: /coaches یا /thirty-day-challenges' : 'https://...'}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-mono disabled:opacity-40 focus:outline-hidden"
                  />
                </div>

                {/* Quick Action Presets */}
                <div className="sm:col-span-2 flex items-center gap-1.5 flex-wrap">
                  <span className="text-[10.5px] font-bold text-[var(--label-3)]">مسیرهای سریع آماده:</span>
                  {meta.actions.map((preset, i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => {
                        handleSlideChange('ctaAction', preset.action)
                        handleSlideChange('ctaTarget', preset.target)
                      }}
                      className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[10px] font-bold text-[var(--label-2)] border border-[var(--sep)] cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Theme Gradient Selector */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[var(--label)] mb-2">
                تم رنگی گرادیانت بنر
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-6 gap-2">
                {Object.entries(BANNER_GRADIENTS).map(([key, grad]) => {
                  const isSelected = editingSlide.grad === key
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => handleSlideChange('grad', key)}
                      className={`p-2.5 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-500/10 shadow-xs ring-2 ring-blue-500/30'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-lg bg-gradient-to-r ${grad.bg} shadow-xs`} />
                      <span className="text-[10px] font-bold text-[var(--label)]">{grad.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>

            {/* Icon Selector */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[var(--label)] mb-2">
                آیکون و نماد بنر
              </label>
              <div className="flex items-center gap-2 flex-wrap">
                {AVAILABLE_ICONS.map(ic => {
                  const isSelected = editingSlide.icon === ic.id
                  return (
                    <button
                      key={ic.id}
                      type="button"
                      onClick={() => handleSlideChange('icon', ic.id)}
                      className={`px-3 py-1.5 rounded-xl border flex items-center gap-1.5 text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'border-blue-500 bg-blue-500/15 text-blue-600 ring-1 ring-blue-500/30'
                          : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
                      }`}
                    >
                      <Icon name={ic.id} size={14} />
                      <span>{ic.label}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={() => setEditingSlide(null)}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:bg-[var(--surface-2)]"
            >
              انصراف
            </button>
            <button
              type="button"
              onClick={handleSaveSlide}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-black shadow-md cursor-pointer flex items-center gap-1"
            >
              <Icon name="check" size={14} />
              ثبت تغییرات این اسلاید
            </button>
          </div>
        </div>
  )
}
