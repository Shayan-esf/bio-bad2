import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function ChangelogCard({
  item,
  handleOpenLivePreview,
  handleToggleActive,
  openEditForm,
  handleDelete,
}) {
  return (
    <div
      className={`p-4 rounded-2xl bg-[var(--surface)] border transition-all ${
        item.active !== false ? 'border-[var(--sep)]' : 'border-dashed border-[var(--sep)] opacity-70'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 flex-1 min-w-[260px]">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/25">
              نسخه {toPersianDigits(item.version)}
            </span>

            {item.badgeText && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                {item.badgeText}
              </span>
            )}

            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
              item.active !== false
                ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                : 'bg-zinc-500/15 text-zinc-500'
            }`}>
              {item.active !== false ? 'منتشر شده و فعال' : 'پیش‌نویس / غیرفعال'}
            </span>

            {item.forcePopup && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-600 dark:text-purple-400">
                مودال خودکار کاربر ✓
              </span>
            )}

            {item.releaseDate && (
              <span className="text-xs text-[var(--label-3)] mr-auto">
                تاریخ: {toPersianDigits(item.releaseDate)}
              </span>
            )}
          </div>

          <h4 className="text-sm font-extrabold text-[var(--label)] m-0">
            {item.title}
          </h4>

          {item.summary && (
            <p className="text-xs text-[var(--label-2)] leading-relaxed m-0">
              {item.summary}
            </p>
          )}

          {/* Summary badges */}
          <div className="flex items-center gap-3 pt-2 text-xs text-[var(--label-3)]">
            <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
              <span>✓</span>
              <span>{toPersianDigits(item.added?.length || 0)} قابلیت جدید</span>
            </span>
            <span>•</span>
            <span className="flex items-center gap-1 font-bold text-purple-600 dark:text-purple-400">
              <span>✦</span>
              <span>{toPersianDigits(item.comingSoon?.length || 0)} مورد نقشه راه</span>
            </span>
          </div>
        </div>

        {/* Card Actions */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => handleOpenLivePreview(item)}
            className="h-8 px-3 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold text-[var(--label)] border border-[var(--sep)] transition-all cursor-pointer flex items-center gap-1"
            title="مشاهده مودال به صورتی که کاربر می‌بیند"
          >
            <Icon name="eye" size={13} />
            <span>پیش‌نمایش</span>
          </button>

          <button
            type="button"
            onClick={() => handleToggleActive(item)}
            className={`h-8 px-2.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
              item.active !== false
                ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 border-amber-500/20'
                : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 border-emerald-500/20'
            }`}
          >
            {item.active !== false ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
          </button>

          <button
            type="button"
            onClick={() => openEditForm(item)}
            className="h-8 px-3 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
          >
            <Icon name="pencil" size={13} />
            <span>ویرایش</span>
          </button>

          <button
            type="button"
            onClick={() => handleDelete(item.id, item.version)}
            className="h-8 w-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border border-rose-500/20 flex items-center justify-center transition-all cursor-pointer"
            title="حذف این نسخه"
          >
            <Icon name="trash" size={13} />
          </button>
        </div>
      </div>
    </div>
  )
}
