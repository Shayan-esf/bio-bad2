/* Pure bundle diet & supplement option builders extracted from CoachProgramBankSection.jsx. */

export function buildBundleDietOptions({ coachDietBank, publicDietItems, dietPresets }) {
  const options = []
  const seen = new Set()
  const push = option => {
    const key = (option.title || '').trim()
    if (!key || seen.has(key)) return
    seen.add(key)
    options.push(option)
  }

  ;(coachDietBank || []).forEach(record => {
    const payload = record.payload || {}
    push({
      id: record.id,
      source: 'custom',
      title: record.title,
      kcal: Number(payload.targetKcalAvg) || 0,
      protein: Number(payload.proteinAvg) || 0,
      carbs: Number(payload.carbsAvg) || 0,
      fat: Number(payload.fatAvg) || 0,
      desc: record.subtitle || payload.descriptionFa || '',
    })
  })
  ;(publicDietItems || []).forEach(item => {
    push({
      id: item.id,
      source: 'public',
      title: item.nameFa,
      kcal: Number(item.targetKcalAvg) || 0,
      protein: Number(item.proteinAvg) || 0,
      carbs: Number(item.carbsAvg) || 0,
      fat: Number(item.fatAvg) || 0,
      desc: item.descriptionFa || '',
    })
  })
  ;(dietPresets || []).forEach(preset => {
    push({
      id: preset.id,
      source: 'public',
      title: preset.nameFa,
      kcal: Number(preset.targetKcalAvg) || 0,
      protein: Number(preset.proteinAvg) || 0,
      carbs: Number(preset.carbsAvg) || 0,
      fat: Number(preset.fatAvg) || 0,
      desc: preset.descriptionFa || '',
    })
  })
  return options
}

export function buildBundleStackOptions({ coachSupplementBank, publicStackItems, stacks }) {
  const options = []
  const seen = new Set()
  const push = option => {
    const key = (option.title || '').trim()
    if (!key || seen.has(key)) return
    seen.add(key)
    options.push(option)
  }

  ;(coachSupplementBank || []).forEach(record => {
    push({
      id: record.id,
      source: 'custom',
      title: record.title,
      items: record.payload?.supplements || [],
      desc: record.subtitle || record.payload?.desc || '',
    })
  })
  ;(publicStackItems || []).forEach(item => {
    push({
      id: item.id,
      source: 'public',
      title: item.name,
      items: item.supplements || [],
      desc: item.desc || '',
    })
  })
  ;(stacks || []).forEach(stack => {
    push({
      id: stack.id,
      source: 'public',
      title: stack.name,
      items: stack.supplements || [],
      desc: stack.desc || '',
    })
  })
  return options
}

export function buildCatalogRoutines(routineBankCatalog) {
  return (routineBankCatalog || []).map(rb => {
    const planRoutines = rb.plan?.routines || []
    const days = planRoutines.length > 0
      ? planRoutines.map((r, idx) => ({
          dayId: `d_${idx}`,
          title: r.name || `جلسه ${idx + 1}`,
          targetMuscles: r.name || 'عضلات هدف',
          exercises: (r.ex || []).map(e => ({
            id: e.id,
            name: e.name || `حرکت ${e.id}`,
            sets: e.sets,
            reps: String(e.reps),
          })),
        }))
      : (rb.rawRoutines || []).map((r, idx) => ({
          dayId: `d_${idx}`,
          title: r[1] || `جلسه ${idx + 1}`,
          targetMuscles: r[1] || 'عضلات هدف',
          exercises: (r[3] || []).map(e => ({
            id: e[0],
            name: `حرکت ${e[0]}`,
            sets: e[1],
            reps: String(e[2]),
          })),
        }))
    return {
      id: rb.key,
      title: rb.planTitleFa,
      desc: rb.planSubtitleFa,
      badge: rb.badgeFa,
      category: rb.category,
      isCatalog: true,
      days,
    }
  })
}
