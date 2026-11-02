import Icon from '@shared/ui/Icon.jsx'
import AddedItemsEditor from './AddedItemsEditor.jsx'
import ComingSoonItemsEditor from './ComingSoonItemsEditor.jsx'

export default function ChangelogEditorModal({
  editingId,
  version,
  setVersion,
  releaseDate,
  setReleaseDate,
  badgeText,
  setBadgeText,
  title,
  setTitle,
  summary,
  setSummary,
  active,
  setActive,
  forcePopup,
  setForcePopup,
  addedItems,
  handleAddAddedRow,
  handleRemoveAddedRow,
  handleUpdateAddedRow,
  comingSoonItems,
  handleAddComingRow,
  handleRemoveComingRow,
  handleUpdateComingRow,
  submitting,
  setIsEditorOpen,
  handleOpenLivePreview,
  handleSave,
}) {
  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={() => setIsEditorOpen(false)}
      className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto"
      dir="rtl"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-2xl my-8 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xl p-6 text-[var(--label)] flex flex-col max-h-[90vh] overflow-hidden"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between pb-4 border-b border-[var(--sep)] flex-shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-[var(--acc)]/15 text-[var(--acc)] flex items-center justify-center">
              <Icon name="sparkles" size={16} />
            </span>
            <div>
              <h3 className="text-base font-black m-0">
                {editingId ? `ویرایش چنج‌لاگ نسخه ${version}` : 'ثبت و انتشار نسخه جدید'}
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0">
                مشخصات، قابلیت‌های جدید و برنامه‌های آینده این نسخه را ثبت فرمایید.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenLivePreview()}
              className="px-3 py-1.5 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all hover:bg-purple-500/25"
            >
              <Icon name="eye" size={13} />
              <span>پیش‌نمایش مودال</span>
            </button>

            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] flex items-center justify-center border-0 cursor-pointer"
            >
              <Icon name="x" size={14} />
            </button>
          </div>
        </div>

        {/* Form Fields Scrollable */}
        <form onSubmit={handleSave} className="flex-1 overflow-y-auto py-4 space-y-5 pl-1">
          {/* General Info */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                شماره نسخه *
              </label>
              <input
                type="text"
                required
                placeholder="مثال: v2.5.0"
                value={version}
                onChange={e => setVersion(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold outline-none focus:border-[var(--acc)]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                تاریخ انتشار
              </label>
              <input
                type="text"
                placeholder="مثال: ۱۴۰۵/۰۸/۱۰"
                value={releaseDate}
                onChange={e => setReleaseDate(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-[var(--acc)]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                برچسب نشان
              </label>
              <input
                type="text"
                placeholder="مثال: آپدیت بزرگ / جدید"
                value={badgeText}
                onChange={e => setBadgeText(e.target.value)}
                className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-[var(--acc)]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              عنوان اصلی نسخه *
            </label>
            <input
              type="text"
              required
              placeholder="مثال: به‌روزرسانی بزرگ: دستیار هوشمند، آنالیز بدن و بج‌های افتخاری"
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold outline-none focus:border-[var(--acc)]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              توضیح خلاصه / هایلایت (اختیاری)
            </label>
            <textarea
              rows={2}
              placeholder="توضیح مختصر ۱ الی ۲ خطی درباره هدف این به‌روزرسانی..."
              value={summary}
              onChange={e => setSummary(e.target.value)}
              className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-[var(--acc)] resize-none"
            />
          </div>

          {/* Switches */}
          <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--label)]">
              <input
                type="checkbox"
                checked={active}
                onChange={e => setActive(e.target.checked)}
                className="w-4 h-4 rounded text-[var(--acc)]"
              />
              <span>فعال و منتشر شده برای کاربران</span>
            </label>

            <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--label)]">
              <input
                type="checkbox"
                checked={forcePopup}
                onChange={e => setForcePopup(e.target.checked)}
                className="w-4 h-4 rounded text-purple-600"
              />
              <span>باز شدن خودکار مودال برای کاربران در اولین ورود</span>
            </label>
          </div>

          {/* Dynamic Added Items */}
          <AddedItemsEditor
            addedItems={addedItems}
            handleAddAddedRow={handleAddAddedRow}
            handleRemoveAddedRow={handleRemoveAddedRow}
            handleUpdateAddedRow={handleUpdateAddedRow}
          />

          {/* Dynamic Coming Soon Items */}
          <ComingSoonItemsEditor
            comingSoonItems={comingSoonItems}
            handleAddComingRow={handleAddComingRow}
            handleRemoveComingRow={handleRemoveComingRow}
            handleUpdateComingRow={handleUpdateComingRow}
          />

          {/* Form Footer Buttons */}
          <div className="pt-3 border-t border-[var(--sep)] flex items-center justify-end gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={() => setIsEditorOpen(false)}
              className="px-4 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold text-[var(--label-2)] border-0 cursor-pointer"
            >
              انصراف
            </button>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 rounded-xl bg-[var(--acc,#0284c7)] hover:opacity-90 active:scale-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer border-0 disabled:opacity-50"
            >
              {submitting ? 'در حال ذخیره‌سازی...' : editingId ? 'بروزرسانی تغییرات نسخه' : 'انتشار و ذخیره نسخه'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
