import { EXIDX, CATALOGUE } from '../../exercises/lib/exercises.js'
import { parsePlan } from './plan-share.js'
import { uid } from '@shared/lib/i18n/format.js'
import { t } from '@shared/lib/i18n/i18n.js'
import { activeProfile, profileEquipment, eqAvailable } from '../../exercises/lib/equipment.js'

export const SPORTS_CONFIG = {
  bodybuilding: {
    id: 'bodybuilding',
    nameFa: 'بدنسازی و پرورش اندام',
    nameEn: 'Bodybuilding',
    tagFa: 'هایپرتروفی و حجم',
    descFa: 'تفکیک عضلات، ست‌ها و تکرارهای هایپرتروفی (۸ تا ۱۲ تکرار)، وزنه‌های پیشرونده و روتین‌های تفکیکی.',
    icon: 'dumbbell',
    samplePlan: {
      opengym_plan: 1,
      name: 'برنامه ۴ روزه هایپرتروفی بدنسازی',
      unit: 'kg',
      sport: 'bodybuilding',
      week: {
        '6': ['r-chest-biceps'],
        '0': ['r-back-triceps'],
        '2': ['r-legs-abs'],
        '3': ['r-shoulders']
      },
      routines: [
        {
          id: 'r-chest-biceps',
          name: 'روز ۱: سینه و جلو بازو',
          emoji: 'barbell',
          ex: [
            { id: '0025', name: 'پرس سینه با هالتر', sets: 4, reps: 10, weight: 60, restSec: 90, warmupSets: 2, note: 'کنترل فاز منفی (۲ ثانیه) و انفجاری در بالا آوردن' },
            { id: '0289', name: 'پرس بالا سینه دمبل', sets: 3, pyramid: [12, 10, 8], pyramidWeight: [20, 22, 24], restSec: 75 },
            { id: '0227', name: 'قفسه سینه دمبل', sets: 3, reps: 12, weight: 16, restSec: 60, lastToFailure: true },
            { id: '0031', name: 'جلو بازو هالتر ایستاده', sets: 3, reps: 10, weight: 25, restSec: 0, sg: 'A', sgName: 'سوپرست بازو', sgRest: 90 },
            { id: '0313', name: 'جلو بازو دمبل لاری', sets: 3, reps: 12, weight: 14, restSec: 90, sg: 'A', intensifier: { type: 'dropset', count: 1, pct: 20 } }
          ]
        },
        {
          id: 'r-back-triceps',
          name: 'روز ۲: زیربغل، پشت و پشت بازو',
          emoji: 'pullup',
          ex: [
            { id: '0027', name: 'زیربغل هالتر خم', sets: 4, reps: 10, weight: 55, restSec: 90, warmupSets: 2 },
            { id: '0150', name: 'زیربغل سیم‌کش دست باز', sets: 4, reps: 12, weight: 50, restSec: 75 },
            { id: '0293', name: 'زیربغل دمبل تک خم', sets: 3, reps: 12, weight: 22, restSec: 60 },
            { id: '0032', name: 'پشت بازو هالتر خوابیده', sets: 3, reps: 10, weight: 25, restSec: 60 },
            { id: '0860', name: 'پشت بازو سیم‌کش طناب', sets: 3, reps: 12, weight: 20, restSec: 60, intensifier: { type: 'dropset', count: 1, pct: 20 } }
          ]
        },
        {
          id: 'r-legs-abs',
          name: 'روز ۳: عضلات پا و شکم',
          emoji: 'legs',
          ex: [
            { id: '0043', name: 'اسکوات با هالتر', sets: 4, reps: 8, weight: 75, restSec: 120, warmupSets: 2 },
            { id: '0585', name: 'پرس پا دستگاه', sets: 3, reps: 12, weight: 120, restSec: 90 },
            { id: '0584', name: 'جلو پا دستگاه', sets: 3, reps: 12, weight: 45, restSec: 60 },
            { id: '0586', name: 'پشت پا دستگاه خوابیده', sets: 3, reps: 12, weight: 40, restSec: 60 },
            { id: '0001', name: 'کرانچ روی زمین', sets: 3, reps: 20, weight: 0, restSec: 45 },
            { id: '0463', name: 'پلنک ایستا روی ساعد', sets: 3, mode: 'time', sec: 45, weight: 0, restSec: 45 }
          ]
        },
        {
          id: 'r-shoulders',
          name: 'روز ۴: سرشانه و کول',
          emoji: 'dumbbell',
          ex: [
            { id: '0085', name: 'پرس سرشانه هالتر نظامی', sets: 4, reps: 8, weight: 40, restSec: 90, warmupSets: 1 },
            { id: '0334', name: 'نشر جانب دمبل', sets: 4, reps: 12, weight: 10, restSec: 60, lastToFailure: true },
            { id: '0310', name: 'نشر خم دمبل', sets: 3, reps: 12, weight: 10, restSec: 60 },
            { id: '0095', name: 'شراگ هالتر ایستاده', sets: 4, reps: 12, weight: 60, restSec: 60 }
          ]
        }
      ],
      customEx: []
    }
  },
  powerlifting: {
    id: 'powerlifting',
    nameFa: 'پاورلیفتینگ و قدرت',
    nameEn: 'Powerlifting',
    tagFa: 'قدرت ۳ گانه (SBD)',
    descFa: 'تمرکز روی اسکوات، پرس سینه و ددلیفت با تکرارهای سنگین (۱ تا ۵) و استراحت‌های طولانی.',
    icon: 'barbell',
    samplePlan: {
      opengym_plan: 1,
      name: 'برنامه ۳ روزه قدرت و پاورلیفتینگ',
      unit: 'kg',
      sport: 'powerlifting',
      week: {
        '6': ['r-squat-day'],
        '1': ['r-bench-day'],
        '3': ['r-deadlift-day']
      },
      routines: [
        {
          id: 'r-squat-day',
          name: 'روز ۱: اسکوات سنگین',
          emoji: 'legs',
          ex: [
            { id: '0043', name: 'اسکوات با هالتر', sets: 5, reps: 5, weight: 100, restSec: 180 },
            { id: '0585', name: 'پرس پا کمکی', sets: 3, reps: 8, weight: 160, restSec: 120 },
            { id: '0001', name: 'کرانچ و تقویت هسته بدن', sets: 3, reps: 15, weight: 0, restSec: 60 }
          ]
        },
        {
          id: 'r-bench-day',
          name: 'روز ۲: پرس سینه سنگین',
          emoji: 'barbell',
          ex: [
            { id: '0025', name: 'پرس سینه با هالتر', sets: 5, reps: 5, weight: 85, restSec: 180 },
            { id: '0289', name: 'پرس بالاسینه دمبل', sets: 3, reps: 8, weight: 26, restSec: 90 },
            { id: '0027', name: 'زیربغل هالتر خم بالانس سینه', sets: 4, reps: 8, weight: 65, restSec: 90 }
          ]
        },
        {
          id: 'r-deadlift-day',
          name: 'روز ۳: ددلیفت سنگین',
          emoji: 'plate',
          ex: [
            { id: '0032', name: 'ددلیفت کلاسیک با هالتر', sets: 5, reps: 3, weight: 120, restSec: 180 },
            { id: '0085', name: 'پرس سرشانه هالتر ایستاده', sets: 4, reps: 6, weight: 45, restSec: 120 }
          ]
        }
      ],
      customEx: []
    }
  },
  calisthenics: {
    id: 'calisthenics',
    nameFa: 'کالیستنیکس و وزن بدن',
    nameEn: 'Calisthenics',
    tagFa: 'استریت ورک‌اوت',
    descFa: 'بارفیکس، دیپ، شنا، حرکات مهارتی و تسلط بر وزن بدن بدون تجهیزات باشگاهی سنگین.',
    icon: 'figureStrength',
    samplePlan: {
      opengym_plan: 1,
      name: 'برنامه ۳ روزه کالیستنیکس وزن بدن',
      unit: 'kg',
      sport: 'calisthenics',
      week: {
        '6': ['r-cali-pull'],
        '1': ['r-cali-push'],
        '3': ['r-cali-legs']
      },
      routines: [
        {
          id: 'r-cali-pull',
          name: 'روز ۱ (کشش): بارفیکس و عضلات پشت',
          emoji: 'pullup',
          ex: [
            { id: '0652', name: 'بارفیکس دست باز (Pull-up)', sets: 4, reps: 8, weight: 0, restSec: 90 },
            { id: '0253', name: 'بارفیکس مچ برعکس (Chin-up)', sets: 3, reps: 8, weight: 0, restSec: 90 },
            { id: '0499', name: 'زیربغل استرالیایی (Inverted Row)', sets: 3, reps: 12, weight: 0, restSec: 60 }
          ]
        },
        {
          id: 'r-cali-push',
          name: 'روز ۲ (فشار): دیپ و شنا',
          emoji: 'figureStrength',
          ex: [
            { id: '0251', name: 'پارالل دیپ (Dips)', sets: 4, reps: 10, weight: 0, restSec: 90 },
            { id: '0662', name: 'شنا سوئدی استاندارد (Push-up)', sets: 4, reps: 15, weight: 0, restSec: 60 },
            { id: '0663', name: 'شنا الماسی (Diamond Push-up)', sets: 3, reps: 10, weight: 0, restSec: 60 },
            { id: '0655', name: 'شنا پایپ سرشانه (Pike Push-up)', sets: 3, reps: 8, weight: 0, restSec: 60 }
          ]
        },
        {
          id: 'r-cali-legs',
          name: 'روز ۳ (پا و شکم): میان‌تنه و استقامت',
          emoji: 'legs',
          ex: [
            { id: '3948', name: 'اسکوات با وزن بدن (Air Squat)', sets: 4, reps: 20, weight: 0, restSec: 60 },
            { id: '0543', name: 'لانج پیاده‌روی (Walking Lunge)', sets: 3, reps: 15, weight: 0, restSec: 60 },
            { id: '0011', name: 'بالا آوردن پا آویزان (Hanging Leg Raise)', sets: 3, reps: 10, weight: 0, restSec: 60 },
            { id: '0434', name: 'پلنک ایستا (Plank)', sets: 3, mode: 'time', sec: 45, weight: 0, restSec: 45 }
          ]
        }
      ],
      customEx: []
    }
  },
  crossfit: {
    id: 'crossfit',
    nameFa: 'کراس‌فیت و آمادگی جسمانی',
    nameEn: 'CrossFit',
    tagFa: 'فانکشنال و WOD',
    descFa: 'ترکیب حرکات اینتروال، وزنه‌برداری سرعتی، استقامت عضلانی و توان قلبی-عروقی.',
    icon: 'figureRun',
    samplePlan: {
      opengym_plan: 1,
      name: 'برنامه ۳ روزه کراس‌فیت و تاباتا',
      unit: 'kg',
      sport: 'crossfit',
      week: {
        '6': ['r-cross-1'],
        '1': ['r-cross-2'],
        '3': ['r-cross-3']
      },
      routines: [
        {
          id: 'r-cross-1',
          name: 'WOD اول: توان و پرش',
          emoji: 'flame',
          ex: [
            { id: '0043', name: 'تراستر هالتر (Thruster)', sets: 4, reps: 12, weight: 35, restSec: 60 },
            { id: '0662', name: 'شنا سوئدی سرعتی', sets: 4, reps: 15, weight: 0, restSec: 45 },
            { id: '0003', name: 'دوچرخه ایربایک یا برپی', sets: 3, reps: 15, weight: 0, restSec: 60 }
          ]
        },
        {
          id: 'r-cross-2',
          name: 'WOD دوم: استقامت پشت و کشش',
          emoji: 'pullup',
          ex: [
            { id: '0652', name: 'بارفیکس سرعتی (Kipping/Strict)', sets: 4, reps: 10, weight: 0, restSec: 60 },
            { id: '0032', name: 'ددلیفت پرسرعت', sets: 4, reps: 8, weight: 70, restSec: 75 },
            { id: '0011', name: 'پنجه به میله بارفیکس (Toes to Bar)', sets: 3, reps: 10, weight: 0, restSec: 45 }
          ]
        },
        {
          id: 'r-cross-3',
          name: 'WOD سوم: استقامت فول‌بادی',
          emoji: 'timer',
          ex: [
            { id: '3948', name: 'اسکوات جهشی با جعبه', sets: 4, reps: 15, weight: 0, restSec: 45 },
            { id: '0251', name: 'دیپ پارالل استقامتی', sets: 3, reps: 12, weight: 0, restSec: 60 }
          ]
        }
      ],
      customEx: []
    }
  },
  fitness: {
    id: 'fitness',
    nameFa: 'فیتنس عمومی و فرم‌دهی',
    nameEn: 'General Fitness',
    tagFa: 'فول‌بادی و سلامت',
    descFa: 'برنامه ۳ روزه متعادل برای تناسب اندام، چربی‌سوزی و حفظ سلامت عضلانی بدون آسیب.',
    icon: 'heart',
    samplePlan: {
      opengym_plan: 1,
      name: 'برنامه ۳ روزه فیتنس و تناسب اندام',
      unit: 'kg',
      sport: 'fitness',
      week: {
        '6': ['r-fit-a'],
        '1': ['r-fit-b'],
        '3': ['r-fit-c']
      },
      routines: [
        {
          id: 'r-fit-a',
          name: 'روز اول: بالاتنه و میان‌تنه',
          emoji: 'arm',
          ex: [
            { id: '0025', name: 'پرس سینه دمبل', sets: 3, reps: 12, weight: 14, restSec: 60 },
            { id: '0150', name: 'زیربغل سیم‌کش دست باز', sets: 3, reps: 12, weight: 35, restSec: 60 },
            { id: '0085', name: 'پرس سرشانه دمبل نشسته', sets: 3, reps: 12, weight: 10, restSec: 60 },
            { id: '0434', name: 'پلنک ایستا', sets: 3, mode: 'time', sec: 40, weight: 0, restSec: 45 }
          ]
        },
        {
          id: 'r-fit-b',
          name: 'روز دوم: پایین‌تنه و فرم‌دهی',
          emoji: 'legs',
          ex: [
            { id: '0043', name: 'گابلت اسکوات دمبل', sets: 3, reps: 12, weight: 16, restSec: 60 },
            { id: '0585', name: 'پرس پا دستگاه', sets: 3, reps: 12, weight: 80, restSec: 60 },
            { id: '0586', name: 'پشت پا دستگاه خوابیده', sets: 3, reps: 12, weight: 30, restSec: 60 },
            { id: '0543', name: 'لانج پیاده‌روی', sets: 3, reps: 12, weight: 8, restSec: 60 }
          ]
        },
        {
          id: 'r-fit-c',
          name: 'روز سوم: فول‌بادی و چربی‌سوزی',
          emoji: 'flame',
          ex: [
            { id: '0289', name: 'پرس بالاسینه دمبل', sets: 3, reps: 12, weight: 14, restSec: 60 },
            { id: '0293', name: 'زیربغل دمبل تک خم', sets: 3, reps: 12, weight: 12, restSec: 60 },
            { id: '0031', name: 'جلو بازو دمبل جفتی', sets: 3, reps: 12, weight: 9, restSec: 60 },
            { id: '0001', name: 'کرانچ شکم روی مت', sets: 3, reps: 15, weight: 0, restSec: 45 }
          ]
        }
      ],
      customEx: []
    }
  },
  mobility: {
    id: 'mobility',
    nameFa: 'تحرک‌پذیری و کشش (Mobility)',
    nameEn: 'Mobility & Stretching',
    tagFa: 'مفاصل و انعطاف',
    descFa: 'کشش‌های پویا و ایستا برای رفع گرفتگی، سلامت ستون فقرات و بهبود دامنه حرکتی مفاصل.',
    icon: 'stretch',
    samplePlan: {
      opengym_plan: 1,
      name: 'برنامه ۳ روزه موبیلیتی و انعطاف‌پذیری',
      unit: 'kg',
      sport: 'mobility',
      week: {
        '6': ['r-mob-spine'],
        '1': ['r-mob-hips'],
        '3': ['r-mob-shoulders']
      },
      routines: [
        {
          id: 'r-mob-spine',
          name: 'جلسه ۱: تحرک ستون فقرات و کمر',
          emoji: 'stretch',
          ex: [
            { id: '4365', name: 'کشش گربه گاو و یوگا', sets: 3, mode: 'time', sec: 45, weight: 0, restSec: 30 },
            { id: '1315', name: 'کشش آرام‌بخش کمر', sets: 3, mode: 'time', sec: 40, weight: 0, restSec: 30 },
            { id: '6121', name: 'پیچش ستون فقرات نشسته', sets: 3, mode: 'time', sec: 30, weight: 0, restSec: 30 }
          ]
        },
        {
          id: 'r-mob-hips',
          name: 'جلسه ۲: تحرک لگن و پاها',
          emoji: 'legs',
          ex: [
            { id: '6560', name: 'کشش ۹۰-۹۰ مفاصل لگن', sets: 3, mode: 'time', sec: 40, weight: 0, restSec: 30 },
            { id: '4512', name: 'کشش عضلات نزدیک‌کننده و کشاله', sets: 3, mode: 'time', sec: 45, weight: 0, restSec: 30 },
            { id: '3502', name: 'تاب دادن پا به جلو و عقب', sets: 3, reps: 15, weight: 0, restSec: 30 }
          ]
        },
        {
          id: 'r-mob-shoulders',
          name: 'جلسه ۳: تحرک شانه و سینه',
          emoji: 'arm',
          ex: [
            { id: '3905', name: 'چرخش دایره‌ای دست و مفصل شانه', sets: 3, reps: 15, weight: 0, restSec: 30 },
            { id: '1777', name: 'کشش سینه و دست بالای سر', sets: 3, mode: 'time', sec: 40, weight: 0, restSec: 30 },
            { id: '1980', name: 'کشش سرشانه ضربدری جلو سینه', sets: 3, mode: 'time', sec: 35, weight: 0, restSec: 30 }
          ]
        }
      ],
      customEx: []
    }
  }
}

/**
 * Curated list of popular and canonical exercise IDs across major movement patterns.
 * Directly embedded into AI prompts and exported in biopod-exercises-catalog.json.
 */
export const STANDARD_EXERCISES_CATALOG = [
  // سینه (Chest)
  { id: '0025', nameFa: 'پرس سینه با هالتر', nameEn: 'Barbell Bench Press', muscle: 'سینه', eq: 'هالتر', cat: 'strength' },
  { id: '0047', nameFa: 'پرس بالا سینه با هالتر', nameEn: 'Barbell Incline Bench Press', muscle: 'بالا سینه', eq: 'هالتر', cat: 'strength' },
  { id: '0033', nameFa: 'پرس زیر سینه با هالتر', nameEn: 'Barbell Decline Bench Press', muscle: 'زیر سینه', eq: 'هالتر', cat: 'strength' },
  { id: '0289', nameFa: 'پرس سینه با دمبل', nameEn: 'Dumbbell Bench Press', muscle: 'سینه', eq: 'دمبل', cat: 'strength' },
  { id: '0314', nameFa: 'پرس بالا سینه با دمبل', nameEn: 'Dumbbell Incline Bench Press', muscle: 'بالا سینه', eq: 'دمبل', cat: 'strength' },
  { id: '0308', nameFa: 'قفسه سینه با دمبل (فلای)', nameEn: 'Dumbbell Fly', muscle: 'سینه', eq: 'دمبل', cat: 'strength' },
  { id: '0171', nameFa: 'کراس‌اوور سیم‌کش (فلای سیم‌کش)', nameEn: 'Cable Incline Fly', muscle: 'سینه', eq: 'سیم‌کش', cat: 'strength' },
  { id: '0251', nameFa: 'دیپ پارالل (سینه و پشت بازو)', nameEn: 'Chest Dips', muscle: 'سینه / پشت بازو', eq: 'وزن بدن', cat: 'calisthenics' },
  { id: '0662', nameFa: 'شنا سوئدی استاندارد', nameEn: 'Push-up', muscle: 'سینه', eq: 'وزن بدن', cat: 'calisthenics' },
  { id: '0663', nameFa: 'شنا دست جمع (الماسی)', nameEn: 'Diamond Push-up', muscle: 'پشت بازو / سینه', eq: 'وزن بدن', cat: 'calisthenics' },
  { id: '1030', nameFa: 'دستگاه پروانه (پک دک)', nameEn: 'Pec Deck Fly', muscle: 'سینه', eq: 'دستگاه', cat: 'strength' },

  // زیربغل و پشت (Back)
  { id: '0027', nameFa: 'زیربغل هالتر خم', nameEn: 'Barbell Bent Over Row', muscle: 'زیربغل و پشت', eq: 'هالتر', cat: 'strength' },
  { id: '0150', nameFa: 'سیم‌کش از بالا دست باز (لت)', nameEn: 'Cable Lat Pulldown', muscle: 'زیربغل', eq: 'سیم‌کش', cat: 'strength' },
  { id: '0861', nameFa: 'زیربغل قایقی نشسته سیم‌کش', nameEn: 'Cable Seated Row', muscle: 'زیربغل و میان پشت', eq: 'سیم‌کش', cat: 'strength' },
  { id: '0293', nameFa: 'زیربغل دمبل تک خم', nameEn: 'Dumbbell Bent Over Row', muscle: 'زیربغل', eq: 'دمبل', cat: 'strength' },
  { id: '0652', nameFa: 'بارفیکس دست باز', nameEn: 'Pull-up', muscle: 'زیربغل و پشت', eq: 'وزن بدن', cat: 'calisthenics' },
  { id: '0253', nameFa: 'بارفیکس مچ برعکس (چین‌آپ)', nameEn: 'Chin-up', muscle: 'زیربغل و جلو بازو', eq: 'وزن بدن', cat: 'calisthenics' },
  { id: '0032', nameFa: 'ددلیفت کلاسیک با هالتر', nameEn: 'Barbell Deadlift', muscle: 'کل بدن و فیله', eq: 'هالتر', cat: 'strength' },
  { id: '0085', nameFa: 'ددلیفت رومانیایی با هالتر', nameEn: 'Barbell Romanian Deadlift', muscle: 'همسترینگ و باسن', eq: 'هالتر', cat: 'strength' },
  { id: '1349', nameFa: 'زیربغل تی‌بار', nameEn: 'T-Bar Row', muscle: 'زیربغل', eq: 'دستگاه / هالتر', cat: 'strength' },
  { id: '0095', nameFa: 'شراگ هالتر ایستاده (کول)', nameEn: 'Barbell Shrug', muscle: 'کول و تراپز', eq: 'هالتر', cat: 'strength' },
  { id: '0499', nameFa: 'زیربغل استرالیایی (اینورتد رو)', nameEn: 'Inverted Row', muscle: 'پشت', eq: 'وزن بدن', cat: 'calisthenics' },

  // پا و باسن (Legs & Glutes)
  { id: '0043', nameFa: 'اسکوات با هالتر از پشت', nameEn: 'Barbell Full Squat', muscle: 'چهارسر و باسن', eq: 'هالتر', cat: 'strength' },
  { id: '0042', nameFa: 'اسکوات از جلو با هالتر', nameEn: 'Barbell Front Squat', muscle: 'چهارسر ران', eq: 'هالتر', cat: 'strength' },
  { id: '0739', nameFa: 'پرس پا دستگاه ۴۵ درجه', nameEn: 'Sled 45° Leg Press', muscle: 'چهارسر و باسن', eq: 'دستگاه', cat: 'strength' },
  { id: '0585', nameFa: 'جلو پا دستگاه (اکستنشن پا)', nameEn: 'Lever Leg Extension', muscle: 'چهارسر ران', eq: 'دستگاه', cat: 'strength' },
  { id: '0586', nameFa: 'پشت پا دستگاه خوابیده (لگ کرل)', nameEn: 'Lever Lying Leg Curl', muscle: 'همسترینگ (پشت پا)', eq: 'دستگاه', cat: 'strength' },
  { id: '0543', nameFa: 'لانج پیاده‌روی (گام به جلو)', nameEn: 'Walking Lunge', muscle: 'پا و باسن', eq: 'دمبل / وزن بدن', cat: 'strength' },
  { id: '0442', nameFa: 'هیپ تراست با هالتر', nameEn: 'Barbell Hip Thrust', muscle: 'باسن (گلوت)', eq: 'هالتر', cat: 'strength' },
  { id: '1060', nameFa: 'هیپ تراست تک‌پا', nameEn: 'Single Leg Hip Thrust', muscle: 'باسن', eq: 'وزن بدن', cat: 'strength' },
  { id: '3018', nameFa: 'ساق پا ایستاده', nameEn: 'Standing Calf Raise', muscle: 'ساق پا', eq: 'دستگاه / وزن بدن', cat: 'strength' },
  { id: '1371', nameFa: 'ساق پا نشسته', nameEn: 'Seated Calf Raise', muscle: 'ساق پا (نعلی)', eq: 'دستگاه', cat: 'strength' },
  { id: '3948', nameFa: 'اسکوات با وزن بدن (ایر اسکوات)', nameEn: 'Air Squat', muscle: 'پا و باسن', eq: 'وزن بدن', cat: 'calisthenics' },
  { id: '1489', nameFa: 'سیسی اسکوات', nameEn: 'Sissy Squat', muscle: 'چهارسر ران', eq: 'وزن بدن', cat: 'calisthenics' },

  // سرشانه و کول (Shoulders)
  { id: '1162', nameFa: 'پرس سرشانه هالتر نظامی ایستاده', nameEn: 'Barbell Military Press', muscle: 'سرشانه', eq: 'هالتر', cat: 'strength' },
  { id: '0405', nameFa: 'پرس سرشانه نشسته با دمبل', nameEn: 'Dumbbell Seated Shoulder Press', muscle: 'سرشانه', eq: 'دمبل', cat: 'strength' },
  { id: '0334', nameFa: 'نشر از جانب دمبل (نشر بغل)', nameEn: 'Dumbbell Lateral Raise', muscle: 'سرشانه میانی', eq: 'دمبل', cat: 'strength' },
  { id: '0310', nameFa: 'نشر خم دمبل (سرشانه خلفی)', nameEn: 'Dumbbell Rear Lateral Raise', muscle: 'سرشانه پشتی', eq: 'دمبل', cat: 'strength' },
  { id: '11060', nameFa: 'فیس پول سیم‌کش با چرخش خارجی', nameEn: 'Cable Face Pull', muscle: 'سرشانه پشتی و کول', eq: 'سیم‌کش', cat: 'strength' },
  { id: '0386', nameFa: 'شراگ دمبل ایستاده', nameEn: 'Dumbbell Shrug', muscle: 'کول (تراپز)', eq: 'دمبل', cat: 'strength' },
  { id: '0655', nameFa: 'شنا پایپ سرشانه (پایک پوش‌آپ)', nameEn: 'Pike Push-up', muscle: 'سرشانه', eq: 'وزن بدن', cat: 'calisthenics' },

  // جلو بازو و پشت بازو (Arms)
  { id: '0031', nameFa: 'جلو بازو هالتر ایستاده', nameEn: 'Barbell Curl', muscle: 'جلو بازو', eq: 'هالتر', cat: 'strength' },
  { id: '0294', nameFa: 'جلو بازو دمبل تناوبی ایستاده', nameEn: 'Dumbbell Biceps Curl', muscle: 'جلو بازو', eq: 'دمبل', cat: 'strength' },
  { id: '0313', nameFa: 'جلو بازو دمبل چکشی', nameEn: 'Dumbbell Hammer Curl', muscle: 'براکیالیس و ساعد', eq: 'دمبل', cat: 'strength' },
  { id: '0367', nameFa: 'جلو بازو دمبل روی میز لاری', nameEn: 'Dumbbell Preacher Curl', muscle: 'پیک جلو بازو', eq: 'دمبل', cat: 'strength' },
  { id: '1605', nameFa: 'پشت بازو سیم‌کش طناب', nameEn: 'Cable Triceps Pushdown (Rope)', muscle: 'پشت بازو', eq: 'سیم‌کش', cat: 'strength' },
  { id: '0860', nameFa: 'پشت بازو سیم‌کش با میله صاف', nameEn: 'Cable Triceps Pushdown (Bar)', muscle: 'پشت بازو', eq: 'سیم‌کش', cat: 'strength' },
  { id: '0052', nameFa: 'پشت بازو هالتر خوابیده (فرانسوی)', nameEn: 'Barbell Lying Triceps Extension', muscle: 'پشت بازو', eq: 'هالتر', cat: 'strength' },

  // شکم و میان‌تنه (Abs & Core)
  { id: '0001', nameFa: 'کرانچ روی زمین', nameEn: 'Crunch', muscle: 'راست شکمی', eq: 'وزن بدن', cat: 'strength' },
  { id: '0011', nameFa: 'بالا آوردن پا آویزان (زیر شکم)', nameEn: 'Hanging Leg Raise', muscle: 'زیر شکم', eq: 'وزن بدن', cat: 'calisthenics' },
  { id: '0463', nameFa: 'پلنک ایستا روی ساعد', nameEn: 'Front Plank', muscle: 'کل میان‌تنه', eq: 'وزن بدن', cat: 'isometric' },
  { id: '0003', nameFa: 'کرانچ دوچرخه (ایربایک)', nameEn: 'Air Bicycle Crunch', muscle: 'مورب شکمی', eq: 'وزن بدن', cat: 'strength' },
  { id: '1247', nameFa: 'چرخش روسی با وزنه', nameEn: 'Russian Twist', muscle: 'مورب شکمی', eq: 'وزن بدن / دمبل', cat: 'strength' },

  // تحرک‌پذیری و کشش (Mobility)
  { id: '4365', nameFa: 'کشش گربه گاو یوگا', nameEn: 'Cat Cow Pose', muscle: 'ستون فقرات و کمر', eq: 'وزن بدن', cat: 'mobility' },
  { id: '6560', nameFa: 'کشش ۹۰-۹۰ مفاصل لگن', nameEn: '90-90 Hip Mobility Stretch', muscle: 'مفاصل ران و لگن', eq: 'وزن بدن', cat: 'mobility' },
  { id: '4512', nameFa: 'کشش عضلات نزدیک‌کننده و کشاله', nameEn: 'Adductor Stretch', muscle: 'داخل ران', eq: 'وزن بدن', cat: 'stretching' },
  { id: '1777', nameFa: 'کشش سینه و دست بالای سر', nameEn: 'Overhead Chest Stretch', muscle: 'سینه و کتف', eq: 'وزن بدن', cat: 'stretching' },
  { id: '1980', nameFa: 'کشش سرشانه ضربدری جلو سینه', nameEn: 'Cross Body Shoulder Stretch', muscle: 'سرشانه', eq: 'وزن بدن', cat: 'stretching' },
  { id: '6121', nameFa: 'پیچش ستون فقرات نشسته', nameEn: 'Seated Spine Twist', muscle: 'ستون فقرات', eq: 'وزن بدن', cat: 'yoga' }
]

/**
 * Downloads the sample JSON template for the chosen sport.
 */
export function downloadSportSample(sportId = 'bodybuilding') {
  const sport = SPORTS_CONFIG[sportId] || SPORTS_CONFIG.bodybuilding
  const blob = new Blob([JSON.stringify(sport.samplePlan, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `biopod-plan-${sportId}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Downloads the filtered exercise catalog JSON tailored to the user's active equipment
 * and chosen sport, dramatically saving LLM tokens while ensuring 100% executable exercises.
 */
export async function downloadExercisesCatalog(S = null, sportId = 'bodybuilding') {
  let faNames = {}
  try {
    const mod = await import('@data/i18n/exercise-names/fa.js')
    faNames = mod.default || {}
  } catch {}

  const profile = activeProfile(S)
  let list = CATALOGUE || []
  if (profile || S?.equipFilterOn) {
    const have = profile ? profileEquipment(profile) : []
    list = list.filter(e => eqAvailable(have, e))
  }

  const sport = SPORTS_CONFIG[sportId] || SPORTS_CONFIG.bodybuilding

  const compactExercises = list.map(e => ({
    id: e.id,
    nameFa: faNames[e.id] || '',
    nameEn: e.n || '',
    eq: e.eq || '',
    muscle: e.t || e.bp || ''
  }))

  const catalogObj = {
    _fileDescription: 'بانک جامع شناسه‌ها و راهنمای تولید هوشمند برنامه تمرینی (BioPad / openGym)',
    _discipline: sport.nameFa,
    _equipmentProfile: profile ? `پروفایل «${profile.name}» (${profile.equipment?.length || 0} وسیله فعال)` : 'تمام تجهیزات (نامحدود)',

    _instructionsForAI: [
      'این سند را به عنوان منبع موثق و بانک اصلی شناسه‌ها و تجهیزات مجاز کاربر در نظر بگیرید.',
      'خروجی هوش مصنوعی باید صرفاً و منحصراً یک فایل معتبر JSON خالص بدون هیچ متن اضافی، توضیح، سلام یا قالب‌بندی خارج از کد باشد.',
      'فیلد opengym_plan در ریشه شیء الزامی بوده و همیشه باید عدد 1 باشد.',
      'بسیار حیاتی (قانون شناسه‌ها): برای فیلد id هر حرکت در هر روتین، حتماً و منحصراً از شناسه‌های عددی ۴ رقمی موجود در آرایه exercises همین فایل (مانند "0025") استفاده کنید. استفاده از شناسه‌های ساختگی، حروفی مانند A1، یا نوشتن تکرارها در نام/شناسه اکیداً ممنوع بوده و باعث رد برنامه در اپلیکیشن می‌شود.',
      'نام حرکت (name): از نام دقیق و رسمی فارسی موجود در فیلد nameFa همین فایل استفاده کنید.',
      'تجهیزات مجاز: تمام حرکات تجویزشده باید با لیست تجهیزات مجاز کاربر در همین فایل تطابق داشته باشند.'
    ],

    _systemRules: {
      opengym_plan: 'همیشه باید دقیقاً عدد 1 باشد.',
      unit: 'واحد وزنه: "kg" یا "lb" (پیش‌فرض kg)',
      name: 'عنوان کلی برنامه به فارسی (مثال: "برنامه ۴ روزه هایپرتروفی")',
      sport: sport.id,
      week: 'نگاشت روزهای هفته (اعداد 0 تا 6) به آرایه‌ای از شناسه‌های روتین. روزهای خالی روز استراحت هستند.'
    },

    _availableIconsForRoutine: {
      'عضلات و بالاتنه': ['arm', 'abs', 'legs', 'pullup', 'figureStrength'],
      'تجهیزات و وزنه': ['dumbbell', 'barbell', 'kettlebell', 'plate', 'machine'],
      'هوازی و استقامت': ['figureRun', 'bike', 'swim', 'boxing', 'timer'],
      'ریکاوری و انرژی': ['stretch', 'moon', 'heart', 'flame', 'bolt'],
      'راهنمای_انتخاب': 'برای فیلد emoji در هر روتین، حتماً یکی از مقادیر کلیدی انگلیسی بالا را بر اساس تمرکز آن جلسه انتخاب کنید (مثلاً "arm" برای روز بازو، "legs" برای پا، "barbell" برای پرس و اسکوات).'
    },

    _routinePropertiesGuide: {
      id: 'شناسه انگلیسی یکتا برای روتین (مثال: "r-push", "r-pull", "r-legs")',
      name: 'نام فارسی روز یا جلسه تمرینی (مثال: "روز ۱: سینه و جلو بازو")',
      emoji: 'آیکون روز تمرینی از لیست _availableIconsForRoutine (مثال: "barbell" یا "arm")',
      type: 'نوع روتین (اختیاری): "strength" (قدرتی), "warmup" (گرم‌کردن), "cardio" (هوازی)',
      prog: 'سیستم پیشرفت وزنه روتین (اختیاری): "linear" (خطی), "double" (دوگانه), "wave" (موجی), "rpe"',
      ex: 'آرایه حرکات ورزشی این روز تمرینی'
    },

    _exercisePropertiesGuide: {
      id: 'الزامی: شناسه دقیق ۴ رقمی حرکت از لیست exercises همین فایل (مثال: "0025")',
      name: 'نام استاندارد فارسی حرکت (از nameFa همین فایل)',
      sets: 'تعداد ست‌های تمرینی (عدد صحیح مثبت، مثلاً 3 یا 4)',
      reps: 'تعداد تکرار در هر ست برای تمرینات وزنه (مثلاً 10 یا 12)',
      weight: 'وزنه پیشنهادی به کیلوگرم (برای حرکات وزن بدن عدد 0)',
      restSec: 'مدت زمان استراحت بین ست‌ها به ثانیه (مثلاً 60، 75، 90 یا 120)',
      mode: 'نوع ست (اختیاری): "reps" (تکراری - پیش‌فرض), "time" (زمانی همراه با sec)',
      sec: 'مدت زمان به ثانیه برای حرکات زمانی (فقط وقتی mode="time" باشد، مانند پلنک 45 ثانیه)',
      warmupSets: 'تعداد ست‌های گرم‌کردن اختصاصی قبل از شروع ست‌های اصلی سنگین (مثلاً 1 یا 2)',
      lastToFailure: 'مقدار true اگر ست آخر این حرکت باید تا مرز ناتوانی عضله (Failure) ادامه یابد',
      note: 'نکته تخصصی مربی در خصوص زاویه، سرعت حرکت، کنترل فاز منفی و تنفس'
    },

    _advancedFeaturesGuide: {
      'سوپرست (Supersets)': {
        'توضیح': 'برای حرکاتی که بدون استراحت پشت سر هم اجرا می‌شوند',
        'sg': 'شناسه گروه سوپرست (مثلاً "A" برای دو یا چند حرکت جفت‌شده)',
        'sgName': 'نام دلخواه سوپرست (اختیاری، مثلاً "سوپرست سینه و بازو")',
        'sgRest': 'مدت زمان استراحت پس از اتمام کل دور سوپرست به ثانیه (مثلاً 90)'
      },
      'سیستم هرمی (Pyramid)': {
        'توضیح': 'تغییر پلکانی تکرارها و وزنه‌ها در طول ست‌ها',
        'pyramid': 'آرایه تکرار در هر ست، مثلاً [15, 12, 10, 8]',
        'pyramidWeight': 'آرایه وزنه‌های متناظر، مثلاً [40, 50, 60, 70]'
      },
      'تکنیک‌های شدت و دراپ‌ست (Intensifiers)': {
        'توضیح': 'تکنیک‌های افزایش شدت در ست پایانی',
        'dropset': 'نمونه دراپ‌ست: "intensifier": { "type": "dropset", "count": 1, "pct": 20 }',
        'restpause': 'نمونه رست‌پاز: "intensifier": { "type": "restpause", "totalReps": 15, "restSec": 15 }'
      },
      'سیستم پیشرفت وزنه (Progression)': {
        'توضیح': 'قانون اضافه بار هوشمند در جلسات آینده',
        'مقادیر مجاز': '"linear" (خطی), "double" (دوگانه), "wave" (موجی), "rpe" (بر مبنای درک فشار)'
      }
    },

    _weekScheduleGuide: {
      '6': 'شنبه (Saturday)',
      '0': 'یکشنبه (Sunday)',
      '1': 'دوشنبه (Monday)',
      '2': 'سه‌شنبه (Tuesday)',
      '3': 'چهارشنبه (Wednesday)',
      '4': 'پنج‌شنبه (Thursday)',
      '5': 'جمعه (Friday)',
      'نکته': 'در شیء week، کلیدها شماره روز هستند و مقادیر آرایه‌ای از id روتین‌ها هستند. روزهایی که تمرین ندارید را قید نکنید تا روز استراحت محسوب شوند.'
    },

    _expectedOutputSchema: sport.samplePlan,
    totalExercisesCount: compactExercises.length,
    exercises: compactExercises
  }

  const blob = new Blob([JSON.stringify(catalogObj, null, 2)], { type: 'application/json;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  const safeProfileName = profile?.name ? profile.name.replace(/[\s/\\?%*:|"<>]+/g, '-') : 'all'
  a.download = `biopod-exercises-${safeProfileName}-${sportId}.json`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}

/**
 * Generates an optimized Iranian Persian prompt for ChatGPT / Claude / DeepSeek
 * instructing it to produce a valid, compatible JSON plan for the selected sport,
 * based on the user's filtered exercise IDs and available equipment.
 */
export function generateAiPrompt(sportId = 'bodybuilding', S = null) {
  const sport = SPORTS_CONFIG[sportId] || SPORTS_CONFIG.bodybuilding
  const sampleJsonStr = JSON.stringify(sport.samplePlan, null, 2)
  const profile = activeProfile(S)
  const equipConstraint = profile
    ? `تجهیزات ورزشی من بر اساس پروفایل «${profile.name}» محدود است (${(profile.equipment || []).join('، ') || 'وزن بدن'}). تمام حرکات انتخابی باید صرفاً با این تجهیزات قابل اجرا باشند.`
    : 'حرکات برنامه باید متناسب با وسایل ورزشی در دسترس باشد.'

  return `شما یک مربی و طراح فوق‌حرفه‌ای برنامه‌های ورزشی و بدنسازی هستید.
من فایل JSON بانک شناسه‌های رسمی حرکات ورزشی اپلیکیشن BioPad / openGym را ضمیمه کرده‌ام (شامل شناسه‌ها، نام‌های فارسی، گروه‌های عضلانی و تجهیزات در دسترسم).
می‌خواهم یک برنامه تمرینی هفتگی کاملاً اصولی، علمی، پیشرفته و هدفمند برای رشته «${sport.nameFa} (${sport.tagFa})» برای من طراحی کنی.

قواعد حیاتی و استانداردهای خروجی:
۱. خروجی شما باید **صرفاً و منحصراً یک فایل معتبر JSON استاندارد** سازگار با اپلیکیشن باشد. هیچ کلمه، مقدمه، سلام، توضیح، تحلیل یا متنی خارج از بلوک JSON ننویسید.
۲. فیلد opengym_plan در ریشه شیء الزامی بوده و دقیقاً برابر عدد 1 باشد.
۳. فیلد unit می‌تواند "${S?.unit || 'kg'}" باشد.
۴. ${equipConstraint}
۵. **قانون قطعی شناسه‌ها (بسیار مهم)**: برای فیلد "id" هر حرکت، حتماً و منحصراً از شناسه‌های عددی ۴ رقمی معتبر موجود در فایل JSON ضمیمه‌شده (مانند "0025") استفاده کنید. به هیچ وجه شناسه‌های ساختگی، حروف الفبا مانند A1 یا متون تکرار ننویسید تا ویدیو و عضلات حرکات در اپلیکیشن فعال باشند.
۶. **آیکون‌های روتین (emoji)**: برای فیلد emoji در هر روتین، حتماً یکی از کلیدهای معتبر سیستم را بر اساس نوع و تمرکز تمرین انتخاب کنید:
   - عضلات و بالاتنه: "arm" (بازو), "abs" (شکم), "legs" (پا), "pullup" (بارفیکس/پشت), "figureStrength" (قدرتی)
   - تجهیزات: "barbell" (هالتر), "dumbbell" (دمبل), "kettlebell" (کتل‌بل), "plate" (صفحه), "machine" (دستگاه)
   - هوازی و مبارزه: "figureRun" (دویدن), "bike" (دوچرخه), "swim" (شنا), "boxing" (بوکس), "timer" (تایمر)
   - ریکاوری و انرژی: "stretch" (کشش), "flame" (انرژی/چربی‌سوز), "heart" (سلامت), "moon" (ریکاوری), "bolt" (توان)
۷. **پشتیبانی از ویژگی‌های پیشرفته برنامه**:
   - **سوپرست‌ها (Supersets)**: برای حرکاتی که بدون استراحت پشت سر هم اجرا می‌شوند از فیلدهای "sg": "A", "sgName": "سوپرست سینه و بازو", "sgRest": 90 استفاده کنید.
   - **سیستم هرمی (Pyramid)**: در صورت صعودی یا نزولی بودن وزنه‌ها/تکرارها از "pyramid": [12, 10, 8, 6] و "pyramidWeight": [40, 50, 60, 70] استفاده کنید.
   - **تکنیک‌های شدت (Intensifiers)**: برای دراپ‌ست از "intensifier": { "type": "dropset", "count": 1, "pct": 20 } استفاده کنید.
   - **تمرینات زمانی (Timed Holds)**: برای تمرینات ایستا مانند پلنک از "mode": "time" و "sec": 45 استفاده کنید.
   - **ست‌های گرم‌کردن و ناتوانی**: برای ست گرم‌کردن اختصاصی از "warmupSets": 2 و برای ست تا مرز ناتوانی عضله از "lastToFailure": true استفاده کنید.
   - **نکات مربیگری (note)**: نکات فنی، دامنه حرکت و فاز منفی را در فیلد "note" درج کنید.
۸. در بخش week روزهای هفته به صورت عدد 0 تا 6 مقداردهی می‌شوند:
   - 6: شنبه (Saturday) | 0: یکشنبه (Sunday) | 1: دوشنبه (Monday) | 2: سه‌شنبه (Tuesday)
   - 3: چهارشنبه (Wednesday) | 4: پنج‌شنبه (Thursday) | 5: جمعه (Friday)
   مقدار هر روز یک آرایه از id روتین‌های آن روز است (روزهای استراحت خالی هستند).

الگوی ساختار استاندارد مورد نیاز:
\`\`\`json
${sampleJsonStr}
\`\`\`
`
}

const FA_NUM_MAP = { '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9' }
function cleanFaDigits(str) {
  if (typeof str !== 'string') return str
  return str.replace(/[۰-۹]/g, ch => FA_NUM_MAP[ch] || ch)
}

const DAY_MAP = {
  'شنبه': 6, 'sat': 6, 'saturday': 6, '6': 6,
  'یکشنبه': 0, 'sun': 0, 'sunday': 0, '0': 0,
  'دوشنبه': 1, 'mon': 1, 'monday': 1, '1': 1,
  'سه‌شنبه': 2, 'سه شنبه': 2, 'tue': 2, 'tuesday': 2, '2': 2,
  'چهارشنبه': 3, 'wed': 3, 'wednesday': 3, '3': 3,
  'پنج‌شنبه': 4, 'پنجشنبه': 4, 'thu': 4, 'thursday': 4, '4': 4,
  'جمعه': 5, 'fri': 5, 'friday': 5, '5': 5
}

export const CANONICAL_KEYWORD_RULES = [
  // سینه
  { pattern: /بالا\s*سینه.*دمبل|دمبل.*بالا\s*سینه/i, id: '0314' },
  { pattern: /بالا\s*سینه.*هالتر|هالتر.*بالا\s*سینه/i, id: '0047' },
  { pattern: /زیر\s*سینه.*هالتر|هالتر.*زیر\s*سینه/i, id: '0033' },
  { pattern: /پرس\s*سینه.*دمبل|سینه.*دمبل/i, id: '0289' },
  { pattern: /پرس\s*سینه.*هالتر|پرس\s*سینه|bench\s*press/i, id: '0025' },
  { pattern: /قفسه.*سینه.*دمبل|فلای.*دمبل|dumbbell\s*fly/i, id: '0308' },
  { pattern: /کراس\s*اوور|کراس\s*آور|قفسه.*سیم|cable\s*fly/i, id: '0171' },
  { pattern: /پک\s*دک|پروانه.*دستگاه|pec\s*deck/i, id: '1030' },
  { pattern: /شنا.*الماسی|شنا.*دست\s*جمع|diamond\s*push/i, id: '0663' },
  { pattern: /شنا.*سوئدی|شنا\b|push[\s-]?up/i, id: '0662' },
  { pattern: /دیپ|پارالل|dips?/i, id: '0251' },

  // پا و باسن
  { pattern: /اسکوات.*جلو|اسکات.*جلو|front\s*squat/i, id: '0042' },
  { pattern: /اسکوات.*هالتر|اسکات.*هالتر|اسکوات\b|اسکات\b|back\s*squat|full\s*squat/i, id: '0043' },
  { pattern: /ایر\s*اسکوات|اسکوات.*وزن\s*بدن|air\s*squat/i, id: '3948' },
  { pattern: /پرس\s*پا|leg\s*press/i, id: '0739' },
  { pattern: /جلو\s*پا|leg\s*extension/i, id: '0585' },
  { pattern: /پشت\s*پا.*خوابیده|پشت\s*پا.*دستگاه|پشت\s*پا\b|leg\s*curl/i, id: '0586' },
  { pattern: /لانج|لانژ|lunge/i, id: '0543' },
  { pattern: /هیپ\s*تراست|hip\s*thrust/i, id: '0442' },
  { pattern: /ساق\s*پا.*نشسته|seated\s*calf/i, id: '1371' },
  { pattern: /ساق\s*پا|calf\s*raise/i, id: '3018' },
  { pattern: /سیسی\s*اسکوات|sissy\s*squat/i, id: '1489' },

  // پشت و زیربغل
  { pattern: /ددلیفت.*رومانیایی|romanian\s*deadlift|rdl/i, id: '0085' },
  { pattern: /ددلیفت|deadlift/i, id: '0032' },
  { pattern: /زیربغل.*دمبل.*خم|دمبل.*خم|dumbbell.*row/i, id: '0293' },
  { pattern: /زیربغل.*هالتر.*خم|هالتر.*خم|bent\s*over\s*row|barbell.*row/i, id: '0027' },
  { pattern: /لت|سیم‌?کش.*بالا|زیربغل.*سیم‌?کش|lat\s*pulldown/i, id: '0150' },
  { pattern: /قایقی|روئینگ|seated\s*row/i, id: '0861' },
  { pattern: /تی‌?بار|t-?bar/i, id: '1349' },
  { pattern: /شراگ|کول|shrug/i, id: '0095' },
  { pattern: /بارفیکس.*مچ\s*برعکس|چین‌?آپ|chin[\s-]?up/i, id: '0253' },
  { pattern: /بارفیکس|پول‌?آپ|pull[\s-]?up/i, id: '0652' },
  { pattern: /اینورتد\s*رو|زیربغل.*استرالیایی|inverted\s*row/i, id: '0499' },

  // سرشانه
  { pattern: /نظامی|پرس\s*سرشانه.*هالتر|military\s*press/i, id: '1162' },
  { pattern: /پرس\s*سرشانه.*دمبل|سرشانه.*دمبل|shoulder\s*press/i, id: '0405' },
  { pattern: /نشر.*جانب|نشر.*بغل|lateral\s*raise/i, id: '0334' },
  { pattern: /نشر.*خم|نشر.*پشت|rear\s*lateral|rear\s*delt/i, id: '0310' },
  { pattern: /فیس\s*پول|فیس‌?پول|face\s*pull/i, id: '11060' },
  { pattern: /پایک\s*پوش‌?آپ|شنا.*پایپ|pike\s*push/i, id: '0655' },

  // بازو
  { pattern: /جلو\s*بازو.*چکشی|hammer\s*curl/i, id: '0313' },
  { pattern: /جلو\s*بازو.*لاری|preacher\s*curl/i, id: '0367' },
  { pattern: /جلو\s*بازو.*هالتر|barbell\s*curl/i, id: '0031' },
  { pattern: /جلو\s*بازو.*دمبل|dumbbell.*curl/i, id: '0294' },
  { pattern: /جلو\s*بازو|biceps?\s*curl/i, id: '0031' },
  { pattern: /پشت\s*بازو.*هالتر|فرانسوی|skull\s*crusher/i, id: '0052' },
  { pattern: /پشت\s*بازو.*طناب|پشت\s*بازو.*سیم‌?کش|triceps?\s*pushdown/i, id: '1605' },
  { pattern: /پشت\s*بازو|triceps?/i, id: '1605' },

  // شکم
  { pattern: /پلنک|پلانک|plank/i, id: '0463' },
  { pattern: /زیر\s*شکم|پا.*آویزان|hanging\s*leg\s*raise/i, id: '0011' },
  { pattern: /ایربایک|دوچرخه.*شکم|bicycle\s*crunch/i, id: '0003' },
  { pattern: /چرخش\s*روسی|russian\s*twist/i, id: '1247' },
  { pattern: /کرانچ|دراز\s*و\s*نشست|crunch|sit[\s-]?up/i, id: '0001' },

  // موبیلیتی
  { pattern: /گربه\s*گاو|cat\s*cow/i, id: '4365' },
  { pattern: /۹۰[\s-]۹۰|90[\s-]90/i, id: '6560' },
  { pattern: /نزدیک‌?کننده|کشاله|adductor/i, id: '4512' }
]

/**
 * Checks if a string is a genuine exercise name rather than a rep count,
 * superset label, note, or dummy placeholder.
 */
export function isLikelyExerciseName(name = '') {
  const str = String(name || '').trim()
  if (!str || str.length < 2) return false
  const cleaned = cleanFaDigits(str)
  // Reject pure superset labels or code indicators like A1, A2, B1, B2, C1, etc.
  if (/^[A-Za-z]\d+$/i.test(cleaned)) return false
  // Reject numbers or rep/set notes (e.g. "12 تکرار", "4 ست", "۱۲ تکرار کامل", "10-12 reps", "4x10", "هرمی صعودی")
  if (/^(?:\d+\s*(?:تکرار|ست|ثانیه|دقیقه|reps?|sets?|sec|min)|\d+\s*[x×*]\s*\d+|هرمی\s*صعودی)/i.test(cleaned)) return false
  if (/^تکرار\s*(?:نیمه|کامل|چرخشی|موازی)/i.test(cleaned)) return false
  return true
}

/**
 * Resolves a canonical exercise ID from user/AI name or raw ID.
 * Handles padding (e.g. "25" -> "0025"), catalog English and Persian names,
 * and intelligent Persian keyword rules.
 */
export function resolveCanonicalExerciseId(rawName = '', rawId = '') {
  // 1. Direct valid EXIDX lookup or digit-padding
  if (rawId != null) {
    const sId = cleanFaDigits(String(rawId).trim())
    if (EXIDX[sId]) return sId
    // Only pad pure numeric IDs like '43' -> '0043' or '1' -> '0001'
    if (/^\d+$/.test(sId)) {
      const padded = sId.padStart(4, '0')
      if (EXIDX[padded]) return padded
    }
  }

  const str = String(rawName || '').trim()
  if (!str) return null
  const cleanedStr = cleanFaDigits(str)

  // Check if rawName is an exercise ID itself
  if (EXIDX[str]) return str
  if (EXIDX[cleanedStr]) return cleanedStr
  if (/^\d{1,4}$/.test(cleanedStr) && EXIDX[cleanedStr.padStart(4, '0')]) return cleanedStr.padStart(4, '0')

  // 2. Direct English or Persian CATALOGUE match
  const lower = str.toLowerCase()
  const directCat = CATALOGUE.find(c => {
    if ((c.n || '').toLowerCase() === lower) return true
    if (c.fa && c.fa.toLowerCase() === lower) return true
    return false
  })
  if (directCat) return directCat.id

  // 3. Keyword / Persian alias mapping
  for (const rule of CANONICAL_KEYWORD_RULES) {
    if (rule.pattern.test(str)) {
      if (EXIDX[rule.id]) return rule.id
    }
  }

  // 4. Standard catalog list check
  const std = STANDARD_EXERCISES_CATALOG.find(e => {
    return (e.nameEn && e.nameEn.toLowerCase() === lower) ||
           (e.nameFa && (e.nameFa === str || e.nameFa.includes(str) || str.includes(e.nameFa)))
  })
  if (std && EXIDX[std.id]) return std.id

  return null
}

/**
 * Parses and intelligently normalizes raw JSON data from file or text.
 * Resolves exercise IDs against the official catalog, prevents importing dummy/unverified
 * exercises into the catalog, and protects user database integrity.
 */
export function parseAndNormalizePlan(rawInput, destinationUnit = 'kg', options = {}) {
  if (!rawInput) {
    throw new Error('فایلی انتخاب نشده است.')
  }

  const opts = typeof options === 'object' && options !== null
    ? options
    : { selectedSport: typeof options === 'string' ? options : 'bodybuilding' }

  // strictCatalog: When true (default in UI), only authentic catalog exercises are imported
  const strictCatalog = opts.strictCatalog !== undefined ? !!opts.strictCatalog : false

  let text = typeof rawInput === 'string' ? rawInput.trim() : ''
  let data = null

  if (typeof rawInput === 'object') {
    data = structuredClone(rawInput)
  } else {
    // Strip markdown code fences if AI outputs ```json ... ```
    if (text.startsWith('```')) {
      text = text.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
    }
    text = cleanFaDigits(text)
    try {
      data = JSON.parse(text)
    } catch {
      throw new Error('فایل ورودی یک ساختار معتبر JSON نیست. لطفاً فرمت فایل را بررسی کنید.')
    }
  }

  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('ساختار فایل برنامه معتبر نیست.')
  }

  // Ensure opengym_plan format indicator
  data.opengym_plan = data.opengym_plan || 1
  data.unit = (data.unit === 'lb' || data.unit === 'lbs') ? 'lb' : 'kg'
  data.name = (data.name || 'برنامه تمرینی BioPad').trim()

  // Normalize week structure
  const rawWeek = data.week || {}
  const normalizedWeek = {}
  for (const [key, val] of Object.entries(rawWeek)) {
    const k = String(key).trim().toLowerCase()
    const dayNum = DAY_MAP[k] != null ? DAY_MAP[k] : (parseInt(k, 10) >= 0 && parseInt(k, 10) <= 6 ? parseInt(k, 10) : null)
    if (dayNum != null && val) {
      normalizedWeek[dayNum] = [].concat(val)
    }
  }
  data.week = normalizedWeek

  // Prepare custom exercises registry
  data.customEx = Array.isArray(data.customEx) ? data.customEx : []
  const knownCustomIds = new Set(data.customEx.map(c => c && c.id).filter(Boolean))
  const unresolvedExercises = []

  // Normalize routines and exercises
  const rawRoutines = Array.isArray(data.routines) ? data.routines : []
  if (!rawRoutines.length) {
    throw new Error('این برنامه هیچ روتین یا روز تمرینی معتبری ندارد.')
  }

  data.routines = rawRoutines.map((r, rIdx) => {
    const rid = r.id || `r-${rIdx + 1}-${uid()}`
    const rname = (r.name || `روتین ${rIdx + 1}`).trim()
    const rawExList = Array.isArray(r.ex) ? r.ex : []

    const exList = rawExList.map(e => {
      if (!e) return null
      const exObj = { ...e }
      const exName = (exObj.name || exObj.n || exObj.id || 'حرکت تمرینی').trim()

      // 1. Check if ID already exists in EXIDX or is known custom
      let resolvedId = null
      if (exObj.id && (EXIDX[exObj.id] || knownCustomIds.has(exObj.id))) {
        resolvedId = exObj.id
      } else {
        // Try resolving canonical ID from name or fuzzy ID
        resolvedId = resolveCanonicalExerciseId(exName, exObj.id)
      }

      if (resolvedId && (EXIDX[resolvedId] || knownCustomIds.has(resolvedId))) {
        exObj.id = resolvedId
      } else {
        const isLegitName = isLikelyExerciseName(exName)
        // If in strict mode OR if the name is an invalid label/rep count (e.g. A1, ۱۲ تکرار):
        // NEVER create a fake custom exercise and do not pollute the catalog!
        if (strictCatalog || !isLegitName) {
          unresolvedExercises.push({
            rawId: exObj.id || null,
            name: exName,
            routineName: rname,
          })
          return null
        }

        // 3. Genuine custom exercise explicitly allowed in lenient mode
        const newCustomId = uid()
        data.customEx.push({
          id: newCustomId,
          n: exName,
          bp: exObj.bp || 'full body',
          eq: exObj.eq || 'body weight',
          custom: true
        })
        knownCustomIds.add(newCustomId)
        exObj.id = newCustomId
      }

      // Sanitize numbers
      exObj.sets = Math.max(1, Math.round(Number(exObj.sets)) || 3)
      if (exObj.mode === 'time' || exObj.sec != null) {
        exObj.mode = 'time'
        exObj.sec = Math.max(5, Math.round(Number(exObj.sec)) || 30)
      } else {
        exObj.reps = Math.max(1, Math.round(Number(exObj.reps)) || 10)
      }
      exObj.weight = Math.max(0, Number(exObj.weight) || 0)
      exObj.restSec = Math.max(0, Math.round(Number(exObj.restSec)) || 60)

      return exObj
    }).filter(Boolean)

    return {
      ...r,
      id: rid,
      name: rname,
      emoji: r.emoji || 'dumbbell',
      ex: exList
    }
  })

  // Validate that the plan actually has valid exercises
  const totalValidExercises = data.routines.reduce((acc, r) => acc + (r.ex ? r.ex.length : 0), 0)
  if (totalValidExercises === 0) {
    const samples = unresolvedExercises.map(u => u.rawId || u.name).filter(Boolean).slice(0, 4).join('، ')
    throw new Error(
      `هیچ‌کدام از حرکات موجود در فایل در کاتالوگ برنامه یافت نشدند (${samples || 'شناسه‌های نامعتبر'}). برای جلوگیری از ورود اطلاعات نامعتبر به کاتالوگ، درون‌ریزی انجام نشد. لطفاً از شناسه‌های ۴ رقمی استاندارد کاتالوگ استفاده کنید.`
    )
  }

  // Feed into parsePlan for complete validation and unit conversions
  const bundle = parsePlan(data, destinationUnit)
  return {
    bundle,
    data,
    routineCount: bundle.routines.length,
    exerciseCount: totalValidExercises,
    unresolvedCount: unresolvedExercises.length,
    unresolvedExercises
  }
}
