import './account-hero.css'
import Icon from '@shared/ui/Icon.jsx'
import React, { useMemo } from 'react'
import { Section } from '@shared/ui/controls.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang, useLang } from '@shared/lib/i18n/i18n.js'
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
  DEFAULT_AVATAR_ID,
  FITNESS_GOALS,
  OCCUPATION_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  WORKOUT_LOCATION_OPTIONS,
  DIETARY_STYLE_OPTIONS,
  INJURY_BODY_CARDS,
  calculateProfileCompletion,
} from '@shared/lib/profile/profile-model.js'
import { INJURY_ZONES, CharacterAvatar, useCompanionStore } from '@domains/companion/index.js'
import {
  formatConditionsSummary,
  formatMedicationsSummary,
  formatFoodAllergiesSummary,
  formatDrugAllergiesSummary,
} from '@shared/lib/profile/health-options.js'
import { starterPlanSheet, confirmSheet } from '@app/sheets.jsx'
import NotificationsCard from './NotificationsCard.jsx'
import SettingsIllustration, { SettingsIllustratedRow } from './SettingsIllustration.jsx'
import ProfileNutritionSection from './ProfileNutritionSection.jsx'
import { ProfileTargetsAndLifestyleSections, ProfileWorkoutSection } from './ProfileTargetsAndWorkoutSections.jsx'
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
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const tr = (fa, en) => (isFa ? fa : en)
  const fmt = v => (isFa ? toPersianDigits(v) : String(v))

  const profile = useMemo(() => getMergedProfile(S, user), [S, user, cStore])

  // The merged profile fills every field with app defaults (the ones the
  // calculators use). The hero must not claim a goal or level the person never
  // picked, so those two badges and the "complete this" line read raw state.
  const rawProfile = S?.profile || {}
  const hasStoredGoal = Boolean(rawProfile.goal || (Array.isArray(rawProfile.goals) && rawProfile.goals.length > 0))
  const levelOpt = rawProfile.trainingLevel
    ? FITNESS_LEVEL_OPTIONS.find(f => f.id === rawProfile.trainingLevel)
    : null
  const levelLabel = levelOpt
    ? (isFa ? (levelOpt.titleFa || null) : (levelOpt.titleEn || rawProfile.trainingLevel || null))
    : (rawProfile.trainingLevel && !isFa ? rawProfile.trainingLevel : null)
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
    if (list.length === 0 || list.includes('none')) return tr('سالم و بدون آسیب', 'Healthy, no injuries')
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
  }, [profile.injuries, isFa])

  // Helper to format allergies list cleanly
  const formattedAllergies = useMemo(() => {
    const list = Array.isArray(profile.allergies) ? profile.allergies.filter(Boolean) : []
    if (list.length === 0 || list.includes('none')) return tr('بدون حساسیت', 'No allergies')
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
  }, [profile.allergies, isFa])

  // Helper to format daily meals label
  const formattedDailyMeals = useMemo(() => {
    const dm = profile.dailyMeals
    if (!dm) return tr('۳ وعده', '3 meals')
    const opt = DAILY_MEAL_OPTIONS?.find(o => o.id === String(dm))
    if (opt) return opt.label
    return isNaN(dm) ? String(dm) : (isFa ? `${toPersianDigits(dm)} وعده` : `${dm} meals`)
  }, [profile.dailyMeals, isFa])

  // Helper to resolve goal label
  const goalLabel = useMemo(() => {
    const g = ALL_GOAL_OPTIONS?.find(item => item.id === profile.goal)
    return isFa
      ? (g?.labelFa || g?.titleFa || 'کم کردن وزن')
      : (g?.labelEn || g?.titleEn || g?.label || profile.goal || 'Lose weight')
  }, [profile.goal, isFa])

  // Helper to format focus muscles
  const formattedFocusMuscles = useMemo(() => {
    const muscles = profile.focusMuscles
    if (!Array.isArray(muscles) || muscles.length === 0 || muscles.includes('all')) {
      return tr('کل بدن', 'Full body')
    }
    const names = muscles.map(m => FOCUS_MUSCLE_OPTIONS?.find(o => o.id === m)?.label || m)
    if (names.length <= 2) {
      return names.join('، ')
    }
    return `${names.slice(0, 2).join('، ')} و ${toPersianDigits(names.length - 2)} دیگر`
  }, [profile.focusMuscles, isFa])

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
          } else if (fieldKey === 'foodAllergies' && typeof newVal === 'object' && newVal !== null) {
            syncProfileFields({
              foodAllergies: newVal.list,
              foodAllergiesOther: newVal.otherText,
              ...(newVal.severityMap ? { foodAllergySeverity: newVal.severityMap } : {}),
            }, update)
          } else if (fieldKey === 'drugAllergies' && typeof newVal === 'object' && newVal !== null) {
            syncProfileFields({
              drugAllergies: newVal.list,
              drugAllergiesOther: newVal.otherText,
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
  const MISSING_FIELD_EN = { 'جنسیت': 'Gender', 'قد': 'Height', 'وزن': 'Weight', 'سن': 'Age', 'هدف': 'Goal' }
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
      <div className="account-hero">
        <div className="account-cover">
          <button
            type="button"
            disabled={typeof openAvatarPicker !== 'function'}
            aria-label="تغییر آواتار یا تصویر پروفایل"
            onClick={typeof openAvatarPicker === 'function' ? openAvatarPicker : undefined}
            className="relative flex shrink-0 rounded-full enabled:cursor-pointer group"
            title="تغییر آواتار یا تصویر پروفایل"
          >
            <CharacterAvatar
              id={profile.avatarId || DEFAULT_AVATAR_ID}
              src={profile.photoUrl}
              size={72}
              ring={false}
              className="account-avatar"
            />
            {typeof openAvatarPicker === 'function' && (
              <span className="absolute -bottom-1 -end-1 w-6 h-6 rounded-full bg-[#0284C7] text-white flex items-center justify-center shadow-md border-2 border-[var(--surface-card)] group-hover:scale-110 transition-transform">
                <SettingsIllustration name="camera" size={17} />
              </span>
            )}
          </button>
          <div className="min-w-0 flex-1 pe-[23%]">
            <div className="account-name">
              {profile.fullName || user?.name || (profile.gender === 'female' ? tr('ورزشکار بیوپاد', 'BioPad Athlete') : tr('قهرمان بیوپاد', 'BioPad Champion'))}
            </div>
            <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
              <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${hasStoredGoal ? 'bg-white/15' : 'bg-amber-100 text-amber-900'}`}>
                <SettingsIllustration name="challenges" size={15} />
                {hasStoredGoal ? goalLabel : tr('هدف تعیین نشده', 'No goal set')}
              </span>
              {levelLabel && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white/15 text-xs font-bold">
                  <SettingsIllustration name="workout" size={15} />
                  {levelLabel}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className={`account-progress-panel flex items-center gap-4 ${missingFields.length === 0 ? 'account-progress-panel--done' : ''}`}>
          <div
            role="progressbar"
            aria-label={tr('تکمیل پروفایل', 'Profile Completion')}
            aria-valuenow={completionPercent}
            className={`completion-ring grid size-[68px] shrink-0 place-items-center rounded-full ${missingFields.length === 0 ? 'completion-ring--done' : ''}`}
            style={{ '--completion': `${completionPercent}%` }}
          >
            <span className="grid size-[56px] place-items-center rounded-full bg-[radial-gradient(circle_at_30%_25%,#1a3d7d,#0d2147)] text-[15px] font-black tracking-tight text-white tabular-nums">
              {fmt(completionPercent)}{isFa ? '٪' : '%'}
            </span>
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center justify-between gap-2">
              <div className="text-[15px] font-extrabold text-white">{tr('تکمیل پروفایل', 'Profile Completion')}</div>
              {missingFields.length === 0 ? (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-400/20 border border-emerald-300/35 px-2.5 py-0.5 text-[11px] font-bold text-emerald-100">
                  <span className="size-1.5 rounded-full bg-emerald-300" aria-hidden="true" />
                  {tr('کامل', 'Complete')}
                </span>
              ) : (
                <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-amber-400/20 border border-amber-300/35 px-2.5 py-0.5 text-[11px] font-bold text-amber-100 tabular-nums">
                  {isFa ? `${toPersianDigits(missingFields.length)} مورد باقی‌مانده` : `${missingFields.length} remaining`}
                </span>
              )}
            </div>

            <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/15" aria-hidden="true">
              <div
                className="h-full rounded-full bg-gradient-to-l from-[#65f5ce] to-[#30c6ee] transition-all duration-500"
                style={{ width: `${completionPercent}%` }}
              />
            </div>

            {missingFields.length > 0 ? (
              <div className="mt-2.5">
                <div className="text-xs text-blue-100/90 mb-1.5">{tr('برای برنامه دقیق‌تر کامل کن:', 'Complete for a more accurate plan:')}</div>
                <div className="flex flex-col sm:flex-row sm:flex-wrap gap-1.5">
                  {missingFields.map(name => (
                    <button
                      key={name}
                      type="button"
                      onClick={missingEditors[name]}
                      className="min-h-11 px-3 py-1 rounded-xl bg-amber-400/15 border border-amber-300/25 text-amber-100 text-xs font-bold hover:bg-amber-400/25 active:scale-95 transition-all cursor-pointer"
                    >
                      {isFa ? name : (MISSING_FIELD_EN[name] || name)}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="mt-2 flex items-center gap-1.5 text-xs font-bold text-emerald-100">
                <SettingsIllustration name="profile-complete" size={18} />
                <span>{tr('اطلاعات پایه کامل است', 'Basic info complete')}</span>
              </div>
            )}
          </div>
        </div>

        {(typeof nav === 'function' || typeof openAccountSheet === 'function' || typeof openComprehensiveAnalysisSheet === 'function') && (
          <div className="account-actions">
            {(typeof nav === 'function' || typeof openAccountSheet === 'function') && (
              <button
                type="button"
                onClick={() => (typeof nav === 'function' ? nav('/profile') : openAccountSheet?.())}
                className="account-action"
              >
                <SettingsIllustration name="profile" size={34} />
                <span>{tr('پروفایل اجتماعی', 'Social Profile')}</span>
                <Icon name="chevronLeft" size={16} className="ms-auto ltr:rotate-180" />
              </button>
            )}
            {typeof openComprehensiveAnalysisSheet === 'function' && (
              <button
                type="button"
                onClick={() => openComprehensiveAnalysisSheet(0)}
                className="account-action"
              >
                <SettingsIllustration name="questionnaire" size={34} />
                <span>{tr('پرسش‌نامه', 'Questionnaire')}</span>
                <Icon name="chevronLeft" size={16} className="ms-auto ltr:rotate-180" />
              </button>
            )}
          </div>
        )}
      </div>

      {/* 1. بدن من (My Body) */}
      <Section title={tr('بدن من', 'My Body')}>
        <SettingsIllustratedRow
          illustration="gender"
          title={tr('جنسیت', 'Gender')}
          value={rawProfile.gender === 'female' ? tr('دختر', 'Female') : rawProfile.gender === 'male' ? tr('پسر', 'Male') : tr('تعیین نشده', 'Not set')}
          onClick={() => openEdit('gender', 'جنسیت', 'تعیین جنسیت فیزیولوژیک برای محاسبات سوخت‌وساز', rawProfile.gender, 1)}
        />
        <SettingsIllustratedRow
          illustration="birthday"
          title={tr('سن و تاریخ تولد', 'Age & Birthday')}
          value={
            rawAge
              ? (isFa
                  ? `${toPersianDigits(rawAge)} سال${rawProfile.birthDate ? ` (${toPersianDigits(rawProfile.birthDate)})` : ''}`
                  : `${rawAge} yrs${rawProfile.birthDate ? ` (${rawProfile.birthDate})` : ''}`)
              : tr('تعیین نشده', 'Not set')
          }
          onClick={() => openEdit('age', 'تاریخ تولد و سن', 'محاسبه خودکار سن و محدوده ضربان قلب', rawAge, 1)}
        />
        <SettingsIllustratedRow
          illustration="height"
          title={tr('قد', 'Height')}
          value={rawHeight ? (isFa ? `${toPersianDigits(rawHeight)} سانتی‌متر` : `${rawHeight} cm`) : tr('ثبت نشده', 'Not set')}
          onClick={() => openEdit('height', 'قد و ساختار بدنی', 'استادیومتری و تناسب طولی', rawHeight, 5)}
        />
        <SettingsIllustratedRow
          illustration="scale"
          title={tr('وزن فعلی', 'Current Weight')}
          value={rawWeight ? (isFa ? `${toPersianDigits(rawWeight)} کیلوگرم` : `${rawWeight} kg`) : tr('ثبت نشده', 'Not set')}
          onClick={() => openEdit('weight', 'وزن فعلی بدن', 'شاخص پایه سوخت‌وساز و دوز ماکروها', rawWeight, 6)}
        />
        <SettingsIllustratedRow
          illustration="waist"
          title={tr('دور کمر', 'Waist')}
          value={profile.waistCm ? (isFa ? `${toPersianDigits(profile.waistCm)} سانتی‌متر` : `${profile.waistCm} cm`) : tr('ثبت نشده', 'Not set')}
          onClick={() => openEdit('waist', 'اندازه دور کمر', 'پایش درصد چربی و تقارن میان‌تنه', profile.waistCm, 7)}
        />
        <SettingsIllustratedRow
          illustration="wrist"
          title={tr('دور مچ', 'Wrist')}
          value={profile.wristCm ? (isFa ? `${toPersianDigits(profile.wristCm)} سانتی‌متر` : `${profile.wristCm} cm`) : tr('ثبت نشده', 'Not set')}
          onClick={() => openEdit('wrist', 'اندازه دور مچ دست', 'محاسبه پتانسیل اسکلتی و ساختار استخوانی', profile.wristCm, 7)}
        />
        <SettingsIllustratedRow
          illustration="first-aid"
          title={tr('وضعیت سلامت', 'Health Status')}
          value={isFa ? formatConditionsSummary(rawProfile.medicalConditions, rawProfile.medicalConditionsOther) : (rawProfile.medicalConditions?.length ? `${rawProfile.medicalConditions.length} listed` : 'Not set')}
          onClick={() => openEdit('medicalConditions', 'وضعیت سلامت', 'موارد مرتبط با سوابق بیماری و شرایط پزشکی را انتخاب کنید', { list: rawProfile.medicalConditions || [], otherText: rawProfile.medicalConditionsOther || '' }, 15)}
        />
        <SettingsIllustratedRow
          illustration="pill"
          title={tr('داروها', 'Medications')}
          value={isFa ? formatMedicationsSummary(rawProfile.medications, rawProfile.medicationsOther) : (rawProfile.medications?.length ? `${rawProfile.medications.length} listed` : 'Not set')}
          onClick={() => openEdit('medications', 'داروها', 'داروهای مصرفی مداوم یا در حال مصرف را انتخاب کنید', { list: rawProfile.medications || [], otherText: rawProfile.medicationsOther || '' }, 16)}
        />
        <SettingsIllustratedRow
          illustration="allergy"
          title={tr('حساسیت‌های غذایی', 'Food Allergies')}
          value={isFa ? formatFoodAllergiesSummary(rawProfile.foodAllergies, rawProfile.foodAllergiesOther) : (rawProfile.foodAllergies?.length ? `${rawProfile.foodAllergies.length} listed` : 'None')}
          onClick={() => openEdit('foodAllergies', 'حساسیت‌های غذایی', 'آلرژی‌ها و عدم تحمل‌های غذایی برای اسکنر انتخاب آگاهانه', { list: rawProfile.foodAllergies || [], otherText: rawProfile.foodAllergiesOther || '', severityMap: rawProfile.foodAllergySeverity || {} }, null)}
        />
        <SettingsIllustratedRow
          illustration="first-aid"
          title={tr('حساسیت‌های دارویی', 'Drug Allergies')}
          value={isFa ? formatDrugAllergiesSummary(rawProfile.drugAllergies, rawProfile.drugAllergiesOther) : (rawProfile.drugAllergies?.length ? `${rawProfile.drugAllergies.length} listed` : 'None')}
          onClick={() => openEdit('drugAllergies', 'حساسیت‌های دارویی', 'داروها و گروه‌های دارویی حساسیت‌زا برای هشدار ایمنی', { list: rawProfile.drugAllergies || [], otherText: rawProfile.drugAllergiesOther || '' }, null)}
        />
      </Section>

      {/* 2. مسیر من (My Journey) */}
      <Section title={tr('مسیر من', 'My Journey')}>
        <SettingsIllustratedRow
          illustration="primary-goal"
          title={tr('هدف اصلی', 'Primary Goal')}
          value={hasStoredGoal ? goalLabel : tr('تعیین نشده', 'Not set')}
          onClick={() => openEdit('goal', 'هدف اصلی تمرین و فیتنس', 'اولویت برنامه‌ریزی هوشمند بیوپاد', rawProfile.goal, 4)}
        />
        <SettingsIllustratedRow
          illustration="target-weight"
          title={tr('وزن هدف', 'Target Weight')}
          value={rawTargetWeight ? (isFa ? `${toPersianDigits(rawTargetWeight)} کیلوگرم` : `${rawTargetWeight} kg`) : tr('تعیین نشده', 'Not set')}
          onClick={() => openEdit('targetWeight', 'وزن هدف دلخواه', 'وزن ایده‌آل مدنظر شما', rawTargetWeight, 6)}
        />
        <SettingsIllustratedRow
          illustration="pace"
          title={tr('سرعت رسیدن به هدف', 'Goal Pace')}
          value={isFa
            ? (PACE_OPTIONS.find(o => o.value === profile.weightLossPace)?.title || `${toPersianDigits(profile.weightLossPace || 500)} گرم در هفته`)
            : `${profile.weightLossPace || 500} g/week`}
          onClick={() => openEdit('pace', 'سرعت رسیدن به هدف', 'نرخ تغییر وزن هفتگی ایمن و پایدار', profile.weightLossPace, 6)}
        />
      </Section>

      {/* 3. هدف‌ها و 4. سبک زندگی */}
      <ProfileTargetsAndLifestyleSections
        isFa={isFa}
        profile={profile}
        openEdit={openEdit}
        onRegenerateNutrition={handleRegenerateNutrition}
      />

      {/* 5. تمرین (Workout) */}
      <ProfileWorkoutSection
        isFa={isFa}
        profile={profile}
        formattedFocusMuscles={formattedFocusMuscles}
        formattedInjuries={formattedInjuries}
        openEdit={openEdit}
        onRegenerateWorkout={handleRegenerateWorkout}
      />

      {/* 6. تغذیه (Nutrition) */}
      <ProfileNutritionSection
        isFa={isFa}
        profile={profile}
        formattedAllergies={formattedAllergies}
        formattedDailyMeals={formattedDailyMeals}
        patternScore={patternScore}
        safetyScore={safetyScore}
        wellbeingScore={wellbeingScore}
        openEdit={openEdit}
        openEatingAssessment={openEatingAssessment}
        onRegenerateNutrition={handleRegenerateNutrition}
      />

      {/* 7. سلامت و دستگاه (Health & Device) */}
      <Section title={tr('سلامت و دستگاه', 'Health & Device')}>
        <SettingsIllustratedRow
          illustration="heart"
          title={tr('همگام‌سازی سلامت', 'Health Sync')}
          subtitle="Apple Health · Health Connect"
          value={profile.healthSyncEnabled ? tr('روشن', 'On') : tr('خاموش', 'Off')}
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
        <SettingsIllustratedRow
          illustration="mascot"
          title={tr('نام گردولک', 'Companion Name')}
          value={profile.mascotName || tr('فندق', 'Hazel')}
          onClick={() => openEdit('mascotName', 'نام کاراکتر گردولک', 'شخصی‌سازی نام همراه ۳بعدی شما', profile.mascotName)}
        />
      </Section>

      {/* 8. اعلان‌ها (Notifications) */}
      <Section title={tr('اعلان‌ها', 'Notifications')}>
        <SettingsIllustratedRow
          illustration="reminders"
          title={tr('اعلان‌ها', 'Notifications')}
          subtitle={tr('لحن، دسته‌ها و صدای یادآورها', 'Tone, categories & reminder sounds')}
          value={profile.notificationsEnabled ? tr('روشن', 'On') : tr('خاموش', 'Off')}
          onClick={() => {
            openSheet(close => (
              <div className="p-4 sm:p-5 max-w-lg mx-auto">
                <NotificationsCard S={S} update={update} toast={toast} />
                <button
                  type="button"
                  onClick={close}
                  className="mt-4 w-full py-3 rounded-2xl bg-[var(--surface-2)] font-bold text-[13px] text-[var(--label)] cursor-pointer"
                >
                  {tr('بستن', 'Close')}
                </button>
              </div>
            ))
          }}
        />
      </Section>
    </div>
  )
}
