import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  FITNESS_GOALS,
  OCCUPATION_OPTIONS,
  CHALLENGE_OPTIONS,
  EXPERIENCE_YEARS_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  DIETARY_STYLE_OPTIONS,
  WORKOUT_LOCATION_OPTIONS,
  ACCESSIBLE_EQUIPMENT_OPTIONS,
  GYM_MACHINES_OPTIONS,
  INJURY_BODY_CARDS,
  SUPPLEMENT_OPTIONS,
  FOCUS_MUSCLE_OPTIONS,
  calculateBMI,
} from '@shared/lib/profile/profile-model.js'

export const POPULAR_SPORTS = [
  'بدنسازی',
  'فیتنس',
  'کراس‌فیت',
  'کالیستنیکس',
  'پاورلیفتینگ',
  'تی‌آر‌ایکس',
  'دویدن',
  'شنا',
  'بوکس',
  'یوگا',
  'پیلاتس',
  'دوچرخه‌سواری',
]

export function getStepSummary(index, p = {}, isFa = true) {
  switch (index) {
    case 0: { // شغل و سبک زندگی
      const occId = p.occupation || (Array.isArray(p.occupations) ? p.occupations[0] : '')
      const occMatch = OCCUPATION_OPTIONS.find(o => o.id === occId)
      const occText = occMatch ? (isFa ? occMatch.labelFa : occMatch.id) : (p.specialty || (isFa ? 'ثبت نشده' : 'Not set'))
      const actId = p.dailyActivityIntensity || p.dailyActivityLevel || ''
      const actMatch = DAILY_ACTIVITY_INTENSITY_OPTIONS.find(a => a.id === actId)
      const actText = actMatch ? (isFa ? actMatch.labelFa : actMatch.id) : ''
      return actText ? `${occText} · ${actText}` : occText
    }
    case 1: { // هویت و مشخصات
      const name = p.fullName || (isFa ? 'نام نامشخص' : 'Unnamed')
      const genderText = p.gender === 'female' ? (isFa ? 'خانم' : 'Female') : (isFa ? 'آقا' : 'Male')
      const bDate = p.birthDate ? toPersianDigits(p.birthDate) : ''
      return bDate ? `${name} (${genderText}) · ${bDate}` : `${name} (${genderText})`
    }
    case 2: { // بزرگ‌ترین چالش
      const cId = p.biggestChallenge || (Array.isArray(p.biggestChallenges) ? p.biggestChallenges[0] : '')
      const match = CHALLENGE_OPTIONS.find(c => c.id === cId)
      return match ? (isFa ? match.labelFa : match.id) : (isFa ? 'ثبت نشده' : 'Not set')
    }
    case 3: { // سابقه تمرین
      const expRange = p.trainingExperienceRange
      const match = EXPERIENCE_YEARS_OPTIONS.find(e => e.id === expRange)
      if (match) return isFa ? `${match.labelFa} (${match.levelFa})` : match.id
      if (p.experienceYears != null) return isFa ? `${toPersianDigits(p.experienceYears)} سال سابقه` : `${p.experienceYears}y experience`
      return isFa ? 'ثبت نشده' : 'Not set'
    }
    case 4: { // هدف ورزشی
      const goalId = p.goal || (Array.isArray(p.goals) ? p.goals[0] : '')
      const match = FITNESS_GOALS.find(g => g.id === goalId)
      return match ? (isFa ? match.labelFa : match.labelEn) : (isFa ? 'انتخاب نشده' : 'Not set')
    }
    case 5: { // قد
      return p.heightCm ? (isFa ? `${toPersianDigits(p.heightCm)} سانتی‌متر` : `${p.heightCm} cm`) : (isFa ? 'ثبت نشده' : 'Not set')
    }
    case 6: { // وزن، هدف وزنی و BMI
      if (!p.weightKg) return isFa ? 'ثبت نشده' : 'Not set'
      const bmi = calculateBMI(p.heightCm, p.weightKg)
      const target = p.targetWeightKg ? (isFa ? ` · هدف: ${toPersianDigits(p.targetWeightKg)}kg` : ` · Target: ${p.targetWeightKg}kg`) : ''
      return isFa ? `${toPersianDigits(p.weightKg)} kg (BMI: ${toPersianDigits(bmi.bmi)})${target}` : `${p.weightKg} kg (BMI: ${bmi.bmi})${target}`
    }
    case 7: { // ابعاد بدن
      const m = p.bodyMeasurements || {}
      const keys = Object.keys(m).filter(k => m[k] && Number(m[k]) > 0)
      if (!keys.length) return isFa ? 'ثبت نشده' : 'Not set'
      return isFa ? `${toPersianDigits(keys.length)} بخش ثبت شده` : `${keys.length} parts recorded`
    }
    case 8: { // خواب و ریکاوری
      if (p.wakeTime && p.sleepTime) {
        return isFa ? `بیداری: ${toPersianDigits(p.wakeTime)} · خواب: ${toPersianDigits(p.sleepTime)}` : `Wake: ${p.wakeTime} · Sleep: ${p.sleepTime}`
      }
      return isFa ? 'ساعات خواب ثبت نشده' : 'Not set'
    }
    case 9: { // سبک تغذیه
      const match = DIETARY_STYLE_OPTIONS.find(d => d.id === p.dietaryStyle)
      return match ? (isFa ? match.labelFa : match.id) : (isFa ? 'بدون رژیم خاص' : 'Standard')
    }
    case 10: { // محل تمرین
      const match = WORKOUT_LOCATION_OPTIONS.find(w => w.id === (p.workoutLocation || p.workoutEnvironment))
      return match ? (isFa ? match.labelFa : match.id) : (isFa ? 'انتخاب نشده' : 'Not set')
    }
    case 11: { // تجهیزات و دستگاه‌ها
      const count = (p.preferredMachines?.length || 0) + (p.accessibleEquipment?.length || 0)
      return count > 0 ? (isFa ? `${toPersianDigits(count)} تجهیز ثبت شده` : `${count} equipment set`) : (isFa ? 'تجهیزات پایه' : 'Standard')
    }
    case 12: { // روزهای تمرین
      return p.workoutDaysPerWeek ? (isFa ? `${toPersianDigits(p.workoutDaysPerWeek)} روز در هفته` : `${p.workoutDaysPerWeek} days/wk`) : (isFa ? 'تعیین نشده' : 'Not set')
    }
    case 13: { // مدت جلسه
      const dur = p.sessionDurationMinutes || p.sessionDuration
      return dur ? (isFa ? `${toPersianDigits(dur)} دقیقه` : `${dur} min`) : (isFa ? '۶۰ دقیقه' : '60 min')
    }
    case 14: { // عضلات تمرکز
      if (Array.isArray(p.focusMuscles) && p.focusMuscles.length) {
        const names = p.focusMuscles.slice(0, 3).map(id => {
          const m = FOCUS_MUSCLE_OPTIONS.find(f => f.id === id)
          return m ? m.label : id
        })
        const more = p.focusMuscles.length > 3 ? (isFa ? ` +${toPersianDigits(p.focusMuscles.length - 3)}` : ` +${p.focusMuscles.length - 3}`) : ''
        return names.join('، ') + more
      }
      return isFa ? 'انتخاب نشده' : 'Not set'
    }
    case 15: { // آسیب‌دیدگی
      if (p.hasInjuries) {
        const zones = p.injuryZones || []
        return zones.length ? (isFa ? `${toPersianDigits(zones.length)} ناحیه محدودیت` : `${zones.length} zones recorded`) : (isFa ? 'دارای سابقه آسیب' : 'Injuries noted')
      }
      return isFa ? 'بدون آسیب و محدودیت (سالم)' : 'No injuries (healthy)'
    }
    case 16: { // مکمل‌ها
      if (Array.isArray(p.supplements) && p.supplements.length) {
        if (p.supplements.includes('none')) return isFa ? 'بدون مصرف مکمل (طبیعی)' : 'No supplements'
        const names = p.supplements.slice(0, 3).map(id => {
          const s = SUPPLEMENT_OPTIONS.find(o => o.id === id)
          return s ? (isFa ? s.labelFa : s.labelEn) : id
        })
        const more = p.supplements.length > 3 ? (isFa ? ` +${toPersianDigits(p.supplements.length - 3)}` : ` +${p.supplements.length - 3}`) : ''
        return names.join('، ') + more
      }
      return isFa ? 'ثبت نشده' : 'Not set'
    }
    default:
      return isFa ? 'مشاهده و ویرایش' : 'View & edit'
  }
}
