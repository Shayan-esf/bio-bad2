/**
 * Sports Nutrition Presets Catalog for Coaches and Athletes
 * 4 science-backed 7-day athletic diet templates leveraging high-protein dataset
 */

import { WEEK_DAYS_FA } from './diet-service.js'

export const SPORTS_DIET_PRESETS = [
  {
    id: 'preset_lean_hypertrophy',
    nameFa: 'رژیم افزایش حجم خالص و هایپرتروفی عضلانی',
    badgeFa: 'حجم خشک ۲.۲g/kg',
    tag: 'hypertrophy',
    icon: '💪',
    targetKcalAvg: 2650,
    proteinAvg: 175,
    carbsAvg: 285,
    fatAvg: 65,
    descriptionFa: 'طراحی‌شده برای هایپرتروفی عضلانی با سهم بالای سینه مرغ، سالمون، اوتمیل، گوشت لخم گوساله و پروتئین وی با زمان‌بندی دقیق قبل و بعد تمرین.',
    colorGradient: 'from-blue-600 to-indigo-600',
    tags: ['حجم خشک', 'پروتئین بالا', 'کربو هوشمند'],
    generatePlan: (coachName = 'مربی فیتنس') => buildWeeklyPlan({
      title: 'رژیم افزایش حجم خالص و هایپرتروفی عضلانی',
      coachName,
      baseKcal: 2650,
      baseProtein: 175,
      baseCarbs: 285,
      baseFat: 65,
      dailyMealsFactory: (dayIdx) => {
        const isLegDay = dayIdx === 2
        return {
          isRestDay: dayIdx === 3,
          coachNotes: isLegDay
            ? 'روز سنگین پا؛ کربوهیدرات ناهار و قبل تمرین ۱۰۰٪ مصرف شود.'
            : dayIdx === 3
            ? 'روز استراحت و ریکاوری فعال؛ آب فراوان و خواب کافی.'
            : 'پروتکل پروتئین ۵ وعده‌ای جهت حفظ سنتز پروتئین عضلانی (MPS).',
          meals: {
            breakfast: [
              { id: `lh_b1_${dayIdx}`, name: 'جو دو سر پرک با شیر کم‌چرب و عسل', amount: '۷۰ گرم', kcal: 320, protein: 12, carbs: 54, fat: 6, gi: 50 },
              { id: `lh_b2_${dayIdx}`, name: 'سفیده و تخم‌مرغ کامل آب‌پز', amount: '۲ تخم‌مرغ + ۲ سفیده', kcal: 220, protein: 26, carbs: 2, fat: 10, gi: 0 },
            ],
            lunch: [
              { id: `lh_l1_${dayIdx}`, name: 'سینه مرغ گریل‌شده با لیمو و زعفران', amount: '۲۰۰ گرم', kcal: 330, protein: 62, carbs: 0, fat: 7, gi: 0 },
              { id: `lh_l2_${dayIdx}`, name: 'برنج کته قهوه‌ای یا سفید ایرانی', amount: '۲۲۰ گرم', kcal: 285, protein: 6, carbs: 62, fat: 2, gi: 58 },
              { id: `lh_l3_${dayIdx}`, name: 'سالاد فصل با روغن زیتون فرابکر', amount: '۱ کاسه', kcal: 90, protein: 2, carbs: 6, fat: 7, gi: 20 },
            ],
            dinner: [
              { id: `lh_d1_${dayIdx}`, name: 'فیله سالمون آلاسکا یا قزل‌آلا تنوری', amount: '۱۸۰ گرم', kcal: 306, protein: 45, carbs: 0, fat: 12, gi: 0 },
              { id: `lh_d2_${dayIdx}`, name: 'سیب‌زمینی تنوری با ادویه باربیکیو', amount: '۲۰۰ گرم', kcal: 174, protein: 4, carbs: 40, fat: 0, gi: 65 },
              { id: `lh_d3_${dayIdx}`, name: 'سبزیجات بخارپز (بروکلی، قارچ)', amount: '۱۰۰ گرم', kcal: 45, protein: 3, carbs: 8, fat: 0, gi: 25 },
            ],
            snack: [
              { id: `lh_s1_${dayIdx}`, name: 'شیک پروتئین وی ایزوله + موز', amount: '۱ اسکوپ (۳۰g) + ۱ موز', kcal: 225, protein: 27, carbs: 28, fat: 1, gi: 52 },
              { id: `lh_s2_${dayIdx}`, name: 'مغز بادام درختی خام', amount: '۳۰ گرم', kcal: 173, protein: 6, carbs: 6, fat: 15, gi: 15 },
              { id: `lh_s3_${dayIdx}`, name: 'ماست یونانی پرپروتئین ایسلندی', amount: '۱۵۰ گرم', kcal: 110, protein: 15, carbs: 6, fat: 2, gi: 35 },
            ]
          }
        }
      }
    })
  },
  {
    id: 'preset_contest_prep_shred',
    nameFa: 'رژیم کات مسابقه‌ای و چربی‌سوزی حداکثری (Shred)',
    badgeFa: 'تراکم پروتئین > ۴۰٪',
    tag: 'cutting',
    icon: '🔥',
    targetKcalAvg: 1950,
    proteinAvg: 190,
    carbsAvg: 150,
    fatAvg: 40,
    descriptionFa: 'پروتئین خالص بالا برای جلوگیری از تخریب بافت عضلانی در کسری کالری، منابع لخم (سفیده، بوقلمون، تن ماهی در آب، میگو)، کنترل دقیق سدیم و کربوهای شاخص قندی پایین.',
    colorGradient: 'from-rose-600 to-amber-600',
    tags: ['کات مسابقه‌ای', 'تراکم پروتئین بالا', 'کربو کنترل‌شده'],
    generatePlan: (coachName = 'مربی فیتنس') => buildWeeklyPlan({
      title: 'رژیم کات مسابقه‌ای و چربی‌سوزی حداکثری (Shred)',
      coachName,
      baseKcal: 1950,
      baseProtein: 190,
      baseCarbs: 150,
      baseFat: 40,
      dailyMealsFactory: (dayIdx) => ({
        isRestDay: dayIdx === 6,
        coachNotes: dayIdx === 6
          ? 'روز استراحت هفتگی؛ حفظ دقیق سقف کالری، کربوهیدرات ثابت.'
          : 'تاکید بر نوشیدن ۴ لیتر آب در روز و حذف قندهای ساده جهت حداکثر تفکیک عضلانی.',
        meals: {
          breakfast: [
            { id: `sh_b1_${dayIdx}`, name: 'سفیده تخم‌مرغ آب‌پز با گوجه و اسفناج', amount: '۵ عدد سفیده', kcal: 85, protein: 18, carbs: 2, fat: 0, gi: 15 },
            { id: `sh_b2_${dayIdx}`, name: 'جو دوسر پرک پخته با آب و دارچین', amount: '۴۰ گرم', kcal: 155, protein: 6, carbs: 27, fat: 2.5, gi: 45 },
          ],
          lunch: [
            { id: `sh_l1_${dayIdx}`, name: 'سینه بوقلمون گریل‌شده بدون چربی', amount: '۲۲۰ گرم', kcal: 297, protein: 64, carbs: 0, fat: 1.5, gi: 0 },
            { id: `sh_l2_${dayIdx}`, name: 'سیب‌زمینی آب‌پز یا کته قهوه‌ای کم‌حجم', amount: '۱۵۰ گرم', kcal: 130, protein: 3, carbs: 30, fat: 0, gi: 55 },
            { id: `sh_l3_${dayIdx}`, name: 'کلم بروکلی بخارپز با آبلیمو', amount: '۱۵۰ گرم', kcal: 50, protein: 4, carbs: 8, fat: 0, gi: 15 },
          ],
          dinner: [
            { id: `sh_d1_${dayIdx}`, name: 'کنسرو تن ماهی در آب‌نمک (آبکش‌شده)', amount: '۱ قوطی (۱۲۰g)', kcal: 130, protein: 29, carbs: 0, fat: 1, gi: 0 },
            { id: `sh_d2_${dayIdx}`, name: 'میگو گریل یا آب‌پز', amount: '۱۰۰ گرم', kcal: 99, protein: 20, carbs: 1, fat: 1.5, gi: 0 },
            { id: `sh_d3_${dayIdx}`, name: 'سالاد سبز (کاهو، خیار، سس سرکه سیب)', amount: '۱ کاسه بزرگ', kcal: 45, protein: 2, carbs: 8, fat: 0.5, gi: 15 },
          ],
          snack: [
            { id: `sh_s1_${dayIdx}`, name: 'پروتئین وی ایزوله با آب یخ', amount: '۱.۵ اسکوپ (۴۵g)', kcal: 165, protein: 38, carbs: 1.5, fat: 0.5, gi: 30 },
            { id: `sh_s2_${dayIdx}`, name: 'پنیر کاتیج کم‌چرب فیتنس', amount: '۱۰۰ گرم', kcal: 98, protein: 12.5, carbs: 2.7, fat: 4.5, gi: 30 },
            { id: `sh_s3_${dayIdx}`, name: 'خیار و ساقه کرفس تازه', amount: '۲۰۰ گرم', kcal: 30, protein: 1.5, carbs: 5, fat: 0, gi: 15 },
          ]
        }
      })
    })
  },
  {
    id: 'preset_plant_powered_strength',
    nameFa: 'رژیم قدرت و بدنسازی گیاهی (Plant-Powered)',
    badgeFa: 'پروتئین کامل وگان',
    tag: 'vegan',
    icon: '🌱',
    targetKcalAvg: 2450,
    proteinAvg: 150,
    carbsAvg: 300,
    fatAvg: 60,
    descriptionFa: 'تامین کامل آمینواسیدهای ضروری (BCAA) با ترکیب هوشمند سیتان (گوشت گندم)، توفو سفت، تمپه، ادامامه، عدس، پودر اسپیرولینا و کینوا.',
    colorGradient: 'from-emerald-600 to-teal-600',
    tags: ['گیاهی وگان', 'سیتان و تمپه', 'فیبر و ریزمغذی عالی'],
    generatePlan: (coachName = 'مربی فیتنس') => buildWeeklyPlan({
      title: 'رژیم قدرت و بدنسازی گیاهی (Plant-Powered)',
      coachName,
      baseKcal: 2450,
      baseProtein: 150,
      baseCarbs: 300,
      baseFat: 60,
      dailyMealsFactory: (dayIdx) => ({
        isRestDay: dayIdx === 4,
        coachNotes: 'ترکیب روزانه پروتئین‌های حبوبات و غلات برای رسیدن به پروفایل کامل آمینواسیدی.',
        meals: {
          breakfast: [
            { id: `pl_b1_${dayIdx}`, name: 'اوتمیل غنی‌شده با دانه چیا و پودر اسپیرولینا', amount: '۶۰g جو + ۱۰g چیا + ۵g اسپیرولینا', kcal: 310, protein: 15, carbs: 48, fat: 6, gi: 45 },
            { id: `pl_b2_${dayIdx}`, name: 'توفو تفت‌داده شده با زردچوبه و پاپریکا', amount: '۱۵۰ گرم', kcal: 125, protein: 13, carbs: 2.5, fat: 6, gi: 15 },
          ],
          lunch: [
            { id: `pl_l1_${dayIdx}`, name: 'سیتان گریل‌شده (استیک گیاهی گلوتن)', amount: '۱۸۰ گرم', kcal: 198, protein: 38, carbs: 6, fat: 2, gi: 25 },
            { id: `pl_l2_${dayIdx}`, name: 'برنج قهوه‌ای با عدس و کشمش پلویی', amount: '۲۵۰ گرم', kcal: 360, protein: 16, carbs: 68, fat: 3, gi: 52 },
            { id: `pl_l3_${dayIdx}`, name: 'سویا سبز ادامامه پخته با نمک دریا', amount: '۱۰۰ گرم', kcal: 122, protein: 12.4, carbs: 11, fat: 6.4, gi: 20 },
          ],
          dinner: [
            { id: `pl_d1_${dayIdx}`, name: 'تمپه سویای تفت‌داده با سبزیجات و پوره سیب‌زمینی', amount: '۱۵۰ گرم تمپه + ۱۵۰ گرم سیب‌زمینی', kcal: 420, protein: 30, carbs: 38, fat: 17, gi: 40 },
            { id: `pl_d2_${dayIdx}`, name: 'سالاد اسفناج، گوجه، کلم بروکلی با گردو', amount: '۱ کاسه', kcal: 120, protein: 4, carbs: 8, fat: 9, gi: 20 },
          ],
          snack: [
            { id: `pl_s1_${dayIdx}`, name: 'کره بادام زمینی طبیعی روی نان تست جو', amount: '۳۰ گرم کره + ۲ تست', kcal: 320, protein: 14, carbs: 32, fat: 16, gi: 45 },
            { id: `pl_s2_${dayIdx}`, name: 'تخم کدو بو داده و مغز بادام', amount: '۳۵ گرم', kcal: 200, protein: 10, carbs: 6, fat: 16, gi: 15 },
          ]
        }
      })
    })
  },
  {
    id: 'preset_athletic_keto',
    nameFa: 'رژیم کتوژنیک ورزشی (Athletic Low-Carb / Keto)',
    badgeFa: 'کربوهیدرات زیر ۳۰ گرم',
    tag: 'keto',
    icon: '🥑',
    targetKcalAvg: 2350,
    proteinAvg: 160,
    carbsAvg: 25,
    fatAvg: 170,
    descriptionFa: 'سازگار با فاز کتو-آداپتیشن با منابع باکیفیت چربی‌های مفید و پروتئین بالا: ماهی سالمون، استیک راسته گوساله، تخم‌مرغ کامل، پنیر پارمسان، روغن زیتون و آووکادو.',
    colorGradient: 'from-amber-600 to-yellow-600',
    tags: ['کتوژنیک ورزشی', 'کربو بسیار پایین', 'چربی‌های سالم'],
    generatePlan: (coachName = 'مربی فیتنس') => buildWeeklyPlan({
      title: 'رژیم کتوژنیک ورزشی (Athletic Low-Carb / Keto)',
      coachName,
      baseKcal: 2350,
      baseProtein: 160,
      baseCarbs: 25,
      baseFat: 170,
      dailyMealsFactory: (dayIdx) => ({
        isRestDay: dayIdx === 5,
        coachNotes: 'کنترل دقیق سدیم و الکترولیت‌ها (پتاسیم و منیزیم) برای پیشگیری از خستگی کتوزی.',
        meals: {
          breakfast: [
            { id: `kt_b1_${dayIdx}`, name: 'املت تخم‌مرغ با کره طبیعی و پنیر پارمسان', amount: '۳ تخم‌مرغ + ۲۰g پارمسان', kcal: 370, protein: 26, carbs: 2, fat: 28, gi: 0 },
            { id: `kt_b2_${dayIdx}`, name: 'آووکادو تازه با نمک هیمالیا و فلفل سیاه', amount: 'نصف آووکادو (۱۰۰g)', kcal: 160, protein: 2, carbs: 3, fat: 15, gi: 15 },
          ],
          lunch: [
            { id: `kt_l1_${dayIdx}`, name: 'استیک راسته گوساله آبدار گریل‌شده', amount: '۲۲۰ گرم', kcal: 380, protein: 48, carbs: 0, fat: 20, gi: 0 },
            { id: `kt_l2_${dayIdx}`, name: 'سالاد سبز کاهو و اسفناج با روغن زیتون فرابکر', amount: '۱ کاسه + ۲ قاشق روغن', kcal: 240, protein: 2, carbs: 4, fat: 26, gi: 15 },
          ],
          dinner: [
            { id: `kt_d1_${dayIdx}`, name: 'فیله سالمون گریل‌شده با سس کره و لیمو', amount: '۲۰۰ گرم', kcal: 410, protein: 44, carbs: 0, fat: 25, gi: 0 },
            { id: `kt_d2_${dayIdx}`, name: 'قارچ و مارچوبه تفت‌داده با کره', amount: '۱۵۰ گرم', kcal: 130, protein: 5, carbs: 5, fat: 10, gi: 15 },
          ],
          snack: [
            { id: `kt_s1_${dayIdx}`, name: 'مغز بادام درختی و گردو', amount: '۴۰ گرم', kcal: 245, protein: 7, carbs: 4, fat: 22, gi: 15 },
            { id: `kt_s2_${dayIdx}`, name: 'پنیر کاتیج با تخم کدو بوداده', amount: '۱۰۰g کاتیج + ۱۵g تخم کدو', kcal: 185, protein: 17, carbs: 4, fat: 11, gi: 25 },
          ]
        }
      })
    })
  }
]

/**
 * Helper to build complete 7-day plan from factory
 */
export function buildWeeklyPlan({ title, coachName, baseKcal, baseProtein, baseCarbs, baseFat, dailyMealsFactory }) {
  const weeklyDays = {}
  for (const day of WEEK_DAYS_FA) {
    const dayData = dailyMealsFactory(day.idx)
    weeklyDays[day.idx] = {
      dayName: day.name,
      isRestDay: Boolean(dayData.isRestDay),
      targetKcal: baseKcal,
      proteinGrams: baseProtein,
      carbsGrams: baseCarbs,
      fatGrams: baseFat,
      coachNotes: dayData.coachNotes || '',
      meals: dayData.meals || { breakfast: [], lunch: [], dinner: [], snack: [] }
    }
  }

  return {
    id: `plan_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    title,
    author: coachName || 'مربی فیتنس',
    authorRole: 'coach',
    isCoachPrescribed: true,
    coachName: coachName || 'مربی فیتنس',
    createdAt: new Date().toISOString().split('T')[0],
    updatedAt: new Date().toISOString().split('T')[0],
    notes: 'برنامه تغذیه ورزشی اختصاصی تنظیم‌شده بر اساس اصول فیزیولوژی و هایپرتروفی.',
    weeklyDays
  }
}
