import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { vibrate } from '@app/lib/sound.js'

import ProfileBiometricFields from './profile-edit/ProfileBiometricFields.jsx'
import ProfileFitnessFields from './profile-edit/ProfileFitnessFields.jsx'
import ProfileNutritionFields from './profile-edit/ProfileNutritionFields.jsx'
import HealthConditionsSelector from './profile-edit/HealthConditionsSelector.jsx'
import MedicationsSelector from './profile-edit/MedicationsSelector.jsx'
import FoodAllergiesSelector from './profile-edit/FoodAllergiesSelector.jsx'
import DrugAllergiesSelector from './profile-edit/DrugAllergiesSelector.jsx'

// Re-export all options & constants for backward compatibility
export {
  PACE_OPTIONS,
  PREVIOUS_JOURNEY_OPTIONS,
  INTENSITY_OPTIONS,
  FITNESS_LEVEL_OPTIONS,
  ALLERGY_CHIPS,
  DAILY_MEAL_OPTIONS,
  FOCUS_MUSCLE_OPTIONS,
  ALL_GOAL_OPTIONS,
  DISLIKED_FOOD_CHIPS,
  COOKING_PREF_OPTIONS,
  MEAL_VARIETY_OPTIONS,
} from './profile-edit/profile-field-options.js'

const BIOMETRIC_KEYS = new Set([
  'gender',
  'age',
  'height',
  'weight',
  'waist',
  'wrist',
  'goal',
  'targetWeight',
  'pace',
  'calories',
  'water',
  'steps',
])

const FITNESS_KEYS = new Set([
  'occupation',
  'dailyActivity',
  'workoutDays',
  'workoutLocation',
  'fitnessLevel',
  'duration',
  'focusMuscles',
  'previousJourney',
  'intensity',
  'injuries',
  'inWorkoutCues',
])

const HEALTH_KEYS = new Set([
  'medicalConditions',
  'medications',
  'foodAllergies',
  'drugAllergies',
])

export default function ProfileFieldEditSheet({
  fieldKey,
  title,
  subtitle,
  initialValue,
  profile,
  onSave,
  close,
  onJumpToQuestionnaire,
}) {
  const [val, setVal] = useState(() => {
    if (HEALTH_KEYS.has(fieldKey)) {
      if (Array.isArray(initialValue?.list)) return initialValue.list
      if (Array.isArray(initialValue)) return initialValue
      if (fieldKey === 'medicalConditions') return profile?.medicalConditions || []
      if (fieldKey === 'medications') return profile?.medications || []
      if (fieldKey === 'foodAllergies') return profile?.foodAllergies || []
      if (fieldKey === 'drugAllergies') return profile?.drugAllergies || []
      return []
    }
    return initialValue
  })

  const [healthOtherText, setHealthOtherText] = useState(() => {
    if (fieldKey === 'medicalConditions') return initialValue?.otherText ?? profile?.medicalConditionsOther ?? ''
    if (fieldKey === 'medications') return initialValue?.otherText ?? profile?.medicationsOther ?? ''
    if (fieldKey === 'foodAllergies') return initialValue?.otherText ?? profile?.foodAllergiesOther ?? ''
    if (fieldKey === 'drugAllergies') return initialValue?.otherText ?? profile?.drugAllergiesOther ?? ''
    return ''
  })

  const [foodSeverityMap, setFoodSeverityMap] = useState(() => (
    initialValue?.severityMap ?? profile?.foodAllergySeverity ?? {}
  ))

  const handleSaveAndClose = (overrideVal = null) => {
    let toSave = overrideVal !== null ? overrideVal : val
    if (fieldKey === 'goal') {
      const goal = typeof toSave === 'object' && toSave !== null ? toSave.goal : (toSave || profile?.goal || 'fitness')
      const motivationLevel = typeof toSave === 'object' && toSave !== null ? toSave.motivationLevel : (profile?.motivationLevel ?? 5)
      toSave = { goal, motivationLevel }
    } else if (HEALTH_KEYS.has(fieldKey)) {
      const list = Array.isArray(toSave?.list) ? toSave.list : (Array.isArray(toSave) ? toSave : [])
      toSave = {
        list,
        otherText: healthOtherText,
        ...(fieldKey === 'foodAllergies' ? { severityMap: foodSeverityMap } : {}),
      }
    }
    vibrate(10)
    onSave(toSave)
    close()
  }

  return (
    <div className="p-4 sm:p-5 max-w-lg mx-auto select-none">
      {/* Header */}
      <div className="flex items-center justify-between pb-3.5 mb-4 border-b border-black/5 dark:border-white/10">
        <div>
          <h2 className="text-[17px] font-black text-[var(--label)]">{title}</h2>
          {subtitle && (
            <p className="text-[11.5px] text-[var(--label-2)] mt-0.5 font-medium">{subtitle}</p>
          )}
        </div>
        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/10 flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer"
        >
          <Icon name="x" style={{ fontSize: 14 }} />
        </button>
      </div>

      {/* Body Controls by Field Group */}
      <div className="py-2">
        {BIOMETRIC_KEYS.has(fieldKey) && (
          <ProfileBiometricFields
            fieldKey={fieldKey}
            val={val}
            setVal={setVal}
            handleSaveAndClose={handleSaveAndClose}
            profile={profile}
          />
        )}

        {FITNESS_KEYS.has(fieldKey) && (
          <ProfileFitnessFields
            fieldKey={fieldKey}
            val={val}
            setVal={setVal}
            handleSaveAndClose={handleSaveAndClose}
          />
        )}

        {fieldKey === 'medicalConditions' && (
          <HealthConditionsSelector
            selected={val}
            onChange={setVal}
            otherText={healthOtherText}
            onOtherTextChange={setHealthOtherText}
          />
        )}

        {fieldKey === 'medications' && (
          <MedicationsSelector
            selected={val}
            onChange={setVal}
            otherText={healthOtherText}
            onOtherTextChange={setHealthOtherText}
          />
        )}

        {fieldKey === 'foodAllergies' && (
          <FoodAllergiesSelector
            selected={val}
            onChange={setVal}
            otherText={healthOtherText}
            onOtherTextChange={setHealthOtherText}
            severityMap={foodSeverityMap}
            onSeverityChange={setFoodSeverityMap}
          />
        )}

        {fieldKey === 'drugAllergies' && (
          <DrugAllergiesSelector
            selected={val}
            onChange={setVal}
            otherText={healthOtherText}
            onOtherTextChange={setHealthOtherText}
          />
        )}

        {!BIOMETRIC_KEYS.has(fieldKey) && !FITNESS_KEYS.has(fieldKey) && !HEALTH_KEYS.has(fieldKey) && (
          <ProfileNutritionFields
            fieldKey={fieldKey}
            val={val}
            setVal={setVal}
            handleSaveAndClose={handleSaveAndClose}
          />
        )}
      </div>

      {/* Footer Save Button */}
      {fieldKey !== 'age' && (
        <div className="mt-5 pt-3 border-t border-black/5 dark:border-white/10 flex items-center gap-2">
          <button
            type="button"
            onClick={() => handleSaveAndClose()}
            className="flex-1 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 active:scale-98 text-white font-black text-[14px] shadow-sm cursor-pointer transition-all text-center"
          >
            ذخیره تغییرات
          </button>
          {typeof onJumpToQuestionnaire === 'function' && (
            <button
              type="button"
              onClick={() => {
                close()
                onJumpToQuestionnaire()
              }}
              title="مشاهده در پرسش‌نامه جامع"
              className="px-3.5 py-3.5 rounded-2xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] font-bold text-[12px] cursor-pointer"
            >
              <Icon name="sparkles" style={{ fontSize: 15 }} />
            </button>
          )}
        </div>
      )}
    </div>
  )
}
