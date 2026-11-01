import Icon from '@shared/ui/Icon.jsx'

export default function CoachHonorsTab({
  editingHonorId,
  formHonorIssuer,
  formHonorRank,
  formHonorTitle,
  formHonorType,
  formHonorYear,
  handleDeleteHonor,
  handleOpenAddHonor,
  handleOpenEditHonor,
  handleSaveHonorForm,
  honors,
  isHonorFormOpen,
  setFormHonorIssuer,
  setFormHonorRank,
  setFormHonorTitle,
  setFormHonorType,
  setFormHonorYear,
  setIsHonorFormOpen,
}) {
  return (
<div className="space-y-4">
  {/* Top Action Bar */}
  <div className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)]">
    <div>
      <div className="text-xs font-black text-[var(--label)]">
        ویترین افتخارات و دستاوردهای ورزشی
      </div>
      <div className="text-[11px] text-[var(--label-3)] mt-0.5">
        ثبت مدال‌های کشوری/جهانی، عناوین قهرمانی، کاپ‌ها و احکام رسمی فدراسیون
      </div>
    </div>
    <button
      type="button"
      onClick={handleOpenAddHonor}
      className="py-2 px-3.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs flex items-center gap-1.5 transition-all shrink-0"
    >
      <Icon name="plus" size={14} />
      <span>افزودن افتخار</span>
    </button>
  </div>

  {/* Honor Add / Edit Form */}
  {isHonorFormOpen && (
    <form
      onSubmit={handleSaveHonorForm}
      className="p-4 rounded-2xl bg-[var(--surface-2)] border-2 border-amber-500/50 space-y-3.5 shadow-md"
    >
      <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
        <div className="text-xs font-black text-amber-600 dark:text-amber-400 flex items-center gap-1.5">
          <Icon name={editingHonorId ? 'pencil' : 'plus'} size={14} />
          <span>{editingHonorId ? 'ویرایش افتخار' : 'افزودن افتخار یا مدال جدید'}</span>
        </div>
        <button
          type="button"
          onClick={() => setIsHonorFormOpen(false)}
          className="text-[var(--label-3)] hover:text-[var(--label)] text-xs cursor-pointer"
        >
          بستن
        </button>
      </div>

      <div>
        <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
          عنوان افتخار یا مدال <span className="text-red-500">*</span>
        </label>
        <input
          type="text"
          value={formHonorTitle}
          onChange={e => setFormHonorTitle(e.target.value)}
          placeholder="مثال: مدال طلای مسابقات کشوری فیتنس و فیزیک"
          className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          required
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            نهاد یا فدراسیون صادرکننده
          </label>
          <input
            type="text"
            value={formHonorIssuer}
            onChange={e => setFormHonorIssuer(e.target.value)}
            placeholder="مثال: فدراسیون بدنسازی و پرورش اندام"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            سال کسب
          </label>
          <input
            type="text"
            value={formHonorYear}
            onChange={e => setFormHonorYear(e.target.value)}
            placeholder="مثال: ۱۴۰۲ یا ۲۰۲۳"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            نوع نشان / دسته
          </label>
          <select
            value={formHonorType}
            onChange={e => setFormHonorType(e.target.value)}
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          >
            <option value="gold_medal">مدال طلا</option>
            <option value="silver_medal">مدال نقره</option>
            <option value="bronze_medal">مدال برنز</option>
            <option value="trophy">کاپ و تندیس قهرمانی</option>
            <option value="federation">حکم و انتصاب رسمی فدراسیون</option>
            <option value="certified">مدرک و گواهینامه معتبر</option>
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            عنوان برچسب رتبه
          </label>
          <input
            type="text"
            value={formHonorRank}
            onChange={e => setFormHonorRank(e.target.value)}
            placeholder="مثال: مدال طلا، مقام اول، قهرمان کشور"
            className="w-full px-3 py-2 rounded-xl bg-[var(--surface-card)] text-xs text-[var(--label)] border border-black/10 dark:border-white/10 focus:outline-none focus:border-amber-500"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 pt-2">
        <button
          type="submit"
          className="flex-1 py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-black text-xs cursor-pointer shadow-xs transition-all"
        >
          {editingHonorId ? 'بروزرسانی افتخار' : 'افزودن به ویترین'}
        </button>
        <button
          type="button"
          onClick={() => setIsHonorFormOpen(false)}
          className="py-2 px-3 rounded-xl bg-[var(--surface-card)] text-[var(--label-2)] font-bold text-xs hover:bg-[var(--surface-3)] cursor-pointer"
        >
          انصراف
        </button>
      </div>
    </form>
  )}

  {/* Honors List */}
  {honors.length === 0 ? (
    <div className="text-center py-10 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)]">
      هنوز هیچ مدال یا افتخاری ثبت نشده است. با دکمه «افزودن افتخار» ویترین خود را تکمیل کنید.
    </div>
  ) : (
    <div className="space-y-2.5">
      {honors.map((h, idx) => (
        <div
          key={h.id || idx}
          className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between gap-3 shadow-xs"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Icon name={h.type === 'trophy' ? 'trophy' : 'medal'} size={16} />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-[var(--label)] truncate">{h.title}</span>
                <span className="text-[9.5px] font-bold px-2 py-0.5 rounded-full bg-black/10 dark:bg-white/10 text-[var(--label-2)] shrink-0">
                  {h.rank || h.year}
                </span>
              </div>
              {h.issuer && (
                <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">{h.issuer}</div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => handleOpenEditHonor(h)}
              className="p-1.5 rounded-lg bg-[var(--surface-card)] text-[var(--label-2)] hover:text-amber-500 cursor-pointer"
              title="ویرایش"
            >
              <Icon name="pencil" size={13} />
            </button>
            <button
              type="button"
              onClick={() => handleDeleteHonor(h.id, h.title)}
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
