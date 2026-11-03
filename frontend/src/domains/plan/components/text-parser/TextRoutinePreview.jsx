import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import TextRoutineExerciseRow from './TextRoutineExerciseRow.jsx'

export default function TextRoutinePreview({
  routine,
  unmatchedLines = [],
  onUpdateRoutine,
  onApply,
  onBack
}) {
  const [applyMode, setApplyMode] = useState('add') // 'add' | 'replace'
  const exercises = routine?.ex || []

  const handleUpdateItem = (index, newItem) => {
    const updated = [...exercises]
    updated[index] = newItem
    onUpdateRoutine({ ...routine, ex: updated })
  }

  const handleRemoveItem = (index) => {
    const updated = exercises.filter((_, i) => i !== index)
    onUpdateRoutine({ ...routine, ex: updated })
  }

  const handleNameChange = (name) => {
    onUpdateRoutine({ ...routine, name })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header Summary */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-blue-500 text-white flex items-center justify-center text-lg shadow-sm">
            <Icon name={routine?.emoji || 'dumbbell'} />
          </div>
          <div>
            <div className="text-xs font-black text-blue-600 dark:text-blue-400">
              پیش‌نمایش روتین استخراج‌شده
            </div>
            <div className="text-[11px] text-[var(--label-2)]">
              {toPersianDigits(exercises.length)} حرکت تشخیص داده شد
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onBack}
          className="text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] px-2.5 py-1 rounded-lg hover:bg-black/5 dark:hover:bg-white/5 transition-all border-0 bg-transparent cursor-pointer"
        >
          ویرایش متن
        </button>
      </div>

      {/* Routine Name Input */}
      <div className="flex flex-col gap-1.5">
        <label className="text-xs font-bold text-[var(--label-2)]">
          نام روتین:
        </label>
        <input
          type="text"
          value={routine?.name || ''}
          onChange={e => handleNameChange(e.target.value)}
          placeholder="مثلاً: روز اول: سینه و جلو بازو"
          className="h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-xs font-bold text-[var(--label)] focus:outline-none focus:ring-2 focus:ring-blue-500/30 transition-all"
        />
      </div>

      {/* Exercises List */}
      <div className="flex flex-col gap-2">
        <div className="text-xs font-bold text-[var(--label-2)]">
          حرکات تمرینی:
        </div>
        {exercises.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-2xl border border-black/8 dark:border-white/8">
            هیچ حرکتی در روتین نیست. لطفاً متن را ویرایش یا حرکتی اضافه کنید.
          </div>
        ) : (
          exercises.map((item, idx) => (
            <TextRoutineExerciseRow
              key={item.id + '-' + idx}
              item={item}
              index={idx}
              onChange={newItem => handleUpdateItem(idx, newItem)}
              onRemove={() => handleRemoveItem(idx)}
            />
          ))
        )}
      </div>

      {/* Unmatched Lines Warning (if any) */}
      {unmatchedLines.length > 0 && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300 flex flex-col gap-1">
          <div className="font-bold flex items-center gap-1.5">
            <Icon name="info" style={{ fontSize: 13 }} />
            <span>خطوطی که در کاتالوگ تشخیص داده نشدند ({toPersianDigits(unmatchedLines.length)} خط):</span>
          </div>
          <ul className="list-disc list-inside opacity-90 ps-1 text-[10px] space-y-0.5">
            {unmatchedLines.slice(0, 3).map((l, i) => (
              <li key={i} className="truncate">{l}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Destination Mode Selector */}
      <div className="flex flex-col gap-2 pt-2 border-t border-black/8 dark:border-white/8">
        <span className="text-xs font-bold text-[var(--label-2)]">نحوه اعمال به برنامه:</span>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setApplyMode('add')}
            className={`p-2.5 rounded-xl text-xs font-bold text-start transition-all border cursor-pointer ${
              applyMode === 'add'
                ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-2xs'
                : 'bg-[var(--surface-2)] border-black/8 dark:border-white/8 text-[var(--label-2)]'
            }`}
          >
            <div className="font-black text-xs">افزودن به عنوان روتین جدید</div>
            <div className="text-[10px] opacity-80 mt-0.5">روتین‌های قبلی حفظ می‌شوند</div>
          </button>

          <button
            type="button"
            onClick={() => setApplyMode('replace')}
            className={`p-2.5 rounded-xl text-xs font-bold text-start transition-all border cursor-pointer ${
              applyMode === 'replace'
                ? 'bg-rose-500/10 border-rose-500 text-rose-600 dark:text-rose-400 shadow-2xs'
                : 'bg-[var(--surface-2)] border-black/8 dark:border-white/8 text-[var(--label-2)]'
            }`}
          >
            <div className="font-black text-xs">جایگزینی کل برنامه</div>
            <div className="text-[10px] opacity-80 mt-0.5">ساخت یک برنامه تازه</div>
          </button>
        </div>
      </div>

      {/* Apply Action Buttons */}
      <div className="flex items-center gap-2 pt-2">
        <button
          type="button"
          disabled={exercises.length === 0}
          onClick={() => onApply({ routine, mode: applyMode })}
          className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-50 text-white text-xs font-black transition-all shadow-sm border-0 cursor-pointer flex items-center justify-center gap-2"
        >
          <Icon name="check" style={{ fontSize: 14 }} />
          <span>تایید و ذخیره در برنامه</span>
        </button>
      </div>
    </div>
  )
}
