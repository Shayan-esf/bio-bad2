export function classifyMovement(ex, dayTitle = '', dayMuscles = '') {
  const text = `${ex.name || ''} ${dayTitle} ${dayMuscles} ${ex.cue || ''}`.toLowerCase()
  if (/سینه|بالاسینه|پرس|شنا|دیپ|پشت بازو|سرشانه|دلتوئید|push|bench|press|chest|tricep|shoulder/i.test(text)) return 'push'
  if (/زیربغل|لت|بارفیکس|پارویی|جلوبازو|جلو بازو|کول|ساعد|کششی|pull|row|lat|pulldown|bicep|back/i.test(text)) return 'pull'
  if (/اسکوات|پرس پا|ساق|همسترینگ|ددلیفت|جلو پا|پشت پا|سرینی|پایین‌تنه|پا|leg|squat|lunge|deadlift|quad|hamstring|calf/i.test(text)) return 'legs'
  if (/شکم|کرانچ|پلنک|پهلو|فیله|abs|core|plank|crunch/i.test(text)) return 'core'
  return 'other'
}

export function analyzePlanData(plan, traineeWeight = 75) {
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