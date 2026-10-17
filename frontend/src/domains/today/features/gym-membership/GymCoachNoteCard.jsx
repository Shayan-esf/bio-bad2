import Icon from '../../../../components/ui/Icon.jsx'

export default function GymCoachNoteCard({
  membership,
  onEditClick,
  compact = false,
  className = '',
}) {
  if (!membership?.coachNote && !onEditClick) return null

  const coachName = membership?.coachName || 'مربی ارشد'
  const noteDate = membership?.coachNoteDate || ''
  const noteTag = membership?.coachNoteTag || 'نکته تمرینی سالن'
  const noteText = membership?.coachNote

  return (
    <div
      className={`rounded-2xl border transition-all text-start font-sans ${
        compact ? 'p-3' : 'p-3.5 sm:p-4'
      } bg-gradient-to-br from-amber-500/10 via-[var(--surface-2)] to-purple-500/5 border-amber-500/25 shadow-2xs ${className}`}
      onClick={e => e.stopPropagation()}
    >
      {/* Header Row */}
      <div className="flex items-center justify-between gap-2 mb-2 flex-wrap">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Icon name="messageSquare" size={13} />
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-black text-[var(--label)]">
              پیام اختصاصی مربی باشگاه
            </span>
            <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 border border-amber-500/25">
              {noteTag}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {noteDate && (
            <span className="text-[10.5px] font-mono text-[var(--label-3)]">
              {noteDate}
            </span>
          )}
          {onEditClick && (
            <button
              type="button"
              onClick={onEditClick}
              className="p-1 rounded-lg hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label-2)] cursor-pointer"
              title="ویرایش یادداشت مربی"
            >
              <Icon name="edit" size={12} />
            </button>
          )}
        </div>
      </div>

      {/* Note Body */}
      {noteText ? (
        <p className="text-xs text-[var(--label)] leading-relaxed m-0 font-medium whitespace-pre-line">
          {noteText}
        </p>
      ) : (
        <p className="text-xs text-[var(--label-3)] italic m-0">
          یادداشتی از سوی مربی ثبت نشده است.
        </p>
      )}

      {/* Footer Coach Signature */}
      <div className="flex items-center justify-between mt-2.5 pt-2 border-t border-[var(--sep)] text-[10.5px] text-[var(--label-3)]">
        <span className="font-bold text-[var(--label-2)]">
          نویسنده: <span className="text-amber-600 dark:text-amber-400 font-extrabold">{coachName}</span>
        </span>
        <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
          <Icon name="check" size={11} />
          <span>فعال روی کارت گیت و داشبورد کاربر</span>
        </span>
      </div>
    </div>
  )
}
