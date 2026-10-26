import React, { useState, useMemo } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { getRoutineBankCatalog } from '../../../../lib/workout/trial-plan.js'
import { SPORTS_DIET_PRESETS } from '../../../../lib/diet/sports-diet-presets.js'
import { SUPPLEMENT_STACKS } from '../../../../lib/supplements/supplement-catalog.js'

export default function AdminPlanEditorModal({
  trainee,
  onClose,
  onSave,
}) {
  const [planName, setPlanName] = useState(trainee?.currentPlanName || 'دوره اختصاصی تمرین و تغذیه')
  const [split, setSplit] = useState(trainee?.split || 'Push / Pull / Legs (PPL)')
  const [daysPerWeek, setDaysPerWeek] = useState(trainee?.daysPerWeek || 4)
  const [planExpiryDays, setPlanExpiryDays] = useState(trainee?.planExpiryDays || 28)
  const [periodizationPhase, setPeriodizationPhase] = useState(trainee?.periodizationPhase || 'hypertrophy')
  const [changeNotes, setChangeNotes] = useState('')

  // Workout Days
  const [workoutDays, setWorkoutDays] = useState(() => {
    if (Array.isArray(trainee?.workoutDays) && trainee.workoutDays.length > 0) {
      return JSON.parse(JSON.stringify(trainee.workoutDays))
    }
    return [
      {
        dayId: 'd1',
        title: 'روز ۱: عضلات سینه و جلو بازو (Push Focus)',
        targetMuscles: 'سینه، سرشانه قدامی، جلوبازو',
        exercises: [
          { id: 'ex_1', name: 'پرس سینه با هالتر', sets: 4, reps: '8-10', load: '70kg', rpe: '8.5', cue: 'انقباض کامل در اوج حرکت' },
          { id: 'ex_2', name: 'پرس بالاسینه دمبل', sets: 3, reps: '10-12', load: '22kg', rpe: '8', cue: 'زاویه میز ۳۰ درجه' },
        ],
      },
    ]
  })

  // Nutrition
  const [targetCalories, setTargetCalories] = useState(trainee?.nutrition?.targetCalories || 2400)
  const [proteinGrams, setProteinGrams] = useState(trainee?.nutrition?.proteinGrams || 160)
  const [carbsGrams, setCarbsGrams] = useState(trainee?.nutrition?.carbsGrams || 240)
  const [fatsGrams, setFatsGrams] = useState(trainee?.nutrition?.fatsGrams || 65)

  // Active Tab
  const [editorTab, setEditorTab] = useState('workout') // 'workout' | 'nutrition' | 'template_clone'

  const routineBank = useMemo(() => {
    try {
      return getRoutineBankCatalog()
    } catch {
      return []
    }
  }, [])

  // Handlers for Workout Days
  const handleAddDay = () => {
    const newIdx = workoutDays.length + 1
    setWorkoutDays(prev => [
      ...prev,
      {
        dayId: `d_${Date.now()}`,
        title: `روز ${toPersianDigits(newIdx)}: تمرین اختصاصی`,
        targetMuscles: 'عضلات هدف',
        exercises: [
          { id: `ex_${Date.now()}`, name: 'حرکت جدید', sets: 3, reps: '10-12', load: '', rpe: '8', cue: '' },
        ],
      },
    ])
  }

  const handleRemoveDay = (dayIdx) => {
    setWorkoutDays(prev => prev.filter((_, i) => i !== dayIdx))
  }

  const handleUpdateDayTitle = (dayIdx, field, val) => {
    setWorkoutDays(prev =>
      prev.map((d, i) => (i === dayIdx ? { ...d, [field]: val } : d))
    )
  }

  const handleAddExercise = (dayIdx) => {
    setWorkoutDays(prev =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d
        return {
          ...d,
          exercises: [
            ...(d.exercises || []),
            { id: `ex_${Date.now()}`, name: '', sets: 3, reps: '10-12', load: '', rpe: '8', cue: '' },
          ],
        }
      })
    )
  }

  const handleUpdateExercise = (dayIdx, exIdx, field, val) => {
    setWorkoutDays(prev =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d
        const nextExs = [...(d.exercises || [])]
        nextExs[exIdx] = { ...nextExs[exIdx], [field]: val }
        return { ...d, exercises: nextExs }
      })
    )
  }

  const handleRemoveExercise = (dayIdx, exIdx) => {
    setWorkoutDays(prev =>
      prev.map((d, i) => {
        if (i !== dayIdx) return d
        return { ...d, exercises: (d.exercises || []).filter((_, ei) => ei !== exIdx) }
      })
    )
  }

  // Clone from template
  const handleCloneFromTemplate = (tmpl) => {
    if (!tmpl) return
    setPlanName(`دوره ${tmpl.nameFa || tmpl.name}`)
    setSplit(tmpl.nameFa || tmpl.name)
    setDaysPerWeek(tmpl.daysPerWeek || (tmpl.routines || []).length || 3)

    const mappedDays = (tmpl.routines || []).map((r, i) => ({
      dayId: `d_cloned_${i}`,
      title: r.nameFa || r.name || `روز ${i + 1}`,
      targetMuscles: r.targetMuscles || 'عضلات هدف',
      exercises: (r.exercises || []).map(e => ({
        id: e.id || `ex_${Math.random()}`,
        name: e.nameFa || e.name || 'حرکت ورزشی',
        sets: Number(e.sets) || 3,
        reps: String(e.reps || '10-12'),
        load: e.load || '',
        rpe: String(e.rpe || '8'),
        cue: e.cue || '',
      })),
    }))

    setWorkoutDays(mappedDays)
    setEditorTab('workout')
  }

  // Apply Diet Preset
  const handleApplyDietPreset = (preset) => {
    if (!preset) return
    if (preset.targetKcal) setTargetCalories(preset.targetKcal)
    if (preset.proteinG) setProteinGrams(preset.proteinG)
    if (preset.carbsG) setCarbsGrams(preset.carbsG)
    if (preset.fatG) setFatsGrams(preset.fatG)
  }

  const handleSaveAll = () => {
    const newPlanData = {
      currentPlanName: planName.trim() || 'برنامه اختصاصی',
      split: split.trim() || 'PPL',
      daysPerWeek: Number(daysPerWeek) || workoutDays.length,
      planExpiryDays: Number(planExpiryDays) || 28,
      periodizationPhase,
      workoutDays,
      nutrition: {
        targetCalories: Number(targetCalories) || 2200,
        proteinGrams: Number(proteinGrams) || 150,
        carbsGrams: Number(carbsGrams) || 220,
        fatsGrams: Number(fatsGrams) || 60,
      },
    }

    onSave(trainee.id, newPlanData, changeNotes.trim() || 'به‌روزرسانی مستقیم توسط مدیریت سیستم')
    onClose()
  }

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.75)',
        backdropFilter: 'blur(6px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        direction: 'rtl',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 960,
          maxHeight: '92vh',
          background: 'var(--surface)',
          borderRadius: 20,
          border: '1px solid var(--sep)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.4)',
        }}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 20px',
            borderBottom: '1px solid var(--sep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--surface-2)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 10,
                background: 'linear-gradient(135deg, #10b981, #059669)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="edit" size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
                ویرایش و به‌روزرسانی برنامه تمرین و تغذیه
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--label-2)' }}>
                شاگرد: {trainee?.name} • نسخه قبلی به طور خودکار در تاریخچه ذخیره خواهد شد
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            style={{
              width: 32,
              height: 32,
              borderRadius: 8,
              border: '1px solid var(--sep)',
              background: 'var(--surface)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--label-2)',
            }}
          >
            <Icon name="x" size={16} />
          </button>
        </div>

        {/* Top Controls: Meta fields */}
        <div
          style={{
            padding: '14px 20px',
            borderBottom: '1px solid var(--sep)',
            background: 'var(--surface)',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: 12,
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              عنوان دوره / برنامه
            </label>
            <input
              type="text"
              value={planName}
              onChange={e => setPlanName(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--label)',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              نوع اسپلیت (Split)
            </label>
            <input
              type="text"
              value={split}
              onChange={e => setSplit(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--label)',
              }}
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              فاز دوره‌بندی (Periodization)
            </label>
            <select
              value={periodizationPhase}
              onChange={e => setPeriodizationPhase(e.target.value)}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--label)',
              }}
            >
              <option value="hypertrophy">هایپرتروفی و حجم عضلانی</option>
              <option value="cutting">کات و چربی‌سوزی مسابقه‌ای</option>
              <option value="strength">قدرتی و افزایش ۱RM</option>
              <option value="deload">دی‌لود و ریکاوری مفاصل</option>
            </select>
          </div>

          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              طول اعتبار دوره (روز)
            </label>
            <input
              type="number"
              value={planExpiryDays}
              onChange={e => setPlanExpiryDays(Number(e.target.value))}
              style={{
                width: '100%',
                padding: '7px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface-2)',
                fontSize: 12,
                fontWeight: 600,
                color: 'var(--label)',
              }}
            />
          </div>
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: 10, padding: '8px 20px', background: 'var(--surface-2)' }}>
          {[
            { id: 'workout', label: 'طراحی روزها و حرکات تمرینی', icon: 'dumbbell' },
            { id: 'nutrition', label: 'رژیم غذایی و اهداف درشت‌مغذی', icon: 'apple' },
            { id: 'template_clone', label: 'کلون سریع از بانک برنامه‌ها', icon: 'copy' },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setEditorTab(t.id)}
              style={{
                padding: '6px 14px',
                borderRadius: 8,
                fontSize: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: 6,
                background: editorTab === t.id ? 'var(--acc)' : 'transparent',
                color: editorTab === t.id ? 'var(--on-acc, #fff)' : 'var(--label-2)',
              }}
            >
              <Icon name={t.icon} size={14} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {editorTab === 'workout' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  روزهای تمرینی ({toPersianDigits(workoutDays.length)} جلسه در هفته)
                </span>
                <button
                  type="button"
                  onClick={handleAddDay}
                  className="btn"
                  style={{ fontSize: 11, padding: '5px 12px', display: 'flex', alignItems: 'center', gap: 5 }}
                >
                  <Icon name="plus" size={13} />
                  <span>افزودن روز تمرینی جدید</span>
                </button>
              </div>

              {workoutDays.map((day, dayIdx) => (
                <div
                  key={day.dayId || dayIdx}
                  style={{
                    padding: 14,
                    borderRadius: 12,
                    background: 'var(--surface-2)',
                    border: '1px solid var(--sep)',
                  }}
                >
                  {/* Day Header */}
                  <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
                    <input
                      type="text"
                      value={day.title}
                      onChange={e => handleUpdateDayTitle(dayIdx, 'title', e.target.value)}
                      placeholder="عنوان جلسه (مثلاً روز ۱: سینه و سرشانه)"
                      style={{
                        flex: 2,
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--sep)',
                        background: 'var(--surface)',
                        fontSize: 12,
                        fontWeight: 700,
                        color: 'var(--label)',
                      }}
                    />
                    <input
                      type="text"
                      value={day.targetMuscles}
                      onChange={e => handleUpdateDayTitle(dayIdx, 'targetMuscles', e.target.value)}
                      placeholder="عضلات هدف"
                      style={{
                        flex: 1,
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid var(--sep)',
                        background: 'var(--surface)',
                        fontSize: 12,
                        color: 'var(--label)',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveDay(dayIdx)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: 8,
                        border: '1px solid #ef444450',
                        background: '#ef444415',
                        color: '#ef4444',
                        cursor: 'pointer',
                        fontSize: 11,
                        fontWeight: 700,
                      }}
                    >
                      حذف روز
                    </button>
                  </div>

                  {/* Exercises Table */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    {(day.exercises || []).map((ex, exIdx) => (
                      <div
                        key={ex.id || exIdx}
                        style={{
                          display: 'grid',
                          gridTemplateColumns: '2fr 80px 90px 90px 70px 2fr 36px',
                          gap: 6,
                          alignItems: 'center',
                          padding: '6px 10px',
                          borderRadius: 8,
                          background: 'var(--surface)',
                          border: '1px solid var(--sep)',
                        }}
                      >
                        <input
                          type="text"
                          value={ex.name}
                          onChange={e => handleUpdateExercise(dayIdx, exIdx, 'name', e.target.value)}
                          placeholder="نام حرکت"
                          style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)' }}
                        />
                        <input
                          type="number"
                          value={ex.sets}
                          onChange={e => handleUpdateExercise(dayIdx, exIdx, 'sets', e.target.value)}
                          placeholder="ست"
                          title="تعداد ست"
                          style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)', textAlign: 'center' }}
                        />
                        <input
                          type="text"
                          value={ex.reps}
                          onChange={e => handleUpdateExercise(dayIdx, exIdx, 'reps', e.target.value)}
                          placeholder="تکرار"
                          title="تکرارها"
                          style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)', textAlign: 'center' }}
                        />
                        <input
                          type="text"
                          value={ex.load}
                          onChange={e => handleUpdateExercise(dayIdx, exIdx, 'load', e.target.value)}
                          placeholder="وزنه/بار"
                          title="وزنه پیشنهادی"
                          style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)', textAlign: 'center' }}
                        />
                        <input
                          type="text"
                          value={ex.rpe}
                          onChange={e => handleUpdateExercise(dayIdx, exIdx, 'rpe', e.target.value)}
                          placeholder="RPE"
                          title="شاخص RPE"
                          style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)', textAlign: 'center' }}
                        />
                        <input
                          type="text"
                          value={ex.cue}
                          onChange={e => handleUpdateExercise(dayIdx, exIdx, 'cue', e.target.value)}
                          placeholder="نکته تکنیکی و راهنمای مربی"
                          style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)' }}
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveExercise(dayIdx, exIdx)}
                          style={{
                            height: 28,
                            borderRadius: 6,
                            border: 'none',
                            background: '#ef444420',
                            color: '#ef4444',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <Icon name="trash" size={13} />
                        </button>
                      </div>
                    ))}

                    <button
                      type="button"
                      onClick={() => handleAddExercise(dayIdx)}
                      style={{
                        padding: '6px',
                        borderRadius: 8,
                        border: '1px dashed var(--sep)',
                        background: 'transparent',
                        fontSize: 11,
                        fontWeight: 700,
                        color: 'var(--acc)',
                        cursor: 'pointer',
                        marginTop: 4,
                      }}
                    >
                      + افزودن حرکت به این روز
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {editorTab === 'nutrition' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Macro target inputs */}
              <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  اهداف درشت‌مغذی و انرژی روزانه
                </h4>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12 }}>
                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#f59e0b', marginBottom: 4 }}>
                      کالری کل (Kcal)
                    </label>
                    <input
                      type="number"
                      value={targetCalories}
                      onChange={e => setTargetCalories(Number(e.target.value))}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 13, fontWeight: 800 }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#ef4444', marginBottom: 4 }}>
                      پروتئین (Grams)
                    </label>
                    <input
                      type="number"
                      value={proteinGrams}
                      onChange={e => setProteinGrams(Number(e.target.value))}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 13, fontWeight: 800 }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#3b82f6', marginBottom: 4 }}>
                      کربوهیدرات (Grams)
                    </label>
                    <input
                      type="number"
                      value={carbsGrams}
                      onChange={e => setCarbsGrams(Number(e.target.value))}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 13, fontWeight: 800 }}
                    />
                  </div>

                  <div>
                    <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: '#10b981', marginBottom: 4 }}>
                      چربی سالم (Grams)
                    </label>
                    <input
                      type="number"
                      value={fatsGrams}
                      onChange={e => setFatsGrams(Number(e.target.value))}
                      style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface)', fontSize: 13, fontWeight: 800 }}
                    />
                  </div>
                </div>
              </div>

              {/* Quick Scientific Diet Presets */}
              <div style={{ padding: 16, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  الگوهای علمی رژیم ورزشی (پیش‌تنظیم‌های سریع)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 10 }}>
                  {SPORTS_DIET_PRESETS.slice(0, 4).map(p => (
                    <div
                      key={p.id}
                      onClick={() => handleApplyDietPreset(p)}
                      style={{
                        padding: 12,
                        borderRadius: 10,
                        background: 'var(--surface)',
                        border: '1px solid var(--sep)',
                        cursor: 'pointer',
                        transition: 'transform 0.1s',
                      }}
                    >
                      <div style={{ fontSize: 12, fontWeight: 800, color: 'var(--label)', marginBottom: 4 }}>
                        {p.title}
                      </div>
                      <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 6 }}>
                        {p.targetKcal} کالری • P: {p.proteinG}g • C: {p.carbsG}g • F: {p.fatG}g
                      </div>
                      <div style={{ fontSize: 10, color: 'var(--acc)', fontWeight: 700 }}>
                        + اعمال این پروتکل
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {editorTab === 'template_clone' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 6 }}>
                می‌توانید روتین‌های استاندارد ثبت‌شده در سیستم را مستقیماً برای این شاگرد کپی و سپس شخصی‌سازی کنید:
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
                {routineBank.map(tmpl => (
                  <div
                    key={tmpl.id}
                    style={{
                      padding: 14,
                      borderRadius: 12,
                      background: 'var(--surface-2)',
                      border: '1px solid var(--sep)',
                    }}
                  >
                    <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)', marginBottom: 4 }}>
                      {tmpl.nameFa || tmpl.name}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 8 }}>
                      {tmpl.description || 'برنامه جامع ورزشی طراحی شده توسط تیم مربیگری بیوپاد'}
                    </div>
                    <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--label-3)', marginBottom: 12 }}>
                      {toPersianDigits((tmpl.routines || []).length)} روز تمرینی در هفته
                    </div>

                    <button
                      type="button"
                      className="btn primary"
                      onClick={() => handleCloneFromTemplate(tmpl)}
                      style={{ fontSize: 11, padding: '5px 12px', width: '100%' }}
                    >
                      جایگزینی روزهای تمرینی با این الگو
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Change Notes & Footer */}
        <div
          style={{
            padding: '14px 20px',
            borderTop: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div>
            <label style={{ display: 'block', fontSize: 11, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              یادداشت این تغییر برای تاریخچه برنامه (Changelog Notes):
            </label>
            <input
              type="text"
              value={changeNotes}
              onChange={e => setChangeNotes(e.target.value)}
              placeholder="مثال: فاز دوم هایپرتروفی با افزایش ست‌های بالاسینه و تغییر رژیم به ۲۶۰۰ کالری..."
              style={{
                width: '100%',
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface)',
                fontSize: 12,
                color: 'var(--label)',
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
            <button
              type="button"
              className="btn"
              onClick={onClose}
              style={{ fontSize: 12, padding: '7px 16px' }}
            >
              انصراف
            </button>

            <button
              type="button"
              className="btn primary"
              onClick={handleSaveAll}
              style={{ fontSize: 12, padding: '7px 20px', fontWeight: 800, display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Icon name="check" size={14} />
              <span>ثبت و ابلاغ نسخه جدید برنامه به شاگرد</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
