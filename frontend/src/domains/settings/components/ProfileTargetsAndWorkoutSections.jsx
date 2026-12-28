import { Section } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  OCCUPATION_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  WORKOUT_LOCATION_OPTIONS,
} from '@shared/lib/profile/profile-model.js'
import {
  PREVIOUS_JOURNEY_OPTIONS,
  INTENSITY_OPTIONS,
  FITNESS_LEVEL_OPTIONS,
} from './ProfileFieldEditSheet.jsx'
import { SettingsIllustratedRow } from './SettingsIllustration.jsx'

export function ProfileTargetsAndLifestyleSections({ isFa = true, profile, openEdit, onRegenerateNutrition }) {
  const tr = (fa, en) => (isFa ? fa : en)
  const fmt = v => (isFa ? toPersianDigits(v) : String(v))
  return (
    <>
      <Section title={tr('هدف‌ها', 'Goals')}>
        <SettingsIllustratedRow
          illustration="flame"
          title={tr('کالری روزانه', 'Daily Calories')}
          subtitle={tr('محاسبه خودکار از وزن، قد و هدف', 'Auto-calculated from body stats & goal')}
          value={profile.dailyCalories ? (isFa ? `${fmt(profile.dailyCalories)} کالری` : `${fmt(profile.dailyCalories)} kcal`) : tr('تعیین نشده', 'Not set')}
          onClick={() => openEdit('calories', 'هدف کالری روزانه', 'سقف انرژی دریافتی متناسب با هدف', profile.dailyCalories, 9)}
        />
        <SettingsIllustratedRow
          illustration="macros"
          title={tr('مواد مغذی', 'Macros')}
          subtitle={tr('درصد کربوهیدرات / پروتئین / چربی · برای محاسبه دوباره بزن', 'Carbs / Protein / Fat % · tap to recalculate')}
          value={`${fmt(profile.macros.carbsPercent)}/${fmt(profile.macros.proteinPercent)}/${fmt(profile.macros.fatPercent)}${isFa ? '٪' : '%'}`}
          onClick={onRegenerateNutrition}
        />
        <SettingsIllustratedRow
          illustration="water"
          title={tr('آب', 'Water')}
          subtitle={tr('پیشنهاد بر اساس وزن و فعالیت روزانه', 'Suggested from weight & daily activity')}
          value={profile.dailyWaterMl ? (isFa ? `${fmt(profile.dailyWaterMl)} میلی‌لیتر` : `${fmt(profile.dailyWaterMl)} ml`) : tr('تعیین نشده', 'Not set')}
          onClick={() => openEdit('water', 'هدف هیدراتاسیون و آب روزانه', 'نوشیدن آب برای ریکاوری و دفع سموم', profile.dailyWaterMl)}
        />
        <SettingsIllustratedRow
          illustration="steps"
          title={tr('قدم روزانه', 'Daily Steps')}
          subtitle={tr('هدف فعالیت هوازی روزمره', 'Daily aerobic activity target')}
          value={profile.dailySteps ? fmt(profile.dailySteps) : tr('تعیین نشده', 'Not set')}
          onClick={() => openEdit('steps', 'هدف گام‌شمار روزانه', 'فعالیت هوازی و NEAT روزانه', profile.dailySteps)}
        />
      </Section>

      <Section title={tr('سبک زندگی', 'Lifestyle')}>
        <SettingsIllustratedRow
          illustration="occupation"
          title={tr('کار و روزمره', 'Occupation')}
          value={isFa ? (OCCUPATION_OPTIONS.find(o => o.id === profile.occupation)?.labelFa || 'دانش‌آموز یا دانشجو') : (OCCUPATION_OPTIONS.find(o => o.id === profile.occupation)?.labelEn || profile.occupation || 'Student')}
          onClick={() => openEdit('occupation', 'شغل و روزمره', 'وضعیت تحرک شغلی و برنامه روزانه', profile.occupation, 0)}
        />
        <SettingsIllustratedRow
          illustration="energy"
          title={tr('سطح فعالیت روزانه', 'Daily Activity')}
          value={isFa ? (DAILY_ACTIVITY_INTENSITY_OPTIONS.find(a => a.id === profile.dailyActivityLevel)?.labelFa?.split('،')[0] || 'کار فیزیکی سنگین') : (DAILY_ACTIVITY_INTENSITY_OPTIONS.find(a => a.id === profile.dailyActivityLevel)?.labelEn || profile.dailyActivityLevel || 'Moderate')}
          onClick={() => openEdit('dailyActivity', 'سطح فعالیت بدنی روزانه', 'میزان انرژی مصرفی در طول روز', profile.dailyActivityLevel, 0)}
        />
      </Section>
    </>
  )
}

export function ProfileWorkoutSection({
  isFa = true,
  profile,
  formattedFocusMuscles,
  formattedInjuries,
  openEdit,
  onRegenerateWorkout,
}) {
  const tr = (fa, en) => (isFa ? fa : en)
  const fmt = v => (isFa ? toPersianDigits(v) : String(v))
  return (
    <Section title={tr('تمرین', 'Workout')}>
      <SettingsIllustratedRow
        illustration="training-days"
        title={tr('روزهای تمرین در هفته', 'Training Days')}
        value={isFa ? `${fmt(profile.workoutDaysPerWeek || 4)} روز در هفته` : `${fmt(profile.workoutDaysPerWeek || 4)} days/wk`}
        onClick={() => openEdit('workoutDays', 'روزهای تمرین در هفته', 'تعداد جلسات تمرینی در برنامه هفتگی', profile.workoutDaysPerWeek, 12)}
      />
      <SettingsIllustratedRow
        illustration="home"
        title={tr('جای تمرین', 'Workout Location')}
        value={isFa ? (WORKOUT_LOCATION_OPTIONS.find(l => l.id === profile.workoutLocation)?.labelFa || 'خونه') : (WORKOUT_LOCATION_OPTIONS.find(l => l.id === profile.workoutLocation)?.labelEn || profile.workoutLocation || 'Gym')}
        onClick={() => openEdit('workoutLocation', 'محل تمرین و امکانات', 'تجهیزات و محیط تمرین در دسترس', profile.workoutLocation, 10)}
      />
      <SettingsIllustratedRow
        illustration="training-level"
        title={tr('سطح تمرین', 'Training Level')}
        value={isFa ? (FITNESS_LEVEL_OPTIONS.find(f => f.id === profile.fitnessLevel)?.titleFa || 'حرفه‌ای') : (FITNESS_LEVEL_OPTIONS.find(f => f.id === profile.fitnessLevel)?.titleEn || profile.fitnessLevel || 'Intermediate')}
        onClick={() => openEdit('fitnessLevel', 'سطح و سابقه تمرین', 'میزان آشنایی با حرکات و بار تمرینی', profile.fitnessLevel, 3)}
      />
      <SettingsIllustratedRow
        illustration="clock"
        title={tr('مدت هر جلسه', 'Session Duration')}
        value={isFa ? `${fmt(profile.sessionDurationMinutes || 60)} دقیقه` : `${fmt(profile.sessionDurationMinutes || 60)} min`}
        onClick={() => openEdit('duration', 'مدت زمان هر جلسه تمرین', 'زمان در دسترس برای تمرین و استراحت', profile.sessionDurationMinutes, 13)}
      />
      <SettingsIllustratedRow
        illustration="strength"
        title={tr('تمرکز تمرین', 'Focus Muscles')}
        value={isFa ? formattedFocusMuscles : (profile.focusMuscles?.length ? `${profile.focusMuscles.length} selected` : 'Balanced')}
        onClick={() => openEdit('focusMuscles', 'تمرکز عضلانی و تقارن', 'اولویت‌های هایپرتروفی و رشد', profile.focusMuscles, 14)}
      />
      <SettingsIllustratedRow
        illustration="history"
        title={tr('تجربهٔ قبلی', 'Previous Experience')}
        value={isFa ? (PREVIOUS_JOURNEY_OPTIONS.find(pj => pj.id === profile.previousJourney)?.titleFa || 'رسیدم و بیشتر می‌خوام') : (PREVIOUS_JOURNEY_OPTIONS.find(pj => pj.id === profile.previousJourney)?.titleEn || profile.previousJourney || 'Not set')}
        onClick={() => openEdit('previousJourney', 'تجربه قبلی از ورزش', 'سابقه موفقیت یا افت در برنامه‌های قبلی', profile.previousJourney, 3)}
      />
      <SettingsIllustratedRow
        illustration="intensity"
        title={tr('شدت دلخواه', 'Preferred Intensity')}
        value={isFa ? (INTENSITY_OPTIONS.find(i => i.id === profile.workoutIntensity)?.titleFa || 'یه کم چالشی') : (INTENSITY_OPTIONS.find(i => i.id === profile.workoutIntensity)?.titleEn || profile.workoutIntensity || 'Moderate')}
        onClick={() => openEdit('intensity', 'شدت تمرین دلخواه', 'فشار و آستانه خستگی عضلانی', profile.workoutIntensity)}
      />
      <SettingsIllustratedRow
        illustration="shield"
        title={tr('آسیب و محدودیت', 'Injuries & Limitations')}
        value={isFa ? formattedInjuries : (profile.injuries?.length ? `${profile.injuries.length} listed` : 'None')}
        onClick={() => openEdit('injuries', 'آسیب‌دیدگی و محدودیت حرکتی', 'حذف حرکات پرخطر از برنامه تمرینی', profile.injuries, 15)}
      />
      <SettingsIllustratedRow
        illustration="alerts"
        title={tr('در حین تمرین', 'In-Workout Cues')}
        subtitle={tr('صدا، لرزش و شمارش صوتی', 'Sound, vibration & voice cues')}
        onClick={() => openEdit('inWorkoutCues', 'تنظیمات حین تمرین', 'راهنماهای صوتی، هپتیک و بوق ست', profile.inWorkoutCues)}
      />
      <SettingsIllustratedRow
        illustration="sync"
        title={tr('ساخت دوباره برنامهٔ تمرین', 'Rebuild Workout Plan')}
        subtitle={tr('روزها، جا، تمرکز و سطح؛ با همون صفحه‌های شروع', 'Update days, location, focus & level')}
        onClick={onRegenerateWorkout}
      />
    </Section>
  )
}
