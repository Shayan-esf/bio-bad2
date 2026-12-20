import { useState } from 'react'
import { getLang, RTL_LANGS, t } from '@shared/lib/i18n/i18n.js'
import { getPersianDate } from '@shared/lib/i18n/persian-date.js'

import { readHealthProfile, readWorkoutHistory, requestHealthPermissions } from '../../../health/platform/health-provider.js'

export function useHealthImport({ toast, setGender, setBirthDate, setHeightCm, setWeightKg, setTrainingExperience, setWorkoutDays }) {
  const [healthImporting, setHealthImporting] = useState(false)

  const handleImportAppleHealth = async () => {
    setHealthImporting(true)
    try {
      await requestHealthPermissions()
      const data = await readHealthProfile()
      if (!data) {
        toast?.(t('No data received from Apple Health or permission not granted.'))
        return
      }
      const importedFields = []
      if (data.biologicalSex === 'male' || data.biologicalSex === 'female') {
        setGender(data.biologicalSex)
        importedFields.push(t('gender'))
      }
      if (data.birthDate) {
        try {
          const pd = getPersianDate(data.birthDate)
          if (pd?.year && pd?.month && pd?.day) {
            setBirthDate(`${pd.year}/${String(pd.month).padStart(2, '0')}/${String(pd.day).padStart(2, '0')}`)
            importedFields.push(t('birth date'))
          }
        } catch {}
      }
      if (data.heightCm && Number(data.heightCm) > 0) {
        setHeightCm(Math.round(Number(data.heightCm)))
        importedFields.push(t('height'))
      }
      if (data.weightKg && Number(data.weightKg) > 0) {
        setWeightKg(Math.round(Number(data.weightKg) * 10) / 10)
        importedFields.push(t('weight'))
      }

      // Read past workout history to infer experience years & weekly frequency
      const history = await readWorkoutHistory().catch(() => null)
      if (history) {
        if (history.experienceYearsRange) {
          setTrainingExperience(history.experienceYearsRange)
          importedFields.push(t('workout experience'))
        }
        if (history.inferredWorkoutDaysPerWeek) {
          setWorkoutDays(history.inferredWorkoutDaysPerWeek)
          importedFields.push(t('weekly workout days'))
        }
      }

      if (importedFields.length) {
        const sep = RTL_LANGS.has(getLang()) ? '، ' : ', '
        toast?.(t('Successfully imported ({0}) from Apple Health.', importedFields.join(sep)))
      } else {
        toast?.(t('No profile metrics found in Apple Health.'))
      }
    } catch (e) {
      toast?.(t('Apple Health error: {0}', e?.message || ''))
    } finally {
      setHealthImporting(false)
    }
  }

  return { healthImporting, handleImportAppleHealth }
}
