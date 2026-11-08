import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachCareerTimelineTab({
  careerTimeline = [],
  editingCareerId,
  formClub,
  formRole,
  formPeriod,
  formIsCurrent,
  formLocation,
  formDescription,
  formHighlightsText,
  handleDeleteCareer,
  handleOpenAddCareer,
  handleOpenEditCareer,
  handleSaveCareerForm,
  isCareerFormOpen,
  setFormClub,
  setFormRole,
  setFormPeriod,
  setFormIsCurrent,
  setFormLocation,
  setFormDescription,
  setFormHighlightsText,
  setIsCareerFormOpen,
}) {
  return (
    <div className="space-y-4">
      {/* Top Action Bar */}
      <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
        <div>
          <div className="text-xs font-black text-[var(--label)]">
            مسیر حرفه‌ای و سوابق باشگاهی مربی
          </div>
          <div className="text-[11px] text-[var(--label-3)] mt-0.5">
            ثبت سوابق همکاری در باشگاه‌ها، سمت‌های مربیگری، دوره زمانی و دستاوردهای شاخص
          </div>
        </div>
        <button
          type="button"
          onClick={handleOpenAddCareer}
          className="py-2 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs flex items-center gap-1.5 transition-all shrink-0"
        >
          <Icon name="plus" size={14} />
          <span>افزودن سابقه باشگاهی</span>
        </button>
      </div>

      {/* Add / Edit Form Modal / Card */}
      {isCareerFormOpen && (
        <form
          onSubmit={handleSaveCareerForm}
          className="p-4 rounded-2xl bg-[var(--surface-2)] border-2 border-amber-500/50 space-y-3.5 shadow-md"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
            <div className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
              <Icon name={editingCareerId ? 'pencil' : 'plus'} size={14} />
              <span>{editingCareerId ? 'ویرایش سابقه باشگاهی' : 'افزودن سابقه یا باشگاه جدید'}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsCareerFormOpen(false)}
              className="text-[var(--label-3)] hover:text-[var(--label)] text-xs cursor-pointer"
            >
              انصراف
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                نام باشگاه یا مجموعه ورزشی *
              </label>
              <input
                type="text"
                value={formClub}
                onChange={e => setFormClub(e.target.value)}
                placeholder="مثال: مجموعه ورزشی تکنیک برتر (بخش VIP)"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-amber-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                سمت یا جایگاه مربیگری *
              </label>
              <input
                type="text"
                value={formRole}
                onChange={e => setFormRole(e.target.value)}
                placeholder="مثال: سرپرست کراس‌فیت و هایپرتروفی"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-amber-500 outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                دوره فعالیت یا بازه زمانی *
              </label>
              <input
                type="text"
                value={formPeriod}
                onChange={e => setFormPeriod(e.target.value)}
                placeholder="مثال: ۱۴۰۱ - اکنون یا ۱۳۹۸ - ۱۴۰۱"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-amber-500 outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                شهر و منطقه
              </label>
              <input
                type="text"
                value={formLocation}
                onChange={e => setFormLocation(e.target.value)}
                placeholder="مثال: تهران، سعادت‌آباد"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-amber-500 outline-none"
              />
            </div>
          </div>

          <div>
            <label className="flex items-center gap-2 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={formIsCurrent}
                onChange={e => setFormIsCurrent(e.target.checked)}
                className="accent-amber-500 rounded cursor-pointer"
              />
              <span className="text-xs font-bold text-[var(--label)]">
                باشگاه و جایگاه فعلی من است (نمایش برچسب «هم‌اکنون فعال»)
              </span>
            </label>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              شرح وظایف و حوزه فعالیت
            </label>
            <textarea
              rows={2}
              value={formDescription}
              onChange={e => setFormDescription(e.target.value)}
              placeholder="توضیح کوتاه درباره ماهیت تمرینات و نظارت بر ورزشکاران در این مجموعه..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-amber-500 outline-none resize-none leading-relaxed"
            />
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              دستاوردها و نکات شاخص (هر مورد در یک سطر)
            </label>
            <textarea
              rows={3}
              value={formHighlightsText}
              onChange={e => setFormHighlightsText(e.target.value)}
              placeholder="مثال:&#10;آماده‌سازی بیش از ۴۰ ورزشکار برای مسابقات استانی&#10;طراحی پروتکل‌های ارگونومی و پیشگیری از آسیب"
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:border-amber-500 outline-none resize-none leading-relaxed font-mono"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={() => setIsCareerFormOpen(false)}
              className="py-1.5 px-3 rounded-xl bg-[var(--surface-3)] text-[var(--label-2)] text-xs font-bold cursor-pointer hover:bg-[var(--surface)]"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="py-1.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs transition-all"
            >
              {editingCareerId ? 'ذخیره تغییرات سابقه' : 'افزودن به سوابق مربی'}
            </button>
          </div>
        </form>
      )}

      {/* List of Career Timeline Items */}
      {careerTimeline.length === 0 ? (
        <div className="p-8 text-center rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mx-auto mb-2">
            <Icon name="briefcase" size={20} />
          </div>
          <div className="text-xs font-black text-[var(--label)]">
            هنوز سابقه باشگاهی ثبت نشده است
          </div>
          <div className="text-[11px] text-[var(--label-3)] mt-1">
            با افزودن سوابق مربیگری و باشگاه‌ها، صفحه پروفایل شما برای جذب شاگرد بسیار معتبرتر خواهد شد.
          </div>
          <button
            type="button"
            onClick={handleOpenAddCareer}
            className="mt-3.5 py-1.5 px-3.5 rounded-xl bg-amber-500 text-stone-950 font-black text-xs cursor-pointer"
          >
            افزودن اولین سابقه
          </button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {careerTimeline.map((item, idx) => (
            <div
              key={item.id || idx}
              className={`p-3.5 rounded-2xl bg-[var(--surface-2)] border transition-all ${
                item.isCurrent ? 'border-emerald-500/40 bg-emerald-500/5' : 'border-[var(--sep)]'
              }`}
            >
              <div className="flex items-start justify-between gap-2.5">
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-black text-[var(--label)]">
                      {item.club}
                    </span>
                    {item.isCurrent && (
                      <span className="text-[9.5px] font-black px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30">
                        هم‌اکنون فعال
                      </span>
                    )}
                    <span className="text-[10.5px] font-mono text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-lg">
                      {item.period ? toPersianDigits(item.period) : ''}
                    </span>
                  </div>

                  <div className="text-[11.5px] font-bold text-[var(--label-2)]">
                    {item.role} {item.location ? `• ${item.location}` : ''}
                  </div>

                  {item.description && (
                    <p className="text-[11px] text-[var(--label-3)] leading-relaxed m-0 pt-0.5">
                      {item.description}
                    </p>
                  )}

                  {Array.isArray(item.highlights) && item.highlights.length > 0 && (
                    <div className="pt-1.5 space-y-1">
                      {item.highlights.map((h, hIdx) => (
                        <div key={hIdx} className="text-[10.5px] text-[var(--label-2)] flex items-center gap-1.5">
                          <span className="w-1 h-1 rounded-full bg-amber-500 shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleOpenEditCareer(item)}
                    className="w-8 h-8 rounded-lg bg-[var(--surface)] text-[var(--label-2)] hover:text-amber-500 flex items-center justify-center cursor-pointer transition-colors"
                    title="ویرایش"
                  >
                    <Icon name="pencil" size={13} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteCareer(item.id, item.club)}
                    className="w-8 h-8 rounded-lg bg-[var(--surface)] text-[var(--label-2)] hover:text-rose-500 flex items-center justify-center cursor-pointer transition-colors"
                    title="حذف"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
