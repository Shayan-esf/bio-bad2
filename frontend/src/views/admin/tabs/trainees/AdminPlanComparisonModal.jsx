import React, { useState, useMemo } from 'react'
import Icon from '../../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { getRoutineBankCatalog } from '../../../../lib/workout/trial-plan.js'

function classifyMovement(ex, dayTitle = '', dayMuscles = '') {
  const text = `${ex.name || ''} ${dayTitle} ${dayMuscles} ${ex.cue || ''}`.toLowerCase()
  if (/سینه|بالاسینه|پرس|شنا|دیپ|پشت بازو|سرشانه|دلتوئید|push|bench|press|chest|tricep|shoulder/i.test(text)) return 'push'
  if (/زیربغل|لت|بارفیکس|پارویی|جلوبازو|جلو بازو|کول|ساعد|کششی|pull|row|lat|pulldown|bicep|back/i.test(text)) return 'pull'
  if (/اسکوات|پرس پا|ساق|همسترینگ|ددلیفت|جلو پا|پشت پا|سرینی|پایین‌تنه|پا|leg|squat|lunge|deadlift|quad|hamstring|calf/i.test(text)) return 'legs'
  if (/شکم|کرانچ|پلنک|پهلو|فیله|abs|core|plank|crunch/i.test(text)) return 'core'
  return 'other'
}

function analyzePlanData(plan, traineeWeight = 75) {
  if (!plan) return null
  const days = plan.workoutDays || []
  let totalSets = 0
  let totalExercises = 0
  const muscleSets = { push: 0, pull: 0, legs: 0, core: 0, other: 0 }

  days.forEach(d => {
    (d.exercises || []).forEach(e => {
      const s = Number(e.sets) || 3
      totalSets += s
      totalExercises += 1
      const cat = classifyMovement(e, d.title, d.targetMuscles)
      muscleSets[cat] += s
    })
  })

  const calories = plan.nutrition?.targetCalories || 2200
  const protein = plan.nutrition?.proteinGrams || 150
  const carbs = plan.nutrition?.carbsGrams || 220
  const fats = plan.nutrition?.fatsGrams || 65
  const supplements = plan.nutrition?.supplements || []

  const kcalPerKg = Math.round((calories / traineeWeight) * 10) / 10
  const proteinPerKg = Math.round((protein / traineeWeight) * 10) / 10

  const protKcal = protein * 4
  const carbKcal = carbs * 4
  const fatKcal = fats * 9
  const sumKcal = protKcal + carbKcal + fatKcal || 1

  const pPct = Math.round((protKcal / sumKcal) * 100)
  const cPct = Math.round((carbKcal / sumKcal) * 100)
  const fPct = Math.round((fatKcal / sumKcal) * 100)

  const pushPullRatio = muscleSets.pull > 0 ? (muscleSets.push / muscleSets.pull).toFixed(2) : '1.0'

  return {
    totalSets,
    totalExercises,
    daysCount: days.length,
    muscleSets,
    pushPullRatio,
    calories,
    protein,
    carbs,
    fats,
    kcalPerKg,
    proteinPerKg,
    macroPcts: { p: pPct, c: cPct, f: fPct },
    supplementsCount: supplements.length,
    supplements,
    workoutDays: days,
    planName: plan.currentPlanName || plan.planName || 'برنامه تمرینی',
  }
}

export default function AdminPlanComparisonModal({
  trainee,
  allTrainees = [],
  onClose,
  onApplyPlanToTrainee,
}) {
  const [compareMode, setCompareMode] = useState('history') // 'history' | 'template' | 'trainee'
  const [selectedHistoryIdx, setSelectedHistoryIdx] = useState(0)
  const [selectedTemplateId, setSelectedTemplateId] = useState('ppl')
  const [selectedTraineeBId, setSelectedTraineeBId] = useState(
    allTrainees.find(t => t.id !== trainee?.id)?.id || ''
  )
  const [activeTab, setActiveTab] = useState('overview') // 'overview' | 'workouts' | 'nutrition'

  const routineBank = useMemo(() => {
    try {
      return getRoutineBankCatalog()
    } catch {
      return []
    }
  }, [])

  // Side A: Current Active Plan of the target trainee
  const planA = useMemo(() => {
    if (!trainee) return null
    return {
      currentPlanName: trainee.currentPlanName || 'برنامه فعال شاگرد',
      workoutDays: trainee.workoutDays || [],
      nutrition: trainee.nutrition || null,
      versionLabel: 'نسخه فعال جاری (Live)',
    }
  }, [trainee])

  // Side B: Comparison target based on compareMode
  const planB = useMemo(() => {
    if (compareMode === 'history') {
      const history = trainee?.planHistory || []
      if (!history.length) return null
      const item = history[selectedHistoryIdx] || history[0]
      return {
        currentPlanName: item.planName || `نسخه ${item.version || 1}`,
        workoutDays: item.workoutDays || [],
        nutrition: item.nutrition || null,
        versionLabel: `نسخه ${item.version || 1} (ثبت: ${new Date(item.savedAt || Date.now()).toLocaleDateString('fa-IR')})`,
        changeNotes: item.changeNotes,
        savedBy: item.savedBy,
      }
    }

    if (compareMode === 'template') {
      const tmpl = routineBank.find(r => r.id === selectedTemplateId) || routineBank[0]
      if (!tmpl) return null
      return {
        currentPlanName: tmpl.nameFa || tmpl.name || 'الگوی بانک برنامه',
        workoutDays: (tmpl.routines || []).map((r, i) => ({
          dayId: `d_tmpl_${i}`,
          title: r.nameFa || r.name || `روز ${i + 1}`,
          targetMuscles: r.targetMuscles || 'عضلات هدف',
          exercises: (r.exercises || []).map(e => ({
            id: e.id || `ex_${Math.random()}`,
            name: e.nameFa || e.name || 'حرکت تمرینی',
            sets: e.sets || 3,
            reps: e.reps || '10-12',
            rpe: e.rpe || '8',
            load: e.load || '',
            cue: e.cue || '',
          })),
        })),
        nutrition: null,
        versionLabel: `الگوی استاندارد کاتالوگ: ${tmpl.nameFa || tmpl.name}`,
      }
    }

    if (compareMode === 'trainee') {
      const trB = allTrainees.find(t => t.id === selectedTraineeBId)
      if (!trB) return null
      return {
        currentPlanName: trB.currentPlanName || `برنامه ${trB.name}`,
        workoutDays: trB.workoutDays || [],
        nutrition: trB.nutrition || null,
        versionLabel: `شاگرد: ${trB.name} (${trB.goal || 'هدف'})`,
      }
    }

    return null
  }, [compareMode, trainee, selectedHistoryIdx, selectedTemplateId, selectedTraineeBId, allTrainees, routineBank])

  const statsA = useMemo(() => analyzePlanData(planA, trainee?.biometrics?.weightKg || 75), [planA, trainee])
  const statsB = useMemo(() => analyzePlanData(planB, trainee?.biometrics?.weightKg || 75), [planB, trainee])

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
          maxWidth: 980,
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
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="chart" size={18} />
            </div>
            <div>
              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>
                موتور مقایسه هوشمند برنامه و نسخه‌ها
              </h3>
              <p style={{ margin: '2px 0 0', fontSize: 11, color: 'var(--label-2)' }}>
                شاگرد: {trainee?.name} • مقایسه تحلیلی حجم، تعادل عضلانی و ماکروها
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

        {/* Mode Selector & Controls */}
        <div
          style={{
            padding: '12px 20px',
            borderBottom: '1px solid var(--sep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            flexWrap: 'wrap',
            background: 'var(--surface)',
          }}
        >
          {/* Compare Mode Tabs */}
          <div style={{ display: 'flex', gap: 6, background: 'var(--surface-2)', padding: 4, borderRadius: 10 }}>
            {[
              { id: 'history', label: 'تاریخچه نسخه‌ها (Changelog)', icon: 'clock' },
              { id: 'template', label: 'الگوی بانک برنامه‌ها', icon: 'clipboard' },
              { id: 'trainee', label: 'شاگرد دیگر', icon: 'users' },
            ].map(m => (
              <button
                key={m.id}
                type="button"
                onClick={() => setCompareMode(m.id)}
                style={{
                  padding: '6px 12px',
                  borderRadius: 8,
                  fontSize: 12,
                  fontWeight: 700,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 6,
                  background: compareMode === m.id ? 'var(--surface)' : 'transparent',
                  color: compareMode === m.id ? 'var(--acc)' : 'var(--label-2)',
                  boxShadow: compareMode === m.id ? '0 2px 6px rgba(0,0,0,0.06)' : 'none',
                }}
              >
                <Icon name={m.icon} size={14} />
                <span>{m.label}</span>
              </button>
            ))}
          </div>

          {/* Target Selector Dropdown */}
          <div style={{ minWidth: 220 }}>
            {compareMode === 'history' && (
              <select
                value={selectedHistoryIdx}
                onChange={e => setSelectedHistoryIdx(Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--label)',
                }}
              >
                {(trainee?.planHistory || []).length > 0 ? (
                  trainee.planHistory.map((h, idx) => (
                    <option key={idx} value={idx}>
                      نسخه {toPersianDigits(h.version || idx + 1)} ({new Date(h.savedAt).toLocaleDateString('fa-IR')})
                    </option>
                  ))
                ) : (
                  <option value={0}>تاریخچه ثبت‌شده‌ای موجود نیست</option>
                )}
              </select>
            )}

            {compareMode === 'template' && (
              <select
                value={selectedTemplateId}
                onChange={e => setSelectedTemplateId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--label)',
                }}
              >
                {routineBank.map(r => (
                  <option key={r.id} value={r.id}>
                    {r.nameFa || r.name}
                  </option>
                ))}
              </select>
            )}

            {compareMode === 'trainee' && (
              <select
                value={selectedTraineeBId}
                onChange={e => setSelectedTraineeBId(e.target.value)}
                style={{
                  width: '100%',
                  padding: '6px 10px',
                  borderRadius: 8,
                  border: '1px solid var(--sep)',
                  background: 'var(--surface-2)',
                  fontSize: 12,
                  fontWeight: 600,
                  color: 'var(--label)',
                }}
              >
                {allTrainees
                  .filter(t => t.id !== trainee?.id)
                  .map(t => (
                    <option key={t.id} value={t.id}>
                      {t.name} ({t.goal})
                    </option>
                  ))}
              </select>
            )}
          </div>
        </div>

        {/* Sub-Tabs: Overview vs Workouts vs Nutrition */}
        <div style={{ display: 'flex', gap: 10, padding: '8px 20px', background: 'var(--surface-2)' }}>
          {[
            { id: 'overview', label: 'تحلیل تطبیقی حجم و تعادل' },
            { id: 'workouts', label: 'مقایسه روزها و حرکات' },
            { id: 'nutrition', label: 'مقایسه تغذیه و مکمل‌ها' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              style={{
                padding: '5px 12px',
                borderRadius: 6,
                fontSize: 12,
                fontWeight: 700,
                border: 'none',
                cursor: 'pointer',
                background: activeTab === tab.id ? 'var(--acc)' : 'transparent',
                color: activeTab === tab.id ? 'var(--on-acc, #fff)' : 'var(--label-2)',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Content Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 20 }}>
          {activeTab === 'overview' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* Summary Metric Cards Side-by-Side */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
                {/* Side A */}
                <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>برنامه فعلی شاگرد</span>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: '#10b98120', color: '#10b981', fontWeight: 700 }}>
                      فعال (Live)
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 12 }}>{statsA?.planName}</div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
                    <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                      <div style={{ fontSize: 10, color: 'var(--label-3)' }}>تعداد روزها</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>{toPersianDigits(statsA?.daysCount || 0)}</div>
                    </div>
                    <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                      <div style={{ fontSize: 10, color: 'var(--label-3)' }}>مجموع ست‌ها</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#6366f1' }}>{toPersianDigits(statsA?.totalSets || 0)}</div>
                    </div>
                    <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                      <div style={{ fontSize: 10, color: 'var(--label-3)' }}>نسبت Push/Pull</div>
                      <div style={{ fontSize: 16, fontWeight: 800, color: '#f59e0b' }}>{toPersianDigits(statsA?.pushPullRatio || '1.0')}</div>
                    </div>
                  </div>
                </div>

                {/* Side B */}
                <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                    <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>برنامه مرجع مقایسه</span>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 6, background: '#6366f120', color: '#6366f1', fontWeight: 700 }}>
                      {planB?.versionLabel || 'هدف مقایسه'}
                    </span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 12 }}>{statsB?.planName || 'موجود نیست'}</div>

                  {statsB ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, textAlign: 'center' }}>
                      <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                        <div style={{ fontSize: 10, color: 'var(--label-3)' }}>تعداد روزها</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: 'var(--label)' }}>{toPersianDigits(statsB.daysCount)}</div>
                      </div>
                      <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                        <div style={{ fontSize: 10, color: 'var(--label-3)' }}>مجموع ست‌ها</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#6366f1' }}>{toPersianDigits(statsB.totalSets)}</div>
                      </div>
                      <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                        <div style={{ fontSize: 10, color: 'var(--label-3)' }}>نسبت Push/Pull</div>
                        <div style={{ fontSize: 16, fontWeight: 800, color: '#f59e0b' }}>{toPersianDigits(statsB.pushPullRatio)}</div>
                      </div>
                    </div>
                  ) : (
                    <div style={{ textAlign: 'center', padding: 20, color: 'var(--label-3)', fontSize: 12 }}>
                      داده‌ای برای مقایسه در این حالت انتخاب نشده است.
                    </div>
                  )}
                </div>
              </div>

              {/* Muscle Volume Breakdown Diff */}
              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <h4 style={{ margin: '0 0 12px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  توزیع حجم ست‌های هفتگی عضلات
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10 }}>
                  {[
                    { key: 'push', label: 'عضلات فشاری (سینه/سرشانه/پشت‌بازو)', color: '#3b82f6' },
                    { key: 'pull', label: 'عضلات کششی (پشت/زیربغل/جلوبازو)', color: '#8b5cf6' },
                    { key: 'legs', label: 'پایین‌تنه (چهارسر/همسترینگ/سرینی)', color: '#10b981' },
                    { key: 'core', label: 'مرکزی و شکم (Core)', color: '#f59e0b' },
                  ].map(m => {
                    const valA = statsA?.muscleSets[m.key] || 0
                    const valB = statsB?.muscleSets[m.key] || 0
                    const diff = valA - valB

                    return (
                      <div key={m.key} style={{ padding: 10, borderRadius: 10, background: 'var(--surface)', border: '1px solid var(--sep)' }}>
                        <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
                          {m.label}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
                          <span style={{ fontSize: 14, fontWeight: 800, color: m.color }}>
                            {toPersianDigits(valA)} ست
                          </span>
                          <span style={{ fontSize: 12, color: 'var(--label-3)' }}>
                            در برابر {toPersianDigits(valB)}
                          </span>
                        </div>
                        {statsB && (
                          <div style={{ marginTop: 4, fontSize: 10, fontWeight: 700, color: diff > 0 ? '#10b981' : diff < 0 ? '#ef4444' : 'var(--label-3)' }}>
                            {diff > 0 ? `+${toPersianDigits(diff)} ست بیشتر` : diff < 0 ? `${toPersianDigits(diff)} ست کمتر` : 'برابر'}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Version Change Notes if history */}
              {compareMode === 'history' && planB?.changeNotes && (
                <div style={{ padding: 12, borderRadius: 10, background: 'rgba(99, 102, 241, 0.08)', border: '1px solid rgba(99, 102, 241, 0.25)' }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: '#6366f1', marginBottom: 4 }}>
                    یادداشت تغییرات این نسخه ({planB.savedBy || 'مدیریت'}):
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--label)' }}>
                    {planB.changeNotes}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'workouts' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {/* Plan A Days */}
              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  روزهای تمرینی برنامه فعلی
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(planA?.workoutDays || []).map((day, idx) => (
                    <div key={day.dayId || idx} style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                      <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
                        {day.title}
                      </div>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                        {(day.exercises || []).map((ex, i) => (
                          <div key={i} style={{ fontSize: 11, display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px dashed var(--sep)' }}>
                            <span style={{ color: 'var(--label)' }}>{ex.name}</span>
                            <span style={{ color: 'var(--label-2)', fontWeight: 600 }}>
                              {toPersianDigits(ex.sets)}×{toPersianDigits(ex.reps)} {ex.load ? `(${ex.load})` : ''}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Plan B Days */}
              <div>
                <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  روزهای تمرینی برنامه مقایسه
                </h4>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {(planB?.workoutDays || []).length > 0 ? (
                    planB.workoutDays.map((day, idx) => (
                      <div key={day.dayId || idx} style={{ padding: 12, borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                        <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
                          {day.title}
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                          {(day.exercises || []).map((ex, i) => (
                            <div key={i} style={{ fontSize: 11, display: 'flex', justifyContent: 'space-between', padding: '3px 0', borderBottom: '1px dashed var(--sep)' }}>
                              <span style={{ color: 'var(--label)' }}>{ex.name}</span>
                              <span style={{ color: 'var(--label-2)', fontWeight: 600 }}>
                                {toPersianDigits(ex.sets)}×{toPersianDigits(ex.reps)} {ex.load ? `(${ex.load})` : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div style={{ padding: 20, textAlign: 'center', color: 'var(--label-3)', fontSize: 12 }}>
                      برنامه‌ای برای مقایسه یافت نشد.
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'nutrition' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
              {/* Nutrition A */}
              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  اهداف رژیم و درشت‌مغذی‌ها (فعلی)
                </h4>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center', marginBottom: 14 }}>
                  <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                    <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کالری هدف</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#f59e0b' }}>{toPersianDigits(statsA?.calories || 0)}</div>
                  </div>
                  <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                    <div style={{ fontSize: 10, color: 'var(--label-3)' }}>پروتئین</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#ef4444' }}>{toPersianDigits(statsA?.protein || 0)}g</div>
                  </div>
                  <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                    <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کربوهیدرات</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#3b82f6' }}>{toPersianDigits(statsA?.carbs || 0)}g</div>
                  </div>
                  <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                    <div style={{ fontSize: 10, color: 'var(--label-3)' }}>چربی</div>
                    <div style={{ fontSize: 15, fontWeight: 800, color: '#10b981' }}>{toPersianDigits(statsA?.fats || 0)}g</div>
                  </div>
                </div>

                <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
                  مکمل‌های تجویزی:
                </div>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  {(statsA?.supplements || []).map((sup, idx) => (
                    <span key={idx} style={{ padding: '3px 8px', borderRadius: 6, background: 'var(--surface)', fontSize: 11, color: 'var(--label-2)' }}>
                      {typeof sup === 'string' ? sup : sup.name}
                    </span>
                  ))}
                </div>
              </div>

              {/* Nutrition B */}
              <div style={{ padding: 14, borderRadius: 12, background: 'var(--surface-2)', border: '1px solid var(--sep)' }}>
                <h4 style={{ margin: '0 0 10px', fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
                  اهداف رژیم و درشت‌مغذی‌ها (مقایسه)
                </h4>
                {statsB ? (
                  <>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 8, textAlign: 'center', marginBottom: 14 }}>
                      <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                        <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کالری هدف</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: '#f59e0b' }}>{toPersianDigits(statsB.calories)}</div>
                      </div>
                      <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                        <div style={{ fontSize: 10, color: 'var(--label-3)' }}>پروتئین</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: '#ef4444' }}>{toPersianDigits(statsB.protein)}g</div>
                      </div>
                      <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                        <div style={{ fontSize: 10, color: 'var(--label-3)' }}>کربوهیدرات</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: '#3b82f6' }}>{toPersianDigits(statsB.carbs)}g</div>
                      </div>
                      <div style={{ padding: 8, borderRadius: 8, background: 'var(--surface)' }}>
                        <div style={{ fontSize: 10, color: 'var(--label-3)' }}>چربی</div>
                        <div style={{ fontSize: 15, fontWeight: 800, color: '#10b981' }}>{toPersianDigits(statsB.fats)}g</div>
                      </div>
                    </div>

                    <div style={{ fontSize: 12, fontWeight: 700, color: 'var(--label)', marginBottom: 6 }}>
                      مکمل‌های تجویزی:
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {(statsB.supplements || []).map((sup, idx) => (
                        <span key={idx} style={{ padding: '3px 8px', borderRadius: 6, background: 'var(--surface)', fontSize: 11, color: 'var(--label-2)' }}>
                          {typeof sup === 'string' ? sup : sup.name}
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <div style={{ padding: 20, textAlign: 'center', color: 'var(--label-3)', fontSize: 12 }}>
                    اطلاعات تغذیه‌ای در این حالت برای مقایسه تعریف نشده است.
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div
          style={{
            padding: '12px 20px',
            borderTop: '1px solid var(--sep)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'var(--surface-2)',
          }}
        >
          <button
            type="button"
            className="btn"
            onClick={onClose}
            style={{ fontSize: 12, padding: '7px 16px' }}
          >
            بستن پنجره مقایسه
          </button>

          {planB && onApplyPlanToTrainee && (
            <button
              type="button"
              className="btn primary"
              onClick={() => {
                if (confirm(`آیا از اعمال و جایگزینی این نسخه به عنوان برنامه فعال «${trainee?.name}» اطمینان دارید؟`)) {
                  onApplyPlanToTrainee(trainee.id, planB)
                  onClose()
                }
              }}
              style={{ fontSize: 12, padding: '7px 16px', display: 'flex', alignItems: 'center', gap: 6 }}
            >
              <Icon name="check" size={14} />
              <span>اعمال این نسخه به عنوان برنامه فعال شاگرد</span>
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
