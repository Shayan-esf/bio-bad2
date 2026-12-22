import { Section } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DIETARY_STYLE_OPTIONS } from '@shared/lib/profile/profile-model.js'
import { COOKING_PREF_OPTIONS, MEAL_VARIETY_OPTIONS } from './ProfileFieldEditSheet.jsx'
import { SettingsIllustratedRow } from './SettingsIllustration.jsx'

export default function ProfileNutritionSection({
  profile,
  formattedAllergies,
  formattedDailyMeals,
  patternScore,
  safetyScore,
  wellbeingScore,
  openEdit,
  openEatingAssessment,
  onRegenerateNutrition,
}) {
  return (
    <Section title="تغذیه">
      <SettingsIllustratedRow
        illustration="apple"
        title="نوع رژیم"
        value={DIETARY_STYLE_OPTIONS.find(d => d.id === profile.dietaryStyle)?.labelFa || 'متعادل'}
        onClick={() => openEdit('dietaryStyle', 'سبک و الگوی تغذیه', 'رژیم غذایی و چارچوب ماکروها', profile.dietaryStyle, 9)}
      />
      <SettingsIllustratedRow
        illustration="allergy"
        title="حساسیت و محدودیت"
        value={formattedAllergies}
        onClick={() => openEdit('allergies', 'حساسیت‌های غذایی', 'غذاهای آلرژی‌زا و ممنوعه', profile.allergies)}
      />
      <SettingsIllustratedRow
        illustration="meal"
        title="وعده‌های روز"
        value={formattedDailyMeals}
        onClick={() => openEdit('dailyMeals', 'تعداد وعده‌های غذایی در روز', 'تقسیم کالری و پروتئین بین وعده‌ها', profile.dailyMeals)}
      />
      <SettingsIllustratedRow
        illustration="fasting"
        title="فستینگ"
        value={`${toPersianDigits(profile.fastingHours || 14)} ساعت`}
        onClick={() => openEdit('fastingHours', 'پنجره فستینگ و ناشتایی', 'ساعات ناشتایی متناوب', profile.fastingHours)}
      />
      <SettingsIllustratedRow
        illustration="cooking"
        title="آشپزی"
        value={COOKING_PREF_OPTIONS.find(c => c.id === profile.cookingPreference)?.titleFa || 'آشپزی سریع'}
        onClick={() => openEdit('cooking', 'سبک آشپزی', 'میزان زمان در دسترس برای پخت غذا', profile.cookingPreference)}
      />
      <SettingsIllustratedRow
        illustration="meal-variety"
        title="تنوع وعده‌ها"
        value={MEAL_VARIETY_OPTIONS.find(m => m.id === profile.mealVariety)?.titleFa || 'تنوع متعادل'}
        onClick={() => openEdit('variety', 'تنوع غذایی در طول هفته', 'میزان تغییر در منوی روزانه', profile.mealVariety)}
      />
      <SettingsIllustratedRow
        illustration="disliked-foods"
        title="غذاهایی که دوست نداری"
        value={profile.dislikedFoods?.length ? `${toPersianDigits(profile.dislikedFoods.length)} مورد` : 'تعیین نشده'}
        onClick={() => openEdit('dislikedFoods', 'غذاهای نامطلوب', 'حذف اقلام نامطلوب از منوی پیشنهادی', profile.dislikedFoods)}
      />
      <SettingsIllustratedRow
        illustration="household"
        title="تعداد افراد خانه"
        value={`${toPersianDigits(profile.householdSize || 2)} نفر`}
        onClick={() => openEdit('householdSize', 'تعداد افراد خانواده', 'محاسبه حجم آشپزی و سهم‌بندی', profile.householdSize)}
      />
      <SettingsIllustratedRow
        illustration="eating-pattern"
        title="الگوی غذا خوردن و کنترل پرخوری"
        subtitle="سنجش مقاومت در برابر پرخوری هیجانی و موقعیتی"
        value={patternScore ? `${toPersianDigits(patternScore.percentage)}٪ (${patternScore.labelFa})` : 'ارزیابی نشده'}
        onClick={() => openEatingAssessment('pattern')}
      />
      <SettingsIllustratedRow
        illustration="eating-safety"
        title="ایمنی غذا خوردن"
        subtitle="غربالگری رفتارهای پرخطر و وسواس وزنی"
        value={safetyScore ? safetyScore.labelFa : 'ارزیابی نشده'}
        onClick={() => openEatingAssessment('safety')}
      />
      <SettingsIllustratedRow
        illustration="sun"
        title="شاخص بهزیستی"
        subtitle="نشاط روحی، کیفیت خواب و آرامش در دو هفته اخیر"
        value={wellbeingScore ? `${toPersianDigits(wellbeingScore.percentage)}٪` : 'ارزیابی نشده'}
        onClick={() => openEatingAssessment('wellbeing')}
      />
      <SettingsIllustratedRow
        illustration="nutrition-plan"
        title="ساخت دوباره برنامهٔ تغذیه"
        subtitle="کالری، وعده‌ها و غذاهات؛ با همون صفحه‌های شروع"
        onClick={onRegenerateNutrition}
      />
    </Section>
  )
}
