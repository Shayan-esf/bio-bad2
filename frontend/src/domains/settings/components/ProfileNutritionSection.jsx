import { Section } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DIETARY_STYLE_OPTIONS } from '@shared/lib/profile/profile-model.js'
import { COOKING_PREF_OPTIONS, MEAL_VARIETY_OPTIONS } from './ProfileFieldEditSheet.jsx'
import { SettingsIllustratedRow } from './SettingsIllustration.jsx'

export default function ProfileNutritionSection({
  isFa = true,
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
  const tr = (fa, en) => (isFa ? fa : en)
  const fmt = v => (isFa ? toPersianDigits(v) : String(v))
  return (
    <Section title={tr('تغذیه', 'Nutrition')}>
      <SettingsIllustratedRow
        illustration="apple"
        title={tr('نوع رژیم', 'Diet Type')}
        value={isFa ? (DIETARY_STYLE_OPTIONS.find(d => d.id === profile.dietaryStyle)?.labelFa || 'متعادل') : (DIETARY_STYLE_OPTIONS.find(d => d.id === profile.dietaryStyle)?.labelEn || profile.dietaryStyle || 'Balanced')}
        onClick={() => openEdit('dietaryStyle', 'سبک و الگوی تغذیه', 'رژیم غذایی و چارچوب ماکروها', profile.dietaryStyle, 9)}
      />
      <SettingsIllustratedRow
        illustration="allergy"
        title={tr('حساسیت و محدودیت', 'Allergies & Restrictions')}
        value={isFa ? formattedAllergies : (profile.allergies?.length ? `${profile.allergies.length} listed` : 'None')}
        onClick={() => openEdit('allergies', 'حساسیت‌های غذایی', 'غذاهای آلرژی‌زا و ممنوعه', profile.allergies)}
      />
      <SettingsIllustratedRow
        illustration="meal"
        title={tr('وعده‌های روز', 'Daily Meals')}
        value={isFa ? formattedDailyMeals : `${profile.dailyMeals || 3} meals`}
        onClick={() => openEdit('dailyMeals', 'تعداد وعده‌های غذایی در روز', 'تقسیم کالری و پروتئین بین وعده‌ها', profile.dailyMeals)}
      />
      <SettingsIllustratedRow
        illustration="fasting"
        title={tr('فستینگ', 'Fasting')}
        value={isFa ? `${fmt(profile.fastingHours || 14)} ساعت` : `${fmt(profile.fastingHours || 14)} h`}
        onClick={() => openEdit('fastingHours', 'پنجره فستینگ و ناشتایی', 'ساعات ناشتایی متناوب', profile.fastingHours)}
      />
      <SettingsIllustratedRow
        illustration="cooking"
        title={tr('آشپزی', 'Cooking Preference')}
        value={isFa ? (COOKING_PREF_OPTIONS.find(c => c.id === profile.cookingPreference)?.titleFa || 'آشپزی سریع') : (COOKING_PREF_OPTIONS.find(c => c.id === profile.cookingPreference)?.titleEn || profile.cookingPreference || 'Quick')}
        onClick={() => openEdit('cooking', 'سبک آشپزی', 'میزان زمان در دسترس برای پخت غذا', profile.cookingPreference)}
      />
      <SettingsIllustratedRow
        illustration="meal-variety"
        title={tr('تنوع وعده‌ها', 'Meal Variety')}
        value={isFa ? (MEAL_VARIETY_OPTIONS.find(m => m.id === profile.mealVariety)?.titleFa || 'تنوع متعادل') : (MEAL_VARIETY_OPTIONS.find(m => m.id === profile.mealVariety)?.titleEn || profile.mealVariety || 'Balanced')}
        onClick={() => openEdit('variety', 'تنوع غذایی در طول هفته', 'میزان تغییر در منوی روزانه', profile.mealVariety)}
      />
      <SettingsIllustratedRow
        illustration="disliked-foods"
        title={tr('غذاهایی که دوست نداری', 'Disliked Foods')}
        value={profile.dislikedFoods?.length ? (isFa ? `${fmt(profile.dislikedFoods.length)} مورد` : `${fmt(profile.dislikedFoods.length)} items`) : tr('تعیین نشده', 'Not set')}
        onClick={() => openEdit('dislikedFoods', 'غذاهای نامطلوب', 'حذف اقلام نامطلوب از منوی پیشنهادی', profile.dislikedFoods)}
      />
      <SettingsIllustratedRow
        illustration="household"
        title={tr('تعداد افراد خانه', 'Household Size')}
        value={isFa ? `${fmt(profile.householdSize || 2)} نفر` : `${fmt(profile.householdSize || 2)} people`}
        onClick={() => openEdit('householdSize', 'تعداد افراد خانواده', 'محاسبه حجم آشپزی و سهم‌بندی', profile.householdSize)}
      />
      <SettingsIllustratedRow
        illustration="eating-pattern"
        title={tr('الگوی غذا خوردن و کنترل پرخوری', 'Eating Pattern & Control')}
        subtitle={tr('سنجش مقاومت در برابر پرخوری هیجانی و موقعیتی', 'Emotional & situational eating check')}
        value={patternScore ? (isFa ? `${fmt(patternScore.percentage)}٪ (${patternScore.labelFa})` : `${fmt(patternScore.percentage)}%`) : tr('ارزیابی نشده', 'Not assessed')}
        onClick={() => openEatingAssessment('pattern')}
      />
      <SettingsIllustratedRow
        illustration="eating-safety"
        title={tr('ایمنی غذا خوردن', 'Eating Safety')}
        subtitle={tr('غربالگری رفتارهای پرخطر و وسواس وزنی', 'Screening for disordered patterns')}
        value={safetyScore ? (isFa ? safetyScore.labelFa : 'Assessed') : tr('ارزیابی نشده', 'Not assessed')}
        onClick={() => openEatingAssessment('safety')}
      />
      <SettingsIllustratedRow
        illustration="sun"
        title={tr('شاخص بهزیستی', 'Wellbeing Index')}
        subtitle={tr('نشاط روحی، کیفیت خواب و آرامش در دو هفته اخیر', 'Mood, sleep & calm over the last 2 weeks')}
        value={wellbeingScore ? `${fmt(wellbeingScore.percentage)}${isFa ? '٪' : '%'}` : tr('ارزیابی نشده', 'Not assessed')}
        onClick={() => openEatingAssessment('wellbeing')}
      />
      <SettingsIllustratedRow
        illustration="nutrition-plan"
        title={tr('ساخت دوباره برنامهٔ تغذیه', 'Rebuild Nutrition Plan')}
        subtitle={tr('کالری، وعده‌ها و غذاهات؛ با همون صفحه‌های شروع', 'Update calories, meals & food preferences')}
        onClick={onRegenerateNutrition}
      />
    </Section>
  )
}
