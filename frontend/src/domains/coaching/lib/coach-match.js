// Picks the one coach worth putting in front of this user, using only what the profile already
// knows: the stated goal, injuries, gender-specific programming, the sports they practise and
// their level. It is a suggestion, not a filter — the full catalogue still sits below it.
import { t } from '@shared/lib/i18n/i18n-core.js'
import { FITNESS_GOALS } from '@shared/lib/profile/profile-model.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const GOAL_RULES = {
  hypertrophy: { categories: ['bodybuilding', 'crossfit'], words: ['هایپرتروفی', 'حجم', 'عضله', 'فیزیک'] },
  fat_loss: { categories: ['crossfit', 'bodybuilding'], words: ['چربی', 'کات', 'هوازی'] },
  strength: { categories: ['crossfit', 'bodybuilding'], words: ['قدرت', 'پاور', 'کراس‌فیت', 'رکورد'] },
  fitness: { categories: ['crossfit', 'corrective'], words: ['تناسب', 'فانکشنال', 'استقامت'] },
  recovery: { categories: ['corrective'], words: ['ریکاوری', 'اصلاحی', 'پیلاتس', 'خواب'] },
}

const GOAL_LABELS = new Map(FITNESS_GOALS.map(g => [g.id, { fa: g.labelFa, en: g.labelEn }]))

const ZONE_LABELS = {
  knee: { fa: 'زانو', en: 'knee' },
  lower_back: { fa: 'کمر', en: 'lower back' },
  lowerback: { fa: 'کمر', en: 'lower back' },
  shoulder: { fa: 'شانه', en: 'shoulder' },
  wrist: { fa: 'مچ', en: 'wrist' },
  elbow: { fa: 'آرنج', en: 'elbow' },
  neck: { fa: 'گردن', en: 'neck' },
  ankle: { fa: 'مچ پا', en: 'ankle' },
  hip: { fa: 'لگن', en: 'hip' },
  spine: { fa: 'ستون فقرات', en: 'spine' },
  heart: { fa: 'قلب و فشار خون', en: 'heart' },
}

function freeSeats(coach) {
  const capacity = Number(coach.maxCapacity) || 0
  const active = Number(coach.activeTrainees) || 0
  return capacity - active
}

function coachText(coach) {
  return [coach.specialty, coach.bio, ...(coach.services || [])].filter(Boolean).join(' ')
}

export function suggestCoach(coaches, profile, { isFa = true } = {}) {
  const pool = (coaches || []).filter(c => {
    const capacity = Number(c.maxCapacity) || 0
    const active = Number(c.activeTrainees) || 0
    return !(capacity > 0 && active >= capacity)
  })
  if (!pool.length) return null

  const goals = [...new Set([profile?.goal, ...(profile?.goals || [])].filter(Boolean))]
  const injuries = [...new Set([...(profile?.injuries || []), ...(profile?.injuryZones || [])]
    .filter(key => key && key !== 'none'))]
  const sports = (profile?.sports || []).filter(Boolean)
  const female = profile?.gender === 'female'
  const level = profile?.trainingLevel || ''
  const personalized = Boolean(goals.length || injuries.length || sports.length || female || level)

  const scored = pool.map(coach => {
    const text = coachText(coach)
    const reasons = []
    let score = 0

    const primaryGoal = goals[0]
    if (primaryGoal) {
      const rule = GOAL_RULES[primaryGoal]
      if (rule) {
        const byCategory = rule.categories.includes(coach.category)
        const byWord = rule.words.some(word => text.includes(word))
        if (byCategory || byWord) {
          score += 3 + (byWord ? 1 : 0)
          const label = GOAL_LABELS.get(primaryGoal)
          if (label) {
            reasons.push(isFa ? `هم‌راستا با هدف «${label.fa}»` : `Aligned with your goal: ${label.en}`)
          }
        }
      }
    }

    if (injuries.length) {
      if (coach.category === 'corrective') {
        score += 4
        const zone = ZONE_LABELS[injuries[0]]
        reasons.push(isFa
          ? (zone ? `تمرین اصلاحی برای محدودیت ${zone.fa}` : 'تخصص حرکات اصلاحی و توان‌بخشی')
          : (zone ? `Corrective work for your ${zone.en}` : 'Corrective and rehab specialist'))
      } else {
        score -= 1
      }
    }

    if (female && /بانوان|پیلاتس|اصلاحی/.test(text)) {
      score += 2
      reasons.push(t("Women-focused programming"))
    }

    const sport = sports.find(s => text.includes(s))
    if (sport) {
      score += 1.5
      reasons.push(isFa ? `سابقه در «${sport}»` : `Background in ${sport}`)
    }

    const experience = Number(coach.experienceYears) || 0
    if (level === 'advanced' && experience >= 6) {
      score += 1.5
      reasons.push(isFa
        ? `${toPersianDigits(experience)} سال تجربه برای سطح پیشرفته`
        : `${experience} years of experience at an advanced level`)
    }

    const capacity = Number(coach.maxCapacity) || 0
    const active = Number(coach.activeTrainees) || 0
    const freeSeats = capacity - active
    if (capacity > 0 && freeSeats >= 3) {
      score += 1
      reasons.push(isFa
        ? `${toPersianDigits(freeSeats)} جای خالی برای پذیرش`
        : `${freeSeats} spots open`)
    }

    return { coach, score, reasons }
  })

  const featuredCoach = pool.find(c => c.featured === true)
  if (featuredCoach) {
    return {
      coach: featuredCoach,
      personalized: false,
      featured: true,
      matchPct: null,
      reasons: isFa
        ? ['پیشنهاد ویژه تیم بیوپاد']
        : ['Featured pick by the BioPad team'],
    }
  }

  scored.sort((a, b) =>
    b.score - a.score ||
    freeSeats(b.coach) - freeSeats(a.coach) ||
    (Number(b.coach.experienceYears) || 0) - (Number(a.coach.experienceYears) || 0) ||
    String(a.coach.id || '').localeCompare(String(b.coach.id || ''))
  )
  const best = scored[0]

  if (!best.reasons.length) {
    best.reasons = isFa
      ? ['ظرفیت باز برای شاگرد جدید', 'تخصص هم‌راستا با هدف شما']
      : ['Open capacity for a new trainee', 'Specialty aligned with your goal']
  }

  return {
    coach: best.coach,
    personalized,
    featured: false,
    matchPct: personalized ? Math.min(98, Math.round(58 + best.score * 2.4)) : null,
    reasons: best.reasons.slice(0, 3),
  }
}
