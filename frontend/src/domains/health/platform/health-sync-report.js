import { readProviderAggregates, readProviderVitals } from './health-provider.js'

const METRICS = [
  ['steps', 'گام‌شمار', 'Steps', 'STEPS', 'aggs', 'steps'],
  ['distanceMeters', 'مسافت', 'Distance', 'DISTANCE', 'aggs', 'distanceMeters'],
  ['activeCalories', 'کالری فعال', 'Active calories', 'ACTIVE_CALORIES_BURNED', 'aggs', 'activeCalories'],
  ['totalCalories', 'کل کالری مصرف‌شده', 'Total calories', 'TOTAL_CALORIES_BURNED', 'aggs', 'totalCalories'],
  ['sleep', 'خواب', 'Sleep', 'SLEEP', 'vit', 'end'],
  ['heartRate', 'ضربان قلب', 'Heart rate', 'HEART_RATE', 'vit', 'bpm'],
  ['restingHeartRate', 'نبض استراحت', 'Resting heart rate', 'RESTING_HEART_RATE', 'vit', 'bpm'],
  ['hrv', 'تغییرپذیری ضربان قلب', 'HRV', 'HEART_RATE_VARIABILITY', 'vit', 'rmssd'],
  ['oxygenSaturation', 'اکسیژن خون', 'Blood oxygen', 'OXYGEN_SATURATION', 'vit', 'percentage'],
  ['skinTemperature', 'تغییر دمای پوست', 'Skin temperature change', 'SKIN_TEMPERATURE', 'vit', 'delta'],
  ['bloodPressure', 'فشار خون', 'Blood pressure', 'BLOOD_PRESSURE', 'vit', 'systolic'],
  ['weight', 'وزن', 'Weight', 'WEIGHT', 'vit', 'kg'],
  ['bodyFat', 'چربی بدن', 'Body fat', 'BODY_FAT', 'vit', 'percentage'],
  ['boneMass', 'تودهٔ استخوان', 'Bone mass', 'BONE_MASS', 'vit', 'kg'],
  ['leanBodyMass', 'تودهٔ بدون چربی', 'Lean body mass', 'LEAN_BODY_MASS', 'vit', 'kg'],
  ['respiratoryRate', 'نرخ تنفس', 'Respiratory rate', 'RESPIRATORY_RATE', 'vit', 'rate'],
  ['vo2Max', 'حداکثر اکسیژن مصرفی', 'VO₂ max', 'VO2_MAX', 'vit', 'vo2'],
]
const EXTENDED_FIELDS = ['oxygenSaturation', 'skinTemperature', 'hrv', 'restingHeartRate']

export function summarizeHealthSync(status, sources) {
  return METRICS.map(([key, fa, en, permission, sourceKey, valueKey]) => {
    const source = sources[sourceKey]
    const history = EXTENDED_FIELDS.includes(key) ? sources.history : null
    const hasData = sourceKey === 'aggs'
      ? Number.isFinite(source?.[valueKey])
      : [source, history].some(payload => payload?.[key]?.some(record =>
        (Number.isFinite(record[valueKey]) || (key === 'hrv' && Number.isFinite(record.sdnn))
          || (key === 'skinTemperature' && Number.isFinite(record.celsius))) && (key !== 'oxygenSaturation' || (record[valueKey] > 0 && record[valueKey] <= 100))))
    const noPermission = Array.isArray(status.grantedPermissions)
      && !status.grantedPermissions.includes('android.permission.health.READ_' + permission)
    const checks = EXTENDED_FIELDS.includes(key) ? [source, history] : [source]
    let result = 'empty'
    if (hasData) result = 'received'
    else if (key === 'skinTemperature' && status.skinTemperatureSupported === false) result = 'unsupported'
    else if (noPermission) result = 'permission'
    else if (checks.some(payload => !payload || payload.readErrors?.includes(key))) result = 'failed'
    else if (!Array.isArray(status.grantedPermissions) || checks.some(payload => !Array.isArray(payload.readErrors))) result = 'unknown'
    return { key, fa, en, result }
  })
}

export async function readHealthSyncSnapshot(status) {
  const endTime = Date.now()
  const [aggs, vit, history] = await Promise.all([
    readProviderAggregates({ endTime, strict: true }).catch(() => null),
    readProviderVitals({ endTime, strict: true }).catch(() => null),
    readProviderVitals({ startTime: endTime - 29 * 86400000, endTime, fields: EXTENDED_FIELDS, strict: true }).catch(() => null),
  ])
  return {
    aggs,
    vit: vit || history ? { ...vit, ...Object.fromEntries(
      EXTENDED_FIELDS.filter(field => history?.[field]?.length).map(field => [field, history[field]])
    ) } : null,
    report: { timestamp: endTime, metrics: summarizeHealthSync(status, { aggs, vit, history }) },
  }
}
