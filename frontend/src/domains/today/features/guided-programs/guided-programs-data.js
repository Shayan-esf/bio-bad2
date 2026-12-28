/**
 * Pure catalog definitions for non-gym guided programs:
 * 1. "home-stretch": Stretching & no-equipment home workouts
 * 2. "pain-relief": Targeted pain-relief & mobility routines
 *
 * Each program exposes an `exercises` array ready to be populated later
 * with BioPad catalogue movements without changing the view contract.
 */

import { LOWER_BACK_ROUTINE } from './lower-back-routine.js'
import { PAIN_RELIEF_ROUTINES } from './pain-relief-routines.js'
import { HOME_ROUTINES } from './home-routines.js'

export const GUIDED_PROGRAM_COLLECTIONS = {
  'home-stretch': {
    id: 'home-stretch',
    route: '/home-programs',
    titleFa: 'کششی و تمرین در خانه',
    titleEn: 'Stretching & Home Workouts',
    subtitleFa: 'برنامه‌های بدون وسیله برای خانه و غیرباشگاه',
    subtitleEn: 'No-equipment routines for home & anywhere',
    headerIcon: 'stretch',
    headerTone: 'indigo',
    programs: [
      {
        id: 'hs-back-stretch-12',
        title: 'کشش کمر ۱۲ دقیقه‌ای',
        description: 'باز کردن مهره‌های کمری، کاهش خشکی بدن و افزایش دامنه حرکتی بدون نیاز به وسیله.',
        minutes: 12,
        exerciseCount: 21,
        section: null,
        isHero: true,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'همه سطوح',
        targetArea: 'کمر و ستون فقرات',
        visualVariant: 'back-stretch',
        exercises: [],
      },
      {
        id: 'hs-upper-body-stretch',
        title: 'کشش بالاتنه',
        description: 'کشش هدفمند قفسه سینه، شانه‌ها، بازوها و پشت برای انعطاف بیشتر بالاتنه.',
        minutes: 8,
        exerciseCount: 16,
        section: 'بالاتنه',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'مقدماتی',
        targetArea: 'بالاتنه و شانه',
        visualVariant: 'upper-stretch',
        exercises: [],
      },
      {
        id: 'hs-upper-home-strength',
        title: 'تمرین بالاتنه در خانه',
        description: 'تقویت سینه، شانه و پشت بازو فقط با وزن بدن؛ مناسب فضای کوچک خانه.',
        minutes: 15,
        exerciseCount: 14,
        section: 'بالاتنه',
        isHero: false,
        hasCrown: true,
        ctaLabel: 'بزن بریم!',
        equipment: 'بدون وسیله',
        level: 'متوسط',
        targetArea: 'بالاتنه',
        visualVariant: 'home-strength',
        exercises: [],
      },
      {
        id: 'hs-fullbody-morning',
        title: 'کشش صبحگاهی و بیدارباش',
        description: 'فعال‌سازی آرام مفاصل و افزایش خون‌رسانی بدن در شروع روز.',
        minutes: 7,
        exerciseCount: 12,
        section: 'کل بدن و انعطاف',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'همه سطوح',
        targetArea: 'کل بدن',
        visualVariant: 'morning-flow',
        exercises: [],
      },
      {
        id: 'hs-fullbody-cardio',
        title: 'چربی‌سوزی کل بدن در خانه',
        description: 'روتین پرانرژی با وزن بدن بدون پرش‌های سنگین و بدون نیاز به تجهیزات.',
        minutes: 18,
        exerciseCount: 16,
        section: 'کل بدن و انعطاف',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'متوسط',
        targetArea: 'کل بدن',
        visualVariant: 'cardio-home',
        exercises: [],
      },
      {
        id: 'hs-lower-hip-stretch',
        title: 'کشش پا و لگن',
        description: 'آزادسازی همسترینگ، چهارسر و مفصل لگن پس از پیاده‌روی یا نشستن طولانی.',
        minutes: 10,
        exerciseCount: 15,
        section: 'پایین‌تنه',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'همه سطوح',
        targetArea: 'پا و لگن',
        visualVariant: 'lower-stretch',
        exercises: [],
      },
      {
        id: 'hs-night-relax',
        title: 'کشش آرام‌بخش پیش از خواب',
        description: 'کاهش تنش عضلانی و آماده‌سازی بدن برای خواب عمیق‌تر.',
        minutes: 9,
        exerciseCount: 12,
        section: 'بیشتر',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'مقدماتی',
        targetArea: 'کل بدن',
        visualVariant: 'night-calm',
        exercises: [],
      },
      {"id": "hs-core-stability", "title": "تمرین شکم و مرکز بدن", "description": "تمرین شکم و مرکز بدن", "minutes": 12, "exerciseCount": 10, "section": "کل بدن و انعطاف", "isHero": false, "hasCrown": false, "ctaLabel": null, "equipment": "بدون وسیله", "level": "مبتدی", "targetArea": "شکم و مرکز بدن", "visualVariant": "home-strength", "exercises": []},
      {"id": "hs-standing-mobility", "title": "کشش ایستاده در محل کار", "description": "کشش ایستاده در محل کار", "minutes": 6, "exerciseCount": 8, "section": "بالاتنه", "isHero": false, "hasCrown": false, "ctaLabel": null, "equipment": "بدون وسیله", "level": "مبتدی", "targetArea": "کل بدن", "visualVariant": "upper-stretch", "exercises": []},
      {"id": "hs-quiet-cardio", "title": "هوازی بدون پرش", "description": "هوازی بدون پرش", "minutes": 15, "exerciseCount": 12, "section": "کل بدن و انعطاف", "isHero": false, "hasCrown": false, "ctaLabel": null, "equipment": "بدون وسیله", "level": "مبتدی", "targetArea": "کل بدن", "visualVariant": "cardio-home", "exercises": []},
      {"id": "hs-lower-strength", "title": "تقویت پا و باسن", "description": "تقویت پا و باسن", "minutes": 16, "exerciseCount": 12, "section": "پایین‌تنه", "isHero": false, "hasCrown": false, "ctaLabel": null, "equipment": "بدون وسیله", "level": "مبتدی", "targetArea": "پا و باسن", "visualVariant": "lower-stretch", "exercises": []},
      {"id": "hs-post-workout", "title": "سردکردن پس از تمرین", "description": "سردکردن پس از تمرین", "minutes": 8, "exerciseCount": 10, "section": "بیشتر", "isHero": false, "hasCrown": false, "ctaLabel": null, "equipment": "بدون وسیله", "level": "مبتدی", "targetArea": "کل بدن", "visualVariant": "night-calm", "exercises": []},
    ].map(program => ({ ...program, ...HOME_ROUTINES[program.id] })),
  },

  'pain-relief': {
    id: 'pain-relief',
    route: '/pain-relief',
    titleFa: 'تسکین درد',
    titleEn: 'Pain Relief',
    subtitleFa: 'حرکات ملایم برای کاهش درد',
    subtitleEn: 'Gentle relief & corrective mobility routines',
    headerIcon: 'heart',
    headerTone: 'rose',
    programs: [
      {
        id: 'pr-lower-back-12',
        title: 'کشش کمر ۱۲ دقیقه‌ای',
        description: 'کاهش فشار روی مهره‌های کمری و آزادسازی گرفتگی پایین کمر با حرکات ایمن.',
        minutes: 12,
        exerciseCount: LOWER_BACK_ROUTINE.exercises.length,
        section: null,
        isHero: true,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'ملایم',
        targetArea: 'پایین کمر',
        visualVariant: 'back-relief',
        ...LOWER_BACK_ROUTINE,
      },
      {
        id: 'pr-shoulder-stiffness',
        title: 'رفع گرفتگی شانه',
        description: 'گرفتگی شانه را سریع‌تر کاهش دهید و از سفتی عضلات پیشگیری کنید.',
        minutes: 10,
        exerciseCount: 15,
        section: 'بالاتنه',
        isHero: false,
        hasCrown: true,
        ctaLabel: 'بزن بریم!',
        equipment: 'بدون وسیله',
        level: 'ملایم',
        targetArea: 'شانه و کتف',
        visualVariant: 'shoulder-relief',
        ...PAIN_RELIEF_ROUTINES['pr-shoulder-stiffness'],
      },
      {
        id: 'pr-neck-desk',
        title: 'تسکین درد گردن و کول',
        description: 'رهاسازی تنش گردن و سرشانه ناشی از کار با گوشی و پشت میز نشینی.',
        minutes: 8,
        exerciseCount: 14,
        section: 'بالاتنه',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'ملایم',
        targetArea: 'گردن و کول',
        visualVariant: 'neck-relief',
        ...PAIN_RELIEF_ROUTINES['pr-neck-desk'],
      },
      {
        id: 'pr-sciatica-hip',
        title: 'تسکین سیاتیک و لگن',
        description: 'حرکات کنترل‌شده برای کاهش فشار عصب سیاتیک و شل کردن عضله پیریفورمیس.',
        minutes: 11,
        exerciseCount: 16,
        section: 'کمر و لگن',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'ملایم',
        targetArea: 'لگن و کمر',
        visualVariant: 'hip-relief',
        ...PAIN_RELIEF_ROUTINES['pr-sciatica-hip'],
      },
      {
        id: 'pr-knee-care',
        title: 'مراقبت و آرام‌سازی زانو',
        description: 'کشش و فعال‌سازی ملایم عضلات اطراف زانو برای کاهش فشار مفصلی.',
        minutes: 9,
        exerciseCount: 13,
        section: 'مفاصل و بیشتر',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'ملایم',
        targetArea: 'زانو و ران',
        visualVariant: 'knee-relief',
        ...PAIN_RELIEF_ROUTINES['pr-knee-care'],
      },
      {
        id: 'pr-wrist-forearm',
        title: 'رفع خستگی مچ و ساعد',
        description: 'حرکات تسکین‌دهنده برای مچ دست و ساعد پس از کار طولانی با کیبورد و موس.',
        minutes: 6,
        exerciseCount: 10,
        section: 'مفاصل و بیشتر',
        isHero: false,
        hasCrown: false,
        ctaLabel: null,
        equipment: 'بدون وسیله',
        level: 'ملایم',
        targetArea: 'مچ و ساعد',
        visualVariant: 'wrist-relief',
        ...PAIN_RELIEF_ROUTINES['pr-wrist-forearm'],
      },
    ],
  },
}

export function getGuidedProgramCollection(collectionId) {
  return GUIDED_PROGRAM_COLLECTIONS[collectionId] || GUIDED_PROGRAM_COLLECTIONS['home-stretch']
}

/**
 * Splits a collection's programs into optional top hero items (`section == null`)
 * and ordered named section groups preserving first-seen section order.
 */
export function groupGuidedPrograms(programs = []) {
  const hero = []
  const groupMap = new Map()
  const painGroups = {
    'pr-lower-back-12': ['کمر و ستون فقرات', 'کشش‌های آرام برای کاهش خشکی و گرفتگی کمر و بازیابی راحت‌تر دامنهٔ حرکت.'],
    'pr-shoulder-stiffness': ['گردن و شانه', 'حرکات ملایم برای رهاسازی تنش و بهتر شدن حرکت گردن و شانه.'],
    'pr-neck-desk': ['گردن و شانه', 'حرکات ملایم برای رهاسازی تنش و بهتر شدن حرکت گردن و شانه.'],
    'pr-sciatica-hip': ['لگن و انتشار درد پا', 'کشش کنترل‌شده برای تحرک لگن؛ در دامنه‌ای بمانید که درد را بیشتر نکند.'],
    'pr-knee-care': ['زانو و مچ پا', 'حرکات سبک برای حفظ انعطاف و تحرک پایین‌تنه در دامنهٔ راحت.'],
    'pr-wrist-forearm': ['مچ دست و ساعد', 'کشش‌های کوتاه برای کاهش خشکی ناشی از کارهای تکراری دست.'],
  }

  for (const program of programs) {
    const painGroup = painGroups[program.id]
    if (painGroup) {
      const [title, description] = painGroup
      if (!groupMap.has(title)) groupMap.set(title, { description, items: [] })
      groupMap.get(title).items.push(program)
      continue
    }
      if (!program.section) {
      hero.push(program)
      continue
    }
    if (!groupMap.has(program.section)) {
      groupMap.set(program.section, [])
    }
    groupMap.get(program.section).push(program)
  }

  const sections = Array.from(groupMap.entries()).map(([title, group]) => ({
    title,
    description: group.items ? group.description : '',
    items: group.items || group,
  }))

  return { hero, sections }
}
