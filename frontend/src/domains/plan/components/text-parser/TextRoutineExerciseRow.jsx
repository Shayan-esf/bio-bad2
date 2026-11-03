import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function TextRoutineExerciseRow({
  item,
  index,
  onChange,
  onRemove
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 transition-all">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-500 dark:text-blue-400 text-xs font-black flex items-center justify-center shrink-0">
          {toPersianDigits(index + 1)}
        </span>
        <div className="min-w-0">
          <div className="text-xs font-bold text-[var(--label)] truncate">
            {item.name || 'حرکت ورزشی'}
          </div>
          <div className="text-[10px] text-[var(--label-3)]">
            شناسه: <span className="font-mono">{item.id}</span>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-auto shrink-0">
        <div className="flex items-center gap-1 bg-[var(--surface-3)] px-2 py-1 rounded-xl text-xs font-bold text-[var(--label)] border border-black/5 dark:border-white/5">
          <input
            type="number"
            min="1"
            max="20"
            value={item.sets}
            onChange={e => onChange({ ...item, sets: Math.max(1, parseInt(e.target.value, 10) || 1) })}
            className="w-8 text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded font-black text-xs"
            aria-label="ست"
          />
          <span className="text-[var(--label-3)]">ست</span>
          <span className="text-[var(--label-3)]">×</span>
          <input
            type="number"
            min="1"
            max="100"
            value={item.reps}
            onChange={e => onChange({ ...item, reps: Math.max(1, parseInt(e.target.value, 10) || 1) })}
            className="w-9 text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded font-black text-xs"
            aria-label="تکرار"
          />
          <span className="text-[var(--label-3)]">تکرار</span>
        </div>

        <div className="flex items-center gap-1 bg-[var(--surface-3)] px-2 py-1 rounded-xl text-xs font-bold text-[var(--label)] border border-black/5 dark:border-white/5">
          <input
            type="number"
            min="0"
            max="500"
            step="0.5"
            value={item.weight || 0}
            onChange={e => onChange({ ...item, weight: Math.max(0, parseFloat(e.target.value) || 0) })}
            className="w-10 text-center bg-transparent focus:outline-none focus:ring-1 focus:ring-blue-500 rounded font-black text-xs"
            aria-label="وزنه"
          />
          <span className="text-[var(--label-3)]">kg</span>
        </div>

        <button
          type="button"
          onClick={onRemove}
          className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 active:scale-95 transition-all border-0 bg-transparent cursor-pointer"
          aria-label="حذف حرکت"
          title="حذف حرکت"
        >
          <Icon name="trash" style={{ fontSize: 13 }} />
        </button>
      </div>
    </div>
  )
}
