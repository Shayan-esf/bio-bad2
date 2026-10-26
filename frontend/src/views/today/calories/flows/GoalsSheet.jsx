import { useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  ACTIVITY_LEVELS,
  GOAL_TYPES,
  MACRO_SPLITS,
  calculateMifflinStJeor,
  toFaNum,
} from '../../../../domains/calories/calorie-data.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function GoalsSheet({
  initialProfile,
  initialGoals,
  onClose,
  onSave,
}) {
  const [sex, setSex] = useState(initialProfile?.sex || 'male')
  const [age, setAge] = useState(initialProfile?.age || 27)
  const [heightCm, setHeightCm] = useState(initialProfile?.heightCm || 178)
  const [weightKg, setWeightKg] = useState(initialProfile?.weightKg || 78)
  const [activityLevel, setActivityLevel] = useState(
    initialProfile?.activityLevel || 'moderate'
  )
  const [goalType, setGoalType] = useState(
    initialGoals?.goalType || 'loseSlow'
  )
  const [macroSplit, setMacroSplit] = useState(
    initialGoals?.macroSplit || 'balanced'
  )

  const calc = useMemo(() => {
    return calculateMifflinStJeor({
      sex,
      age: Number(age) || 25,
      heightCm: Number(heightCm) || 175,
      weightKg: Number(weightKg) || 75,
      activityLevel,
      goalType,
      macroSplit,
    })
  }, [sex, age, heightCm, weightKg, activityLevel, goalType, macroSplit])

  const handleSave = () => {
    onSave({
      profile: {
        sex,
        age: Number(age),
        heightCm: Number(heightCm),
        weightKg: Number(weightKg),
        activityLevel,
      },
      goals: {
        bmr: calc.bmr,
        tdee: calc.tdee,
        targetKcal: calc.targetKcal,
        carbsGrams: calc.carbsGrams,
        proteinGrams: calc.proteinGrams,
        fatGrams: calc.fatGrams,
        goalType,
        macroSplit,
        goal: calc.goal,
        split: calc.split,
      },
    })
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        className="card select-none w-full max-w-lg rounded-t-3xl md:rounded-3xl p-0 overflow-hidden shadow-2xl flex flex-col max-h-[92vh]"
      >
        {/* Header */}
        <div className="p-4 border-b border-black/5 dark:border-white/5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CardIcon name="sliders" tone="emerald" size="md" />
            <div>
              <h2 className="text-[15px] font-black text-[var(--label)] m-0 leading-tight">
                تنظیم اهداف انرژی (Mifflin-St Jeor)
              </h2>
              <p className="text-[11px] text-[var(--label-2)] font-medium mt-0.5">
                محاسبه دقیق BMR، TDEE و اهداف درشت‌مغذی‌ها
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="iconbtn cursor-pointer"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Scrollable Form Content */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {/* Coach Locked Alert Banner */}
          {initialGoals?.isCoachLocked && (
            <div className="p-3 rounded-2xl bg-amber-500/15 border border-amber-500/30 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2">
              <Icon name="shield" size={16} className="text-amber-600 shrink-0" />
              <span className="font-bold">
                توجه: اهداف انرژی شما توسط {initialGoals.coachName || 'مربی رسمی'} تجویز و قفل شده است.
              </span>
            </div>
          )}

          {/* Results Summary Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-600 to-teal-700 text-white shadow-md">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-[10px] font-black text-emerald-200">
                  کالری هدف روزانه
                </span>
                <div className="text-2xl font-black mt-0.5 font-mono">
                  {toFaNum(calc.targetKcal)} <span className="text-xs font-normal">کیلوکالری</span>
                </div>
              </div>

              <div className="text-left font-mono">
                <span className="text-xs bg-white/20 px-2 py-0.5 rounded-full font-black">
                  TDEE: {toFaNum(calc.tdee)}
                </span>
                <div className="text-[10.5px] text-emerald-100 mt-1">
                  متابولیسم پایه (BMR): {toFaNum(calc.bmr)}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 mt-3 pt-3 border-t border-white/20 text-center font-mono">
              <div className="bg-white/10 rounded-xl p-1.5">
                <div className="text-xs font-black">{toFaNum(calc.proteinGrams)}g</div>
                <div className="text-[10px] text-white/80 font-medium">پروتئین</div>
              </div>
              <div className="bg-white/10 rounded-xl p-1.5">
                <div className="text-xs font-black">{toFaNum(calc.carbsGrams)}g</div>
                <div className="text-[10px] text-white/80 font-medium">کربوهیدرات</div>
              </div>
              <div className="bg-white/10 rounded-xl p-1.5">
                <div className="text-xs font-black">{toFaNum(calc.fatGrams)}g</div>
                <div className="text-[10px] text-white/80 font-medium">چربی</div>
              </div>
            </div>

            {calc.weeklyChangeKg !== 0 && (
              <div className="text-center text-xs text-emerald-100 font-bold mt-2 pt-1">
                تغییر برآوردی وزن: {calc.weeklyChangeKg > 0 ? '+' : ''}{toFaNum(calc.weeklyChangeKg)} کیلوگرم در هفته
              </div>
            )}
          </div>

          {/* Biological Profile Fields */}
          <div>
            <label className="text-xs font-black text-[var(--label)] mb-2 block">جنسیت و سن:</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setSex('male')}
                className={`py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  sex === 'male'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                مرد
              </button>
              <button
                type="button"
                onClick={() => setSex('female')}
                className={`py-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
                  sex === 'female'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                زن
              </button>
              <div className="relative">
                <input
                  type="number"
                  value={age}
                  onChange={e => setAge(e.target.value)}
                  placeholder="سن"
                  className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-input)] text-[var(--label)] border border-black/5 dark:border-white/5 text-xs font-black text-center outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                />
                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[10px] text-[var(--label-3)]">سال</span>
              </div>
            </div>
          </div>

          {/* Height and Weight */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-black text-[var(--label)] mb-1.5 block">قد:</label>
              <div className="relative">
                <input
                  type="number"
                  value={heightCm}
                  onChange={e => setHeightCm(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-input)] text-[var(--label)] border border-black/5 dark:border-white/5 text-xs font-black text-center outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-[var(--label-3)]">سانتی‌متر</span>
              </div>
            </div>

            <div>
              <label className="text-xs font-black text-[var(--label)] mb-1.5 block">وزن کنونی:</label>
              <div className="relative">
                <input
                  type="number"
                  value={weightKg}
                  onChange={e => setWeightKg(e.target.value)}
                  className="w-full py-2.5 px-3 rounded-xl bg-[var(--surface-input)] text-[var(--label)] border border-black/5 dark:border-white/5 text-xs font-black text-center outline-none focus:ring-1 focus:ring-emerald-500 font-mono"
                />
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[10px] text-[var(--label-3)]">کیلوگرم</span>
              </div>
            </div>
          </div>

          {/* Activity Level */}
          <div>
            <label className="text-xs font-black text-[var(--label)] mb-1.5 block">سطح فعالیت فیزیکی:</label>
            <div className="space-y-1.5">
              {Object.values(ACTIVITY_LEVELS).map(act => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setActivityLevel(act.id)}
                  className={`w-full p-2.5 rounded-xl text-xs text-right flex items-center justify-between transition-all cursor-pointer ${
                    activityLevel === act.id
                      ? 'bg-emerald-500/10 border border-emerald-500/50 text-emerald-600 dark:text-emerald-400 font-black'
                      : 'bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] font-bold'
                  }`}
                >
                  <span>{act.labelFa}</span>
                  <span className="text-[10.5px] font-mono font-bold">×{act.multiplier}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Goal Type */}
          <div>
            <label className="text-xs font-black text-[var(--label)] mb-1.5 block">هدف وزنی:</label>
            <div className="grid grid-cols-2 gap-2">
              {Object.values(GOAL_TYPES).map(g => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setGoalType(g.id)}
                  className={`p-2.5 rounded-xl text-xs transition-all cursor-pointer ${
                    goalType === g.id
                      ? 'bg-emerald-600 text-white font-black shadow-2xs'
                      : 'bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] font-bold'
                  }`}
                >
                  <div>{g.labelFa}</div>
                  <div className="text-[10.5px] opacity-80 mt-0.5 font-mono">
                    {g.kcalOffset > 0 ? `+${g.kcalOffset}` : g.kcalOffset} کالری
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Macro Split */}
          <div>
            <label className="text-xs font-black text-[var(--label)] mb-1.5 block">تقسیم‌بندی درشت‌مغذی‌ها:</label>
            <div className="space-y-1.5">
              {Object.values(MACRO_SPLITS).map(m => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setMacroSplit(m.id)}
                  className={`w-full p-2.5 rounded-xl text-xs text-right flex items-center justify-between transition-all cursor-pointer ${
                    macroSplit === m.id
                      ? 'bg-emerald-500/10 border border-emerald-500/50 text-emerald-600 dark:text-emerald-400 font-black'
                      : 'bg-[var(--surface-2)] border border-black/5 dark:border-white/5 text-[var(--label-2)] hover:text-[var(--label)] font-bold'
                  }`}
                >
                  <span>{m.labelFa}</span>
                  <span className="text-[10.5px] font-mono text-[var(--label-2)] font-bold">
                    {m.carbsPct}% C / {m.proteinPct}% P / {m.fatPct}% F
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Footer Confirm */}
        <div className="p-4 border-t border-black/5 dark:border-white/5">
          <button
            type="button"
            onClick={handleSave}
            className="w-full py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white font-black text-sm flex items-center justify-center gap-2 shadow-md shadow-emerald-600/20 transition-all cursor-pointer active:scale-98"
          >
            <Icon name="check" size={18} />
            <span>ذخیره اهداف و محاسبه برنامه</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
