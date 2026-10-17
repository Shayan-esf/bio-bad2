import React, { useState } from 'react'
import Icon from '../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import {
  profileOf,
  withProfileUpdated,
  FITNESS_GOALS,
  TRAINING_LEVELS,
  CAFFEINE_SENSITIVITIES,
  INJURY_OPTIONS,
  SUPPLEMENT_OPTIONS,
} from '../../lib/profile/profile-model.js'
import { useStore } from '../../store/core/useStore.js'

/**
 * Interactive Profile Completion Questionnaire («بهتر بشناسیمت»)
 * Modeled after Delband profile_completion_flow.dart & BioPad physiology engines
 */
export default function ProfileCompletionSheet({ S, update, toast, close, isFa = true }) {
  const user = useStore(s => s.user)
  const currentProfile = profileOf(S, user)
  const isFemale = currentProfile.gender === 'female'

  // State initialization from current profile
  const [goals, setGoals] = useState(
    currentProfile.wellnessGoals?.length ? currentProfile.wellnessGoals : []
  )
  const [trainingLevel, setTrainingLevel] = useState(currentProfile.trainingLevel || 'beginner')
  const [workoutDays, setWorkoutDays] = useState(currentProfile.workoutDaysPerWeek || 3)
  const [wakeTime, setWakeTime] = useState(currentProfile.wakeTime || '07:00')
  const [sleepTime, setSleepTime] = useState(currentProfile.sleepTime || '23:00')
  const [caffeineSensitivity, setCaffeineSensitivity] = useState(currentProfile.caffeineSensitivity || 'normal')
  const [supplements, setSupplements] = useState(
    currentProfile.supplements?.length ? currentProfile.supplements : ['none']
  )
  const [injuries, setInjuries] = useState(
    currentProfile.injuries?.length ? currentProfile.injuries : ['none']
  )
  const [pregnancyStatus, setPregnancyStatus] = useState(currentProfile.pregnancyStatus || 'هیچ‌کدام')
  const [cycleRegularity, setCycleRegularity] = useState(currentProfile.cycleRegularity || 'منظم و سروقت')

  const [step, setStep] = useState(0)

  // Step definitions
  const steps = [
    { key: 'goals', title: isFa ? 'هدف استفاده از بیوپاد' : 'Fitness & Wellness Goals' },
    { key: 'training', title: isFa ? 'سابقه و بسامد تمرین' : 'Training Experience & Frequency' },
    { key: 'circadian', title: isFa ? 'ریتم شبانه‌روزی و خواب' : 'Circadian Rhythm & Caffeine' },
    { key: 'supplements', title: isFa ? 'مکمل‌ها و تغذیه ورزشی' : 'Sports Supplements' },
    { key: 'injuries', title: isFa ? 'آسیب‌ها و شرایط بدنی' : 'Injuries & Physical Conditions' },
    ...(isFemale ? [{ key: 'female', title: isFa ? 'سلامت بانوان' : "Women's Health" }] : []),
  ]

  const totalSteps = steps.length
  const progressPercent = Math.round(((step + 1) / totalSteps) * 100)

  // Toggle helper for multi-select with exclusive options
  const toggleMulti = (list, setList, item, exclusiveValue = 'none') => {
    if (item === exclusiveValue) {
      setList([exclusiveValue])
      return
    }
    const filtered = list.filter(x => x !== exclusiveValue)
    if (filtered.includes(item)) {
      const next = filtered.filter(x => x !== item)
      setList(next.length ? next : [exclusiveValue])
    } else {
      setList([...filtered, item])
    }
  }

  // Final submit handler
  const handleComplete = () => {
    const updates = {
      wellnessGoals: goals,
      trainingLevel,
      workoutDaysPerWeek: workoutDays,
      wakeTime,
      sleepTime,
      caffeineSensitivity,
      supplements,
      injuries,
      pregnancyStatus: isFemale ? pregnancyStatus : '',
      cycleRegularity: isFemale ? cycleRegularity : '',
      deepProfileDone: true,
    }

    update(s => {
      const next = withProfileUpdated(s, updates)
      Object.assign(s, next)
    })

    if (toast) {
      toast(isFa ? 'شناخت بیوپاد از تو با موفقیت تکمیل شد! (+۳۰٪ امتیاز)' : 'Profile questionnaire completed successfully!')
    }
    close()
  }

  return (
    <div className="w-full max-w-[500px] mx-auto p-5 text-start select-none flex flex-col max-h-[85vh]">
      {/* 1. Header with Step Progress Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-black/5 dark:border-white/10 mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#0284C7] to-[#38BDF8] flex items-center justify-center text-white shadow-sm">
            <Icon name="sparkles" style={{ fontSize: 18 }} />
          </div>
          <div>
            <h2 className="text-[15px] font-extrabold text-[var(--label)] leading-tight">
              {isFa ? 'بهتر بشناسیمت' : 'Get to Know You'}
            </h2>
            <div className="text-[11px] font-bold text-[#0284C7] mt-0.5">
              {isFa
                ? `مرحله ${toPersianDigits(step + 1)} از ${toPersianDigits(totalSteps)} — ${steps[step].title}`
                : `Step ${step + 1} of ${totalSteps} — ${steps[step].title}`}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="w-8 h-8 rounded-full bg-[var(--surface-2)] flex items-center justify-center text-[var(--label-2)] hover:bg-[var(--surface-3)] transition-colors cursor-pointer"
        >
          ✕
        </button>
      </div>

      {/* Progress Line */}
      <div className="w-full h-1.5 bg-black/5 dark:bg-white/10 rounded-full overflow-hidden mb-4 shrink-0">
        <div
          className="h-full bg-gradient-to-r from-[#0284C7] to-[#38BDF8] transition-all duration-300 rounded-full"
          style={{ width: `${progressPercent}%` }}
        />
      </div>

      {/* 2. Step Content Body (Scrollable) */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden pr-1 space-y-4 text-start">
        {/* Step 1: Goals */}
        {step === 0 && (
          <div className="space-y-3">
            <p className="text-[12.5px] text-[var(--label-2)] leading-relaxed">
              {isFa
                ? 'دوست داری بیوپاد بیشتر در چه زمینه‌ای بهت کمک کنه؟ هوش مصنوعی ما برنامه‌ریزی تمرینی، ریکاوری و هیدراتاسیون رو بر همین اساس تنظیم می‌کنه.'
                : 'What are your primary fitness & wellness goals? Our AI tailors your workouts, hydration and recovery accordingly.'}
            </p>

            <div className="space-y-2">
              {FITNESS_GOALS.map(g => {
                const selected = goals.includes(g.id)
                return (
                  <div
                    key={g.id}
                    onClick={() => toggleMulti(goals, setGoals, g.id, 'recovery')}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      selected
                        ? 'bg-[#E0F2FE]/50 dark:bg-[#0284C7]/20 border-[#0284C7] ring-1 ring-[#0284C7]'
                        : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                          selected ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                        }`}
                      >
                        <Icon name={g.icon} style={{ fontSize: 16 }} />
                      </div>
                      <div>
                        <div className="text-[13px] font-extrabold text-[var(--label)] leading-snug">
                          {isFa ? g.labelFa : g.labelEn}
                        </div>
                        <div className="text-[11px] text-[var(--label-3)] leading-relaxed mt-0.5">
                          {g.desc}
                        </div>
                      </div>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center shrink-0 border ${
                        selected
                          ? 'bg-[#0284C7] border-[#0284C7] text-white'
                          : 'border-black/20 dark:border-white/20'
                      }`}
                    >
                      {selected && <span className="text-[11px] font-black">✓</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 2: Training Level & Frequency */}
        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-extrabold text-[var(--label)] mb-2">
                {isFa ? 'سطح سابقه و تجربه تمرینی با وزنه:' : 'Weight Training Experience:'}
              </label>
              <div className="space-y-2">
                {TRAINING_LEVELS.map(lvl => {
                  const selected = trainingLevel === lvl.id
                  return (
                    <div
                      key={lvl.id}
                      onClick={() => setTrainingLevel(lvl.id)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selected
                          ? 'bg-[#E0F2FE]/50 dark:bg-[#0284C7]/20 border-[#0284C7] ring-1 ring-[#0284C7]'
                          : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5'
                      }`}
                    >
                      <div>
                        <div className="text-[13px] font-extrabold text-[var(--label)]">
                          {isFa ? lvl.labelFa : lvl.labelEn}
                        </div>
                        <div className="text-[11px] text-[var(--label-3)] mt-0.5">
                          {lvl.desc}
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          selected ? 'border-[#0284C7] bg-[#0284C7]' : 'border-black/20 dark:border-white/20'
                        }`}
                      >
                        {selected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-extrabold text-[var(--label)] mb-2">
                {isFa ? 'تعداد روزهای تمرین در هفته:' : 'Target Workout Days Per Week:'}
              </label>
              <div className="grid grid-cols-5 gap-2">
                {[2, 3, 4, 5, 6].map(d => {
                  const selected = workoutDays === d
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setWorkoutDays(d)}
                      className={`h-12 rounded-2xl border font-black text-[14px] flex flex-col items-center justify-center transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#0284C7] text-white border-[#0284C7] shadow-sm'
                          : 'bg-[var(--surface-card)] text-[var(--label)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
                      }`}
                    >
                      <span>{toPersianDigits(d)}</span>
                      <span className="text-[9px] opacity-75">{isFa ? 'روز' : 'days'}</span>
                    </button>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 3: Circadian Rhythm & Sleep/Wake Schedule */}
        {step === 2 && (
          <div className="space-y-4">
            <p className="text-[12px] text-[var(--label-2)] leading-relaxed">
              {isFa
                ? 'پنجره طلایی مصرف کافئین، زمان قطع قهوه برای جلوگیری از تخریب خواب عمیق (Slow-Wave Sleep) و توزیع آب مصرفی دقیقاً بر اساس ساعات خواب و بیداری‌ات محاسبه می‌شوند.'
                : 'Your circadian caffeine window, sleep clearance cutoff, and daily hydration timing are calculated from your sleep/wake hours.'}
            </p>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[var(--label)] mb-2">
                  <Icon name="sun" style={{ fontSize: 14, color: '#F59E0B' }} />
                  <span>{isFa ? 'ساعت معمول بیداری' : 'Wake-up Time'}</span>
                </div>
                <input
                  type="time"
                  value={wakeTime}
                  onChange={e => setWakeTime(e.target.value)}
                  className="w-full text-center text-[16px] font-black bg-[var(--surface-2)] text-[var(--label)] rounded-xl py-2 border border-black/5 dark:border-white/5"
                />
              </div>

              <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/5">
                <div className="flex items-center gap-1.5 text-[11.5px] font-extrabold text-[var(--label)] mb-2">
                  <Icon name="moon" style={{ fontSize: 14, color: '#0284C7' }} />
                  <span>{isFa ? 'ساعت معمول خواب' : 'Bedtime'}</span>
                </div>
                <input
                  type="time"
                  value={sleepTime}
                  onChange={e => setSleepTime(e.target.value)}
                  className="w-full text-center text-[16px] font-black bg-[var(--surface-2)] text-[var(--label)] rounded-xl py-2 border border-black/5 dark:border-white/5"
                />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-extrabold text-[var(--label)] mb-2">
                {isFa ? 'میزان حساسیت به کافئین:' : 'Caffeine Sensitivity:'}
              </label>
              <div className="space-y-2">
                {CAFFEINE_SENSITIVITIES.map(cs => {
                  const selected = caffeineSensitivity === cs.id
                  return (
                    <div
                      key={cs.id}
                      onClick={() => setCaffeineSensitivity(cs.id)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selected
                          ? 'bg-[#E0F2FE]/50 dark:bg-[#0284C7]/20 border-[#0284C7] ring-1 ring-[#0284C7]'
                          : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5'
                      }`}
                    >
                      <div>
                        <div className="text-[12.5px] font-extrabold text-[var(--label)]">
                          {isFa ? cs.labelFa : cs.labelEn}
                        </div>
                        <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
                          {cs.desc}
                        </div>
                      </div>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          selected ? 'border-[#0284C7] bg-[#0284C7]' : 'border-black/20 dark:border-white/20'
                        }`}
                      >
                        {selected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Supplements */}
        {step === 3 && (
          <div className="space-y-3">
            <p className="text-[12px] text-[var(--label-2)] leading-relaxed">
              {isFa
                ? 'کدام‌یک از مکمل‌ها، املاح یا ویتامین‌های زیر را به طور روزانه یا منظم مصرف می‌کنی؟ (می‌توانی چند گزینه را انتخاب کنی):'
                : 'Which sports supplements or vitamins do you regularly consume?'}
            </p>

            <div className="grid grid-cols-1 gap-2">
              {SUPPLEMENT_OPTIONS.map(sup => {
                const selected = supplements.includes(sup.id)
                return (
                  <div
                    key={sup.id}
                    onClick={() => toggleMulti(supplements, setSupplements, sup.id, 'none')}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      selected
                        ? 'bg-[#E0F2FE]/50 dark:bg-[#0284C7]/20 border-[#0284C7] ring-1 ring-[#0284C7]'
                        : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {sup.icon && (
                        <div
                          className={`w-7 h-7 rounded-lg flex items-center justify-center ${
                            selected ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                          }`}
                        >
                          <Icon name={sup.icon} style={{ fontSize: 13 }} />
                        </div>
                      )}
                      <span className="text-[12.5px] font-bold text-[var(--label)]">
                        {isFa ? sup.labelFa : sup.labelEn}
                      </span>
                    </div>

                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                        selected
                          ? 'bg-[#0284C7] border-[#0284C7] text-white'
                          : 'border-black/20 dark:border-white/20'
                      }`}
                    >
                      {selected && <span className="text-[11px] font-black">✓</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 5: Injuries & Physical Limitations */}
        {step === 4 && (
          <div className="space-y-3">
            <p className="text-[12px] text-[var(--label-2)] leading-relaxed">
              {isFa
                ? 'آیا در مفاصل یا بخش خاصی از بدنت آسیب‌دیدگی یا محدودیت داری؟ سیستم هوشمند تمرین پیشنهاد حرکات را متناسب با این بخش‌ها تعدیل می‌کند.'
                : 'Do you have any existing joint or physical limitations? Our workout engine will adjust exercise selections accordingly.'}
            </p>

            <div className="space-y-2">
              {INJURY_OPTIONS.map(inj => {
                const selected = injuries.includes(inj.id)
                return (
                  <div
                    key={inj.id}
                    onClick={() => toggleMulti(injuries, setInjuries, inj.id, 'none')}
                    className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                      selected
                        ? 'bg-[#E0F2FE]/50 dark:bg-[#0284C7]/20 border-[#0284C7] ring-1 ring-[#0284C7]'
                        : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5 hover:bg-[var(--surface-2)]'
                    }`}
                  >
                    <span className="text-[12.5px] font-bold text-[var(--label)]">
                      {isFa ? inj.labelFa : inj.labelEn}
                    </span>
                    <div
                      className={`w-5 h-5 rounded-md flex items-center justify-center border ${
                        selected
                          ? 'bg-[#0284C7] border-[#0284C7] text-white'
                          : 'border-black/20 dark:border-white/20'
                      }`}
                    >
                      {selected && <span className="text-[11px] font-black">✓</span>}
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Step 6: Women's Health (if female) */}
        {step === 5 && isFemale && (
          <div className="space-y-4">
            <div>
              <label className="block text-[12px] font-extrabold text-[var(--label)] mb-2">
                {isFa ? 'وضعیت بارداری و شیردهی:' : 'Pregnancy & Breastfeeding:'}
              </label>
              <div className="space-y-2">
                {['در حال حاضر باردارم', 'در دوران شیردهی هستم', 'هیچ‌کدام'].map(opt => {
                  const selected = pregnancyStatus === opt
                  return (
                    <div
                      key={opt}
                      onClick={() => setPregnancyStatus(opt)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selected
                          ? 'bg-[#E0F2FE]/50 dark:bg-[#0284C7]/20 border-[#0284C7] ring-1 ring-[#0284C7]'
                          : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5'
                      }`}
                    >
                      <span className="text-[12.5px] font-bold text-[var(--label)]">{opt}</span>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          selected ? 'border-[#0284C7] bg-[#0284C7]' : 'border-black/20 dark:border-white/20'
                        }`}
                      >
                        {selected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-extrabold text-[var(--label)] mb-2">
                {isFa ? 'نظم چرخه قاعدگی:' : 'Menstrual Cycle Regularity:'}
              </label>
              <div className="space-y-2">
                {['منظم و سروقت', 'نامنظم یا غیرقابل پیش‌بینی', 'دوران یائسگی', 'مطمئن نیستم'].map(opt => {
                  const selected = cycleRegularity === opt
                  return (
                    <div
                      key={opt}
                      onClick={() => setCycleRegularity(opt)}
                      className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        selected
                          ? 'bg-[#E0F2FE]/50 dark:bg-[#0284C7]/20 border-[#0284C7] ring-1 ring-[#0284C7]'
                          : 'bg-[var(--surface-card)] border-black/5 dark:border-white/5'
                      }`}
                    >
                      <span className="text-[12.5px] font-bold text-[var(--label)]">{opt}</span>
                      <div
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          selected ? 'border-[#0284C7] bg-[#0284C7]' : 'border-black/20 dark:border-white/20'
                        }`}
                      >
                        {selected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 3. Bottom Navigation Controls */}
      <div className="pt-4 mt-3 border-t border-black/5 dark:border-white/10 flex items-center justify-between gap-3 shrink-0">
        {step > 0 ? (
          <button
            type="button"
            onClick={() => setStep(s => s - 1)}
            className="px-4 py-2.5 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[12.5px] font-extrabold text-[var(--label-2)] transition-colors cursor-pointer"
          >
            {isFa ? 'مرحله قبل' : 'Back'}
          </button>
        ) : (
          <div />
        )}

        {step < totalSteps - 1 ? (
          <button
            type="button"
            onClick={() => setStep(s => s + 1)}
            className="px-6 py-2.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white text-[13px] font-extrabold shadow-sm transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>{isFa ? 'مرحله بعد' : 'Next Step'}</span>
            <Icon name={isFa ? 'chevronRight' : 'chevronRight'} style={{ fontSize: 12 }} />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleComplete}
            className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0EA5E9] hover:opacity-95 text-white text-[13px] font-extrabold shadow-md transition-all cursor-pointer flex items-center gap-1.5"
          >
            <Icon name="check" style={{ fontSize: 13 }} />
            <span>{isFa ? 'ذخیره و ثبت نهایی شناخت' : 'Complete & Save'}</span>
          </button>
        )}
      </div>
    </div>
  )
}
