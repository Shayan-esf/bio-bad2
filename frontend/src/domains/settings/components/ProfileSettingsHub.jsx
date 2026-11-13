import React, { useMemo } from 'react'
import { Section, Row } from '@shared/ui/controls.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { getMergedProfile, syncProfileFields, calculateAdaptiveTargets } from '@shared/lib/profile/profile-sync.js'
import ProfileFieldEditSheet, {
  PACE_OPTIONS,
  PREVIOUS_JOURNEY_OPTIONS,
  INTENSITY_OPTIONS,
  FITNESS_LEVEL_OPTIONS,
  COOKING_PREF_OPTIONS,
  MEAL_VARIETY_OPTIONS,
  ALL_GOAL_OPTIONS,
  DAILY_MEAL_OPTIONS,
  ALLERGY_CHIPS,
  FOCUS_MUSCLE_OPTIONS,
} from './ProfileFieldEditSheet.jsx'
import {
  FITNESS_GOALS,
  OCCUPATION_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  WORKOUT_LOCATION_OPTIONS,
  DIETARY_STYLE_OPTIONS,
  INJURY_BODY_CARDS,
  calculateProfileCompletion,
} from '@shared/lib/profile/profile-model.js'
import { INJURY_ZONES, CharacterAvatar, useCompanionStore } from '@domains/companion/index.js'
import { starterPlanSheet, confirmSheet } from '@app/sheets.jsx'
import NotificationsCard from './NotificationsCard.jsx'

export default function ProfileSettingsHub({
  openComprehensiveAnalysisSheet = null,
  openAvatarPicker = null,
  openAccountSheet = null,
  openDedicatedCoachSheet = null,
  openHealthSheet = null,
  nav = null,
}) {
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const cStore = useCompanionStore()
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)

  const profile = useMemo(() => getMergedProfile(S, user), [S, user, cStore])
  const completionPercent = useMemo(() => calculateProfileCompletion(profile), [profile])

  // Helper to format injuries list cleanly e.g. "شانه، آرنج و ۲ مورد دیگر"
  const formattedInjuries = useMemo(() => {
    const list = Array.isArray(profile.injuries) ? profile.injuries.filter(Boolean) : []
    if (list.length === 0 || list.includes('none')) return 'سالم و بدون آسیب'
    const names = list.map(id => {
      const fromCards = INJURY_BODY_CARDS?.find(c => c.id === id)?.labelFa
      const fromZones = INJURY_ZONES?.find(z => z.id === id)?.label
      return fromCards || fromZones || id
    })
    if (names.length <= 2) {
      return names.join('، ')
    }
    const firstTwo = names.slice(0, 2).join('، ')
    const remaining = names.length - 2
    return `${firstTwo} و ${toPersianDigits(remaining)} مورد دیگر`
  }, [profile.injuries])

  // Helper to format allergies list cleanly
  const formattedAllergies = useMemo(() => {
    const list = Array.isArray(profile.allergies) ? profile.allergies.filter(Boolean) : []
    if (list.length === 0 || list.includes('none')) return 'بدون حساسیت'
    const names = list.map(id => {
      const chip = ALLERGY_CHIPS?.find(c => c.id === id)
      return chip?.label?.split(' ')[0] || chip?.label || id
    })
    if (names.length <= 2) {
      return names.join('، ')
    }
    const firstTwo = names.slice(0, 2).join('، ')
    const remaining = names.length - 2
    return `${firstTwo} و ${toPersianDigits(remaining)} مورد دیگر`
  }, [profile.allergies])

  // Helper to format daily meals label
  const formattedDailyMeals = useMemo(() => {
    const dm = profile.dailyMeals
    if (!dm) return '۳ وعده'
    const opt = DAILY_MEAL_OPTIONS?.find(o => o.id === String(dm))
    if (opt) return opt.label
    return isNaN(dm) ? String(dm) : `${toPersianDigits(dm)} وعده`
  }, [profile.dailyMeals])

  // Helper to resolve goal label
  const goalLabel = useMemo(() => {
    const g = ALL_GOAL_OPTIONS?.find(item => item.id === profile.goal)
    return g?.labelFa || g?.titleFa || 'کم کردن وزن'
  }, [profile.goal])

  // Helper to format focus muscles
  const formattedFocusMuscles = useMemo(() => {
    const muscles = profile.focusMuscles
    if (!Array.isArray(muscles) || muscles.length === 0 || muscles.includes('all')) {
      return 'کل بدن'
    }
    const names = muscles.map(m => FOCUS_MUSCLE_OPTIONS?.find(o => o.id === m)?.label || m)
    if (names.length <= 2) {
      return names.join('، ')
    }
    return `${names.slice(0, 2).join('، ')} و ${toPersianDigits(names.length - 2)} دیگر`
  }, [profile.focusMuscles])

  const openEdit = (fieldKey, title, subtitle, initialVal, stepIndex = null) => {
    // Sheet field keys that differ from syncProfileFields payload keys
    const SYNC_KEY_ALIASES = {
      height: 'heightCm',
      weight: 'weightKg',
      targetWeight: 'targetWeightKg',
      pace: 'weightLossPace',
      calories: 'dailyCalories',
      water: 'dailyWaterMl',
      steps: 'dailySteps',
      dailyActivity: 'dailyActivityLevel',
      workoutDays: 'workoutDaysPerWeek',
      duration: 'sessionDurationMinutes',
      intensity: 'workoutIntensity',
      cooking: 'cookingPreference',
      variety: 'mealVariety',
      waist: 'waistCm',
      wrist: 'wristCm',
    }
    openSheet(close => (
      <ProfileFieldEditSheet
        fieldKey={fieldKey}
        title={title}
        subtitle={subtitle}
        initialValue={initialVal}
        profile={profile}
        onSave={newVal => {
          syncProfileFields({ [SYNC_KEY_ALIASES[fieldKey] || fieldKey]: newVal }, update)
          toast('تغییرات با موفقیت ذخیره شد')
        }}
        close={close}
        onJumpToQuestionnaire={
          typeof openComprehensiveAnalysisSheet === 'function' && stepIndex !== null
            ? () => openComprehensiveAnalysisSheet(stepIndex)
            : null
        }
      />
    ))
  }

  // Handle Regenerate Workout Plan
  const handleRegenerateWorkout = () => {
    confirmSheet({
      title: 'ساخت دوباره برنامه تمرینی؟',
      message: `آیا مایلید برنامه تمرینی شما بر اساس مشخصات به‌روزشده (${toPersianDigits(profile.workoutDaysPerWeek)} روز در هفته، مدت ${toPersianDigits(profile.sessionDurationMinutes)} دقیقه) از نو تنظیم شود؟`,
      confirmText: 'ساخت برنامه جدید',
      onConfirm: () => {
        starterPlanSheet()
      },
    })
  }

  // Handle Regenerate Nutrition Plan
  const handleRegenerateNutrition = () => {
    const adaptive = calculateAdaptiveTargets(
      profile.weightKg,
      profile.heightCm,
      profile.gender,
      profile.age,
      profile.dailyActivityLevel,
      profile.goal,
      profile.weightLossPace
    )
    confirmSheet({
      title: 'محاسبه مجدد برنامه تغذیه و متابولیسم؟',
      message: `کالری هدف پیشنهادی جدید: ${toPersianDigits(adaptive.targetCalories)} کالری (${toPersianDigits(adaptive.macros.carbsPercent)}٪ کربوهیدرات، ${toPersianDigits(adaptive.macros.proteinPercent)}٪ پروتئین، ${toPersianDigits(adaptive.macros.fatPercent)}٪ چربی).\nآیا مایل به اعمال این مقادیر هستید؟`,
      confirmText: 'اعمال مقادیر هوشمند',
      onConfirm: () => {
        syncProfileFields({
          dailyCalories: adaptive.targetCalories,
          dailyWaterMl: adaptive.targetWaterMl,
          macros: adaptive.macros,
        }, update)
        toast('برنامه و اهداف تغذیه با موفقیت به‌روزرسانی شدند')
      },
    })
  }

  return (
    <div className="space-y-4">
      {/* Profile Header & Progress Summary Card */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-blue-500/10 via-sky-500/5 to-indigo-500/10 border border-blue-500/20 shadow-xs">
        <div className="flex items-center gap-3">
          <div
            role="button"
            tabIndex={0}
            onClick={typeof openAvatarPicker === 'function' ? openAvatarPicker : undefined}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAvatarPicker?.() } }}
            className={`relative shrink-0 ${typeof openAvatarPicker === 'function' ? 'cursor-pointer group' : ''}`}
            title="تغییر آواتار یا تصویر پروفایل"
          >
            <CharacterAvatar
              id={profile.avatarId || 'gym_titan'}
              src={profile.photoUrl}
              size={54}
              ring={true}
            />
            {typeof openAvatarPicker === 'function' && (
              <div className="absolute -bottom-1 -end-1 w-5.5 h-5.5 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-md border-2 border-[var(--surface-card)] group-hover:scale-110 transition-transform">
                <Icon name="camera" style={{ fontSize: 10 }} />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[16px] font-black text-[var(--label)] truncate">
              {user?.name || (profile.gender === 'female' ? 'ورزشکار بیوپاد' : 'قهرمان بیوپاد')}
            </div>
            <div className="text-[11.5px] text-[var(--label-2)] mt-0.5 font-medium flex items-center gap-1.5">
              <span className="text-blue-600 dark:text-blue-400 font-bold tabular-nums">{toPersianDigits(completionPercent)}٪</span>
              <span>تکمیل پروفایل</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-3 w-full bg-black/5 dark:bg-white/10 h-2 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-600 to-sky-400 rounded-full transition-all duration-500"
            style={{ width: `${completionPercent}%` }}
          />
        </div>

        {(typeof openAccountSheet === 'function' || typeof openComprehensiveAnalysisSheet === 'function') && (
          <div className="mt-3 flex flex-col sm:flex-row gap-2">
            {typeof openAccountSheet === 'function' && (
              <button
                type="button"
                onClick={openAccountSheet}
                className="flex-1 min-h-[42px] flex items-center justify-center gap-1.5 px-3 rounded-xl bg-black/5 dark:bg-white/10 hover:bg-black/10 active:scale-[0.98] text-[var(--label)] font-bold text-[12px] cursor-pointer transition-all"
              >
                <Icon name="personCircle" style={{ fontSize: 14 }} />
                <span>اطلاعات حساب</span>
              </button>
            )}
            {typeof openComprehensiveAnalysisSheet === 'function' && (
              <button
                type="button"
                onClick={() => openComprehensiveAnalysisSheet(0)}
                className="flex-1 min-h-[42px] flex items-center justify-center gap-1.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-extrabold text-[12px] shadow-xs cursor-pointer transition-all"
              >
                <Icon name="sparkles" style={{ fontSize: 13 }} />
                <span>پرسش‌نامه</span>
              </button>
            )}
          </div>
        )}
      </div>

      {/* 1. بدن من (My Body) */}
      <Section title="بدن من">
        <Row
          icon="person"
          iconTint="var(--blue)"
          title="جنسیت"
          value={profile.gender === 'female' ? 'دختر' : 'پسر'}
          accessory="chevron"
          onClick={() => openEdit('gender', 'جنسیت', 'تعیین جنسیت فیزیولوژیک برای محاسبات سوخت‌وساز', profile.gender, 1)}
        />
        <Row
          icon="calendar"
          iconTint="var(--indigo)"
          title="سن"
          value={profile.age ? `${toPersianDigits(profile.age)} سال` : 'تعیین نشده'}
          accessory="chevron"
          onClick={() => openEdit('age', 'سن', 'محاسبه محدوده ضربان قلب و ظرفیت ریکاوری', profile.age, 1)}
        />
        <Row
          icon="ruler"
          iconTint="var(--teal)"
          title="قد"
          value={profile.heightCm ? `${toPersianDigits(profile.heightCm)} سانتی‌متر` : 'ثبت نشده'}
          accessory="chevron"
          onClick={() => openEdit('height', 'قد و ساختار بدنی', 'استادیومتری و تناسب طولی', profile.heightCm, 5)}
        />
        <Row
          icon="scale"
          iconTint="var(--green)"
          title="وزن فعلی"
          value={profile.weightKg ? `${toPersianDigits(profile.weightKg)} کیلوگرم` : 'ثبت نشده'}
          accessory="chevron"
          onClick={() => openEdit('weight', 'وزن فعلی بدن', 'شاخص پایه سوخت‌وساز و دوز ماکروها', profile.weightKg, 6)}
        />
        <Row
          icon="ruler"
          iconTint="var(--orange)"
          title="دور کمر"
          value={profile.waistCm ? `${toPersianDigits(profile.waistCm)} سانتی‌متر` : 'ثبت نشده'}
          accessory="chevron"
          onClick={() => openEdit('waist', 'اندازه دور کمر', 'پایش درصد چربی و تقارن میان‌تنه', profile.waistCm, 7)}
        />
        <Row
          icon="ruler"
          iconTint="var(--purple)"
          title="دور مچ"
          value={profile.wristCm ? `${toPersianDigits(profile.wristCm)} سانتی‌متر` : 'ثبت نشده'}
          accessory="chevron"
          onClick={() => openEdit('wrist', 'اندازه دور مچ دست', 'محاسبه پتانسیل اسکلتی و ساختار استخوانی', profile.wristCm, 7)}
        />
      </Section>

      {/* 2. مسیر من (My Journey) */}
      <Section title="مسیر من">
        <Row
          icon="trophy"
          iconTint="var(--orange)"
          title="هدف اصلی"
          value={goalLabel}
          accessory="chevron"
          onClick={() => openEdit('goal', 'هدف اصلی تمرین و فیتنس', 'اولویت برنامه‌ریزی هوشمند بیوپاد', profile.goal, 4)}
        />
        <Row
          icon="scale"
          iconTint="var(--teal)"
          title="وزن هدف"
          value={profile.targetWeightKg ? `${toPersianDigits(profile.targetWeightKg)} کیلوگرم` : 'تعیین نشده'}
          accessory="chevron"
          onClick={() => openEdit('targetWeight', 'وزن هدف دلخواه', 'وزن ایده‌آل مدنظر شما', profile.targetWeightKg, 6)}
        />
        <Row
          icon="speed"
          iconTint="var(--blue)"
          title="سرعت رسیدن به هدف"
          value={PACE_OPTIONS.find(o => o.value === profile.weightLossPace)?.title || `${toPersianDigits(profile.weightLossPace || 500)} گرم در هفته`}
          accessory="chevron"
          onClick={() => openEdit('pace', 'سرعت رسیدن به هدف', 'نرخ تغییر وزن هفتگی ایمن و پایدار', profile.weightLossPace, 6)}
        />
      </Section>

      {/* 3. هدف‌ها (Daily Targets) */}
      <Section title="هدف‌ها">
        <Row
          icon="flame"
          iconTint="var(--orange)"
          title="کالری روزانه"
          value={profile.dailyCalories ? `${toPersianDigits(profile.dailyCalories)} کالری` : '۴٬۱۰۰ کالری'}
          accessory="chevron"
          onClick={() => openEdit('calories', 'هدف کالری روزانه', 'سقف انرژی دریافتی متناسب با هدف', profile.dailyCalories, 9)}
        />
        <Row
          icon="chart"
          iconTint="var(--purple)"
          title="مواد مغذی"
          value={`${toPersianDigits(profile.macros.carbsPercent)}/${toPersianDigits(profile.macros.proteinPercent)}/${toPersianDigits(profile.macros.fatPercent)}٪`}
          accessory="chevron"
          onClick={handleRegenerateNutrition}
        />
        <Row
          icon="drop"
          iconTint="var(--blue)"
          title="آب"
          value={profile.dailyWaterMl ? `${toPersianDigits(profile.dailyWaterMl)} میلی‌لیتر` : '۳٬۵۰۰ میلی‌لیتر'}
          accessory="chevron"
          onClick={() => openEdit('water', 'هدف هیدراتاسیون و آب روزانه', 'نوشیدن آب برای ریکاوری و دفع سموم', profile.dailyWaterMl)}
        />
        <Row
          icon="figureRun"
          iconTint="var(--green)"
          title="قدم روزانه"
          value={toPersianDigits(profile.dailySteps || 8500)}
          accessory="chevron"
          onClick={() => openEdit('steps', 'هدف گام‌شمار روزانه', 'فعالیت هوازی و NEAT روزانه', profile.dailySteps)}
        />
      </Section>

      {/* 4. سبک زندگی (Lifestyle) */}
      <Section title="سبک زندگی">
        <Row
          icon="person"
          iconTint="var(--indigo)"
          title="کار و روزمره"
          value={OCCUPATION_OPTIONS.find(o => o.id === profile.occupation)?.labelFa || 'دانش‌آموز یا دانشجو'}
          accessory="chevron"
          onClick={() => openEdit('occupation', 'شغل و روزمره', 'وضعیت تحرک شغلی و برنامه روزانه', profile.occupation, 0)}
        />
        <Row
          icon="bolt"
          iconTint="var(--orange)"
          title="سطح فعالیت روزانه"
          value={DAILY_ACTIVITY_INTENSITY_OPTIONS.find(a => a.id === profile.dailyActivityLevel)?.labelFa?.split('،')[0] || 'کار فیزیکی سنگین'}
          accessory="chevron"
          onClick={() => openEdit('dailyActivity', 'سطح فعالیت بدنی روزانه', 'میزان انرژی مصرفی در طول روز', profile.dailyActivityLevel, 0)}
        />
      </Section>

      {/* 5. تمرین (Workout) */}
      <Section title="تمرین">
        <Row
          icon="calendar"
          iconTint="var(--blue)"
          title="روزهای تمرین در هفته"
          value={`${toPersianDigits(profile.workoutDaysPerWeek || 4)} روز در هفته`}
          accessory="chevron"
          onClick={() => openEdit('workoutDays', 'روزهای تمرین در هفته', 'تعداد جلسات تمرینی در برنامه هفتگی', profile.workoutDaysPerWeek, 12)}
        />
        <Row
          icon="house"
          iconTint="var(--teal)"
          title="جای تمرین"
          value={WORKOUT_LOCATION_OPTIONS.find(l => l.id === profile.workoutLocation)?.labelFa || 'خونه'}
          accessory="chevron"
          onClick={() => openEdit('workoutLocation', 'محل تمرین و امکانات', 'تجهیزات و محیط تمرین در دسترس', profile.workoutLocation, 10)}
        />
        <Row
          icon="dumbbell"
          iconTint="var(--purple)"
          title="سطح تمرین"
          value={FITNESS_LEVEL_OPTIONS.find(f => f.id === profile.fitnessLevel)?.titleFa || 'حرفه‌ای'}
          accessory="chevron"
          onClick={() => openEdit('fitnessLevel', 'سطح و سابقه تمرین', 'میزان آشنایی با حرکات و بار تمرینی', profile.fitnessLevel, 3)}
        />
        <Row
          icon="clock"
          iconTint="var(--orange)"
          title="مدت هر جلسه"
          value={`${toPersianDigits(profile.sessionDurationMinutes || 60)} دقیقه`}
          accessory="chevron"
          onClick={() => openEdit('duration', 'مدت زمان هر جلسه تمرین', 'زمان در دسترس برای تمرین و استراحت', profile.sessionDurationMinutes, 13)}
        />
        <Row
          icon="figureStrength"
          iconTint="var(--red)"
          title="تمرکز تمرین"
          value={formattedFocusMuscles}
          accessory="chevron"
          onClick={() => openEdit('focusMuscles', 'تمرکز عضلانی و تقارن', 'اولویت‌های هایپرتروفی و رشد', profile.focusMuscles, 14)}
        />
        <Row
          icon="history"
          iconTint="var(--blue)"
          title="تجربهٔ قبلی"
          value={PREVIOUS_JOURNEY_OPTIONS.find(pj => pj.id === profile.previousJourney)?.titleFa || 'رسیدم و بیشتر می‌خوام'}
          accessory="chevron"
          onClick={() => openEdit('previousJourney', 'تجربه قبلی از ورزش', 'سابقه موفقیت یا افت در برنامه‌های قبلی', profile.previousJourney, 3)}
        />
        <Row
          icon="bolt"
          iconTint="var(--yellow)"
          title="شدت دلخواه"
          value={INTENSITY_OPTIONS.find(i => i.id === profile.workoutIntensity)?.titleFa || 'یه کم چالشی'}
          accessory="chevron"
          onClick={() => openEdit('intensity', 'شدت تمرین دلخواه', 'فشار و آستانه خستگی عضلانی', profile.workoutIntensity)}
        />
        <Row
          icon="shield"
          iconTint="var(--red)"
          title="آسیب و محدودیت"
          value={formattedInjuries}
          accessory="chevron"
          onClick={() => openEdit('injuries', 'آسیب‌دیدگی و محدودیت حرکتی', 'حذف حرکات پرخطر از برنامه تمرینی', profile.injuries, 15)}
        />
        <Row
          icon="speaker"
          iconTint="var(--indigo)"
          title="در حین تمرین"
          subtitle="صدا، لرزش و شمارش صوتی"
          accessory="chevron"
          onClick={() => openEdit('inWorkoutCues', 'تنظیمات حین تمرین', 'راهنماهای صوتی، هپتیک و بوق ست', profile.inWorkoutCues)}
        />
        <Row
          icon="refresh"
          iconTint="var(--green)"
          title="ساخت دوباره برنامهٔ تمرین"
          subtitle="روزها، جا، تمرکز و سطح؛ با همون صفحه‌های شروع"
          accessory="chevron"
          onClick={handleRegenerateWorkout}
        />
      </Section>

      {/* 6. تغذیه (Nutrition) */}
      <Section title="تغذیه">
        <Row
          icon="apple"
          iconTint="var(--green)"
          title="نوع رژیم"
          value={DIETARY_STYLE_OPTIONS.find(d => d.id === profile.dietaryStyle)?.labelFa || 'متعادل'}
          accessory="chevron"
          onClick={() => openEdit('dietaryStyle', 'سبک و الگوی تغذیه', 'رژیم غذایی و چارچوب ماکروها', profile.dietaryStyle, 9)}
        />
        <Row
          icon="shield"
          iconTint="var(--orange)"
          title="حساسیت و محدودیت"
          value={formattedAllergies}
          accessory="chevron"
          onClick={() => openEdit('allergies', 'حساسیت‌های غذایی', 'غذاهای آلرژی‌زا و ممنوعه', profile.allergies)}
        />
        <Row
          icon="utensils"
          iconTint="var(--teal)"
          title="وعده‌های روز"
          value={formattedDailyMeals}
          accessory="chevron"
          onClick={() => openEdit('dailyMeals', 'تعداد وعده‌های غذایی در روز', 'تقسیم کالری و پروتئین بین وعده‌ها', profile.dailyMeals)}
        />
        <Row
          icon="clock"
          iconTint="var(--purple)"
          title="فستینگ"
          value={`${toPersianDigits(profile.fastingHours || 14)} ساعت`}
          accessory="chevron"
          onClick={() => openEdit('fastingHours', 'پنجره فستینگ و ناشتایی', 'ساعات ناشتایی متناوب', profile.fastingHours)}
        />
        <Row
          icon="flame"
          iconTint="var(--orange)"
          title="آشپزی"
          value={COOKING_PREF_OPTIONS.find(c => c.id === profile.cookingPreference)?.titleFa || 'آشپزی سریع'}
          accessory="chevron"
          onClick={() => openEdit('cooking', 'سبک آشپزی', 'میزان زمان در دسترس برای پخت غذا', profile.cookingPreference)}
        />
        <Row
          icon="plate"
          iconTint="var(--blue)"
          title="تنوع وعده‌ها"
          value={MEAL_VARIETY_OPTIONS.find(m => m.id === profile.mealVariety)?.titleFa || 'تنوع متعادل'}
          accessory="chevron"
          onClick={() => openEdit('variety', 'تنوع غذایی در طول هفته', 'میزان تغییر در منوی روزانه', profile.mealVariety)}
        />
        <Row
          icon="xmark"
          iconTint="var(--red)"
          title="غذاهایی که دوست نداری"
          value={profile.dislikedFoods?.length ? `${toPersianDigits(profile.dislikedFoods.length)} مورد` : 'تعیین نشده'}
          accessory="chevron"
          onClick={() => openEdit('dislikedFoods', 'غذاهای نامطلوب', 'حذف اقلام نامطلوب از منوی پیشنهادی', profile.dislikedFoods)}
        />
        <Row
          icon="person"
          iconTint="var(--indigo)"
          title="تعداد افراد خانه"
          value={`${toPersianDigits(profile.householdSize || 2)} نفر`}
          accessory="chevron"
          onClick={() => openEdit('householdSize', 'تعداد افراد خانواده', 'محاسبه حجم آشپزی و سهم‌بندی', profile.householdSize)}
        />
        <Row
          icon="refresh"
          iconTint="var(--green)"
          title="ساخت دوباره برنامهٔ تغذیه"
          subtitle="کالری، وعده‌ها و غذاهات؛ با همون صفحه‌های شروع"
          accessory="chevron"
          onClick={handleRegenerateNutrition}
        />
      </Section>

      {/* 7. سلامت و دستگاه (Health & Device) */}
      <Section title="سلامت و دستگاه">
        <Row
          icon="heart"
          iconTint="var(--red)"
          title="همگام‌سازی سلامت"
          subtitle="Apple Health · Health Connect"
          value={profile.healthSyncEnabled ? 'روشن' : 'خاموش'}
          accessory="chevron"
          onClick={() => {
            if (typeof openHealthSheet === 'function') {
              openHealthSheet()
            } else {
              const next = !profile.healthSyncEnabled
              syncProfileFields({ healthSyncEnabled: next }, update)
              toast(next ? 'همگام‌سازی سلامت فعال شد' : 'همگام‌سازی سلامت خاموش شد')
            }
          }}
        />
        <Row
          icon="sparkles"
          iconTint="var(--blue)"
          title="نام گردولک"
          value={profile.mascotName || 'فندق'}
          accessory="chevron"
          onClick={() => openEdit('mascotName', 'نام کاراکتر گردولک', 'شخصی‌سازی نام همراه ۳بعدی شما', profile.mascotName)}
        />
      </Section>

      {/* 8. اعلان‌ها (Notifications) */}
      <Section title="اعلان‌ها">
        <Row
          icon="bell"
          iconTint="var(--red)"
          title="اعلان‌ها"
          subtitle="لحن، دسته‌ها و صدای یادآورها"
          value={profile.notificationsEnabled ? 'روشن' : 'خاموش'}
          accessory="chevron"
          onClick={() => {
            openSheet(close => (
              <div className="p-4 sm:p-5 max-w-lg mx-auto">
                <NotificationsCard S={S} update={update} toast={toast} />
                <button
                  type="button"
                  onClick={close}
                  className="mt-4 w-full py-3 rounded-2xl bg-[var(--surface-2)] font-bold text-[13px] text-[var(--label)] cursor-pointer"
                >
                  بستن
                </button>
              </div>
            ))
          }}
        />
      </Section>
    </div>
  )
}
