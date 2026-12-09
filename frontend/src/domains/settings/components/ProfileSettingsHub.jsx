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
import { formatConditionsSummary, formatMedicationsSummary } from '@shared/lib/profile/health-options.js'
import { starterPlanSheet, confirmSheet } from '@app/sheets.jsx'
import NotificationsCard from './NotificationsCard.jsx'
import {
  EatingAssessmentSheet,
  EatingAssessmentReportModal,
  calculateEatingPatternScore,
  calculateEatingSafetyScore,
  calculateWellbeingScore,
  isAssessmentComplete,
} from '@domains/nutrition/index.js'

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

  // The merged profile fills every field with app defaults (the ones the
  // calculators use). The hero must not claim a goal or level the person never
  // picked, so those two badges and the "complete this" line read raw state.
  const rawProfile = S?.profile || {}
  const hasStoredGoal = Boolean(rawProfile.goal || (Array.isArray(rawProfile.goals) && rawProfile.goals.length > 0))
  const levelLabel = rawProfile.trainingLevel
    ? (FITNESS_LEVEL_OPTIONS.find(f => f.id === rawProfile.trainingLevel)?.titleFa || null)
    : null
  const missingFields = useMemo(() => {
    const missing = []
    if (!rawProfile.gender) missing.push('جنسیت')
    if (!rawProfile.heightCm) missing.push('قد')
    if (!rawProfile.weightKg) missing.push('وزن')
    if (!rawProfile.birthDate && !rawProfile.age) missing.push('سن')
    if (!hasStoredGoal) missing.push('هدف')
    return missing
  }, [rawProfile.gender, rawProfile.heightCm, rawProfile.weightKg, rawProfile.birthDate, rawProfile.age, hasStoredGoal])

  // Same reasoning for the score: the merged profile counts store defaults
  // (male, 176 cm, 78 kg, fat_loss) as answered questions. Score only what the
  // person actually entered, otherwise the bar contradicts the chips above it.
  const completionPercent = useMemo(() => calculateProfileCompletion({
    ...profile,
    gender: rawProfile.gender || null,
    birthDate: rawProfile.birthDate || (rawProfile.age ? String(rawProfile.age) : ''),
    heightCm: rawProfile.heightCm || null,
    weightKg: rawProfile.weightKg || null,
    goal: hasStoredGoal ? profile.goal : null,
  }), [profile, hasStoredGoal, rawProfile.gender, rawProfile.birthDate, rawProfile.age, rawProfile.heightCm, rawProfile.weightKg])

  const rawAge = rawProfile.age || (rawProfile.birthDate ? profile.age : null)
  const rawHeight = rawProfile.heightCm || null
  const rawWeight = rawProfile.weightKg || null
  const rawTargetWeight = rawProfile.targetWeightKg || S?.goals?.targetWeightKg || null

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
          if (fieldKey === 'goal' && typeof newVal === 'object' && newVal !== null) {
            syncProfileFields({
              goal: newVal.goal,
              ...(newVal.motivationLevel !== undefined ? { motivationLevel: newVal.motivationLevel } : {}),
            }, update)
          } else if (fieldKey === 'age' && typeof newVal === 'object' && newVal !== null) {
            syncProfileFields({
              age: newVal.age,
              birthDate: newVal.birthDate,
            }, update)
          } else if (fieldKey === 'medicalConditions' && typeof newVal === 'object' && newVal !== null) {
            syncProfileFields({
              medicalConditions: newVal.list,
              medicalConditionsOther: newVal.otherText,
            }, update)
          } else if (fieldKey === 'medications' && typeof newVal === 'object' && newVal !== null) {
            syncProfileFields({
              medications: newVal.list,
              medicationsOther: newVal.otherText,
            }, update)
          } else {
            syncProfileFields({ [SYNC_KEY_ALIASES[fieldKey] || fieldKey]: newVal }, update)
          }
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

  const eatingAssessment = profile.eatingAssessment
  const patternScore = useMemo(() => eatingAssessment?.pattern ? calculateEatingPatternScore(eatingAssessment.pattern) : null, [eatingAssessment])
  const safetyScore = useMemo(() => eatingAssessment?.safety ? calculateEatingSafetyScore(eatingAssessment.safety) : null, [eatingAssessment])
  const wellbeingScore = useMemo(() => eatingAssessment?.wellbeing ? calculateWellbeingScore(eatingAssessment.wellbeing) : null, [eatingAssessment])

  const openEatingAssessment = (initialTab = 'pattern') => {
    openSheet(close => (
      <EatingAssessmentSheet
        initialTab={initialTab}
        close={close}
      />
    ))
  }

  // Each chip in the hero's "complete this" line jumps straight to its editor.
  const missingEditors = {
    'جنسیت': () => openEdit('gender', 'جنسیت', 'تعیین جنسیت فیزیولوژیک برای محاسبات سوخت‌وساز', rawProfile.gender, 1),
    'قد': () => openEdit('height', 'قد و ساختار بدنی', 'استادیومتری و تناسب طولی', rawHeight, 5),
    'وزن': () => openEdit('weight', 'وزن فعلی بدن', 'شاخص پایه سوخت‌وساز و دوز ماکروها', rawWeight, 6),
    'سن': () => openEdit('age', 'تاریخ تولد و سن', 'محاسبه خودکار سن و محدوده ضربان قلب', rawAge, 1),
    'هدف': () => openEdit('goal', 'هدف اصلی تمرین و فیتنس', 'اولویت برنامه‌ریزی هوشمند بیوپاد', rawProfile.goal, 4),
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
    <div className="space-y-4 settings-root">
      {/* Profile Header & Progress Summary Card */}
      <div className="relative overflow-hidden rounded-[28px] border border-black/5 dark:border-white/10 bg-[var(--surface-card)] p-4 sm:p-5 shadow-xs">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[#0284C7]/10 via-[#0284C7]/4 to-transparent" />
        <div className="relative flex items-center gap-3.5">
          <div
            role="button"
            tabIndex={0}
            aria-label="تغییر آواتار یا تصویر پروفایل"
            onClick={typeof openAvatarPicker === 'function' ? openAvatarPicker : undefined}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openAvatarPicker?.() } }}
            className={`relative shrink-0 rounded-full ${typeof openAvatarPicker === 'function' ? 'cursor-pointer group' : ''}`}
            title="تغییر آواتار یا تصویر پروفایل"
          >
            <CharacterAvatar
              id={profile.avatarId || 'gym_titan'}
              src={profile.photoUrl}
              size={66}
              ring={true}
            />
            {typeof openAvatarPicker === 'function' && (
              <span className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center shadow-md border-2 border-[var(--surface-card)] group-hover:scale-110 transition-transform">
                <Icon name="camera" style={{ fontSize: 11 }} />
              </span>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[17px] font-black text-[var(--label)] truncate">
              {profile.fullName || user?.name || (profile.gender === 'female' ? 'ورزشکار بیوپاد' : 'قهرمان بیوپاد')}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-bold ${hasStoredGoal ? 'bg-[#0284C7]/10 text-[#0284C7]' : 'bg-amber-400/15 text-amber-700 dark:text-amber-300'}`}>
                <Icon name="trophy" style={{ fontSize: 10 }} />
                {hasStoredGoal ? goalLabel : 'هدف تعیین نشده'}
              </span>
              {levelLabel && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] text-[10.5px] font-bold">
                  <Icon name="dumbbell" style={{ fontSize: 10 }} />
                  {levelLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="relative mt-3.5">
          <div className="flex items-center justify-between text-[11px] font-extrabold mb-1.5">
            <span className="text-[var(--label-2)]">تکمیل پروفایل</span>
            <span className="text-[#0284C7] tabular-nums">{toPersianDigits(completionPercent)}٪</span>
          </div>
          <div className="w-full h-2 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-l from-[#0284C7] to-[#38BDF8] rounded-full transition-all duration-500"
              style={{ width: `${completionPercent}%` }}
            />
          </div>
          {missingFields.length > 0 ? (
            <div className="mt-2.5">
              <div className="text-[10.5px] text-[var(--label-3)] mb-1.5">برای برنامه دقیق‌تر کامل کن:</div>
              <div className="flex flex-wrap gap-1.5">
                {missingFields.map(name => (
                  <button
                    key={name}
                    type="button"
                    onClick={missingEditors[name]}
                    className="px-2.5 py-1 rounded-full bg-amber-400/15 text-amber-700 dark:text-amber-300 text-[11px] font-bold hover:bg-amber-400/25 active:scale-95 transition-all cursor-pointer"
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-2 flex items-center gap-1 text-[10.5px] font-bold text-emerald-600 dark:text-emerald-400">
              <Icon name="checkCircle" style={{ fontSize: 11 }} />
              اطلاعات پایه کامل است
            </div>
          )}
        </div>

        {(typeof nav === 'function' || typeof openAccountSheet === 'function' || typeof openComprehensiveAnalysisSheet === 'function') && (
          <div className="relative mt-3 flex flex-col sm:flex-row gap-2">
            {(typeof nav === 'function' || typeof openAccountSheet === 'function') && (
              <button
                type="button"
                onClick={() => (typeof nav === 'function' ? nav('/profile') : openAccountSheet?.())}
                className="flex-1 min-h-[42px] flex items-center justify-center gap-1.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] active:scale-[0.98] text-[var(--label)] font-bold text-[12px] cursor-pointer transition-all"
              >
                <Icon name="personCircle" style={{ fontSize: 14 }} />
                <span>پروفایل اجتماعی</span>
              </button>
            )}
            {typeof openComprehensiveAnalysisSheet === 'function' && (
              <button
                type="button"
                onClick={() => openComprehensiveAnalysisSheet(0)}
                className="flex-1 min-h-[42px] flex items-center justify-center gap-1.5 px-3 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] active:scale-[0.98] text-white font-extrabold text-[12px] shadow-xs cursor-pointer transition-all"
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
          title="جنسیت"
          value={rawProfile.gender === 'female' ? 'دختر' : rawProfile.gender === 'male' ? 'پسر' : 'تعیین نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('gender', 'جنسیت', 'تعیین جنسیت فیزیولوژیک برای محاسبات سوخت‌وساز', rawProfile.gender, 1)}
        />
        <Row
          icon="calendar"
          title="سن و تاریخ تولد"
          value={
            rawAge
              ? `${toPersianDigits(rawAge)} سال${rawProfile.birthDate ? ` (${toPersianDigits(rawProfile.birthDate)})` : ''}`
              : 'تعیین نشده'
          }
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('age', 'تاریخ تولد و سن', 'محاسبه خودکار سن و محدوده ضربان قلب', rawAge, 1)}
        />
        <Row
          icon="ruler"
          title="قد"
          value={rawHeight ? `${toPersianDigits(rawHeight)} سانتی‌متر` : 'ثبت نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('height', 'قد و ساختار بدنی', 'استادیومتری و تناسب طولی', rawHeight, 5)}
        />
        <Row
          icon="scale"
          title="وزن فعلی"
          value={rawWeight ? `${toPersianDigits(rawWeight)} کیلوگرم` : 'ثبت نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('weight', 'وزن فعلی بدن', 'شاخص پایه سوخت‌وساز و دوز ماکروها', rawWeight, 6)}
        />
        <Row
          icon="ruler"
          title="دور کمر"
          value={profile.waistCm ? `${toPersianDigits(profile.waistCm)} سانتی‌متر` : 'ثبت نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('waist', 'اندازه دور کمر', 'پایش درصد چربی و تقارن میان‌تنه', profile.waistCm, 7)}
        />
        <Row
          icon="ruler"
          title="دور مچ"
          value={profile.wristCm ? `${toPersianDigits(profile.wristCm)} سانتی‌متر` : 'ثبت نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('wrist', 'اندازه دور مچ دست', 'محاسبه پتانسیل اسکلتی و ساختار استخوانی', profile.wristCm, 7)}
        />
        <Row
          icon="cross"
          title="وضعیت سلامت"
          value={formatConditionsSummary(rawProfile.medicalConditions, rawProfile.medicalConditionsOther)}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('medicalConditions', 'وضعیت سلامت', 'موارد مرتبط با سوابق بیماری و شرایط پزشکی را انتخاب کنید', { list: rawProfile.medicalConditions || [], otherText: rawProfile.medicalConditionsOther || '' }, 15)}
        />
        <Row
          icon="pill"
          title="داروها"
          value={formatMedicationsSummary(rawProfile.medications, rawProfile.medicationsOther)}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('medications', 'داروها', 'داروهای مصرفی مداوم یا در حال مصرف را انتخاب کنید', { list: rawProfile.medications || [], otherText: rawProfile.medicationsOther || '' }, 16)}
        />
      </Section>

      {/* 2. مسیر من (My Journey) */}
      <Section title="مسیر من">
        <Row
          icon="trophy"
          title="هدف اصلی"
          value={hasStoredGoal ? goalLabel : 'تعیین نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('goal', 'هدف اصلی تمرین و فیتنس', 'اولویت برنامه‌ریزی هوشمند بیوپاد', rawProfile.goal, 4)}
        />
        <Row
          icon="scale"
          title="وزن هدف"
          value={rawTargetWeight ? `${toPersianDigits(rawTargetWeight)} کیلوگرم` : 'تعیین نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('targetWeight', 'وزن هدف دلخواه', 'وزن ایده‌آل مدنظر شما', rawTargetWeight, 6)}
        />
        <Row
          icon="speed"
          title="سرعت رسیدن به هدف"
          value={PACE_OPTIONS.find(o => o.value === profile.weightLossPace)?.title || `${toPersianDigits(profile.weightLossPace || 500)} گرم در هفته`}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('pace', 'سرعت رسیدن به هدف', 'نرخ تغییر وزن هفتگی ایمن و پایدار', profile.weightLossPace, 6)}
        />
      </Section>

      {/* 3. هدف‌ها (Daily Targets) */}
      <Section title="هدف‌ها">
        <Row
          icon="flame"
          title="کالری روزانه"
          subtitle="محاسبه خودکار از وزن، قد و هدف"
          value={profile.dailyCalories ? `${toPersianDigits(profile.dailyCalories)} کالری` : 'تعیین نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('calories', 'هدف کالری روزانه', 'سقف انرژی دریافتی متناسب با هدف', profile.dailyCalories, 9)}
        />
        <Row
          icon="chart"
          title="مواد مغذی"
          subtitle="درصد کربوهیدرات / پروتئین / چربی · برای محاسبه دوباره بزن"
          value={`${toPersianDigits(profile.macros.carbsPercent)}/${toPersianDigits(profile.macros.proteinPercent)}/${toPersianDigits(profile.macros.fatPercent)}٪`}
          accessory="chevron"
          className="sp-root-row"
          onClick={handleRegenerateNutrition}
        />
        <Row
          icon="drop"
          title="آب"
          subtitle="پیشنهاد بر اساس وزن و فعالیت روزانه"
          value={profile.dailyWaterMl ? `${toPersianDigits(profile.dailyWaterMl)} میلی‌لیتر` : 'تعیین نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('water', 'هدف هیدراتاسیون و آب روزانه', 'نوشیدن آب برای ریکاوری و دفع سموم', profile.dailyWaterMl)}
        />
        <Row
          icon="figureRun"
          title="قدم روزانه"
          subtitle="هدف فعالیت هوازی روزمره"
          value={profile.dailySteps ? toPersianDigits(profile.dailySteps) : 'تعیین نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('steps', 'هدف گام‌شمار روزانه', 'فعالیت هوازی و NEAT روزانه', profile.dailySteps)}
        />
      </Section>

      {/* 4. سبک زندگی (Lifestyle) */}
      <Section title="سبک زندگی">
        <Row
          icon="person"
          title="کار و روزمره"
          value={OCCUPATION_OPTIONS.find(o => o.id === profile.occupation)?.labelFa || 'دانش‌آموز یا دانشجو'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('occupation', 'شغل و روزمره', 'وضعیت تحرک شغلی و برنامه روزانه', profile.occupation, 0)}
        />
        <Row
          icon="bolt"
          title="سطح فعالیت روزانه"
          value={DAILY_ACTIVITY_INTENSITY_OPTIONS.find(a => a.id === profile.dailyActivityLevel)?.labelFa?.split('،')[0] || 'کار فیزیکی سنگین'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('dailyActivity', 'سطح فعالیت بدنی روزانه', 'میزان انرژی مصرفی در طول روز', profile.dailyActivityLevel, 0)}
        />
      </Section>

      {/* 5. تمرین (Workout) */}
      <Section title="تمرین">
        <Row
          icon="calendar"
          title="روزهای تمرین در هفته"
          value={`${toPersianDigits(profile.workoutDaysPerWeek || 4)} روز در هفته`}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('workoutDays', 'روزهای تمرین در هفته', 'تعداد جلسات تمرینی در برنامه هفتگی', profile.workoutDaysPerWeek, 12)}
        />
        <Row
          icon="house"
          title="جای تمرین"
          value={WORKOUT_LOCATION_OPTIONS.find(l => l.id === profile.workoutLocation)?.labelFa || 'خونه'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('workoutLocation', 'محل تمرین و امکانات', 'تجهیزات و محیط تمرین در دسترس', profile.workoutLocation, 10)}
        />
        <Row
          icon="dumbbell"
          title="سطح تمرین"
          value={FITNESS_LEVEL_OPTIONS.find(f => f.id === profile.fitnessLevel)?.titleFa || 'حرفه‌ای'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('fitnessLevel', 'سطح و سابقه تمرین', 'میزان آشنایی با حرکات و بار تمرینی', profile.fitnessLevel, 3)}
        />
        <Row
          icon="clock"
          title="مدت هر جلسه"
          value={`${toPersianDigits(profile.sessionDurationMinutes || 60)} دقیقه`}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('duration', 'مدت زمان هر جلسه تمرین', 'زمان در دسترس برای تمرین و استراحت', profile.sessionDurationMinutes, 13)}
        />
        <Row
          icon="figureStrength"
          title="تمرکز تمرین"
          value={formattedFocusMuscles}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('focusMuscles', 'تمرکز عضلانی و تقارن', 'اولویت‌های هایپرتروفی و رشد', profile.focusMuscles, 14)}
        />
        <Row
          icon="history"
          title="تجربهٔ قبلی"
          value={PREVIOUS_JOURNEY_OPTIONS.find(pj => pj.id === profile.previousJourney)?.titleFa || 'رسیدم و بیشتر می‌خوام'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('previousJourney', 'تجربه قبلی از ورزش', 'سابقه موفقیت یا افت در برنامه‌های قبلی', profile.previousJourney, 3)}
        />
        <Row
          icon="bolt"
          title="شدت دلخواه"
          value={INTENSITY_OPTIONS.find(i => i.id === profile.workoutIntensity)?.titleFa || 'یه کم چالشی'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('intensity', 'شدت تمرین دلخواه', 'فشار و آستانه خستگی عضلانی', profile.workoutIntensity)}
        />
        <Row
          icon="shield"
          title="آسیب و محدودیت"
          value={formattedInjuries}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('injuries', 'آسیب‌دیدگی و محدودیت حرکتی', 'حذف حرکات پرخطر از برنامه تمرینی', profile.injuries, 15)}
        />
        <Row
          icon="speaker"
          title="در حین تمرین"
          subtitle="صدا، لرزش و شمارش صوتی"
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('inWorkoutCues', 'تنظیمات حین تمرین', 'راهنماهای صوتی، هپتیک و بوق ست', profile.inWorkoutCues)}
        />
        <Row
          icon="refresh"
          title="ساخت دوباره برنامهٔ تمرین"
          subtitle="روزها، جا، تمرکز و سطح؛ با همون صفحه‌های شروع"
          accessory="chevron"
          className="sp-root-row"
          onClick={handleRegenerateWorkout}
        />
      </Section>

      {/* 6. تغذیه (Nutrition) */}
      <Section title="تغذیه">
        <Row
          icon="apple"
          title="نوع رژیم"
          value={DIETARY_STYLE_OPTIONS.find(d => d.id === profile.dietaryStyle)?.labelFa || 'متعادل'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('dietaryStyle', 'سبک و الگوی تغذیه', 'رژیم غذایی و چارچوب ماکروها', profile.dietaryStyle, 9)}
        />
        <Row
          icon="shield"
          title="حساسیت و محدودیت"
          value={formattedAllergies}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('allergies', 'حساسیت‌های غذایی', 'غذاهای آلرژی‌زا و ممنوعه', profile.allergies)}
        />
        <Row
          icon="utensils"
          title="وعده‌های روز"
          value={formattedDailyMeals}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('dailyMeals', 'تعداد وعده‌های غذایی در روز', 'تقسیم کالری و پروتئین بین وعده‌ها', profile.dailyMeals)}
        />
        <Row
          icon="clock"
          title="فستینگ"
          value={`${toPersianDigits(profile.fastingHours || 14)} ساعت`}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('fastingHours', 'پنجره فستینگ و ناشتایی', 'ساعات ناشتایی متناوب', profile.fastingHours)}
        />
        <Row
          icon="flame"
          title="آشپزی"
          value={COOKING_PREF_OPTIONS.find(c => c.id === profile.cookingPreference)?.titleFa || 'آشپزی سریع'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('cooking', 'سبک آشپزی', 'میزان زمان در دسترس برای پخت غذا', profile.cookingPreference)}
        />
        <Row
          icon="plate"
          title="تنوع وعده‌ها"
          value={MEAL_VARIETY_OPTIONS.find(m => m.id === profile.mealVariety)?.titleFa || 'تنوع متعادل'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('variety', 'تنوع غذایی در طول هفته', 'میزان تغییر در منوی روزانه', profile.mealVariety)}
        />
        <Row
          icon="xmark"
          title="غذاهایی که دوست نداری"
          value={profile.dislikedFoods?.length ? `${toPersianDigits(profile.dislikedFoods.length)} مورد` : 'تعیین نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('dislikedFoods', 'غذاهای نامطلوب', 'حذف اقلام نامطلوب از منوی پیشنهادی', profile.dislikedFoods)}
        />
        <Row
          icon="person"
          title="تعداد افراد خانه"
          value={`${toPersianDigits(profile.householdSize || 2)} نفر`}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('householdSize', 'تعداد افراد خانواده', 'محاسبه حجم آشپزی و سهم‌بندی', profile.householdSize)}
        />
        <Row
          icon="flame"
          title="الگوی غذا خوردن و کنترل پرخوری"
          subtitle="سنجش مقاومت در برابر پرخوری هیجانی و موقعیتی"
          value={patternScore ? `${toPersianDigits(patternScore.percentage)}٪ (${patternScore.labelFa})` : 'ارزیابی نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEatingAssessment('pattern')}
        />
        <Row
          icon="shield"
          title="ایمنی غذا خوردن"
          subtitle="غربالگری رفتارهای پرخطر و وسواس وزنی"
          value={safetyScore ? safetyScore.labelFa : 'ارزیابی نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEatingAssessment('safety')}
        />
        <Row
          icon="sun"
          title="شاخص بهزیستی"
          subtitle="نشاط روحی، کیفیت خواب و آرامش در دو هفته اخیر"
          value={wellbeingScore ? `${toPersianDigits(wellbeingScore.percentage)}٪` : 'ارزیابی نشده'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEatingAssessment('wellbeing')}
        />
        <Row
          icon="refresh"
          title="ساخت دوباره برنامهٔ تغذیه"
          subtitle="کالری، وعده‌ها و غذاهات؛ با همون صفحه‌های شروع"
          accessory="chevron"
          className="sp-root-row"
          onClick={handleRegenerateNutrition}
        />
      </Section>

      {/* 7. سلامت و دستگاه (Health & Device) */}
      <Section title="سلامت و دستگاه">
        <Row
          icon="heart"
          title="همگام‌سازی سلامت"
          subtitle="Apple Health · Health Connect"
          value={profile.healthSyncEnabled ? 'روشن' : 'خاموش'}
          accessory="chevron"
          className="sp-root-row"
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
          title="نام گردولک"
          value={profile.mascotName || 'فندق'}
          accessory="chevron"
          className="sp-root-row"
          onClick={() => openEdit('mascotName', 'نام کاراکتر گردولک', 'شخصی‌سازی نام همراه ۳بعدی شما', profile.mascotName)}
        />
      </Section>

      {/* 8. اعلان‌ها (Notifications) */}
      <Section title="اعلان‌ها">
        <Row
          icon="bell"
          title="اعلان‌ها"
          subtitle="لحن، دسته‌ها و صدای یادآورها"
          value={profile.notificationsEnabled ? 'روشن' : 'خاموش'}
          accessory="chevron"
          className="sp-root-row"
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
