// What each supported sport means to the importer: its labels, its sample plan and the day
// template a routine of that sport is expected to follow. Pure catalogue data - plan-importer.js
// keeps the parsing, the normalising and the exercise matching.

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
