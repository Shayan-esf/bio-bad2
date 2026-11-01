import { useState } from 'react'

import { getPersianDate } from '@shared/lib/i18n/persian-date.js'

import { readHealthProfile, readWorkoutHistory, requestHealthPermissions } from '../../../health/platform/health-provider.js'

export function useHealthImport({ isFa, toast, setGender, setBirthDate, setHeightCm, setWeightKg, setTrainingExperience, setWorkoutDays }) {
  const [healthImporting, setHealthImporting] = useState(false)

  const handleImportAppleHealth = async () => {
    setHealthImporting(true)
    try {
      await requestHealthPermissions()
      const data = await readHealthProfile()
      if (!data) {
        toast?.(isFa ? 'اطلاعاتی از Apple Health دریافت نشد یا دسترسی غیرفعال است.' : 'No data received from Apple Health or permission not granted.')
        return
      }
      const importedFields = []
      if (data.biologicalSex === 'male' || data.biologicalSex === 'female') {
        setGender(data.biologicalSex)
        importedFields.push(isFa ? 'جنسیت' : 'gender')
      }
      if (data.birthDate) {
        try {
          const pd = getPersianDate(data.birthDate)
          if (pd?.year && pd?.month && pd?.day) {
            setBirthDate(`${pd.year}/${String(pd.month).padStart(2, '0')}/${String(pd.day).padStart(2, '0')}`)
            importedFields.push(isFa ? 'تاریخ تولد' : 'birth date')
          }
        } catch {}
      }
      if (data.heightCm && Number(data.heightCm) > 0) {
        setHeightCm(Math.round(Number(data.heightCm)))
        importedFields.push(isFa ? 'قد' : 'height')
      }
      if (data.weightKg && Number(data.weightKg) > 0) {
        setWeightKg(Math.round(Number(data.weightKg) * 10) / 10)
        importedFields.push(isFa ? 'وزن' : 'weight')
      }

      // Read past workout history to infer experience years & weekly frequency
      const history = await readWorkoutHistory().catch(() => null)
      if (history) {
        if (history.experienceYearsRange) {
          setTrainingExperience(history.experienceYearsRange)
          importedFields.push(isFa ? 'سابقه ورزشی' : 'workout experience')
        }
        if (history.inferredWorkoutDaysPerWeek) {
          setWorkoutDays(history.inferredWorkoutDaysPerWeek)
          importedFields.push(isFa ? 'روزهای تمرین هفتگی' : 'weekly workout days')
        }
      }

      if (importedFields.length) {
        toast?.(isFa ? `اطلاعات (${importedFields.join('، ')}) با موفقیت از Apple Health فراخوانی شد.` : `Successfully imported (${importedFields.join(', ')}) from Apple Health.`)
      } else {
        toast?.(isFa ? 'داده‌ای در Apple Health ثبت نشده بود.' : 'No profile metrics found in Apple Health.')
      }
    } catch (e) {
      toast?.((isFa ? 'خطا در ارتباط با Apple Health: ' : 'Apple Health error: ') + (e?.message || ''))
    } finally {
      setHealthImporting(false)
    }
  }

  return { healthImporting, handleImportAppleHealth }
}
