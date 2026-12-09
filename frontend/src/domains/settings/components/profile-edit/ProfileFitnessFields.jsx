import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import WorkoutDurationStopwatchDial from '@shared/ui/pickers/WorkoutDurationStopwatchDial.jsx'
import WeeklySessionsRingPicker from '@shared/ui/pickers/WeeklySessionsRingPicker.jsx'
import { WorkoutLocationPicker } from '@domains/exercises/index.js'
import {
  OCCUPATION_OPTIONS,
  DAILY_ACTIVITY_INTENSITY_OPTIONS,
  INJURY_BODY_CARDS,
} from '@shared/lib/profile/profile-model.js'
import {
  PREVIOUS_JOURNEY_OPTIONS,
  INTENSITY_OPTIONS,
  FITNESS_LEVEL_OPTIONS,
  FOCUS_MUSCLE_OPTIONS,
} from './profile-field-options.js'

export default function ProfileFitnessFields({
  fieldKey,
  val,
  setVal,
  handleSaveAndClose,
}) {
  return (
    <>
      {/* 12. Occupation */}
      {fieldKey === 'occupation' && (
        <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
          {OCCUPATION_OPTIONS.map(occ => {
            const active = val === occ.id
            return (
              <div
                key={occ.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setVal(occ.id)
                  handleSaveAndClose(occ.id)
                }}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'bg-sky-500/15 border-sky-500/40 text-sky-950 dark:text-sky-100' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon name={occ.icon} style={{ fontSize: 16 }} />
                  <span className="text-[13.5px] font-black">{occ.labelFa}</span>
                </div>
                {active && <Icon name="check" className="text-sky-600" />}
              </div>
            )
          })}
        </div>
      )}

      {/* 13. Daily Activity Level */}
      {fieldKey === 'dailyActivity' && (() => {
        const ACTIVITY_SHORT = {
          sedentary: 'کم‌تحرک',
          light: 'فعالیت سبک',
          moderate: 'فعالیت متوسط',
          heavy: 'فعالیت سنگین',
          extreme: 'بسیار شدید',
        }
        const idx = Math.max(0, DAILY_ACTIVITY_INTENSITY_OPTIONS.findIndex(a => a.id === val))
        const currentAct = DAILY_ACTIVITY_INTENSITY_OPTIONS[idx] || DAILY_ACTIVITY_INTENSITY_OPTIONS[2]
        return (
          <div className="space-y-4 py-1">
            <WeeklySessionsRingPicker
              total={DAILY_ACTIVITY_INTENSITY_OPTIONS.length}
              value={idx + 1}
              onChange={level => {
                const picked = DAILY_ACTIVITY_INTENSITY_OPTIONS[level - 1]
                if (picked) setVal(picked.id)
              }}
              accentColor="#059669"
              subtitle={ACTIVITY_SHORT[currentAct.id] || 'سطح فعالیت'}
              ariaGroupLabel="سطح فعالیت بدنی روزانه"
            />

            <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 flex items-center justify-between gap-3">
              <div className="text-[13px] font-black text-[var(--label)] leading-snug">
                {currentAct.labelFa}
              </div>
              <span className="shrink-0 px-2.5 py-1 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 text-[11px] font-black font-mono tabular-nums">
                ×{toPersianDigits(currentAct.mult)}
              </span>
            </div>
          </div>
        )
      })()}

      {/* 14. Workout Days */}
      {fieldKey === 'workoutDays' && (
        <div className="py-2">
          <WeeklySessionsRingPicker
            value={Number(val) || 4}
            onChange={d => setVal(d)}
          />
        </div>
      )}

      {/* 15. Workout Location */}
      {fieldKey === 'workoutLocation' && (
        <WorkoutLocationPicker
          location={val || 'commercial_gym'}
          onLocationChange={loc => {
            setVal(loc)
            handleSaveAndClose(loc)
          }}
          compact
        />
      )}

      {/* 16. Fitness Level */}
      {fieldKey === 'fitnessLevel' && (
        <div className="space-y-2.5">
          {FITNESS_LEVEL_OPTIONS.map(lvl => {
            const active = val === lvl.id
            return (
              <div
                key={lvl.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setVal(lvl.id)
                  handleSaveAndClose(lvl.id)
                }}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'bg-purple-500/15 border-purple-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon name={lvl.icon} style={{ fontSize: 18 }} />
                  <div>
                    <div className="text-[14px] font-black text-[var(--label)]">{lvl.titleFa}</div>
                    <div className="text-[11px] text-[var(--label-2)] mt-0.5">{lvl.subtitleFa}</div>
                  </div>
                </div>
                {active && <Icon name="check" className="text-purple-600" />}
              </div>
            )
          })}
        </div>
      )}

      {/* 17. Workout Duration */}
      {fieldKey === 'duration' && (
        <div>
          <WorkoutDurationStopwatchDial
            value={Number(val) || 60}
            onChange={v => setVal(v)}
          />
        </div>
      )}

      {/* 18. Focus Muscles */}
      {fieldKey === 'focusMuscles' && (
        <div className="space-y-3">
          <p className="text-[12px] text-[var(--label-2)] leading-relaxed">
            عضلاتی که می‌خواهید در اولویت رشد و برنامه تمرینی باشند را انتخاب کنید:
          </p>
          <div className="flex flex-wrap gap-2">
            {FOCUS_MUSCLE_OPTIONS.map(m => {
              const list = Array.isArray(val) ? val : []
              const active = list.includes(m.id)
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    let next = []
                    if (m.id === 'all') {
                      next = ['all']
                    } else {
                      const withoutAll = list.filter(x => x !== 'all')
                      if (withoutAll.includes(m.id)) {
                        next = withoutAll.filter(x => x !== m.id)
                      } else {
                        next = [...withoutAll, m.id]
                      }
                      if (next.length === 0) next = ['all']
                    }
                    setVal(next)
                  }}
                  className={`px-3 py-2 rounded-xl text-[12.5px] font-black border cursor-pointer transition-all ${
                    active ? 'bg-blue-600 text-white border-blue-600' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5 dark:border-white/5'
                  }`}
                >
                  {m.label}
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 19. Previous Journey */}
      {fieldKey === 'previousJourney' && (
        <div className="space-y-2.5">
          {PREVIOUS_JOURNEY_OPTIONS.map(pj => {
            const active = val === pj.id
            return (
              <div
                key={pj.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setVal(pj.id)
                  handleSaveAndClose(pj.id)
                }}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'bg-blue-500/15 border-blue-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div>
                  <div className="text-[14px] font-black text-[var(--label)]">{pj.titleFa}</div>
                  <div className="text-[11px] text-[var(--label-2)] mt-0.5">{pj.subtitleFa}</div>
                </div>
                {active && <Icon name="check" className="text-blue-600" />}
              </div>
            )
          })}
        </div>
      )}

      {/* 20. Intensity */}
      {fieldKey === 'intensity' && (
        <div className="space-y-2.5">
          {INTENSITY_OPTIONS.map(it => {
            const active = val === it.id
            return (
              <div
                key={it.id}
                role="button"
                tabIndex={0}
                onClick={() => {
                  setVal(it.id)
                  handleSaveAndClose(it.id)
                }}
                className={`p-3.5 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer ${
                  active ? 'bg-amber-500/15 border-amber-500/40' : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div>
                  <div className="text-[14px] font-black text-[var(--label)]">{it.titleFa}</div>
                  <div className="text-[11px] text-[var(--label-2)] mt-0.5">{it.subtitleFa}</div>
                </div>
                {active && <Icon name="check" className="text-amber-600" />}
              </div>
            )
          })}
        </div>
      )}

      {/* 21. Injuries */}
      {fieldKey === 'injuries' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-2">
            {INJURY_BODY_CARDS.map(inj => {
              const list = Array.isArray(val) ? val : []
              const active = list.includes(inj.id)
              return (
                <button
                  key={inj.id}
                  type="button"
                  onClick={() => {
                    let next = []
                    if (inj.id === 'none') {
                      next = []
                    } else {
                      if (list.includes(inj.id)) {
                        next = list.filter(x => x !== inj.id)
                      } else {
                        next = [...list, inj.id]
                      }
                    }
                    setVal(next)
                  }}
                  className={`px-3 py-2 rounded-xl text-[12.5px] font-black border flex items-center gap-1.5 cursor-pointer transition-all ${
                    active ? 'bg-rose-500 text-white border-rose-500' : 'bg-[var(--surface-2)] text-[var(--label)] border-black/5'
                  }`}
                >
                  <Icon name={inj.icon} style={{ fontSize: 13 }} />
                  <span>{inj.labelFa}</span>
                </button>
              )
            })}
          </div>
        </div>
      )}

      {/* 22. In-Workout Cues */}
      {fieldKey === 'inWorkoutCues' && (
        <div className="space-y-3">
          {[
            { key: 'sound', label: 'پخش صدای بوق و هشدارها', icon: 'speaker' },
            { key: 'vibrate', label: 'لرزش هپتیک (ویبره گوشی)', icon: 'vibrate' },
            { key: 'count', label: 'شمارش صوتی و راهنمایی هوشمند', icon: 'volume' },
          ].map(cue => {
            const currentCues = val || { sound: true, vibrate: true, count: true }
            const active = Boolean(currentCues[cue.key])
            return (
              <div
                key={cue.key}
                role="button"
                tabIndex={0}
                onClick={() => {
                  const next = { ...currentCues, [cue.key]: !active }
                  setVal(next)
                }}
                className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 flex items-center justify-between gap-3 cursor-pointer"
              >
                <div className="flex items-center gap-2.5 font-bold text-[13.5px]">
                  <Icon name={cue.icon} />
                  <span>{cue.label}</span>
                </div>
                <div className={`w-11 h-6 rounded-full transition-colors p-0.5 flex items-center ${active ? 'bg-blue-600 justify-end' : 'bg-gray-300 dark:bg-gray-700 justify-start'}`}>
                  <div className="w-5 h-5 rounded-full bg-white shadow-xs" />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}
