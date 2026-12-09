// Pure location-to-equipment presets and catalog priority helpers (layer-safe for shared/ and domains/).

export const GYM_EQUIPMENT_LIST = [
  'body weight',
  'dumbbell',
  'cable',
  'barbell',
  'ez barbell',
  'olympic barbell',
  'trap bar',
  'kettlebell',
  'landmine',
  'leverage machine',
  'smith machine',
  'sled machine',
  'assisted',
  'band',
  'resistance band',
  'suspension trainer',
  'weighted',
  'weight plate',
  'medicine ball',
  'stability ball',
  'bosu ball',
  'sandbag',
  'rope',
  'roller',
  'wheel roller',
  'elliptical machine',
  'stationary bike',
  'skierg machine',
  'stepmill machine',
  'upper body ergometer',
  'bench',
  'pull-up bar',
]

const LOCATION_PROFILE_NAMES = {
  commercial_gym: 'باشگاه مجهز',
  private_gym: 'باشگاه خصوصی',
  home_gym: 'باشگاه خانگی',
  home: 'منزل (تجهیزات سبک)',
  outdoor: 'فضای باز و پارک',
}

export function locationProfileName(location) {
  return LOCATION_PROFILE_NAMES[location] || 'تجهیزات من'
}

export function presetEquipmentForLocation(location) {
  if (location === 'home_gym') {
    return [
      'body weight',
      'dumbbell',
      'barbell',
      'ez barbell',
      'kettlebell',
      'band',
      'resistance band',
      'weight plate',
      'wheel roller',
      'bench',
      'pull-up bar',
    ]
  }
  if (location === 'home') {
    return [
      'body weight',
      'band',
      'resistance band',
      'dumbbell',
      'kettlebell',
      'stability ball',
      'wheel roller',
    ]
  }
  if (location === 'outdoor') {
    return [
      'body weight',
      'pull-up bar',
      'band',
      'resistance band',
      'kettlebell',
      'rope',
      'tire',
    ]
  }
  return [...GYM_EQUIPMENT_LIST]
}

export function equipmentPriorityForLocation(location) {
  if (location === 'commercial_gym' || location === 'private_gym') {
    return ['leverage machine', 'cable', 'smith machine', 'machine', 'barbell', 'dumbbell']
  }
  if (location === 'home_gym') {
    return ['dumbbell', 'barbell', 'kettlebell', 'body weight', 'band']
  }
  if (location === 'home') {
    return ['body weight', 'band', 'resistance band', 'dumbbell', 'kettlebell']
  }
  if (location === 'outdoor') {
    return ['body weight', 'pull-up bar', 'band', 'kettlebell']
  }
  return ['leverage machine', 'dumbbell', 'cable']
}

export function applyWorkoutLocationEquipment(s, location, customEquipment = null) {
  if (!s) return
  const eqList = Array.isArray(customEquipment) && customEquipment.length > 0
    ? [...new Set(customEquipment)]
    : presetEquipmentForLocation(location)
  const targetId = s.activeEquipId || 'loc_default'
  const profiles = Array.isArray(s.equipProfiles) ? [...s.equipProfiles] : []
  const idx = profiles.findIndex(p => p.id === targetId)
  const nextProfile = {
    id: targetId,
    name: locationProfileName(location),
    equipment: eqList,
    accV: 1,
    configured: true,
    location: location || 'commercial_gym',
  }
  if (idx >= 0) {
    profiles[idx] = { ...profiles[idx], ...nextProfile }
  } else {
    profiles.unshift(nextProfile)
  }
  s.equipProfiles = profiles
  s.activeEquipId = targetId
  s.equipFilterOn = true
}
