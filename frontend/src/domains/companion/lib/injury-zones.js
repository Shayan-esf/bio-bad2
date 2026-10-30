// Injury zones offered in the onboarding injury step. The ids are the contract: the profile
// sheet maps them back to labels, and the workout filter matches them by name.
export const INJURY_ZONES = [
  { id: 'none', label: 'هیچ‌کدوم' },
  { id: 'shoulder', label: 'شانه' },
  { id: 'elbow', label: 'آرنج' },
  { id: 'wrist', label: 'مچ دست' },
  { id: 'knee', label: 'زانو' },
  { id: 'ankle', label: 'مچ پا' },
  { id: 'lower_back', label: 'کمر' },
  { id: 'neck', label: 'گردن' },
  { id: 'pelvis', label: 'لگن' },
]

// Selecting a zone replaces «هیچ‌کدوم»; «هیچ‌کدوم» clears the whole selection.
export function toggleInjuryZone(selected, id) {
  if (id === 'none') return []
  if (selected.includes(id)) return selected.filter(item => item !== id)
  return [...selected.filter(item => item !== 'none'), id]
}

export function isInjuryZoneSelected(selected, id) {
  if (id === 'none') return selected.length === 0 || selected.includes('none')
  return selected.includes(id)
}
