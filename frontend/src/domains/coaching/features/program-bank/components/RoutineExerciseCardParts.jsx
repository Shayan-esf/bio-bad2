import Icon from '@shared/ui/Icon.jsx'
import { EXIDX } from '@domains/exercises/lib/exercises.js'

export function RoutineDayEmptyState({ onOpenPicker }) {
  return (
    <div className="rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-8 text-center">
      <div className="mx-auto mb-2.5 grid h-12 w-12 place-items-center rounded-2xl bg-amber-500/15 text-amber-600 dark:text-amber-400">
        <Icon name="dumbbell" size={24} />
      </div>
      <p className="m-0 text-xs font-bold text-[var(--label-2)]">هنوز حرکتی برای این روز ثبت نشده است</p>
      <p className="m-0 mt-1 text-[11px] text-[var(--label-3)]">
        نام حرکت را در کادر بالا جستجو کنید یا دکمه زیر را برای انتخاب از بانک جامع کاتالوگ بزنید.
      </p>
      <button
        type="button"
        onClick={onOpenPicker}
        className="bank-lift mt-3.5 inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-5 py-2.5 text-xs font-black text-slate-950 shadow-md shadow-amber-500/20 hover:bg-amber-400"
      >
        <Icon name="plus" size={14} />
        <span>افزودن حرکت از کاتالوگ بیوپاد</span>
      </button>
    </div>
  )
}

export function RoutineExerciseTitleAndControls({
  exercise,
  exIndex,
  totalCount,
  isEditing,
  editingName,
  setEditingName,
  onSaveName,
  onCancelEdit,
  onStartEdit,
  onResetName,
  onMove,
  onRemove,
}) {
  return (
    <>
      <div className="min-w-0 flex-1">
        {isEditing ? (
          <div className="flex items-center gap-1.5 py-0.5">
            <input
              type="text"
              value={editingName}
              onChange={e => setEditingName(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  onSaveName()
                } else if (e.key === 'Escape') {
                  onCancelEdit()
                }
              }}
              autoFocus
              placeholder="نام دلخواه حرکت..."
              className="w-full rounded-lg border border-amber-500/50 bg-[var(--surface)] px-2 py-1 text-xs font-bold text-[var(--label)] outline-none focus:ring-1 focus:ring-amber-500"
            />
            <button
              type="button"
              onClick={onSaveName}
              title="ذخیره نام دلخواه"
              aria-label="ذخیره نام دلخواه"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-amber-500 text-white hover:bg-amber-600 transition-colors cursor-pointer"
            >
              <Icon name="check" size={13} />
            </button>
            <button
              type="button"
              onClick={onCancelEdit}
              title="انصراف"
              aria-label="انصراف از تغییر نام"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] transition-colors cursor-pointer"
            >
              <Icon name="xmark" size={13} />
            </button>
          </div>
        ) : (
          <>
            <div className="flex items-center gap-1.5">
              <div className="truncate text-xs font-black text-[var(--label)]">
                {exercise.name}
              </div>
              <button
                type="button"
                onClick={onStartEdit}
                title="ویرایش نام حرکت برای شما و شاگرد"
                aria-label={`ویرایش نام ${exercise.name}`}
                className="grid h-5 w-5 shrink-0 place-items-center rounded text-[var(--label-3)] hover:bg-[var(--surface)] hover:text-amber-500 transition-colors cursor-pointer"
              >
                <Icon name="edit" size={11} />
              </button>
              {exercise.customName && (
                <span className="shrink-0 rounded bg-amber-500/10 px-1 py-0.2 text-[9px] font-black text-amber-500">
                  نام مربی
                </span>
              )}
            </div>
            <div className="mt-0.5 flex items-center gap-1.5 text-[10px] text-[var(--label-3)]">
              <span className="truncate">
                {EXIDX[exercise.id]?.target || EXIDX[exercise.id]?.cat || 'حرکت کاتالوگ بیوپاد'}
              </span>
              {exercise.customName && (
                <button
                  type="button"
                  onClick={onResetName}
                  className="shrink-0 text-amber-600 dark:text-amber-400 hover:underline text-[9px] font-bold"
                  title="بازنشانی به نام پیش‌فرض کاتالوگ"
                >
                  (نام اصلی: {EXIDX[exercise.id]?.fa || EXIDX[exercise.id]?.nameFa || EXIDX[exercise.id]?.n || 'اصلی'})
                </button>
              )}
            </div>
          </>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-0.5">
        <button
          type="button"
          onClick={() => onMove(-1)}
          disabled={exIndex === 0}
          aria-label={`جابجایی ${exercise.name} به بالا`}
          title="جابجایی به بالا"
          className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-[var(--label-3)] hover:bg-[var(--surface)] hover:text-[var(--label)] disabled:cursor-not-allowed disabled:opacity-25"
        >
          <Icon name="chevronUp" size={12} />
        </button>
        <button
          type="button"
          onClick={() => onMove(1)}
          disabled={exIndex === totalCount - 1}
          aria-label={`جابجایی ${exercise.name} به پایین`}
          title="جابجایی به پایین"
          className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-[var(--label-3)] hover:bg-[var(--surface)] hover:text-[var(--label)] disabled:cursor-not-allowed disabled:opacity-25"
        >
          <Icon name="chevronDown" size={12} />
        </button>
        <button
          type="button"
          onClick={onRemove}
          aria-label={`حذف ${exercise.name}`}
          className="bank-lift grid h-7 w-7 place-items-center rounded-lg text-rose-500 hover:bg-rose-500/10"
        >
          <Icon name="trash" size={13} />
        </button>
      </div>
    </>
  )
}
