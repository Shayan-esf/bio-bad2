import { useMemo } from 'react'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import {
  calcDailyProteinTarget,
  getNutritionDayLog,
  VITAMIN_CATALOG,
  MEDICAL_SUPPLEMENTS_CATALOG,
} from '../../../nutrition/lib/nutrition/nutrition.js'

export function useNutritionTodayModel({ S, iso }) {
  const isFa = baseLang(getLang()) === 'fa'

  const targets = S?.nutrition?.targets || {}
  const targetProtein = useMemo(() => calcDailyProteinTarget(S), [S])
  const targetCreatine = targets.creatineTarget || 5
  const activeVitamins = targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin']
  const activeMedicalSupplements = targets.activeMedicalSupplements || []

  // All active supplements (Coach prescribed, Custom user, Medical catalog, Profile)
  const allActiveSupplements = useMemo(() => {
    const list = []
    const seen = new Set()

    const coachList = S?.dietPlan?.supplements || S?.nutrition?.prescribedSupplements || S?.profile?.prescribedSupplements || []
    coachList.forEach((c, idx) => {
      const id = `coach_rx_${idx}_${c.name}`
      list.push({ id, name: c.name, timing: c.timing, dosage: c.dosage, isCoach: true })
      seen.add(c.name)
    })

    const customList = S?.nutrition?.targets?.customSupplements || []
    customList.forEach(c => {
      if (!seen.has(c.name)) {
        list.push({ id: c.id, name: c.name, timing: c.timing, dosage: c.dosage, isCustom: true })
        seen.add(c.name)
      }
    })

    const medList = targets.activeMedicalSupplements || []
    medList.forEach(mId => {
      if (!seen.has(mId)) {
        list.push({ id: mId, name: mId, isMed: true })
        seen.add(mId)
      }
    })

    return list
  }, [
    S?.dietPlan?.supplements,
    S?.nutrition?.prescribedSupplements,
    S?.profile?.prescribedSupplements,
    S?.nutrition?.targets?.customSupplements,
    targets.activeMedicalSupplements,
  ])

  // User preference: default false, enabled via NutritionSettingsSection OR auto-shown if active supplements exist
  const showVitamins = Boolean(targets.showVitaminsInTodayCard)
  const showSupplementsTile = allActiveSupplements.length > 0 || Boolean(targets.showMedicalInTodayCard)

  const dayLog = useMemo(() => getNutritionDayLog(S, iso), [S?.nutrition?.logs, iso])
  const proteinConsumed = Math.round(dayLog.protein || 0)
  const creatineConsumed = Math.round((dayLog.creatine || 0) * 10) / 10
  const vitaminsTakenCount = (dayLog.vitamins || []).filter(v => activeVitamins.includes(v)).length

  // The roster behind the supplements tile: what the day still owes, item by item.
  const medName = id => {
    const med = MEDICAL_SUPPLEMENTS_CATALOG.find(m => m.id === id)
    return med ? (isFa ? med.title : med.enTitle) : id
  }
  const supplementRoster = (() => {
    const taken = dayLog.medicalSupplements || []
    if (allActiveSupplements.length > 0) {
      return allActiveSupplements.map(s => ({
        id: s.id,
        name: s.isMed ? medName(s.name || s.id) : (s.name || s.id),
        taken: taken.includes(s.id) || taken.includes(s.name),
      }))
    }
    return activeMedicalSupplements.map(id => ({ id, name: medName(id), taken: taken.includes(id) }))
  })()

  const vitaminRoster = activeVitamins.map(id => {
    const v = VITAMIN_CATALOG.find(x => x.id === id)
    return { id, name: v ? (isFa ? v.title : v.enTitle) : id, taken: (dayLog.vitamins || []).includes(id) }
  })

  const totalSupplements = supplementRoster.length
  const effectiveTakenSupplements = supplementRoster.filter(s => s.taken).length
  const leftSupplements = Math.max(0, totalSupplements - effectiveTakenSupplements)
  const supplementsPct = totalSupplements > 0
    ? Math.min(100, Math.round((effectiveTakenSupplements / totalSupplements) * 100))
    : 0

  const proteinPct = targetProtein > 0 ? Math.min(100, Math.round((proteinConsumed / targetProtein) * 100)) : 0
  const creatinePct = targetCreatine > 0 ? Math.min(100, Math.round((creatineConsumed / targetCreatine) * 100)) : 0

  // Grid columns based on visible widgets
  let colsClass = 'grid-cols-2'
  const totalExtra = (showVitamins ? 1 : 0) + (showSupplementsTile ? 1 : 0)
  if (totalExtra === 1) colsClass = 'grid-cols-2 sm:grid-cols-3'
  if (totalExtra === 2) colsClass = 'grid-cols-2 sm:grid-cols-4'
  // Three tiles in a two-column phone grid leave a dead cell — that lone third
  // tile stretches across the row instead, with room for its own detail.
  const oddExtra = totalExtra === 1

  return {
    isFa,
    targetProtein,
    targetCreatine,
    activeVitamins,
    showVitamins,
    showSupplementsTile,
    proteinConsumed,
    creatineConsumed,
    vitaminsTakenCount,
    supplementRoster,
    vitaminRoster,
    totalSupplements,
    effectiveTakenSupplements,
    leftSupplements,
    supplementsPct,
    proteinPct,
    creatinePct,
    colsClass,
    oddExtra,
  }
}