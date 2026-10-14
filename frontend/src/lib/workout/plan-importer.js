import { EXIDX, CATALOGUE } from '../exercise/exercises.js'
import { parsePlan } from './plan-share.js'
import { uid } from '../i18n/format.js'
import { t } from '../i18n/i18n.js'
import { activeProfile, profileEquipment, eqAvailable } from '../exercise/equipment.js'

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
          emoji: 'chest',
          ex: [
            { id: '0025', name: 'پرس سینه با هالتر', sets: 4, reps: 10, weight: 60, restSec: 90 },
            { id: '0289', name: 'پرس بالا سینه دمبل', sets: 3, reps: 12, weight: 22, restSec: 75 },
            { id: '0227', name: 'قفسه سینه دمبل', sets: 3, reps: 12, weight: 16, restSec: 60 },
            { id: '0031', name: 'جلو بازو هالتر ایستاده', sets: 3, reps: 10, weight: 25, restSec: 60 },
            { id: '0313', name: 'جلو بازو دمبل لاری', sets: 3, reps: 12, weight: 14, restSec: 60 }
          ]
        },
        {
          id: 'r-back-triceps',
          name: 'روز ۲: زیربغل، پشت و پشت بازو',
          emoji: 'back',
          ex: [
            { id: '0027', name: 'زیربغل هالتر خم', sets: 4, reps: 10, weight: 55, restSec: 90 },
            { id: '0150', name: 'زیربغل سیم‌کش دست باز', sets: 4, reps: 12, weight: 50, restSec: 75 },
            { id: '0293', name: 'زیربغل دمبل تک خم', sets: 3, reps: 12, weight: 22, restSec: 60 },
            { id: '0032', name: 'پشت بازو هالتر خوابیده', sets: 3, reps: 10, weight: 25, restSec: 60 },
            { id: '0860', name: 'پشت بازو سیم‌کش طناب', sets: 3, reps: 12, weight: 20, restSec: 60 }
          ]
        },
        {
          id: 'r-legs-abs',
          name: 'روز ۳: عضلات پا و شکم',
          emoji: 'legs',
          ex: [
            { id: '0043', name: 'اسکوات با هالتر', sets: 4, reps: 8, weight: 75, restSec: 120 },
            { id: '0585', name: 'پرس پا دستگاه', sets: 3, reps: 12, weight: 120, restSec: 90 },
            { id: '0584', name: 'جلو پا دستگاه', sets: 3, reps: 12, weight: 45, restSec: 60 },
            { id: '0586', name: 'پشت پا دستگاه خوابیده', sets: 3, reps: 12, weight: 40, restSec: 60 },
            { id: '0001', name: 'کرانچ روی زمین', sets: 3, reps: 20, weight: 0, restSec: 45 }
          ]
        },
        {
          id: 'r-shoulders',
          name: 'روز ۴: سرشانه و کول',
          emoji: 'shoulders',
          ex: [
            { id: '0085', name: 'پرس سرشانه هالتر نظامی', sets: 4, reps: 8, weight: 40, restSec: 90 },
            { id: '0334', name: 'نشر جانب دمبل', sets: 4, reps: 12, weight: 10, restSec: 60 },
            { id: '0310', name: 'نشر خم دمبل', sets: 3, reps: 12, weight: 10, restSec: 60 },
            { id: '0092', name: 'شراگ هالتر ایستاده', sets: 4, reps: 12, weight: 60, restSec: 60 }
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
          emoji: 'chest',
          ex: [
            { id: '0025', name: 'پرس سینه با هالتر', sets: 5, reps: 5, weight: 85, restSec: 180 },
            { id: '0289', name: 'پرس بالاسینه دمبل', sets: 3, reps: 8, weight: 26, restSec: 90 },
            { id: '0027', name: 'زیربغل هالتر خم بالانس سینه', sets: 4, reps: 8, weight: 65, restSec: 90 }
          ]
        },
        {
          id: 'r-deadlift-day',
          name: 'روز ۳: ددلیفت سنگین',
          emoji: 'back',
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
          emoji: 'chest',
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
          emoji: 'scale',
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
          emoji: 'chest',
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
    const mod = await import('../../exercise-names/fa.js')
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
    _info: 'بانک شناسه‌های رسمی و فیلترشده حرکات ورزشی (اپلیکیشن BioPad / openGym)',
    _discipline: sport.nameFa,
    _equipmentProfile: profile ? `پروفایل «${profile.name}» (${profile.equipment?.length || 0} وسیله فعال)` : 'تمام تجهیزات (نامحدود)',
    _instructionsForAI: [
      'فقط و فقط یک شیء معتبر JSON خروجی دهید که فیلد opengym_plan برابر با 1 باشد.',
      'برای فیلد id هر حرکت در برنامه، صرفاً از شناسه‌های موجود در آرایه exercises همین فایل استفاده کنید تا در اپلیکیشن انیمیشن و ویدیو داشته باشد.',
      'تمام حرکات برنامه باید با تجهیزات در دسترس کاربر در همین لیست مطابقت داشته باشد.',
      'روزهای هفته در فیلد week با اعداد 0 تا 6 تعیین می‌شوند (6: شنبه، 0: یکشنبه، 1: دوشنبه، 2: سه‌شنبه، 3: چهارشنبه، 4: پنج‌شنبه، 5: جمعه).'
    ],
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

  return `شما یک مربی و طراح حرفه‌ای برنامه‌های ورزشی و بدنسازی هستید.
من فایل JSON بانک شناسه‌های حرکات ورزشی مجاز خودم را ضمیمه کرده‌ام (شامل شناسه‌ها، نام‌ها و تجهیزات در دسترسم).
می‌خواهم یک برنامه تمرینی هفتگی کاملاً اصولی، علمی و هدفمند برای رشته «${sport.nameFa} (${sport.tagFa})» برای من طراحی کنی.

قواعد حیاتی:
۱. خروجی شما باید **صرفاً و منحصراً یک فایل معتبر JSON استاندارد** سازگار با اپلیکیشن BioPad / openGym باشد. هیچ کلمه، سلام، توضیح، تحلیل یا متنی خارج از بلوک JSON ننویس.
۲. فیلد opengym_plan دقیقاً برابر عدد 1 باشد.
۳. فیلد unit می‌تواند "${S?.unit || 'kg'}" باشد.
۴. ${equipConstraint}
۵. **بسیار مهم (شناسه‌ها)**: برای فیلد "id" هر حرکت، حتماً و قطعاً از شناسه‌های عددی معتبر (مانند "0025") موجود در فایل JSON ضمیمه‌شده استفاده کن تا حرکات در اپلیکیشن دارای انیمیشن سه‌بعدی و نمایش عضلات باشند.
۶. در بخش week روزهای هفته به صورت عدد 0 تا 6 مقداردهی می‌شوند:
   - 6: شنبه (Saturday)
   - 0: یکشنبه (Sunday)
   - 1: دوشنبه (Monday)
   - 2: سه‌شنبه (Tuesday)
   - 3: چهارشنبه (Wednesday)
   - 4: پنج‌شنبه (Thursday)
   - 5: جمعه (Friday)
   مقدار هر روز یک آرایه از id روتین‌های آن روز است (مثال: ["r-1"]).
۷. در هر روتین:
   - id: یک شناسه انگلیسی یکتا (مانند "r-push")
   - name: نام روز یا بخش عضلانی به فارسی
   - emoji: نماد مربوطه (مانند chest, back, legs, shoulders, arm, abs, pullup, flame, stretch)
   - ex: لیست حرکات ورزشی با فیلدهای زیر:
     - id: شناسه معتبر حرکت از فایل ضمیمه (مانند "0025")
     - name: نام دقیق حرکت به فارسی
     - sets: تعداد ست‌های تمرینی (عدد)
     - reps: تعداد تکرار در هر ست (برای تمرینات تکراری)
     - sec: مدت زمان به ثانیه (برای تمرینات ایستا مانند پلنک یا کششی)
     - weight: وزنه پیشنهادی به کیلوگرم (عدد، برای حرکات وزن بدن 0)
     - restSec: مدت استراحت بین ست‌ها به ثانیه (عدد)
     - note: در صورت نیاز نکته فنی یا شیوه اجرا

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
 * Resolves a canonical exercise ID from user/AI name or raw ID.
 * Handles padding (e.g. "25" -> "0025"), catalog English names,
 * and intelligent Persian keyword rules.
 */
export function resolveCanonicalExerciseId(rawName = '', rawId = '') {
  // 1. Direct valid EXIDX lookup
  if (rawId && EXIDX[rawId]) return rawId
  if (rawId && typeof rawId === 'string') {
    const padded = rawId.padStart(4, '0')
    if (EXIDX[padded]) return padded
  }

  const str = String(rawName || '').trim()
  if (!str) return null

  // 2. Direct English CATALOGUE match
  const lower = str.toLowerCase()
  const directCat = CATALOGUE.find(c => (c.n || '').toLowerCase() === lower)
  if (directCat) return directCat.id

  // 3. Keyword / Persian alias mapping
  for (const rule of CANONICAL_KEYWORD_RULES) {
    if (rule.pattern.test(str)) {
      if (EXIDX[rule.id]) return rule.id
    }
  }

  return null
}

/**
 * Parses and intelligently normalizes raw JSON data from file or text.
 * Resolves exercise IDs or maps unknown exercises to custom exercises so zero exercises are dropped.
 */
export function parseAndNormalizePlan(rawInput, destinationUnit = 'kg') {
  if (!rawInput) {
    throw new Error('فایلی انتخاب نشده است.')
  }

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
        // 3. Register as custom exercise so it is NEVER lost!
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

  // Feed into parsePlan for complete validation and unit conversions
  const bundle = parsePlan(data, destinationUnit)
  return {
    bundle,
    data,
    routineCount: bundle.routines.length,
    exerciseCount: bundle.routines.reduce((acc, r) => acc + (r.ex ? r.ex.length : 0), 0)
  }
}
