import Icon from '@shared/ui/Icon.jsx'
import { ExerciseDetail } from '@domains/exercises/index.js'

export function RoutineExerciseDetailOverlay({ detailExercise, onClose }) {
  if (!detailExercise) return null
  return (
    <div
      role="dialog"
      aria-modal="true"
      className="fixed inset-0 z-[10010] flex items-center justify-center p-3 sm:p-6"
    >
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />
      <div className="relative z-10 flex max-h-[92vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[var(--sep)] px-4 py-3">
          <span className="text-xs font-black text-[var(--label)]">جزئیات و آموزش اجرای حرکت</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="بستن پنجره جزئیات حرکت"
            className="grid h-8 w-8 place-items-center rounded-xl text-[var(--label-2)] hover:bg-[var(--surface-2)] transition-colors cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>
        <div className="overflow-y-auto p-4 max-h-[calc(92vh-60px)]">
          <ExerciseDetail
            ex={detailExercise}
            close={onClose}
          />
        </div>
      </div>
    </div>
  )
}

export function RoutineModalFooter({ error, isEdit, onClose }) {
  return (
    <footer className="border-t border-[var(--sep)] bg-[var(--surface)]/95 px-4 pb-[calc(12px+var(--sab))] pt-3 backdrop-blur-md sm:px-6">
      <div className="mx-auto flex w-full max-w-3xl flex-wrap items-center gap-2">
        {error && (
          <p role="alert" className="m-0 me-auto w-full text-[11px] font-bold text-rose-500 sm:w-auto">
            {error}
          </p>
        )}
        <button
          type="button"
          onClick={onClose}
          className="bank-lift h-11 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-4 text-xs font-bold text-[var(--label-2)]"
        >
          انصراف
        </button>
        <button
          type="submit"
          className="bank-lift inline-flex h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl bg-amber-600 px-5 text-xs font-black text-white shadow-md shadow-amber-600/25 hover:bg-amber-500 sm:flex-none"
        >
          <Icon name="check" size={15} />
          <span>{isEdit ? 'ذخیره تغییرات الگو' : 'ذخیره در بانک روتین‌ها'}</span>
        </button>
      </div>
    </footer>
  )
}
