import { publicMediaUrl } from '@shared/api/public-media-url.js'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachCaseStudiesTab({
  caseStudies,
  editingCaseStudyId,
  formCsAfterPhoto,
  formCsBeforePhoto,
  formCsCategory,
  formCsDurationWeeks,
  formCsEndFat,
  formCsEndWeight,
  formCsKeyResultsText,
  formCsName,
  formCsRole,
  formCsStartFat,
  formCsStartWeight,
  formCsStory,
  handleDeleteCaseStudy,
  handleOpenAddCaseStudy,
  handleOpenEditCaseStudy,
  handleSaveCaseStudyForm,
  isCaseStudyFormOpen,
  setFormCsAfterPhoto,
  setFormCsBeforePhoto,
  setFormCsCategory,
  setFormCsDurationWeeks,
  setFormCsEndFat,
  setFormCsEndWeight,
  setFormCsKeyResultsText,
  setFormCsName,
  setFormCsRole,
  setFormCsStartFat,
  setFormCsStartWeight,
  setFormCsStory,
  setIsCaseStudyFormOpen,
}) {
  return (
<div className="space-y-4">
  {/* Header & Add Button */}
  <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
    <div>
      <div className="text-xs font-black text-[var(--label)]">
        کیس‌استادی‌ها و تحول واقعی شاگردان
      </div>
      <div className="text-[11px] text-[var(--label-3)] mt-0.5">
        ارائه تصاویر قبل و بعد، شاخص‌های وزنی، مدت همکاری و سناریوی موفق مربیگری
      </div>
    </div>
    <button
      type="button"
      onClick={handleOpenAddCaseStudy}
      className="py-2 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs flex items-center gap-1.5 transition-all shrink-0"
    >
      <Icon name="plus" size={14} />
      <span>افزودن کیس‌استادی</span>
    </button>
  </div>

  {/* Case Study Form Modal / Card */}
  {isCaseStudyFormOpen && (
    <form
      onSubmit={handleSaveCaseStudyForm}
      className="p-4 rounded-2xl bg-[var(--surface-2)] border-2 border-amber-500/50 space-y-3.5 shadow-md"
    >
      <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
        <div className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
          <Icon name={editingCaseStudyId ? 'pencil' : 'plus'} size={14} />
          <span>{editingCaseStudyId ? 'ویرایش کیس‌استادی شاگرد' : 'افزودن کیس‌استادی جدید'}</span>
        </div>
        <button
          type="button"
          onClick={() => setIsCaseStudyFormOpen(false)}
          className="text-[var(--label-2)] hover:text-[var(--label)] text-xs cursor-pointer"
        >
          ✕
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            نام یا عنوان شاگرد: *
          </label>
          <input
            type="text"
            value={formCsName}
            onChange={e => setFormCsName(e.target.value)}
            placeholder="مثال: مهرداد کاظمی"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
            required
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            شغل / سبک زندگی:
          </label>
          <input
            type="text"
            value={formCsRole}
            onChange={e => setFormCsRole(e.target.value)}
            placeholder="مثال: کارمند پشت میز، ورزشکار آماتور"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            دسته‌بندی هدف:
          </label>
          <input
            type="text"
            value={formCsCategory}
            onChange={e => setFormCsCategory(e.target.value)}
            placeholder="مثال: چربی‌سوزی، هایپرتروفی، اصلاحی"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      {/* Duration & Body Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
        <div>
          <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">
            مدت دوره (هفته):
          </label>
          <input
            type="number"
            min="1"
            value={formCsDurationWeeks}
            onChange={e => setFormCsDurationWeeks(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">
            وزن شروع (kg):
          </label>
          <input
            type="number"
            step="0.5"
            value={formCsStartWeight}
            onChange={e => setFormCsStartWeight(e.target.value)}
            placeholder="مثال: 85"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">
            وزن پایان (kg):
          </label>
          <input
            type="number"
            step="0.5"
            value={formCsEndWeight}
            onChange={e => setFormCsEndWeight(e.target.value)}
            placeholder="مثال: 76"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">
            درصد چربی قبل (%):
          </label>
          <input
            type="number"
            step="0.5"
            value={formCsStartFat}
            onChange={e => setFormCsStartFat(e.target.value)}
            placeholder="26"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-[var(--label-2)] mb-1">
            درصد چربی بعد (%):
          </label>
          <input
            type="number"
            step="0.5"
            value={formCsEndFat}
            onChange={e => setFormCsEndFat(e.target.value)}
            placeholder="15"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
          />
        </div>
      </div>

      {/* Before & After Image URLs */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            آدرس تصویر قبل از دوره (URL): *
          </label>
          <input
            type="text"
            dir="ltr"
            value={formCsBeforePhoto}
            onChange={e => setFormCsBeforePhoto(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
            required
          />
        </div>

        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            آدرس تصویر بعد از دوره (URL): *
          </label>
          <input
            type="text"
            dir="ltr"
            value={formCsAfterPhoto}
            onChange={e => setFormCsAfterPhoto(e.target.value)}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 font-mono"
            required
          />
        </div>
      </div>

      {/* Collaboration Story */}
      <div>
        <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
          داستان همکاری و نحوه حل چالش توسط مربی: *
        </label>
        <textarea
          rows={3}
          value={formCsStory}
          onChange={e => setFormCsStory(e.target.value)}
          placeholder="توضیح دهید شاگرد با چه چالشی مواجه بود و شما با چه استراتژی در تمرین و تغذیه توانستید این نتیجه را رقم بزنید..."
          className="w-full p-2.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
          required
        />
      </div>

      {/* Key Results */}
      <div>
        <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
          دستاوردهای کلیدی (هر سطر یک مورد):
        </label>
        <textarea
          rows={2}
          value={formCsKeyResultsText}
          onChange={e => setFormCsKeyResultsText(e.target.value)}
          placeholder={'کاهش ۱۰ کیلوگرم چربی شکمی\nاصلاح کامل گودی کمر\nافزایش ۲۰ کیلوگرم در رکورد اسکوات'}
          className="w-full p-2.5 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
        />
      </div>

      {/* Submit & Cancel */}
      <div className="flex items-center gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs transition-all"
        >
          {editingCaseStudyId ? 'بروزرسانی کیس‌استادی' : 'افزودن به لیست'}
        </button>
        <button
          type="button"
          onClick={() => setIsCaseStudyFormOpen(false)}
          className="py-2 px-3 rounded-xl bg-[var(--surface-card)] text-[var(--label-2)] font-bold text-xs hover:bg-[var(--surface-3)] cursor-pointer"
        >
          انصراف
        </button>
      </div>
    </form>
  )}

  {/* Case Studies List */}
  {caseStudies.length === 0 ? (
    <div className="text-center py-10 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)]">
      هنوز کیس‌استادی ثبت نکرده‌اید. با افزودن سناریوهای موفق، اعتماد شاگردان جدید را به حداکثر برسانید.
    </div>
  ) : (
    <div className="space-y-3">
      {caseStudies.map((cs, idx) => (
        <div
          key={cs.id || idx}
          className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-start justify-between gap-3 shadow-xs"
        >
          <div className="flex items-start gap-3 min-w-0">
            {/* Mini dual thumbnails */}
            <div className="w-16 h-12 rounded-lg overflow-hidden bg-stone-900 grid grid-cols-2 gap-0.5 shrink-0 border border-[var(--sep)]">
              <img src={publicMediaUrl(cs.beforePhoto)} alt="قبل" className="w-full h-full object-cover" />
              <img src={publicMediaUrl(cs.afterPhoto)} alt="بعد" className="w-full h-full object-cover" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-black text-[var(--label)]">{cs.traineeName}</span>
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
                  {cs.category}
                </span>
                <span className="text-[9.5px] text-[var(--label-3)]">
                  ⏱ {cs.durationText || `${toPersianDigits(cs.durationWeeks)} هفته`}
                </span>
              </div>
              <p className="text-[11px] text-[var(--label-2)] mt-1 line-clamp-2 leading-relaxed m-0">
                {cs.story}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenEditCaseStudy(cs)}
              className="p-1.5 rounded-lg bg-[var(--surface-card)] text-[var(--label-2)] hover:text-amber-500 cursor-pointer"
              title="ویرایش"
            >
              <Icon name="pencil" size={13} />
            </button>
            <button
              type="button"
              onClick={() => handleDeleteCaseStudy(cs.id, cs.traineeName)}
              className="p-1.5 rounded-lg bg-[var(--surface-card)] text-[var(--label-2)] hover:text-red-500 cursor-pointer"
              title="حذف"
            >
              <Icon name="trash" size={13} />
            </button>
          </div>
        </div>
      ))}
    </div>
  )}
</div>
  )
}
