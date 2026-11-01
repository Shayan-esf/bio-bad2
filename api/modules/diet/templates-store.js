/* System General Diet Templates Store
 * Stores shared/public diet templates in DATA_DIR/diet-templates.json with durable atomic writes.
 */

import fs from 'node:fs';
import path from 'node:path';
import { atomicWrite } from '../../durable.js';

const DATA = process.env.DATA_DIR || '/data';
const TEMPLATES_FILE = path.join(DATA, 'diet-templates.json');

export const DEFAULT_SYSTEM_DIET_TEMPLATES = [
  {
    id: 'tmpl_lean_cut_high_protein',
    title: 'رژیم کات عضلانی و هایپرتروفی (Lean Cut High-Protein)',
    goal: 'cut_lean',
    goalLabel: 'کات عضلانی و چربی‌سوزی',
    level: 'intermediate',
    levelLabel: 'متوسط تا پیشرفته',
    author: 'دپارتمان تغذیه و مربیگری BioPad',
    authorRole: 'admin',
    targetCalories: 2200,
    proteinGrams: 180,
    carbsGrams: 210,
    fatsGrams: 55,
    waterTargetLiters: 3.5,
    generalNotes: 'نوشیدن آب کافی در طول روز، مصرف پروتئین هر ۳ الی ۴ ساعت و حداقل ۳۰ دقیقه فاصله میان‌وعده قبل تمرین تا شروع تمرین.',
    meals: [
      {
        id: 'slot_breakfast',
        key: 'breakfast',
        label: 'صبحانه',
        timeStart: '07:00',
        timeEnd: '09:00',
        note: 'همراه با یک لیوان آب ولرم و لیمو میل شود.',
        items: [
          {
            id: 'item_oats_1',
            name: 'جو دوسر پرک با شیر کم‌چرب و دارچین',
            foodType: 'کربوهیدرات پیچیده',
            amount: '۷۰ گرم',
            count: 70,
            unit: 'گرم',
            kcal: 260,
            protein: 12,
            carbs: 46,
            fat: 4,
            icon: '🥣'
          },
          {
            id: 'item_eggs_1',
            name: 'تخم‌مرغ کامل آب‌پز + ۲ سفیده',
            foodType: 'پروتئین باکیفیت',
            amount: '۳ عدد',
            count: 3,
            unit: 'عدد',
            kcal: 180,
            protein: 20,
            carbs: 2,
            fat: 10,
            icon: '🥚'
          }
        ]
      },
      {
        id: 'slot_snack_1',
        key: 'snack1',
        label: 'میان‌وعده ۱',
        timeStart: '10:00',
        timeEnd: '11:00',
        note: 'تأمین فیبر و آنتی‌اکسیدان میان‌روز.',
        items: [
          {
            id: 'item_apple_almonds',
            name: 'سیب سبز + بادام درختی خام',
            foodType: 'میوه و چربی سالم',
            amount: '۱ عدد + ۲۰ گرم',
            count: 1,
            unit: 'واحد',
            kcal: 190,
            protein: 5,
            carbs: 24,
            fat: 9,
            icon: '🍏'
          }
        ]
      },
      {
        id: 'slot_lunch',
        key: 'lunch',
        label: 'ناهار',
        timeStart: '13:00',
        timeEnd: '14:30',
        note: 'وعده اصلی تأمین گلیکوژن؛ ترجیحاً ۲ تا ۳ ساعت قبل از تمرین مصرف شود.',
        items: [
          {
            id: 'item_chicken_breast',
            name: 'سینه مرغ گریل شده با آبلیمو و زعفران',
            foodType: 'پروتئین خالص',
            amount: '۲۰۰ گرم',
            count: 200,
            unit: 'گرم',
            kcal: 330,
            protein: 62,
            carbs: 0,
            fat: 7,
            icon: '🍗'
          },
          {
            id: 'item_rice_brown',
            name: 'برنج کته قهوه‌ای یا سفید زعفرانی',
            foodType: 'کربوهیدرات پیچیده',
            amount: '۲۰۰ گرم',
            count: 200,
            unit: 'گرم',
            kcal: 260,
            protein: 6,
            carbs: 56,
            fat: 2,
            icon: '🍚'
          },
          {
            id: 'item_green_salad',
            name: 'سالاد سبز با روغن زیتون بکر',
            foodType: 'فیبر و ریزمغذی',
            amount: '۱ کاسه',
            count: 1,
            unit: 'کاسه',
            kcal: 90,
            protein: 2,
            carbs: 6,
            fat: 7,
            icon: '🥗'
          }
        ]
      },
      {
        id: 'slot_snack_2',
        key: 'snack2',
        label: 'میان‌وعده ۲ (قبل / بعد تمرین)',
        timeStart: '16:30',
        timeEnd: '17:30',
        note: 'شیک پروتئینی یا وعده ریکاوری بعد از جلسه تمرین.',
        items: [
          {
            id: 'item_whey_shake',
            name: 'شیک پروتئین وی ایزوله با آب خنک',
            foodType: 'مکمل پروتئینی',
            amount: '۱ اسکوپ (۳۰ گرم)',
            count: 1,
            unit: 'اسکوپ',
            kcal: 120,
            protein: 25,
            carbs: 2,
            fat: 1,
            icon: '🥤'
          },
          {
            id: 'item_banana',
            name: 'موز متوسط',
            foodType: 'کربوهیدرات زودجذب',
            amount: '۱ عدد',
            count: 1,
            unit: 'عدد',
            kcal: 105,
            protein: 1,
            carbs: 27,
            fat: 0,
            icon: '🍌'
          }
        ]
      },
      {
        id: 'slot_dinner',
        key: 'dinner',
        label: 'شام',
        timeStart: '20:00',
        timeEnd: '21:30',
        note: 'وعده سبک سرشار از امگا ۳ و پروتئین با هضم مناسب برای خواب باکیفیت.',
        items: [
          {
            id: 'item_salmon_grilled',
            name: 'فیله قزل‌آلا یا سالمون تنوری',
            foodType: 'پروتئین و اسیدهای چرب امگا ۳',
            amount: '۱۸۰ گرم',
            count: 180,
            unit: 'گرم',
            kcal: 340,
            protein: 38,
            carbs: 0,
            fat: 19,
            icon: '🐟'
          },
          {
            id: 'item_boiled_potato',
            name: 'سیب‌زمینی پخته با سبزیجات بخارپز',
            foodType: 'کربوهیدرات و پتاسیم',
            amount: '۱۵۰ گرم',
            count: 150,
            unit: 'گرم',
            kcal: 130,
            protein: 3,
            carbs: 29,
            fat: 0,
            icon: '🥔'
          }
        ]
      },
      {
        id: 'slot_snack_3',
        key: 'snack3',
        label: 'میان‌وعده قبل خواب',
        timeStart: '22:30',
        timeEnd: '23:30',
        note: 'پروتئین دیرجذب کازئین برای جلوگیری از کاتابولیسم شبانه.',
        items: [
          {
            id: 'item_greek_yogurt',
            name: 'ماست ایسلندی یا یونانی پرپروتئین',
            foodType: 'لبنیات و پروتئین کازئین',
            amount: '۱۵۰ گرم',
            count: 150,
            unit: 'گرم',
            kcal: 110,
            protein: 16,
            carbs: 5,
            fat: 2,
            icon: '🥣'
          }
        ]
      }
    ]
  },
  {
    id: 'tmpl_clean_bulk_strength',
    title: 'رژیم حجم تمیز و افزایش توده عضلانی (Clean Bulk & Strength)',
    goal: 'surplus_lean',
    goalLabel: 'حجم تمیز عضلانی',
    level: 'intermediate',
    levelLabel: 'متوسط تا پیشرفته',
    author: 'دپارتمان تغذیه و مربیگری BioPad',
    authorRole: 'admin',
    targetCalories: 2850,
    proteinGrams: 190,
    carbsGrams: 350,
    fatsGrams: 75,
    waterTargetLiters: 4,
    generalNotes: 'مازاد کالری ملایم همراه با کربوهیدرات‌های پیچیده و غلات کامل برای هایپرتروفی بهینه و بدون تجمع چربی زائد.',
    meals: [
      {
        id: 'slot_breakfast_bulk',
        key: 'breakfast',
        label: 'صبحانه',
        timeStart: '07:30',
        timeEnd: '09:00',
        note: 'صبحانه پرکالری؛ ترکیب جو دوسر، کره بادام‌زمینی و سفیده.',
        items: [
          {
            id: 'item_bulk_oatmeal',
            name: 'اوتمیل غلیظ با جو دوسر، شیر، موز و کره بادام‌زمینی',
            foodType: 'کربوهیدرات و چربی سالم',
            amount: '۱ کاسه بزرگ',
            count: 1,
            unit: 'کاسه',
            kcal: 480,
            protein: 20,
            carbs: 72,
            fat: 14,
            icon: '🥣'
          },
          {
            id: 'item_bulk_omelet',
            name: 'املت ۴ عدد تخم‌مرغ (۲ کامل + ۲ سفیده) با نان سنگک',
            foodType: 'پروتئین باکیفیت',
            amount: '۱ بشقاب + ۲ کف‌دست نان',
            count: 1,
            unit: 'پرس',
            kcal: 350,
            protein: 26,
            carbs: 30,
            fat: 12,
            icon: '🍳'
          }
        ]
      },
      {
        id: 'slot_snack_1_bulk',
        key: 'snack1',
        label: 'میان‌وعده ۱',
        timeStart: '10:30',
        timeEnd: '11:30',
        note: 'آجیل خام و خرما برای انرژی پایدار تمرینی.',
        items: [
          {
            id: 'item_nuts_dates',
            name: 'مخلوط گردو، بادام و خرما با چای سبز',
            foodType: 'چربی مفید و ریزمغذی',
            amount: '۴۰ گرم آجیل + ۳ عدد خرما',
            count: 1,
            unit: 'واحد',
            kcal: 260,
            protein: 7,
            carbs: 35,
            fat: 13,
            icon: '🥜'
          }
        ]
      },
      {
        id: 'slot_lunch_bulk',
        key: 'lunch',
        label: 'ناهار',
        timeStart: '13:30',
        timeEnd: '15:00',
        note: 'استیک گوشت لخم یا چلو جوجه کباب با روغن زیتون.',
        items: [
          {
            id: 'item_beef_steak',
            name: 'استیک فیله گوساله بدون چربی با قارچ',
            foodType: 'پروتئین و کراتین طبیعی',
            amount: '۲۲۰ گرم',
            count: 220,
            unit: 'گرم',
            kcal: 440,
            protein: 56,
            carbs: 2,
            fat: 20,
            icon: '🥩'
          },
          {
            id: 'item_rice_bulk',
            name: 'چلو برنج ایرانی زعفرانی با کره حیوانی',
            foodType: 'کربوهیدرات کامل',
            amount: '۳۰۰ گرم',
            count: 300,
            unit: 'گرم',
            kcal: 410,
            protein: 8,
            carbs: 85,
            fat: 5,
            icon: '🍚'
          }
        ]
      },
      {
        id: 'slot_snack_2_bulk',
        key: 'snack2',
        label: 'میان‌وعده ۲ (عصرانه / قبل تمرین)',
        timeStart: '17:00',
        timeEnd: '18:00',
        note: 'تغذیه مناسب قبل از جلسه تمرین پرفشار.',
        items: [
          {
            id: 'item_shake_carb_protein',
            name: 'شیک پروتئین وی با مالتودکسترین یا جو دوسر',
            foodType: 'مکمل ریکاوری',
            amount: '۱ شیک کامل',
            count: 1,
            unit: 'شیک',
            kcal: 310,
            protein: 30,
            carbs: 45,
            fat: 2,
            icon: '🥤'
          }
        ]
      },
      {
        id: 'slot_dinner_bulk',
        key: 'dinner',
        label: 'شام',
        timeStart: '20:30',
        timeEnd: '22:00',
        note: 'شام سیرکننده غنی از پتاسیم و پروتئین تمیز.',
        items: [
          {
            id: 'item_turkey_sweet_potato',
            name: 'خوراک سینه بوقلمون با پوره سیب‌زمینی و روغن زیتون',
            foodType: 'پروتئین باکیفیت و کربوهیدرات',
            amount: '۲۰۰ گرم بوقلمون + ۲۰۰ گرم پوره',
            count: 1,
            unit: 'پرس',
            kcal: 460,
            protein: 48,
            carbs: 44,
            fat: 8,
            icon: '🍲'
          }
        ]
      },
      {
        id: 'slot_snack_3_bulk',
        key: 'snack3',
        label: 'میان‌وعده قبل خواب',
        timeStart: '23:00',
        timeEnd: '23:45',
        note: 'پنیر لور یا ماست چکیده کم‌نمک با گردو.',
        items: [
          {
            id: 'item_cottage_cheese',
            name: 'پنیر کاتیج یا ریکوتا کم‌چرب با دانه چیا',
            foodType: 'کازئین و اسیدآمینه شبانه',
            amount: '۱۲۰ گرم',
            count: 120,
            unit: 'گرم',
            kcal: 140,
            protein: 18,
            carbs: 4,
            fat: 6,
            icon: '🧀'
          }
        ]
      }
    ]
  },
  {
    id: 'tmpl_recomp_lifestyle',
    title: 'رژیم تثبیت وزن، ریکامپ و سلامت عمومی (Recomp & Health)',
    goal: 'maintenance',
    goalLabel: 'تثبیت وزن و ریکامپ',
    level: 'beginner',
    levelLabel: 'مبتدی تا متوسط',
    author: 'دپارتمان تغذیه و مربیگری BioPad',
    authorRole: 'admin',
    targetCalories: 2400,
    proteinGrams: 160,
    carbsGrams: 260,
    fatsGrams: 65,
    waterTargetLiters: 3,
    generalNotes: 'رژیم متعادل مناسب افراد شاغل و ورزشکاران عمومی برای ساخت عضله و حفظ تناسب اندام بدون افت انرژی.',
    meals: [
      {
        id: 'slot_breakfast_recomp',
        key: 'breakfast',
        label: 'صبحانه',
        timeStart: '07:00',
        timeEnd: '08:30',
        note: 'صبحانه استاندارد ایرانی با نان سنگک و پروتئین.',
        items: [
          {
            id: 'item_recomp_breakfast',
            name: 'نان سنگک با پنیر کم‌چرب، گردو و خیار و گوجه',
            foodType: 'صبحانه سنتی متعادل',
            amount: '۲ کف دست + ۳۰ گرم پنیر + ۲ عدد گردو',
            count: 1,
            unit: 'پرس',
            kcal: 320,
            protein: 16,
            carbs: 38,
            fat: 12,
            icon: '🥖'
          },
          {
            id: 'item_recomp_egg',
            name: 'تخم‌مرغ آب‌پز عسلی',
            foodType: 'پروتئین باکیفیت',
            amount: '۲ عدد',
            count: 2,
            unit: 'عدد',
            kcal: 140,
            protein: 13,
            carbs: 1,
            fat: 9,
            icon: '🥚'
          }
        ]
      },
      {
        id: 'slot_snack_1_recomp',
        key: 'snack1',
        label: 'میان‌وعده ۱',
        timeStart: '10:00',
        timeEnd: '11:00',
        note: 'میوه تازه فصلی.',
        items: [
          {
            id: 'item_fruit_orange',
            name: 'پرتقال یا سیب متوسط',
            foodType: 'میوه و ویتامین C',
            amount: '۱ عدد',
            count: 1,
            unit: 'عدد',
            kcal: 80,
            protein: 1,
            carbs: 19,
            fat: 0,
            icon: '🍊'
          }
        ]
      },
      {
        id: 'slot_lunch_recomp',
        key: 'lunch',
        label: 'ناهار',
        timeStart: '13:00',
        timeEnd: '14:30',
        note: 'خوراک عدسی یا جوجه‌کباب با برنج کته.',
        items: [
          {
            id: 'item_joojeh_rice',
            name: 'جوجه‌کباب با فیله مرغ + برنج کته با ماست کم‌چرب',
            foodType: 'پروتئین و کربوهیدرات',
            amount: '۱ پرس استاندارد',
            count: 1,
            unit: 'پرس',
            kcal: 580,
            protein: 52,
            carbs: 62,
            fat: 12,
            icon: '🍢'
          }
        ]
      },
      {
        id: 'slot_snack_2_recomp',
        key: 'snack2',
        label: 'میان‌وعده ۲',
        timeStart: '17:00',
        timeEnd: '18:00',
        note: 'میان‌وعده قبل تمرین یا عصرانه.',
        items: [
          {
            id: 'item_tea_dates',
            name: 'چای تازه‌دم با ۲ عدد خرما و بادام',
            foodType: 'کربوهیدرات طبیعی',
            amount: '۱ لیوان + ۲ خرما + ۱۰ بادام',
            count: 1,
            unit: 'واحد',
            kcal: 140,
            protein: 3,
            carbs: 22,
            fat: 6,
            icon: '☕'
          }
        ]
      },
      {
        id: 'slot_dinner_recomp',
        key: 'dinner',
        label: 'شام',
        timeStart: '20:30',
        timeEnd: '21:30',
        note: 'خوراک لوبیا چیتی با قارچ و لیموترش.',
        items: [
          {
            id: 'item_beans_stew',
            name: 'خوراک لوبیا چیتی با قارچ و سالاد شیرازی',
            foodType: 'پروتئین گیاهی و فیبر',
            amount: '۱ کاسه متوسط',
            count: 1,
            unit: 'کاسه',
            kcal: 380,
            protein: 21,
            carbs: 58,
            fat: 6,
            icon: '🍲'
          }
        ]
      }
    ]
  }
];

export function loadDietTemplates() {
  if (!fs.existsSync(TEMPLATES_FILE)) {
    try {
      atomicWrite(TEMPLATES_FILE, JSON.stringify(DEFAULT_SYSTEM_DIET_TEMPLATES, null, 2));
      return DEFAULT_SYSTEM_DIET_TEMPLATES;
    } catch (e) {
      console.warn('[diet-templates] Could not seed default file:', e.message);
      return DEFAULT_SYSTEM_DIET_TEMPLATES;
    }
  }

  try {
    const raw = fs.readFileSync(TEMPLATES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_SYSTEM_DIET_TEMPLATES;
  } catch (err) {
    console.error('[diet-templates] Error loading templates:', err.message);
    return DEFAULT_SYSTEM_DIET_TEMPLATES;
  }
}

export function saveDietTemplate(tmpl) {
  if (!tmpl || typeof tmpl !== 'object') {
    throw new Error('Valid diet template object required');
  }

  const list = loadDietTemplates();
  const cleanId = tmpl.id ? String(tmpl.id).trim() : `tmpl_${Date.now()}`;
  const now = new Date().toISOString();

  const record = {
    ...tmpl,
    id: cleanId,
    title: tmpl.title ? String(tmpl.title).trim() : 'رژیم عمومی جدید',
    updatedAt: now,
    createdAt: tmpl.createdAt || now,
    meals: Array.isArray(tmpl.meals) ? tmpl.meals : []
  };

  const idx = list.findIndex(t => t.id === cleanId);
  if (idx >= 0) {
    list[idx] = record;
  } else {
    list.unshift(record);
  }

  atomicWrite(TEMPLATES_FILE, JSON.stringify(list, null, 2));
  return { ok: true, template: record, templates: list };
}

export function deleteDietTemplate(tmplId) {
  if (!tmplId) throw new Error('tmplId required');
  const list = loadDietTemplates();
  const filtered = list.filter(t => t.id !== String(tmplId).trim());
  atomicWrite(TEMPLATES_FILE, JSON.stringify(filtered, null, 2));
  return { ok: true, templates: filtered };
}
