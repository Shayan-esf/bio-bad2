import { useState } from 'react'
import Icon from '../../../../../components/ui/Icon.jsx'
import { EXIDX } from '../../../../../lib/exercise/exercises.js'
import { exerciseNameFor } from '../../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../../lib/i18n/persian-date.js'
import WorkoutSetSchemePicker from '../../../../../components/workout/WorkoutSetSchemePicker.jsx'

export default function CreateCustomRoutineModal({
  isOpen,
  onClose,
  onSaveRoutine,
}) {
  const [title, setTitle] = useState('')
  const [desc, setDesc] = useState('')
  const [category, setCategory] = useState('splits')
  const [days, setDays] = useState([
    {
      dayId: 'd1',
      title: 'روز ۱: عضلات بالاتنه',
      targetMuscles: 'سینه، زیربغل، سرشانه',
      exercises: [
        { id: '0025', name: 'پرس سینه با هالتر', sets: 4, reps: '8-10', rpe: '8.5', restSec: 90, load: '70kg', setType: 'normal', cue: 'انقباض کامل' },
      ],
    },
  ])
  const [activeDayIdx, setActiveDayIdx] = useState(0)
  const [searchExQuery, setSearchExQuery] = useState('')

  if (!isOpen) return null

  // Exercise picker search matches
  const exerciseSearchResults = searchExQuery.trim().length >= 2
    ? Object.keys(EXIDX)
        .filter(id => {
          const item = EXIDX[id]
          const fa = exerciseNameFor(item)?.toLowerCase() || ''
          const en = (item.n || '').toLowerCase()
          const q = searchExQuery.toLowerCase()
          return fa.includes(q) || en.includes(q)
        })
        .slice(0, 6)
    : []

  const handleAddDay = () => {
    const nextIdx = days.length + 1
    const newDay = {
      dayId: `day_${Date.now()}_${nextIdx}`,
      title: `روز ${toPersianDigits(nextIdx)}: تمرین جدید`,
      targetMuscles: 'عضلات هدف',
      exercises: [],
    }
    setDays([...days, newDay])
    setActiveDayIdx(days.length)
  }

  const handleRemoveDay = idx => {
    if (days.length <= 1) return
    const next = days.filter((_, i) => i !== idx)
    setDays(next)
    setActiveDayIdx(Math.max(0, idx - 1))
  }

  const handleAddExerciseToCurrentDay = (exId) => {
    const catItem = EXIDX[exId]
    const name = catItem ? exerciseNameFor(catItem) : 'حرکت ورزشی'
    const newEx = {
      id: exId,
      name,
      sets: 3,
      reps: '10-12',
      rpe: '8',
      restSec: 60,
      load: '',
      setType: 'normal',
      cue: catItem?.instructions?.[0] || 'دامنه کامل حرکتی',
    }
    const updatedDays = [...days]
    updatedDays[activeDayIdx].exercises.push(newEx)
    setDays(updatedDays)
    setSearchExQuery('')
  }

  const handleRemoveExercise = (exIdx) => {
    const updatedDays = [...days]
    updatedDays[activeDayIdx].exercises = updatedDays[activeDayIdx].exercises.filter((_, i) => i !== exIdx)
    setDays(updatedDays)
  }

  const handleUpdateExField = (exIdx, field, val) => {
    const updatedDays = [...days]
    updatedDays[activeDayIdx].exercises[exIdx][field] = val
    setDays(updatedDays)
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!title.trim()) return
    const newRoutine = {
      id: `custom_split_${Date.now()}`,
      title: title.trim(),
      desc: desc.trim() || 'الگوی تمرینی سفارشی مربی',
      category,
      isCustom: true,
      createdAt: new Date().toISOString(),
      days,
    }
    onSaveRoutine(newRoutine)
    onClose()
  }

  const currentDay = days[activeDayIdx] || days[0]

  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-none"
      dir="rtl"
    >
      <div
        onClick={e => e.stopPropagation()}
        className="w-full max-w-3xl rounded-3xl bg-[var(--surface,#1c1c1e)] border border-[var(--sep)] text-[var(--label)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-[scaleUp_0.15s_ease-out]"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[var(--sep)] bg-gradient-to-r from-amber-500/10 to-orange-500/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/25">
              <Icon name="dumbbell" size={18} />
            </div>
            <div>
              <h3 className="text-base font-black text-[var(--label)] m-0">
                طراحی و افزودن الگوی روتین جدید مربی
              </h3>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                ذخیره در بانک برنامه‌های عمومی مربی جهت استفاده مکرر برای شاگردان
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center border-0 cursor-pointer"
          >
            <Icon name="xmark" size={14} />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                نام برنامه / اسپلیت *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={e => setTitle(e.target.value)}
                placeholder="مثال: اسپلیت ۴ روزه هایپرتروفی مربی (Upper/Lower)"
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs sm:text-sm font-bold text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                دسته‌بندی
              </label>
              <select
                value={category}
                onChange={e => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs sm:text-sm font-bold text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors cursor-pointer"
              >
                <option value="splits">اسپلیت‌ها و روزها</option>
                <option value="equipment">تجهیزات و محیط</option>
                <option value="goals">اهداف و مفاصل</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
              توضیحات و اهداف روتین
            </label>
            <input
              type="text"
              value={desc}
              onChange={e => setDesc(e.target.value)}
              placeholder="توضیح کوتاه پیرامون متدولوژی، سیستم تمرینی و سطح ورزشکار..."
              className="w-full px-3 py-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          {/* Days Sub-tabs */}
          <div className="space-y-3 pt-2 border-t border-[var(--sep)]">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-black text-[var(--label)]">
                روزهای تمرینی ({toPersianDigits(days.length)} روز):
              </span>
              <button
                type="button"
                onClick={handleAddDay}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold text-amber-600 dark:text-amber-400 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 cursor-pointer transition-colors"
              >
                <Icon name="plus" size={12} />
                <span>افزودن روز تمرین</span>
              </button>
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {days.map((d, idx) => (
                <button
                  key={d.dayId || idx}
                  type="button"
                  onClick={() => setActiveDayIdx(idx)}
                  className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                    activeDayIdx === idx
                      ? 'bg-amber-500 text-white shadow-xs font-black'
                      : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)]'
                  }`}
                >
                  <span>{d.title || `روز ${toPersianDigits(idx + 1)}`}</span>
                  {days.length > 1 && activeDayIdx === idx && (
                    <span
                      onClick={e => {
                        e.stopPropagation()
                        handleRemoveDay(idx)
                      }}
                      className="w-4 h-4 rounded-full bg-white/20 hover:bg-white/40 flex items-center justify-center text-[10px]"
                      title="حذف روز"
                    >
                      ✕
                    </span>
                  )}
                </button>
              ))}
            </div>

            {/* Current Day Config */}
            {currentDay && (
              <div className="p-3.5 rounded-2xl bg-[var(--surface-2)]/60 border border-[var(--sep)] space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--label-3)] mb-1">
                      عنوان روز:
                    </label>
                    <input
                      type="text"
                      value={currentDay.title}
                      onChange={e => {
                        const updated = [...days]
                        updated[activeDayIdx].title = e.target.value
                        setDays(updated)
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs font-bold text-[var(--label)]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[var(--label-3)] mb-1">
                      عضلات هدف:
                    </label>
                    <input
                      type="text"
                      value={currentDay.targetMuscles}
                      onChange={e => {
                        const updated = [...days]
                        updated[activeDayIdx].targetMuscles = e.target.value
                        setDays(updated)
                      }}
                      className="w-full px-2.5 py-1.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs font-bold text-[var(--label)]"
                    />
                  </div>
                </div>

                {/* Add Exercise Search */}
                <div>
                  <label className="block text-[11px] font-bold text-[var(--label-3)] mb-1">
                    جستجو و افزودن حرکت از کاتالوگ بیوپاد:
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={searchExQuery}
                      onChange={e => setSearchExQuery(e.target.value)}
                      placeholder="نام حرکت به فارسی یا انگلیسی (پرس سینه، اسکوات، دمبل...)"
                      className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] focus:outline-none focus:border-amber-500"
                    />
                  </div>

                  {exerciseSearchResults.length > 0 && (
                    <div className="mt-1.5 p-1 rounded-xl bg-[var(--surface)] border border-[var(--sep)] shadow-lg max-h-40 overflow-y-auto space-y-0.5">
                      {exerciseSearchResults.map(id => {
                        const item = EXIDX[id]
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => handleAddExerciseToCurrentDay(id)}
                            className="w-full text-right p-2 rounded-lg text-xs font-bold hover:bg-amber-500/10 hover:text-amber-600 transition-colors flex items-center justify-between"
                          >
                            <span>{exerciseNameFor(item)}</span>
                            <span className="text-[10px] text-[var(--label-3)]">{item.target || item.cat}</span>
                          </button>
                        )
                      })}
                    </div>
                  )}
                </div>

                {/* Exercises List in Day */}
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-[var(--label-2)]">
                    حرکات این جلسه ({toPersianDigits(currentDay.exercises.length)} حرکت):
                  </div>

                  {currentDay.exercises.length === 0 ? (
                    <div className="p-4 text-center text-xs text-[var(--label-3)] bg-[var(--surface)]/50 rounded-xl border border-dashed border-[var(--sep)]">
                      هنوز حرکتی به این روز اضافه نشده است. از کادر جستجوی بالا حرکت اضافه کنید.
                    </div>
                  ) : (
                    currentDay.exercises.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="p-2.5 rounded-xl bg-[var(--surface)] border border-[var(--sep)] flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                      >
                        <div className="flex items-center gap-2">
                          <span className="w-5 h-5 rounded-md bg-[var(--surface-2)] text-[11px] font-black flex items-center justify-center text-[var(--label-2)]">
                            {toPersianDigits(exIdx + 1)}
                          </span>
                          <span className="text-xs font-black text-[var(--label)]">{ex.name}</span>
                        </div>

                        <div className="flex items-center gap-2 flex-wrap">
                          <div className="flex items-center gap-1 text-[11px] text-[var(--label-2)]">
                            <span>ست:</span>
                            <WorkoutSetSchemePicker
                              mode="input"
                              type="number"
                              value={ex.sets}
                              onChange={v => handleUpdateExField(exIdx, 'sets', v)}
                              onSelect={scheme => {
                                handleUpdateExField(exIdx, 'sets', scheme.sets)
                                handleUpdateExField(exIdx, 'reps', scheme.reps)
                              }}
                              inputWidth="w-12"
                            />
                          </div>

                          <div className="flex items-center gap-1 text-[11px] text-[var(--label-2)]">
                            <span>تکرار:</span>
                            <WorkoutSetSchemePicker
                              mode="input"
                              value={ex.reps}
                              onChange={v => handleUpdateExField(exIdx, 'reps', v)}
                              onSelect={scheme => {
                                handleUpdateExField(exIdx, 'sets', scheme.sets)
                                handleUpdateExField(exIdx, 'reps', scheme.reps)
                              }}
                              inputWidth="w-20"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveExercise(exIdx)}
                            className="p-1 rounded-lg text-rose-500 hover:bg-rose-500/10 cursor-pointer"
                            title="حذف حرکت"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="pt-3 border-t border-[var(--sep)] flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-bold text-[var(--label-2)] hover:text-[var(--label)] bg-[var(--surface-2)] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl text-xs font-black text-white bg-amber-600 hover:bg-amber-500 shadow-md cursor-pointer flex items-center gap-1.5"
            >
              <Icon name="check" size={14} />
              <span>ذخیره در بانک روتین‌ها</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
