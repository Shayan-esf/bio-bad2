import { useState, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { clampSessionCount, daysLabel, MAX_SESSIONS_PER_WEEK, MIN_SESSIONS_PER_WEEK } from '../../lib/week-schedule.js'
import Icon from '@shared/ui/Icon.jsx'
import TextRoutineExerciseRow from './TextRoutineExerciseRow.jsx'

/* How many of the plan's sessions sit on the week calendar. Shown only while the whole plan is
   being rebuilt: the person wrote five days but trains four, or wants the week to say so. */
function SessionsPerWeekPicker({ total, value, max, days, onChange }) {
  const cap = Math.min(max, total)
  const extra = total - value
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold text-[var(--label-2)] flex items-center gap-1.5">
          <Icon name="calendar" style={{ fontSize: 13 }} />
          <span>جلسات در هفته:</span>
        </span>
        <span className="text-[10px] text-[var(--label-3)]">
          {toPersianDigits(cap)} جلسه در این متن
        </span>
      </div>
      <div className="flex items-center gap-1.5 flex-wrap" role="group" aria-label="جلسات در هفته">
        {Array.from({ length: cap }, (_, i) => i + MIN_SESSIONS_PER_WEEK).map(n => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(n)}
            className={`w-9 h-9 rounded-xl text-xs font-black border transition-all cursor-pointer ${
              n === value
                ? 'bg-blue-500/10 border-blue-500 text-blue-600 dark:text-blue-400 shadow-2xs'
                : 'bg-[var(--surface-2)] border-black/8 dark:border-white/8 text-[var(--label-2)]'
            }`}
          >
            {toPersianDigits(n)}
          </button>
        ))}
      </div>
      <div className="text-[10px] text-[var(--label-2)] leading-relaxed">
        <span>روزهای تمرین: </span>
        <span className="font-bold text-[var(--label)]">
          {daysLabel([...new Set(days)]) || '–'}
        </span>
        {extra > 0 && (
          <div className="mt-0.5 text-amber-700 dark:text-amber-300">
            {toPersianDigits(extra)} جلسه در فهرست روتین‌ها می‌مانند و روی تقویم هفته نمی‌نشینند.
          </div>
        )}
      </div>
    </div>
  )
}

export default function TextRoutinePreview({
  routine,
  sessionIndex = 0,
  sessionNames = [],
  unmatched = [],
  sessionsTotal = 1,
  lowConfidenceCount = 0,
  sessionsPerWeek = 1,
  weekDays = [],
  maxSessionsPerWeek = MAX_SESSIONS_PER_WEEK,
  onSessionsPerWeekChange,
  onUpdateRoutine,
  onRemoveDay,
  onApply,
  onBack,
  onPickForLine,
  onDismissUnmatched,
  onConfirmAll,
  onAddExercise
}) {
  const [applyMode, setApplyMode] = useState('add') // 'add' | 'replace'
  const exercises = routine?.ex || []
  // «A + B» on one line is one unit of work, so the pair is drawn in one card in the order it is
  // performed instead of as two unrelated rows. Groups are rebuilt from the live list, so removing
  // or reordering a lift can never leave a stale pairing behind.
  const groups = useMemo(() => {
    const out = []
    exercises.forEach((item, idx) => {
      const last = out[out.length - 1]
      if (item.sg && last && last.sg === item.sg) last.rows.push({ item, idx })
      else out.push({ sg: item.sg || null, rows: [{ item, idx }] })
    })
    return out
  }, [exercises])

  const handleApply = () => onApply({
    routine,
    mode: applyMode,
    sessionsPerWeek: clampSessionCount(sessionsPerWeek),
  })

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
      <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-[var(--surface-2)] border border-black/8 dark:border-white/8">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-500/12 text-blue-600 dark:text-blue-400 flex items-center justify-center text-base shrink-0">
            <Icon name={routine?.emoji || 'dumbbell'} />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-[var(--label)] flex items-center gap-1.5 flex-wrap">
              <span>پیش‌نمایش روتین استخراج‌شده</span>
              {lowConfidenceCount > 0 && (
                <>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-500/12 text-amber-700 dark:text-amber-300">
                    {toPersianDigits(lowConfidenceCount)} نیاز به تأیید
                  </span>
                  {onConfirmAll && (
                    <button
                      type="button"
                      onClick={onConfirmAll}
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-emerald-500/12 text-emerald-700 dark:text-emerald-300 border border-emerald-500/25 hover:bg-emerald-500/20 cursor-pointer transition-colors"
                    >
                      تأیید همه
                    </button>
                  )}
                </>
              )}
            </div>
            <div className="text-[11px] text-[var(--label-2)] mt-0.5">
              {toPersianDigits(exercises.length)} حرکت تشخیص داده شد
              {sessionsTotal > 1 && (
                <span className="text-[var(--label-3)]">
                  {' '}· جلسه {toPersianDigits(sessionIndex + 1)} از {toPersianDigits(sessionsTotal)}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          {onRemoveDay && (
            <button
              type="button"
              onClick={onRemoveDay}
              className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10 transition-all border-0 bg-transparent cursor-pointer"
              title="حذف این جلسه"
              aria-label="حذف این جلسه"
            >
              <Icon name="trash" style={{ fontSize: 13 }} />
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="text-xs font-bold text-blue-600 dark:text-blue-400 hover:bg-blue-500/10 px-2.5 py-1.5 rounded-lg transition-all border-0 bg-transparent cursor-pointer"
          >
            ویرایش متن
          </button>
        </div>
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
        <div className="flex items-center justify-between gap-2">
          <div className="text-xs font-bold text-[var(--label-2)]">
            حرکات تمرینی:
          </div>
          {onAddExercise && (
            <button
              type="button"
              onClick={onAddExercise}
              className="text-[11px] font-bold px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-black/8 dark:border-white/8 text-blue-600 dark:text-blue-400 hover:border-blue-500/40 transition-colors cursor-pointer flex items-center gap-1"
            >
              <Icon name="plusCircle" style={{ fontSize: 12 }} />
              <span>افزودن حرکت</span>
            </button>
          )}
        </div>
        {exercises.length === 0 ? (
          <div className="p-6 text-center text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-2xl border border-black/8 dark:border-white/8">
            هیچ حرکتی در روتین نیست. لطفاً متن را ویرایش یا حرکتی اضافه کنید.
          </div>
        ) : (
          groups.map(group => {
            const paired = group.sg && group.rows.length > 1
            if (!paired) {
              return group.rows.map(({ item, idx }) => (
                <TextRoutineExerciseRow
                  key={item.id + '-' + idx}
                  item={item}
                  index={idx}
                  onChange={newItem => handleUpdateItem(idx, newItem)}
                  onRemove={() => handleRemoveItem(idx)}
                />
              ))
            }
            return (
              <div key={'sg-' + group.sg} className="superset-group rounded-2xl bg-[var(--surface-2)] border border-indigo-500/25 overflow-hidden">
                <div className="flex items-center justify-between gap-2 px-3.5 py-2 bg-indigo-500/10 border-b border-indigo-500/15">
                  <span className="inline-flex items-center gap-1.5 text-[10.5px] font-black text-indigo-600 dark:text-indigo-300">
                    <Icon name="bolt" style={{ fontSize: 12 }} />
                    سوپرست
                  </span>
                  <span className="text-[10px] text-[var(--label-3)]">
                    {toPersianDigits(group.rows.length)} حرکت پشت سر هم
                  </span>
                </div>
                {group.rows.map(({ item, idx }, i) => (
                  <div key={item.id + '-' + idx} className={i ? 'p-3 border-t border-black/5 dark:border-white/5' : 'p-3'}>
                    <TextRoutineExerciseRow
                      embedded
                      item={item}
                      index={idx}
                      onChange={newItem => handleUpdateItem(idx, newItem)}
                      onRemove={() => handleRemoveItem(idx)}
                    />
                  </div>
                ))}
              </div>
            )
          })
        )}
      </div>

      {/* Lines the catalogue could not name. They are not warnings to read and dismiss: each one is
          a lift the person wrote down and still means to do, so each keeps its own row and a way to
          name it. Once chosen, the line leaves this box and joins the routine above. */}
      {unmatched.length > 0 && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-700 dark:text-amber-300 flex flex-col gap-2">
          <div className="font-bold flex items-center gap-1.5">
            <Icon name="info" style={{ fontSize: 13 }} />
            <span>خطوطی که در کاتالوگ تشخیص داده نشدند ({toPersianDigits(unmatched.length)} خط):</span>
          </div>
          {unmatched.map((u, i) => {
            const fromSession = sessionsTotal > 1 && typeof u.sessionIndex === 'number' && sessionNames[u.sessionIndex]
              ? sessionNames[u.sessionIndex]
              : null
            return (
              <div key={i} className="flex flex-col gap-1.5 p-2 rounded-lg bg-[var(--surface-3)] border border-amber-500/15">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1 flex flex-col gap-0.5">
                    {fromSession && (
                      <span className="text-[9.5px] font-bold opacity-75">{fromSession}</span>
                    )}
                    <span className="text-[10px] opacity-90 break-words">{u.line}</span>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {onPickForLine && (
                      <button
                        type="button"
                        onClick={() => onPickForLine(u)}
                        className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-amber-500/30 text-amber-800 dark:text-amber-200 hover:bg-amber-500/15 transition-colors cursor-pointer flex items-center gap-1"
                      >
                        <Icon name="swap" style={{ fontSize: 11 }} />
                        <span>انتخاب حرکت</span>
                      </button>
                    )}
                    {onDismissUnmatched && (
                      <button
                        type="button"
                        onClick={() => onDismissUnmatched(u)}
                        className="p-1 rounded-lg text-amber-700/70 dark:text-amber-300/70 hover:text-rose-500 hover:bg-rose-500/10 border-0 bg-transparent cursor-pointer transition-colors"
                        title="نادیده گرفتن این خط"
                        aria-label="نادیده گرفتن این خط"
                      >
                        <Icon name="xmark" style={{ fontSize: 11 }} />
                      </button>
                    )}
                  </div>
                </div>
                {/* The table knows a few hundred names; the closest bank rows are offered so a line
                    the person wrote is one tap from a real lift instead of a dead end. */}
                {(u.alternatives || []).length > 0 && onPickForLine && (
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-[10px] opacity-75">نزدیک‌ترین‌ها:</span>
                    {u.alternatives.map(alt => (
                      <button
                        key={alt.id}
                        type="button"
                        onClick={() => onPickForLine(u, alt)}
                        className="text-[10px] font-bold px-2 py-1 rounded-lg bg-[var(--surface-2)] border border-amber-500/30 text-amber-800 dark:text-amber-200 hover:bg-amber-500/15 transition-colors cursor-pointer"
                      >
                        {alt.name || alt.nameFa || alt.nameEn}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )
          })}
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

        {applyMode === 'replace' && (
          <SessionsPerWeekPicker
            total={sessionsTotal}
            value={clampSessionCount(sessionsPerWeek)}
            max={maxSessionsPerWeek}
            days={weekDays}
            onChange={onSessionsPerWeekChange}
          />
        )}
      </div>

      {/* Apply Action Buttons */}
      <div className="flex items-center gap-2 pt-2">
        <button
          type="button"
          disabled={exercises.length === 0}
          onClick={handleApply}
          className="flex-1 h-11 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-95 disabled:opacity-50 text-white text-xs font-black transition-all shadow-sm border-0 cursor-pointer flex items-center justify-center gap-2"
        >
          <Icon name="check" style={{ fontSize: 14 }} />
          <span>تایید و ذخیره در برنامه</span>
        </button>
      </div>
    </div>
  )
}
