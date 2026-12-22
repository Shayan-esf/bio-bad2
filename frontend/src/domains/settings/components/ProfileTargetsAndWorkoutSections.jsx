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

export function ProfileTargetsAndLifestyleSections({ profile, openEdit, onRegenerateNutrition }) {
  return (
    <>
      <Section title="هدف‌ها">
        <SettingsIllustratedRow
          illustration="flame"
          title="کالری روزانه"
          subtitle="محاسبه خودکار از وزن، قد و هدف"
          value={profile.dailyCalories ? `${toPersianDigits(profile.dailyCalories)} کالری` : 'تعیین نشده'}
          onClick={() => openEdit('calories', 'هدف کالری روزانه', 'سقف انرژی دریافتی متناسب با هدف', profile.dailyCalories, 9)}
        />
        <SettingsIllustratedRow
          illustration="macros"
          title="مواد مغذی"
          subtitle="درصد کربوهیدرات / پروتئین / چربی · برای محاسبه دوباره بزن"
          value={`${toPersianDigits(profile.macros.carbsPercent)}/${toPersianDigits(profile.macros.proteinPercent)}/${toPersianDigits(profile.macros.fatPercent)}٪`}
          onClick={onRegenerateNutrition}
        />
        <SettingsIllustratedRow
          illustration="water"
          title="آب"
          subtitle="پیشنهاد بر اساس وزن و فعالیت روزانه"
          value={profile.dailyWaterMl ? `${toPersianDigits(profile.dailyWaterMl)} میلی‌لیتر` : 'تعیین نشده'}
          onClick={() => openEdit('water', 'هدف هیدراتاسیون و آب روزانه', 'نوشیدن آب برای ریکاوری و دفع سموم', profile.dailyWaterMl)}
        />
        <SettingsIllustratedRow
          illustration="steps"
          title="قدم روزانه"
          subtitle="هدف فعالیت هوازی روزمره"
          value={profile.dailySteps ? toPersianDigits(profile.dailySteps) : 'تعیین نشده'}
          onClick={() => openEdit('steps', 'هدف گام‌شمار روزانه', 'فعالیت هوازی و NEAT روزانه', profile.dailySteps)}
        />
      </Section>

      <Section title="سبک زندگی">
        <SettingsIllustratedRow
          illustration="occupation"
          title="کار و روزمره"
          value={OCCUPATION_OPTIONS.find(o => o.id === profile.occupation)?.labelFa || 'دانش‌آموز یا دانشجو'}
          onClick={() => openEdit('occupation', 'شغل و روزمره', 'وضعیت تحرک شغلی و برنامه روزانه', profile.occupation, 0)}
        />
        <SettingsIllustratedRow
          illustration="energy"
          title="سطح فعالیت روزانه"
          value={DAILY_ACTIVITY_INTENSITY_OPTIONS.find(a => a.id === profile.dailyActivityLevel)?.labelFa?.split('،')[0] || 'کار فیزیکی سنگین'}
          onClick={() => openEdit('dailyActivity', 'سطح فعالیت بدنی روزانه', 'میزان انرژی مصرفی در طول روز', profile.dailyActivityLevel, 0)}
        />
      </Section>
    </>
  )
}

export function ProfileWorkoutSection({
  profile,
  formattedFocusMuscles,
  formattedInjuries,
  openEdit,
  onRegenerateWorkout,
}) {
  return (
    <Section title="تمرین">
      <SettingsIllustratedRow
        illustration="training-days"
        title="روزهای تمرین در هفته"
        value={`${toPersianDigits(profile.workoutDaysPerWeek || 4)} روز در هفته`}
        onClick={() => openEdit('workoutDays', 'روزهای تمرین در هفته', 'تعداد جلسات تمرینی در برنامه هفتگی', profile.workoutDaysPerWeek, 12)}
      />
      <SettingsIllustratedRow
        illustration="home"
        title="جای تمرین"
        value={WORKOUT_LOCATION_OPTIONS.find(l => l.id === profile.workoutLocation)?.labelFa || 'خونه'}
        onClick={() => openEdit('workoutLocation', 'محل تمرین و امکانات', 'تجهیزات و محیط تمرین در دسترس', profile.workoutLocation, 10)}
      />
      <SettingsIllustratedRow
        illustration="training-level"
        title="سطح تمرین"
        value={FITNESS_LEVEL_OPTIONS.find(f => f.id === profile.fitnessLevel)?.titleFa || 'حرفه‌ای'}
        onClick={() => openEdit('fitnessLevel', 'سطح و سابقه تمرین', 'میزان آشنایی با حرکات و بار تمرینی', profile.fitnessLevel, 3)}
      />
      <SettingsIllustratedRow
        illustration="clock"
        title="مدت هر جلسه"
        value={`${toPersianDigits(profile.sessionDurationMinutes || 60)} دقیقه`}
        onClick={() => openEdit('duration', 'مدت زمان هر جلسه تمرین', 'زمان در دسترس برای تمرین و استراحت', profile.sessionDurationMinutes, 13)}
      />
      <SettingsIllustratedRow
        illustration="strength"
        title="تمرکز تمرین"
        value={formattedFocusMuscles}
        onClick={() => openEdit('focusMuscles', 'تمرکز عضلانی و تقارن', 'اولویت‌های هایپرتروفی و رشد', profile.focusMuscles, 14)}
      />
      <SettingsIllustratedRow
        illustration="history"
        title="تجربهٔ قبلی"
        value={PREVIOUS_JOURNEY_OPTIONS.find(pj => pj.id === profile.previousJourney)?.titleFa || 'رسیدم و بیشتر می‌خوام'}
        onClick={() => openEdit('previousJourney', 'تجربه قبلی از ورزش', 'سابقه موفقیت یا افت در برنامه‌های قبلی', profile.previousJourney, 3)}
      />
      <SettingsIllustratedRow
        illustration="intensity"
        title="شدت دلخواه"
        value={INTENSITY_OPTIONS.find(i => i.id === profile.workoutIntensity)?.titleFa || 'یه کم چالشی'}
        onClick={() => openEdit('intensity', 'شدت تمرین دلخواه', 'فشار و آستانه خستگی عضلانی', profile.workoutIntensity)}
      />
      <SettingsIllustratedRow
        illustration="shield"
        title="آسیب و محدودیت"
        value={formattedInjuries}
        onClick={() => openEdit('injuries', 'آسیب‌دیدگی و محدودیت حرکتی', 'حذف حرکات پرخطر از برنامه تمرینی', profile.injuries, 15)}
      />
      <SettingsIllustratedRow
        illustration="alerts"
        title="در حین تمرین"
        subtitle="صدا، لرزش و شمارش صوتی"
        onClick={() => openEdit('inWorkoutCues', 'تنظیمات حین تمرین', 'راهنماهای صوتی، هپتیک و بوق ست', profile.inWorkoutCues)}
      />
      <SettingsIllustratedRow
        illustration="sync"
        title="ساخت دوباره برنامهٔ تمرین"
        subtitle="روزها، جا، تمرکز و سطح؛ با همون صفحه‌های شروع"
        onClick={onRegenerateWorkout}
      />
    </Section>
  )
}
