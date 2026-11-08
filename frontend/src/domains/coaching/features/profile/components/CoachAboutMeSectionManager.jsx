import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export const TARGET_AUDIENCE_PRESETS = [
  'کاهش وزن و لاغری پایدار',
  'عضله‌سازی و هایپرتروفی',
  'اصلاح ناهنجاری قامتی و گودی کمر',
  'فیتنس و فرم‌دهی بانوان',
  'ورزشکاران پرمشغله با وقت کم',
  'آمادگی مسابقات بدنسازی و فیتنس',
  'مبتدیان از سطح صفر',
  'افزایش توان و چابکی ورزشی',
]

export const METHODOLOGY_PRESETS = [
  'اضافه بار تدریجی مبتنی بر داده‌های تمرینی',
  'هایپرتروفی متمرکز بر شواهد علمی',
  'تمرینات ترکیبی فانکشنال و قدرتی',
  'تغذیه منعطف با شمارش دقیق درشت‌مغذی‌ها',
  'پایش راستای اسکلتی و اصلاح فرم اجرای حرکات',
]

export const HIGHLIGHT_PRESETS = [
  'طراحی ۱۰۰٪ اختصاصی برنامه بدون استفاده از الگوهای کپی',
  'بررسی هفتگی چک‌این و آنالیز تغییرات وزن و فرم بدن',
  'پشتیبانی مستقیم و پاسخ به سوالات در پیام‌رسان',
  'اصلاح فرم حرکات با آنالیز ویدیویی اختصاصی',
  'ارائه راهنمای جامع مصرف مکمل‌های ورزشی و تغذیه',
]

export default function CoachAboutMeSectionManager({
  bio = '',
  setBio,
  aboutStructured,
  setAboutStructured,
  toast,
}) {
  const [mode, setMode] = useState(() => (aboutStructured ? 'structured' : 'structured'))

  const currentStructured = aboutStructured || {
    experienceYears: '',
    traineesCount: '',
    education: '',
    methodology: '',
    targetAudience: [],
    highlights: [],
  }

  const updateField = (key, value) => {
    const updated = {
      ...currentStructured,
      [key]: value,
    }
    setAboutStructured?.(updated)
  }

  const handleToggleAudience = item => {
    const list = Array.isArray(currentStructured.targetAudience) ? currentStructured.targetAudience : []
    const updated = list.includes(item) ? list.filter(x => x !== item) : [...list, item]
    updateField('targetAudience', updated)
  }

  const handleAddHighlight = item => {
    const list = Array.isArray(currentStructured.highlights) ? currentStructured.highlights : []
    if (list.includes(item)) return
    if (list.length >= 5) {
      toast?.('حداکثر ۵ نکته یا تعهد کاری می‌توانید اضافه کنید.')
      return
    }
    updateField('highlights', [...list, item])
  }

  const handleRemoveHighlight = index => {
    const list = Array.isArray(currentStructured.highlights) ? currentStructured.highlights : []
    updateField('highlights', list.filter((_, i) => i !== index))
  }

  const handleGenerateBioFromStructured = () => {
    const parts = []
    if (currentStructured.experienceYears) {
      parts.push(`مربی حرفه‌ای با بیش از ${toPersianDigits(currentStructured.experienceYears)} سال سابقه فعالیت ورزشی و مربیگری.`)
    }
    if (currentStructured.education) {
      parts.push(`دارای تحصیلات ${currentStructured.education}.`)
    }
    if (currentStructured.traineesCount) {
      parts.push(`هدایت و همراهی بیش از ${toPersianDigits(currentStructured.traineesCount)} ورزشکار در مسیر تغییر سبک زندگی و اندام.`)
    }
    if (currentStructured.methodology) {
      parts.push(`رویکرد آموزشی من بر مبنای «${currentStructured.methodology}» است.`)
    }
    if (Array.isArray(currentStructured.targetAudience) && currentStructured.targetAudience.length) {
      parts.push(`برنامه‌های من متمرکز بر اهداف: ${currentStructured.targetAudience.join('، ')} طراحی می‌شوند.`)
    }

    const generated = parts.join(' ')
    if (!generated) {
      toast?.('لطفاً ابتدا چند فیلد ساختاریافته را تکمیل نمایید.')
      return
    }

    setBio(generated)
    toast?.('متن بیوگرافی به صورت خودکار از روی فیلدهای ساختاریافته ساخته شد.')
  }

  return (
    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3.5">
      {/* Top Header & Mode Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Icon name="note" size={16} className="text-amber-500" />
          <label className="text-xs font-black text-[var(--label)]">
            درباره مربی و معرفی حرفه‌ای
          </label>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)] text-[10.5px]">
          <button
            type="button"
            onClick={() => setMode('structured')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              mode === 'structured'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            کارت‌های ساختاریافته (پیشنهادی)
          </button>
          <button
            type="button"
            onClick={() => setMode('freeform')}
            className={`px-2.5 py-1 rounded-lg font-bold transition-all cursor-pointer ${
              mode === 'freeform'
                ? 'bg-amber-500 text-stone-950 shadow-xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            متن آزاد ساده
          </button>
        </div>
      </div>

      {/* Main Bio / Summary Textarea (Always Available) */}
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <label className="text-[11px] font-bold text-[var(--label-2)]">
            خلاصه معرفی و پیام مربی به ورزشکاران:
          </label>
          <div className="flex items-center gap-2">
            {mode === 'structured' && (
              <button
                type="button"
                onClick={handleGenerateBioFromStructured}
                className="text-[10px] font-bold text-amber-600 dark:text-amber-400 hover:underline cursor-pointer flex items-center gap-1"
                title="تولید هوشمند متن از اطلاعات ساختاریافته زیر"
              >
                <Icon name="sparkles" size={12} />
                <span>تولید متن از فیلدها</span>
              </button>
            )}
            <span className="text-[10px] text-[var(--label-3)] font-mono">
              {toPersianDigits(bio?.length || 0)} / ۶۰۰
            </span>
          </div>
        </div>
        <textarea
          rows={3}
          maxLength={600}
          value={bio}
          onChange={e => setBio(e.target.value)}
          placeholder="توضیح دهید چرا ورزشکاران باید شما را انتخاب کنند و رویکرد شما در هدایت تمرین و تغذیه چگونه است..."
          className="w-full p-2.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
        />
      </div>

      {/* Structured Fields Section */}
      {mode === 'structured' && (
        <div className="pt-2 border-t border-[var(--sep)] space-y-3">
          <div className="text-[10.5px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1">
            <Icon name="grid" size={13} />
            <span>بخش‌های ساختاریافته پروفایل (در صفحه اختصاصی مربی به شکل ویجت نمایش داده می‌شوند)</span>
          </div>

          {/* Key Metrics Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
                سابقه فعالیت (سال):
              </label>
              <input
                type="text"
                value={currentStructured.experienceYears || ''}
                onChange={e => updateField('experienceYears', e.target.value)}
                placeholder="مثال: ۸"
                className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono text-center"
              />
            </div>

            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
                تعداد شاگردان موفق:
              </label>
              <input
                type="text"
                value={currentStructured.traineesCount || ''}
                onChange={e => updateField('traineesCount', e.target.value)}
                placeholder="مثال: +۳۵۰"
                className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono text-center"
              />
            </div>

            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">
                تحصیلات آکادمیک:
              </label>
              <input
                type="text"
                value={currentStructured.education || ''}
                onChange={e => updateField('education', e.target.value)}
                placeholder="ارشد فیزیولوژی ورزشی"
                className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500"
              />
            </div>
          </div>

          {/* Training Methodology */}
          <div className="space-y-1.5">
            <label className="block text-[10.5px] font-bold text-[var(--label-2)]">
              فلسفه و متدولوژی تمرینی:
            </label>
            <input
              type="text"
              value={currentStructured.methodology || ''}
              onChange={e => updateField('methodology', e.target.value)}
              placeholder="مثال: اضافه بار تدریجی علمی با تغذیه منعطف و اصلاح راستای قامتی"
              className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500"
            />
            {/* Quick Picks for Methodology */}
            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              {METHODOLOGY_PRESETS.map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => updateField('methodology', m)}
                  className="text-[10px] px-2 py-0.5 rounded-md bg-[var(--surface-card)] hover:bg-[var(--surface-3)] border border-[var(--sep)] text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer transition-colors"
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Target Audience Pills */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10.5px] font-bold text-[var(--label-2)]">
                جامعه هدف (مناسب برای چه ورزشکارانی):
              </label>
              <span className="text-[10px] text-[var(--label-3)]">
                {toPersianDigits((currentStructured.targetAudience || []).length)} مورد انتخاب شده
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {TARGET_AUDIENCE_PRESETS.map(audience => {
                const isSelected = (currentStructured.targetAudience || []).includes(audience)
                return (
                  <button
                    key={audience}
                    type="button"
                    onClick={() => handleToggleAudience(audience)}
                    className={`text-[10.5px] px-2.5 py-1 rounded-lg border cursor-pointer transition-all active:scale-[0.97] ${
                      isSelected
                        ? 'bg-amber-500/15 border-amber-500 text-amber-600 dark:text-amber-400 font-bold'
                        : 'bg-[var(--surface-card)] border-[var(--sep)] text-[var(--label-2)] hover:border-amber-500/50'
                    }`}
                  >
                    {isSelected ? '✓ ' + audience : '+ ' + audience}
                  </button>
                )
              })}
            </div>
          </div>

          {/* Coaching Commitments & Highlights */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="text-[10.5px] font-bold text-[var(--label-2)]">
                اصول و تعهدات کاری مربی (تا ۵ اصل):
              </label>
              <span className="text-[10px] text-[var(--label-3)]">
                {toPersianDigits((currentStructured.highlights || []).length)} از ۵
              </span>
            </div>

            {/* Existing highlights list */}
            {Array.isArray(currentStructured.highlights) && currentStructured.highlights.length > 0 && (
              <div className="space-y-1.5">
                {currentStructured.highlights.map((h, idx) => (
                  <div
                    key={`${h}-${idx}`}
                    className="flex items-center justify-between gap-2 p-2 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)] text-xs text-[var(--label)]"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0 text-[10px] font-bold">
                        ✓
                      </span>
                      <span className="truncate">{h}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveHighlight(idx)}
                      className="p-1 text-red-500/70 hover:text-red-500 cursor-pointer transition-colors"
                      title="حذف"
                    >
                      <Icon name="xmark" size={12} />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Quick add highlight buttons */}
            <div className="space-y-1">
              <span className="text-[9.5px] font-bold text-[var(--label-3)]">
                افزودن سریع اصول مربیگری:
              </span>
              <div className="flex flex-wrap items-center gap-1.5">
                {HIGHLIGHT_PRESETS.map(preset => {
                  const exists = (currentStructured.highlights || []).includes(preset)
                  return (
                    <button
                      key={preset}
                      type="button"
                      disabled={exists || (currentStructured.highlights || []).length >= 5}
                      onClick={() => handleAddHighlight(preset)}
                      className={`text-[10px] px-2 py-0.5 rounded-md border cursor-pointer transition-all ${
                        exists
                          ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600 dark:text-emerald-400 font-bold opacity-60'
                          : 'bg-[var(--surface-card)] border-[var(--sep)] text-[var(--label-3)] hover:text-[var(--label)] hover:border-amber-500/50'
                      }`}
                    >
                      {exists ? '✓ ثبت شده' : '+ ' + preset}
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
