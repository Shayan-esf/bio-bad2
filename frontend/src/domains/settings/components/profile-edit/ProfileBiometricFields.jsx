import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import HeightStadiometerRuler from '@shared/ui/pickers/HeightStadiometerRuler.jsx'
import TactileWeightScaleDial from '@shared/ui/pickers/TactileWeightScaleDial.jsx'
import PersianDatePickerWheel from '@shared/ui/pickers/PersianDatePickerWheel.jsx'
import MotivationLevelSlider from '@shared/ui/pickers/MotivationLevelSlider.jsx'
import { PACE_OPTIONS, ALL_GOAL_OPTIONS } from './profile-field-options.js'

export default function ProfileBiometricFields({
  fieldKey,
  val,
  setVal,
  handleSaveAndClose,
  profile,
}) {
  return (
    <>
      {/* 1. Gender */}
      {fieldKey === 'gender' && (
        <div className="grid grid-cols-2 gap-3">
          {[
            { id: 'male', label: 'پسر (آقا)', icon: 'person', color: 'from-blue-500/20 to-sky-500/20 border-blue-500/40 text-blue-600 dark:text-blue-400' },
            { id: 'female', label: 'دختر (خانم)', icon: 'heart', color: 'from-pink-500/20 to-rose-500/20 border-pink-500/40 text-pink-600 dark:text-pink-400' },
          ].map(opt => {
            const active = val === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  setVal(opt.id)
                  handleSaveAndClose(opt.id)
                }}
                className={`p-4 rounded-2xl border text-center flex flex-col items-center justify-center gap-2.5 transition-all cursor-pointer ${
                  active ? `bg-gradient-to-br ${opt.color} shadow-sm scale-[1.02]` : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 text-[var(--label)]'
                }`}
              >
                <Icon name={opt.icon} style={{ fontSize: 28 }} />
                <span className="text-[15px] font-black">{opt.label}</span>
              </button>
            )
          })}
        </div>
      )}

      {/* 2. Age & Birth Date */}
      {fieldKey === 'age' && (
        <div className="py-1">
          <PersianDatePickerWheel
            initialDate={profile?.birthDate}
            initialAge={typeof val === 'number' ? val : (profile?.age || 25)}
            onConfirm={result => {
              setVal(result)
              handleSaveAndClose(result)
            }}
          />
        </div>
      )}

      {/* 3. Height */}
      {fieldKey === 'height' && (
        <div>
          <HeightStadiometerRuler
            value={Number(val) || 175}
            onChange={v => setVal(v)}
            gender={profile?.gender || 'male'}
          />
        </div>
      )}

      {/* 4. Weight */}
      {fieldKey === 'weight' && (
        <div>
          <TactileWeightScaleDial
            weight={Number(val) || 75}
            targetWeight={Number(profile?.targetWeightKg) || 75}
            initialTab="current"
            onWeightChange={w => setVal(w)}
            heightCm={Number(profile?.heightCm) || 175}
            gender={profile?.gender || 'male'}
          />
        </div>
      )}

      {/* 5. Circumference (Waist / Wrist) */}
      {(fieldKey === 'waist' || fieldKey === 'wrist') && (
        <div className="space-y-4 text-center">
          <div className="text-[44px] font-black tabular-nums text-[var(--label)]">
            {toPersianDigits(val || (fieldKey === 'waist' ? 85 : 17))}{' '}
            <span className="text-[16px] font-bold text-[var(--label-2)]">سانتی‌متر</span>
          </div>
          <input
            type="range"
            min={fieldKey === 'waist' ? 50 : 12}
            max={fieldKey === 'waist' ? 160 : 30}
            step={0.5}
            value={val || (fieldKey === 'waist' ? 85 : 17)}
            onChange={e => setVal(Number(e.target.value))}
            className="w-full accent-blue-600"
          />
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => setVal(v => Math.max(10, Math.round(((v || 80) - 0.5) * 10) / 10))}
              className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] font-black text-[18px] cursor-pointer"
            >
              −
            </button>
            <button
              type="button"
              onClick={() => setVal(v => Math.min(200, Math.round(((v || 80) + 0.5) * 10) / 10))}
              className="w-12 h-12 rounded-2xl bg-[var(--surface-2)] font-black text-[18px] cursor-pointer"
            >
              +
            </button>
          </div>
        </div>
      )}

      {/* 6. Main Goal */}
      {fieldKey === 'goal' && (() => {
        const goalId = typeof val === 'object' && val !== null ? val.goal : (val || profile?.goal || 'fitness')
        const motivation = typeof val === 'object' && val !== null ? val.motivationLevel : (profile?.motivationLevel ?? 5)

        const handleSelectGoal = (newGoalId) => {
          setVal({ goal: newGoalId, motivationLevel: motivation })
        }

        const handleMotivationChange = (newMotivation) => {
          setVal({ goal: goalId, motivationLevel: newMotivation })
        }

        return (
          <div className="space-y-5">
            <div className="space-y-2.5">
              {ALL_GOAL_OPTIONS.map(g => {
                const active = goalId === g.id
                return (
                  <div
                    key={g.id}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleSelectGoal(g.id)}
                    className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                      active ? 'bg-blue-500/10 border-blue-500/40 shadow-xs' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 hover:border-black/10'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-10 h-10 rounded-xl bg-blue-500/15 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                        <Icon name={g.icon} style={{ fontSize: 18 }} />
                      </span>
                      <div className="min-w-0">
                        <div className="text-[14px] font-black text-[var(--label)] truncate">{g.labelFa}</div>
                        <div className="text-[11px] text-[var(--label-2)] mt-0.5 truncate">{g.desc}</div>
                      </div>
                    </div>
                    {active && <Icon name="check" className="text-blue-600 shrink-0" style={{ fontSize: 16 }} />}
                  </div>
                )
              })}
            </div>

            {/* Motivation Level Slider */}
            <div className="pt-2">
              <MotivationLevelSlider
                value={motivation}
                onChange={handleMotivationChange}
              />
            </div>
          </div>
        )
      })()}

      {/* 7. Target Weight */}
      {fieldKey === 'targetWeight' && (
        <div>
          <TactileWeightScaleDial
            weight={Number(profile?.weightKg) || 75}
            targetWeight={Number(val) || 70}
            initialTab="target"
            onTargetWeightChange={tw => setVal(tw)}
            onWeightChange={tw => setVal(tw)}
            heightCm={Number(profile?.heightCm) || 175}
            gender={profile?.gender || 'male'}
          />
        </div>
      )}

      {/* 8. Weight Loss Pace */}
      {fieldKey === 'pace' && (
        <div className="space-y-2.5">
          {PACE_OPTIONS.map(p => {
            const active = Number(val) === p.value
            return (
              <div
                key={p.value}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setVal(p.value)
                  handleSaveAndClose(p.value)
                }}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-all ${
                  active ? 'bg-amber-500/15 border-amber-500/40 text-amber-950 dark:text-amber-100' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div>
                  <div className="text-[14px] font-black text-[var(--label)]">{p.title}</div>
                  <div className="text-[11px] text-[var(--label-2)] mt-0.5">{p.subtitle}</div>
                </div>
                {active && <Icon name="check" className="text-amber-600 shrink-0" style={{ fontSize: 16 }} />}
              </div>
            )
          })}
        </div>
      )}

      {/* 9. Daily Calories */}
      {fieldKey === 'calories' && (
        <div className="space-y-4 text-center">
          <div className="text-[44px] font-black tabular-nums text-[var(--label)]">
            {toPersianDigits(val || 2400)}{' '}
            <span className="text-[16px] font-bold text-[var(--label-2)]">کالری</span>
          </div>
          <input
            type="range"
            min={1200}
            max={5500}
            step={50}
            value={val || 2400}
            onChange={e => setVal(Number(e.target.value))}
            className="w-full accent-orange-500"
          />
          <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
            {[1800, 2200, 2600, 3000, 3500].map(c => (
              <button
                key={c}
                type="button"
                onClick={() => setVal(c)}
                className="px-3 py-1 rounded-xl bg-[var(--surface-2)] text-[12px] font-black tabular-nums cursor-pointer"
              >
                {toPersianDigits(c)}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 10. Daily Water */}
      {fieldKey === 'water' && (
        <div className="space-y-4 text-center">
          <div className="text-[44px] font-black tabular-nums text-sky-600 dark:text-sky-400">
            {toPersianDigits(val || 3000)}{' '}
            <span className="text-[16px] font-bold text-[var(--label-2)]">میلی‌لیتر</span>
          </div>
          <input
            type="range"
            min={1500}
            max={6000}
            step={100}
            value={val || 3000}
            onChange={e => setVal(Number(e.target.value))}
            className="w-full accent-sky-500"
          />
          <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
            {[2000, 2500, 3000, 3500, 4000].map(w => (
              <button
                key={w}
                type="button"
                onClick={() => setVal(w)}
                className="px-3 py-1 rounded-xl bg-[var(--surface-2)] text-[12px] font-black tabular-nums cursor-pointer"
              >
                {toPersianDigits(w)} ml
              </button>
            ))}
          </div>
        </div>
      )}

      {/* 11. Daily Steps */}
      {fieldKey === 'steps' && (
        <div className="space-y-4 text-center">
          <div className="text-[44px] font-black tabular-nums text-emerald-600 dark:text-emerald-400">
            {toPersianDigits(val || 8500)}{' '}
            <span className="text-[16px] font-bold text-[var(--label-2)]">قدم</span>
          </div>
          <input
            type="range"
            min={3000}
            max={25000}
            step={500}
            value={val || 8500}
            onChange={e => setVal(Number(e.target.value))}
            className="w-full accent-emerald-500"
          />
          <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
            {[6000, 8000, 10000, 12000, 15000].map(s => (
              <button
                key={s}
                type="button"
                onClick={() => setVal(s)}
                className="px-3 py-1 rounded-xl bg-[var(--surface-2)] text-[12px] font-black tabular-nums cursor-pointer"
              >
                {toPersianDigits(s)}
              </button>
            ))}
          </div>
        </div>
      )}
    </>
  )
}
