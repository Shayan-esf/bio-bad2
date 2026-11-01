import Icon from '@shared/ui/Icon.jsx'
import React, { useState, useMemo } from 'react'
import WorkoutSetSchemePicker from '@domains/workout/components/WorkoutSetSchemePicker.jsx'
import { allExercises } from '@domains/exercises/lib/exercises.js'
import { api } from '@shared/api/api.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import CustomSelect from '../components/CustomSelect.jsx'

export function RoutineProgramModal({ program, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const st = useStore(s => s.S)
  const catalogue = useMemo(() => allExercises(st), [st])

  const [name, setName] = useState(program?.name || '')
  const [nameFa, setNameFa] = useState(program?.nameFa || '')
  const [description, setDescription] = useState(program?.description || '')
  const [difficulty, setDifficulty] = useState(program?.difficulty || 'intermediate')
  const [daysPerWeek, setDaysPerWeek] = useState(program?.daysPerWeek || 3)
  const [routines, setRoutines] = useState(() => {
    if (Array.isArray(program?.routines) && program.routines.length > 0) {
      return JSON.parse(JSON.stringify(program.routines))
    }
    return [
      {
        id: 'r_1',
        name: 'جلسه اول: سینه و جلو بازو',
        emoji: 'dumbbell',
        exercises: [
          { id: '0025', name: 'پرس سینه هالتر', sets: 4, reps: 8, rest: 90 },
          { id: '0047', name: 'پرس بالاسینه دمبل', sets: 3, reps: 10, rest: 60 },
          { id: '0241', name: 'جلو بازو هالتر ایستاده', sets: 3, reps: 10, rest: 60 },
        ],
      },
    ]
  })
  const [saving, setSaving] = useState(false)
  const [exSearch, setExSearch] = useState('')
  const [activeDayIdx, setActiveDayIdx] = useState(0)

  // Filtered exercises for adding to active day
  const filteredExercises = useMemo(() => {
    if (!exSearch.trim()) return []
    const q = exSearch.trim().toLowerCase()
    return catalogue
      .filter(e => {
        const n = (e.n || '').toLowerCase()
        const fa = (e.nameFa || e.fa || '').toLowerCase()
        return n.includes(q) || fa.includes(q)
      })
      .slice(0, 8)
  }, [exSearch, catalogue])

  const handleAddDay = () => {
    const nextIdx = routines.length + 1
    setRoutines(prev => [
      ...prev,
      {
        id: `r_${Date.now()}_${nextIdx}`,
        name: `جلسه ${nextIdx}`,
        emoji: 'dumbbell',
        exercises: [],
      },
    ])
    setActiveDayIdx(routines.length)
  }

  const handleRemoveDay = idx => {
    if (routines.length <= 1) {
      toast('برنامه باید حداقل یک روز تمرینی داشته باشد')
      return
    }
    setRoutines(prev => prev.filter((_, i) => i !== idx))
    setActiveDayIdx(prev => Math.max(0, prev - 1))
  }

  const handleDayNameChange = (idx, newName) => {
    setRoutines(prev => prev.map((r, i) => (i === idx ? { ...r, name: newName } : r)))
  }

  const handleAddExerciseToDay = ex => {
    const day = routines[activeDayIdx]
    if (!day) return
    const newExItem = {
      id: ex.id,
      name: exerciseNameFor(ex, false),
      sets: 3,
      reps: 10,
      rest: ex.rest || 60,
    }
    setRoutines(prev =>
      prev.map((r, i) =>
        i === activeDayIdx ? { ...r, exercises: [...(r.exercises || []), newExItem] } : r
      )
    )
    setExSearch('')
    toast(`«${newExItem.name}» به روز تمرینی اضافه شد`)
  }

  const handleRemoveExercise = (dayIdx, exIdx) => {
    setRoutines(prev =>
      prev.map((r, i) =>
        i === dayIdx ? { ...r, exercises: r.exercises.filter((_, idx) => idx !== exIdx) } : r
      )
    )
  }

  const handleExerciseParamChange = (dayIdx, exIdx, field, val) => {
    setRoutines(prev =>
      prev.map((r, i) => {
        if (i !== dayIdx) return r
        const updated = [...r.exercises]
        const finalVal = field === 'sets' ? (val === '' ? '' : Math.max(1, Number(val) || 1)) : val
        updated[exIdx] = { ...updated[exIdx], [field]: finalVal }
        return { ...r, exercises: updated }
      })
    )
  }

  const handleApplySetScheme = (dayIdx, exIdx, { sets, reps, display }) => {
    setRoutines(prev =>
      prev.map((r, i) => {
        if (i !== dayIdx) return r
        const updated = [...r.exercises]
        updated[exIdx] = {
          ...updated[exIdx],
          sets,
          reps,
          setScheme: display,
        }
        return { ...r, exercises: updated }
      })
    )
  }

  const handleSubmit = async e => {
    e.preventDefault()
    if (!name.trim()) {
      toast('لطفاً نام انگلیسی برنامه را وارد کنید')
      return
    }
    if (!nameFa.trim()) {
      toast('لطفاً نام فارسی برنامه را وارد کنید')
      return
    }

    try {
      setSaving(true)
      const payload = {
        id: program?.id || undefined,
        name: name.trim(),
        nameFa: nameFa.trim(),
        description: description.trim() || undefined,
        difficulty,
        daysPerWeek: Number(daysPerWeek),
        routines,
        active: true,
      }

      await api('/api/admin/system-routines', {
        method: 'POST',
        body: JSON.stringify(payload),
      })

      toast(program ? 'برنامه تمرینی با موفقیت ویرایش شد' : 'برنامه تمرینی رسمی با موفقیت ثبت شد')
      onSaved()
      onClose()
    } catch (err) {
      toast(err.message || 'خطا در ذخیره برنامه تمرینی')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 680,
          background: 'var(--surface)',
          borderRadius: 20,
          border: '1px solid var(--sep)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '92vh',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--sep)',
          background: 'var(--surface-2)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{
              width: 36,
              height: 36,
              borderRadius: 10,
              background: 'color-mix(in srgb, var(--acc) 15%, transparent)',
              color: 'var(--acc)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Icon name="clipboard" size={18} />
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
                {program ? 'ویرایش برنامه رسمی تمرینی' : 'طراحی برنامه رسمی جدید'}
              </div>
              <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
                تنظیم روزهای تمرین، حرکات کاتالوگ، ست‌ها و تکرارها
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--label-3)',
              cursor: 'pointer',
              padding: 4,
            }}
          >
            <Icon name="xmark" size={18} />
          </button>
        </div>

        {/* Modal Form */}
        <form onSubmit={handleSubmit} style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">نام فارسی برنامه (Persian Name) *</label>
              <input
                type="text"
                placeholder="مثال: برنامه تفکیکی پوش پول لگز (PPL)"
                value={nameFa}
                onChange={e => setNameFa(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1.5px solid var(--sep)',
                  fontSize: 13,
                  color: 'var(--label)',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                required
              />
            </div>

            <div>
              <label className="adm-field-label">نام انگلیسی برنامه (English Name) *</label>
              <input
                type="text"
                dir="ltr"
                placeholder="e.g. Push Pull Legs Hypertrophy"
                value={name}
                onChange={e => setName(e.target.value)}
                style={{
                  width: '100%',
                  padding: '10px 14px',
                  borderRadius: 10,
                  background: 'var(--surface-2)',
                  border: '1.5px solid var(--sep)',
                  fontSize: 13,
                  color: 'var(--label)',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
                required
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
            <div>
              <label className="adm-field-label">سطح دشواری (Difficulty)</label>
              <CustomSelect
                value={difficulty}
                onChange={e => setDifficulty(e.target.value)}
                options={[
                  { value: 'beginner', label: 'مبتدی (Beginner)' },
                  { value: 'intermediate', label: 'متوسط (Intermediate)' },
                  { value: 'advanced', label: 'پیشرفته (Advanced)' },
                ]}
              />
            </div>

            <div>
              <label className="adm-field-label">تعداد روزهای تمرین در هفته</label>
              <CustomSelect
                value={daysPerWeek}
                onChange={e => setDaysPerWeek(Number(e.target.value))}
                options={[
                  { value: 2, label: '۲ روز در هفته' },
                  { value: 3, label: '۳ روز در هفته' },
                  { value: 4, label: '۴ روز در هفته' },
                  { value: 5, label: '۵ روز در هفته' },
                  { value: 6, label: '۶ روز در هفته' },
                ]}
              />
            </div>
          </div>

          <div>
            <label className="adm-field-label">معرفی و هدف برنامه (Description & Goals)</label>
            <textarea
              rows={2}
              placeholder="مثال: مناسب افزایش حجم عضلانی و هایپرتروفی برای ورزشکاران با سابقه تمرینی متوسط..."
              value={description}
              onChange={e => setDescription(e.target.value)}
              style={{
                width: '100%',
                padding: '10px 14px',
                borderRadius: 10,
                background: 'var(--surface-2)',
                border: '1.5px solid var(--sep)',
                fontSize: 13,
                color: 'var(--label)',
                outline: 'none',
                boxSizing: 'border-box',
                resize: 'vertical',
              }}
            />
          </div>

          {/* Routine Days Builder Section */}
          <div style={{
            padding: '16px',
            borderRadius: 14,
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
          }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                روزها و جلسات تمرینی ({toPersianDigits(routines.length)} روز)
              </div>
              <button
                type="button"
                onClick={handleAddDay}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '6px 12px',
                  borderRadius: 8,
                  background: 'var(--surface)',
                  border: '1px solid var(--sep)',
                  fontSize: 12,
                  fontWeight: 700,
                  color: 'var(--acc)',
                  cursor: 'pointer',
                }}
              >
                <Icon name="plus" size={13} />
                <span>افزودن روز تمرینی</span>
              </button>
            </div>

            {/* Day Tabs */}
            <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 4 }}>
              {routines.map((r, idx) => (
                <button
                  key={r.id || idx}
                  type="button"
                  onClick={() => setActiveDayIdx(idx)}
                  style={{
                    padding: '7px 12px',
                    borderRadius: 8,
                    background: activeDayIdx === idx ? 'var(--acc)' : 'var(--surface)',
                    color: activeDayIdx === idx ? 'var(--on-acc)' : 'var(--label-2)',
                    border: '1px solid var(--sep)',
                    fontSize: 12,
                    fontWeight: 700,
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                  }}
                >
                  {r.name || `جلسه ${idx + 1}`}
                </button>
              ))}
            </div>

            {/* Active Day Content */}
            {routines[activeDayIdx] && (
              <div style={{
                padding: '14px',
                borderRadius: 12,
                background: 'var(--surface)',
                border: '1px solid var(--sep)',
                display: 'flex',
                flexDirection: 'column',
                gap: 12,
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <input
                    type="text"
                    value={routines[activeDayIdx].name}
                    onChange={e => handleDayNameChange(activeDayIdx, e.target.value)}
                    placeholder="عنوان روز تمرینی (مثال: سینه و جلو بازو)"
                    style={{
                      flex: 1,
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      fontSize: 13,
                      fontWeight: 700,
                      color: 'var(--label)',
                      outline: 'none',
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => handleRemoveDay(activeDayIdx)}
                    title="حذف این روز تمرینی"
                    style={{
                      padding: '8px 10px',
                      borderRadius: 8,
                      background: 'rgba(239, 68, 68, 0.1)',
                      border: '1px solid rgba(239, 68, 68, 0.2)',
                      color: '#ef4444',
                      cursor: 'pointer',
                      fontSize: 12,
                    }}
                  >
                    <Icon name="trash" size={14} />
                  </button>
                </div>

                {/* Add Exercise Search */}
                <div style={{ position: 'relative' }}>
                  <input
                    type="text"
                    placeholder="جستجوی حرکت از کاتالوگ و افزودن به این روز..."
                    value={exSearch}
                    onChange={e => setExSearch(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '8px 12px',
                      borderRadius: 8,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      fontSize: 12.5,
                      color: 'var(--label)',
                      outline: 'none',
                      boxSizing: 'border-box',
                    }}
                  />
                  {filteredExercises.length > 0 && (
                    <div style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      right: 0,
                      zIndex: 10,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                      borderRadius: 10,
                      boxShadow: '0 8px 24px rgba(0,0,0,0.2)',
                      marginTop: 4,
                      maxHeight: 180,
                      overflowY: 'auto',
                    }}>
                      {filteredExercises.map(ex => (
                        <div
                          key={ex.id}
                          onClick={() => handleAddExerciseToDay(ex)}
                          style={{
                            padding: '8px 12px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            cursor: 'pointer',
                            borderBottom: '1px solid var(--sep)',
                          }}
                        >
                          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                            {exerciseNameFor(ex, false)}
                          </span>
                          <span style={{ fontSize: 11, color: 'var(--label-3)', direction: 'ltr' }}>
                            {ex.n}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Exercises list in this day */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {(!routines[activeDayIdx].exercises || routines[activeDayIdx].exercises.length === 0) ? (
                    <div style={{ fontSize: 12, color: 'var(--label-3)', textAlign: 'center', padding: '12px 0' }}>
                      هنوز حرکتی به این روز اضافه نشده است. از نوار جستجوی بالا حرکت اضافه کنید.
                    </div>
                  ) : (
                    routines[activeDayIdx].exercises.map((ex, exIdx) => (
                      <div
                        key={ex.id + '_' + exIdx}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          gap: 8,
                          padding: '8px 10px',
                          borderRadius: 8,
                          background: 'var(--surface-2)',
                          border: '1px solid var(--sep)',
                        }}
                      >
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label)' }}>
                            {ex.name}
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11 }}>
                            <span style={{ color: 'var(--label-3)' }}>ست:</span>
                            <WorkoutSetSchemePicker
                              mode="input"
                              type="number"
                              value={ex.sets}
                              onChange={val => handleExerciseParamChange(activeDayIdx, exIdx, 'sets', val)}
                              onSelect={scheme => handleApplySetScheme(activeDayIdx, exIdx, scheme)}
                              inputWidth="w-12"
                              placeholder="ست"
                            />
                          </div>

                          <div style={{ display: 'flex', alignItems: 'center', gap: 3, fontSize: 11 }}>
                            <span style={{ color: 'var(--label-3)' }}>تکرار:</span>
                            <WorkoutSetSchemePicker
                              mode="input"
                              value={ex.reps}
                              onChange={val => handleExerciseParamChange(activeDayIdx, exIdx, 'reps', val)}
                              onSelect={scheme => handleApplySetScheme(activeDayIdx, exIdx, scheme)}
                              inputWidth="w-24"
                              placeholder="تکرار"
                            />
                          </div>

                          <button
                            type="button"
                            onClick={() => handleRemoveExercise(activeDayIdx, exIdx)}
                            style={{ background: 'transparent', border: 'none', color: '#ef4444', cursor: 'pointer', padding: 4 }}
                          >
                            <Icon name="xmark" size={14} />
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
          <div style={{ display: 'flex', gap: 10, marginTop: 8 }}>
            <button
              type="button"
              onClick={onClose}
              style={{
                flex: 1,
                padding: '11px',
                borderRadius: 12,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                fontSize: 13,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              انصراف
            </button>
            <button
              type="submit"
              disabled={saving}
              style={{
                flex: 2,
                padding: '11px',
                borderRadius: 12,
                background: 'var(--acc)',
                color: 'var(--on-acc)',
                border: 'none',
                fontSize: 13,
                fontWeight: 800,
                cursor: saving ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 6,
              }}
            >
              <Icon name="check" size={15} />
              <span>{saving ? 'در حال ثبت...' : (program ? 'ذخیره تغییرات' : 'ثبت برنامه رسمی')}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
