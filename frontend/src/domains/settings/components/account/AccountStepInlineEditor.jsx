import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  FITNESS_GOALS,
  OCCUPATION_OPTIONS,
  CHALLENGE_OPTIONS,
  EXPERIENCE_YEARS_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  DIETARY_STYLE_OPTIONS,
  WORKOUT_LOCATION_OPTIONS,
  ACCESSIBLE_EQUIPMENT_OPTIONS,
  INJURY_BODY_CARDS,
  SUPPLEMENT_OPTIONS,
  FOCUS_MUSCLE_OPTIONS,
} from '@shared/lib/profile/profile-model.js'

export default function AccountStepInlineEditor({
  index,
  profile,
  onFieldChange,
  onOpenStepInAnalysis,
  isFa = true,
}) {
  return (
    <div className="p-3.5 bg-[var(--surface-2)]/40 border-t border-black/5 dark:border-white/5 space-y-3">
      {/* 0. Occupation & Daily Activity */}
      {index === 0 && (
        <div className="space-y-2.5">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'شغل و فعالیت روزمره:' : 'Occupation:'}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {OCCUPATION_OPTIONS.slice(0, 8).map(opt => {
              const active = profile.occupation === opt.id || (Array.isArray(profile.occupations) && profile.occupations.includes(opt.id))
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onFieldChange('occupation', opt.id)}
                  className={`p-2 rounded-xl text-start text-[11px] font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <Icon name={opt.icon || 'person'} style={{ fontSize: 13 }} />
                  <span className="truncate">{opt.labelFa}</span>
                </button>
              )
            })}
          </div>
          <div className="text-[11px] font-bold text-[var(--label-2)] pt-1">{isFa ? 'شدت فعالیت روزمره:' : 'Activity Level:'}</div>
          <div className="flex flex-wrap gap-1">
            {DAILY_ACTIVITY_INTENSITY_OPTIONS.map(a => {
              const active = (profile.dailyActivityIntensity || profile.dailyActivityLevel) === a.id
              return (
                <button
                  key={a.id}
                  type="button"
                  onClick={() => onFieldChange('dailyActivityIntensity', a.id)}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-card)] text-[var(--label-2)]'
                  }`}
                >
                  {a.labelFa}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 1. Identity & Companion */}
      {index === 1 && (
        <div className="space-y-2">
          <div className="text-[11px] text-[var(--label-2)] font-bold">
            {isFa ? 'اطلاعات هویتی در بخش بالای شیت قابل ویرایش زنده است.' : 'Editable in the Identity section above.'}
          </div>
        </div>
      )}

      {/* 2. Biggest Challenge */}
      {index === 2 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'مهم‌ترین چالش شما:' : 'Main Challenge:'}</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {CHALLENGE_OPTIONS.map(c => {
              const active = profile.biggestChallenge === c.id || (Array.isArray(profile.biggestChallenges) && profile.biggestChallenges.includes(c.id))
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onFieldChange('biggestChallenge', c.id)}
                  className={`p-2 rounded-xl text-start text-[11px] font-bold transition-all cursor-pointer flex items-center gap-2 ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <Icon name={c.icon || 'bolt'} style={{ fontSize: 13 }} />
                  <span className="truncate">{c.labelFa}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 3. Training Experience */}
      {index === 3 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'سطح و سابقه تمرینی:' : 'Experience Level:'}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {EXPERIENCE_YEARS_OPTIONS.map(e => {
              const active = profile.trainingExperienceRange === e.id
              return (
                <button
                  key={e.id}
                  type="button"
                  onClick={() => onFieldChange('trainingExperienceRange', e.id)}
                  className={`p-2 rounded-xl text-start text-[11px] font-bold transition-all cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <div>{e.labelFa}</div>
                  <div className={`text-[9.5px] ${active ? 'text-white/80' : 'text-[var(--label-3)]'}`}>{e.levelFa}</div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 4. Fitness Goal */}
      {index === 4 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'هدف اصلی ورزشی:' : 'Primary Goal:'}</div>
          <div className="space-y-1">
            {FITNESS_GOALS.map(g => {
              const active = profile.goal === g.id || (Array.isArray(profile.goals) && profile.goals.includes(g.id))
              return (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => onFieldChange('goal', g.id)}
                  className={`w-full p-2 rounded-xl text-start text-[11.5px] font-bold transition-all cursor-pointer flex items-center justify-between ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon name={g.icon} style={{ fontSize: 14 }} />
                    <span>{isFa ? g.labelFa : g.labelEn}</span>
                  </span>
                  {active && <span>✓</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 5. Height & 6. Weight */}
      {(index === 5 || index === 6) && (
        <div className="text-[11px] text-[var(--label-2)] font-bold">
          {isFa ? 'قد، وزن کنونی و وزن هدف در بخش بیومتریک بالای شیت به صورت زنده تنظیم می‌شوند.' : 'Editable in the Biometrics section above.'}
        </div>
      )}

      {/* 7. Body Measurements */}
      {index === 7 && (
        <div className="text-[11px] text-[var(--label-2)] font-bold">
          {isFa ? 'ابعاد بدن در آکاردئون بخش بیومتریک و مشخصات بدنی در بالا قابل ویرایش است.' : 'Editable in the Measurements section above.'}
        </div>
      )}

      {/* 8. Circadian Sleep */}
      {index === 8 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'ریتم شبانه‌روزی و ساعات خواب:' : 'Sleep Schedule:'}</div>
          <div className="grid grid-cols-2 gap-2">
            <div className="p-2 rounded-xl bg-[var(--surface-card)] flex items-center justify-between">
              <span className="text-[11px] font-bold text-[var(--label)]">{isFa ? 'بیداری' : 'Wake'}</span>
              <input
                type="time"
                value={profile.wakeTime || '07:00'}
                onChange={e => onFieldChange('wakeTime', e.target.value)}
                className="text-end text-[12px] font-mono font-bold bg-transparent text-[var(--label)] focus:outline-none"
              />
            </div>
            <div className="p-2 rounded-xl bg-[var(--surface-card)] flex items-center justify-between">
              <span className="text-[11px] font-bold text-[var(--label)]">{isFa ? 'خواب' : 'Sleep'}</span>
              <input
                type="time"
                value={profile.sleepTime || '23:00'}
                onChange={e => onFieldChange('sleepTime', e.target.value)}
                className="text-end text-[12px] font-mono font-bold bg-transparent text-[var(--label)] focus:outline-none"
              />
            </div>
          </div>
        </div>
      )}

      {/* 9. Dietary Style */}
      {index === 9 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'سبک رژیم غذایی:' : 'Diet Style:'}</div>
          <div className="grid grid-cols-2 gap-1.5">
            {DIETARY_STYLE_OPTIONS.map(d => {
              const active = profile.dietaryStyle === d.id
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => onFieldChange('dietaryStyle', d.id)}
                  className={`p-2 rounded-xl text-start text-[11px] font-bold transition-all cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <div>{d.labelFa}</div>
                  <div className={`text-[9.5px] ${active ? 'text-white/80' : 'text-[var(--label-3)]'}`}>{d.descFa}</div>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 10. Workout Location */}
      {index === 10 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'محیط و امکانات تمرین:' : 'Workout Location:'}</div>
          <div className="space-y-1">
            {WORKOUT_LOCATION_OPTIONS.map(w => {
              const active = (profile.workoutLocation || profile.workoutEnvironment) === w.id
              return (
                <button
                  key={w.id}
                  type="button"
                  onClick={() => onFieldChange('workoutLocation', w.id)}
                  className={`w-full p-2 rounded-xl text-start text-[11.5px] font-bold transition-all cursor-pointer flex items-center justify-between ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon name={w.icon || 'home'} style={{ fontSize: 13 }} />
                    <span>{w.labelFa}</span>
                  </span>
                  {active && <span>✓</span>}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 11. Equipment */}
      {index === 11 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'تجهیزات در دسترس:' : 'Equipment:'}</div>
          <div className="flex flex-wrap gap-1.5">
            {ACCESSIBLE_EQUIPMENT_OPTIONS.map(eq => {
              const active = Array.isArray(profile.accessibleEquipment) && profile.accessibleEquipment.includes(eq.id)
              return (
                <button
                  key={eq.id}
                  type="button"
                  onClick={() => {
                    const list = Array.isArray(profile.accessibleEquipment) ? profile.accessibleEquipment : []
                    const next = list.includes(eq.id) ? list.filter(x => x !== eq.id) : [...list, eq.id]
                    onFieldChange('accessibleEquipment', next)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label-2)]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {eq.labelFa}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 12. Workout Days */}
      {index === 12 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'تعداد روزهای تمرین در هفته:' : 'Days per Week:'}</div>
          <div className="flex gap-1.5 justify-center">
            {[1, 2, 3, 4, 5, 6, 7].map(d => {
              const active = Number(profile.workoutDaysPerWeek) === d
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => onFieldChange('workoutDaysPerWeek', d)}
                  className={`w-9 h-9 rounded-xl text-[13px] font-black transition-all cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white shadow-md scale-105' : 'bg-[var(--surface-card)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {toPersianDigits(d)}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 13. Duration */}
      {index === 13 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'مدت هر جلسه تمرینی:' : 'Duration:'}</div>
          <div className="grid grid-cols-4 gap-1.5">
            {[30, 45, 60, 90].map(mins => {
              const active = (Number(profile.sessionDurationMinutes) || 60) === mins
              return (
                <button
                  key={mins}
                  type="button"
                  onClick={() => onFieldChange('sessionDurationMinutes', mins)}
                  className={`py-2 rounded-xl text-[12px] font-black transition-all cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white shadow-md' : 'bg-[var(--surface-card)] text-[var(--label)] hover:bg-[var(--surface-2)]'
                  }`}
                >
                  {toPersianDigits(mins)} {isFa ? 'دقیقه' : 'min'}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 14. Focus Muscles */}
      {index === 14 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'عضلات هدف و اولویت رشد:' : 'Target Muscles:'}</div>
          <div className="flex flex-wrap gap-1.5">
            {FOCUS_MUSCLE_OPTIONS.map(m => {
              const active = Array.isArray(profile.focusMuscles) && profile.focusMuscles.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    const list = Array.isArray(profile.focusMuscles) ? profile.focusMuscles : []
                    const next = list.includes(m.id) ? list.filter(x => x !== m.id) : [...list, m.id]
                    onFieldChange('focusMuscles', next)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label-2)]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {m.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 15. Injuries */}
      {index === 15 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'آیا سابقه آسیب‌دیدگی دارید؟' : 'Any injuries?'}</span>
            <div className="flex items-center gap-1 bg-[var(--surface-card)] p-0.5 rounded-lg">
              <button
                type="button"
                onClick={() => onFieldChange('hasInjuries', false)}
                className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-bold cursor-pointer ${
                  !profile.hasInjuries ? 'bg-[#10B981] text-white' : 'text-[var(--label-3)]'
                }`}
              >
                {isFa ? 'خیر (سالم)' : 'No'}
              </button>
              <button
                type="button"
                onClick={() => onFieldChange('hasInjuries', true)}
                className={`px-2.5 py-0.5 rounded-md text-[10.5px] font-bold cursor-pointer ${
                  profile.hasInjuries ? 'bg-[#EF4444] text-white' : 'text-[var(--label-3)]'
                }`}
              >
                {isFa ? 'بله' : 'Yes'}
              </button>
            </div>
          </div>
          {profile.hasInjuries && (
            <div className="pt-1 flex flex-wrap gap-1.5">
              {INJURY_BODY_CARDS.map(inj => {
                const active = Array.isArray(profile.injuryZones) && profile.injuryZones.includes(inj.id)
                return (
                  <button
                    key={inj.id}
                    type="button"
                    onClick={() => {
                      const list = Array.isArray(profile.injuryZones) ? profile.injuryZones : []
                      const next = list.includes(inj.id) ? list.filter(x => x !== inj.id) : [...list, inj.id]
                      onFieldChange('injuryZones', next)
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                      active ? 'bg-[#EF4444] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label-2)]'
                    }`}
                  >
                    {active ? '✓ ' : '+ '}
                    {inj.labelFa}
                  </button>
                )
              })}
            </div>
          )}
        </div>
      )}

      {/* 16. Supplements */}
      {index === 16 && (
        <div className="space-y-2">
          <div className="text-[11px] font-bold text-[var(--label-2)]">{isFa ? 'مکمل‌های مصرفی:' : 'Supplements:'}</div>
          <div className="flex flex-wrap gap-1.5">
            {SUPPLEMENT_OPTIONS.map(sup => {
              const active = Array.isArray(profile.supplements) && profile.supplements.includes(sup.id)
              return (
                <button
                  key={sup.id}
                  type="button"
                  onClick={() => {
                    const list = Array.isArray(profile.supplements) ? profile.supplements : []
                    let next = []
                    if (sup.id === 'none') {
                      next = active ? [] : ['none']
                    } else {
                      const filtered = list.filter(x => x !== 'none')
                      next = filtered.includes(sup.id) ? filtered.filter(x => x !== sup.id) : [...filtered, sup.id]
                    }
                    onFieldChange('supplements', next)
                  }}
                  className={`px-2.5 py-1 rounded-lg text-[10.5px] font-bold transition-all cursor-pointer ${
                    active ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-card)] text-[var(--label-2)]'
                  }`}
                >
                  {active ? '✓ ' : '+ '}
                  {isFa ? sup.labelFa : sup.labelEn}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* Advanced Full Screen Editor Button */}
      <div className="pt-2 flex justify-end">
        <button
          type="button"
          onClick={() => onOpenStepInAnalysis(index)}
          className="text-[11px] font-bold text-[#0284C7] hover:underline flex items-center gap-1 cursor-pointer"
        >
          <span>{isFa ? 'ویرایش پیشرفته در شیت آنالیز بدنی' : 'Open in Full Analysis Sheet'}</span>
          <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 10 }} />
        </button>
      </div>
    </div>
  )
}
