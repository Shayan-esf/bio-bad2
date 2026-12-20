import { BODYMAP_SLUG_TO_FOCUS } from './maps.js'
import BodyMap from '@shared/ui/charts/BodyMap.jsx'
import { INJURY_BODY_CARDS, MUSCLE_ZONES_BACK, MUSCLE_ZONES_FRONT, SUPPLEMENT_OPTIONS } from '@shared/lib/profile/profile-model.js'
import Icon from '@shared/ui/Icon.jsx'
import WorkoutDurationStopwatchDial from '@shared/ui/pickers/WorkoutDurationStopwatchDial.jsx'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { HealthConditionsSelector, MedicationsSelector } from '@domains/settings/index.js'

export function renderStep12({ handleListSelect, setWorkoutDays, workoutDays }) {
  return (
    <motion.div key="s12" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
                  <div className="text-center space-y-1">
                    <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                      چند روز در هفته می‌توانید تمرین کنید؟
                    </h2>
                    <p className="text-[11.5px] text-[var(--label-3)]">
                      انتخاب فرکانس تمرین و سیستم اسپلیت بر اساس سبک زندگی و زمان آزاد شما
                    </p>
                  </div>

                  {/* Number Strip (1 to 7) */}
                  <div className="flex items-center justify-between gap-1.5 p-1.5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                    {[1, 2, 3, 4, 5, 6, 7].map(d => {
                      const sel = workoutDays === d
                      return (
                        <button
                          key={d}
                          type="button"
                          onClick={() => handleListSelect('workoutDays', d, () => setWorkoutDays(d))}
                          className={`flex-1 py-2.5 rounded-xl flex flex-col items-center justify-center cursor-pointer transition-all ${
                            sel
                              ? 'bg-[#0284C7] text-white font-black shadow-md ring-1 ring-[#0284C7] scale-[1.03]'
                              : 'text-[var(--label-2)] hover:text-[var(--label)] hover:bg-[var(--surface-3)]'
                          }`}
                        >
                          <span className="text-[16px] font-mono font-black leading-none">{d}</span>
                          <span className="text-[9.5px] font-bold mt-1 opacity-80">روز</span>
                        </button>
                      )
                    })}
                  </div>

                  {/* Preset Split Guidance Cards */}
                  <div className="space-y-2 pt-1">
                    {[
                      {
                        id: 'light',
                        days: 2,
                        matches: workoutDays <= 2,
                        icon: 'figureRun',
                        title: '۱ تا ۲ روز · روتین سبک و تندرستی',
                        badge: 'سبک',
                        desc: 'تمرین فول‌بادی هفتگی، بهبود انعطاف، تحرک مفصلی و سلامت عمومی',
                      },
                      {
                        id: 'optimal',
                        days: 4,
                        matches: workoutDays === 3 || workoutDays === 4,
                        icon: 'dumbbell',
                        title: '۳ تا ۴ روز · هایپرتروفی (پیشنهاد مربی)',
                        badge: 'طلایی',
                        desc: 'اسپلیت بالاتنه/پایین‌تنه یا فول‌بادی — بهترین تعادل رشد عضله و ریکاوری',
                      },
                      {
                        id: 'advanced',
                        days: 5,
                        matches: workoutDays === 5 || workoutDays === 6,
                        icon: 'bolt',
                        title: '۵ تا ۶ روز · اسپلیت پیشرفته PPL',
                        badge: 'پیشرفته',
                        desc: 'پوش / پول / لگ تفکیکی با حجم بهینه برای رشد عضلانی حداکثری',
                      },
                      {
                        id: 'pro',
                        days: 7,
                        matches: workoutDays === 7,
                        icon: 'trophy',
                        title: '۷ روز · سطح فشرده و ورزشکار قهرمانی',
                        badge: 'پرفشار',
                        desc: 'حجم روزانه همراه با ریکاوری فعال، نیازمند خواب کافی و تغذیه دقیق',
                      },
                    ].map(preset => {
                      const sel = preset.matches
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => handleListSelect('workoutDays', preset.days, () => setWorkoutDays(preset.days))}
                          className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                            sel
                              ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                              <Icon name={preset.icon} style={{ fontSize: 16 }} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[13px] font-black">{preset.title}</span>
                                <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-3)]'}`}>
                                  {preset.badge}
                                </span>
                              </div>
                              <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">{preset.desc}</div>
                            </div>
                          </div>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                            {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
  )
}

export function renderStep13({ sessionDuration, setSessionDuration }) {
  return (
    <motion.div key="s13" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
                  <div className="text-center space-y-1">
                    <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                      مدت زمان هر جلسه تمرین شما چقدر باشد؟
                    </h2>
                    <p className="text-[11px] text-[var(--label-3)]">
                      کرونومتر هوشمند با تفکیک فیزیولوژیک هایپرتروفی و جلسات سنگین
                    </p>
                  </div>

                  <WorkoutDurationStopwatchDial
                    value={sessionDuration}
                    onChange={setSessionDuration}
                  />
                </motion.div>
  )
}

export function renderStep14({ bodyMapLoad, focusMuscles, gender, muscleTab, muscleView, setFocusMuscles, setMuscleTab, setMuscleView, toggleMultiItem }) {
  return (
    <motion.div key="s14" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3 text-center">
                  <h2 className="text-[18px] font-black text-[var(--label)]">کدام عضلات تمرکز اصلی شماست؟</h2>

                  {/* Tab Selector: نقشه تصویری بدن / فهرست کارت‌ها */}
                  <div className="flex justify-center">
                    <div className="flex bg-[var(--surface-2)] p-1 rounded-2xl text-[12px] font-black border border-black/5 dark:border-white/5">
                      <button
                        type="button"
                        onClick={() => setMuscleTab('map')}
                        className={`px-4 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                          muscleTab === 'map' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-3)]'
                        }`}
                      >
                        <Icon name="sparkles" style={{ fontSize: 13 }} />
                        <span>نقشه تصویری بدن</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setMuscleTab('list')}
                        className={`px-4 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-all ${
                          muscleTab === 'list' ? 'bg-[#0284C7] text-white shadow-xs' : 'text-[var(--label-3)]'
                        }`}
                      >
                        <Icon name="bars" style={{ fontSize: 13 }} />
                        <span>فهرست عضلات</span>
                      </button>
                    </div>
                  </div>

                  {muscleTab === 'map' ? (
                    <div className="space-y-3">
                      <p className="text-[11px] text-[var(--label-3)]">
                        برای انتخاب یا حذف هر عضله، مستقیماً روی نقشه بدن ضربه بزنید:
                      </p>
                      <div className="p-3 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
                        <BodyMap
                          body={gender || 'male'}
                          load={bodyMapLoad}
                          onMuscle={slug => {
                            const targetId = BODYMAP_SLUG_TO_FOCUS[slug] || slug
                            toggleMultiItem(focusMuscles, setFocusMuscles, targetId)
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {/* View Toggle: نمای جلو / نمای پشت */}
                      <div className="flex justify-center">
                        <button
                          type="button"
                          onClick={() => setMuscleView(v => (v === 'front' ? 'back' : 'front'))}
                          className="px-4 py-1.5 rounded-xl bg-[var(--surface-3)] hover:bg-[var(--surface-card)] text-[var(--label)] font-black text-[12px] flex items-center gap-2 cursor-pointer transition-all"
                        >
                          <Icon name="refresh" style={{ fontSize: 12 }} />
                          <span>{muscleView === 'front' ? 'نمای پشت' : 'نمای جلو'}</span>
                        </button>
                      </div>

                      {/* Muscle Selection Cards Grid */}
                      <div className="grid grid-cols-2 gap-2 pt-1 text-start">
                        {(muscleView === 'front' ? MUSCLE_ZONES_FRONT : MUSCLE_ZONES_BACK).map(m => {
                          const sel = focusMuscles.includes(m.id)
                          return (
                            <button
                              key={m.id}
                              type="button"
                              onClick={() => toggleMultiItem(focusMuscles, setFocusMuscles, m.id)}
                              className={`p-3 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                                sel ? 'bg-[#0284C7] text-white font-black border-[#0284C7] shadow-xs' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                              }`}
                            >
                              <span className="text-[12.5px] font-black">{m.labelFa}</span>
                              <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${sel ? 'bg-white text-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                                {sel && <Icon name="check" style={{ fontSize: 9 }} />}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>
                  )}

                  {/* Selected Muscle Pills */}
                  <div className="pt-2 space-y-1.5">
                    <div className="text-[11px] text-[var(--label-3)] font-bold">
                      {focusMuscles.length > 0
                        ? `${toPersianDigits(focusMuscles.length)} عضله در کانون تمرکز شما:`
                        : 'هیچ عضله‌ای انتخاب نشده (حداقل یک عضله انتخاب کنید)'}
                    </div>
                    <div className="flex flex-wrap justify-center gap-1.5">
                      {focusMuscles.map(mId => {
                        const allZones = [...MUSCLE_ZONES_FRONT, ...MUSCLE_ZONES_BACK]
                        const found = allZones.find(z => z.id === mId)
                        const label = found?.labelFa || mId
                        return (
                          <span
                            key={mId}
                            onClick={() => toggleMultiItem(focusMuscles, setFocusMuscles, mId)}
                            className="px-2.5 py-1 rounded-xl bg-[#0284C7]/15 text-[#0284C7] text-[11px] font-black flex items-center gap-1 cursor-pointer hover:bg-rose-500 hover:text-white transition-all"
                            title="کلیک برای حذف"
                          >
                            <span>{label}</span>
                            <span className="text-[9px]">✕</span>
                          </span>
                        )
                      })}
                    </div>
                  </div>
                </motion.div>
  )
}

export function renderStep15({
  hasInjuries,
  injuryZones,
  setHasInjuries,
  setInjuryZones,
  toggleMultiItem,
  medicalConditions,
  setMedicalConditions,
  medicalConditionsOther,
  setMedicalConditionsOther,
}) {
  return (
    <motion.div key="s15" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
      {/* 1. Health Conditions Card */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs">
        <HealthConditionsSelector
          selected={medicalConditions}
          onChange={setMedicalConditions}
          otherText={medicalConditionsOther}
          onOtherTextChange={setMedicalConditionsOther}
          title="وضعیت سلامت"
          subtitle="موارد مرتبط با سوابق بیماری و شرایط پزشکی را انتخاب کنید."
        />
      </div>

      {/* 2. Injuries section */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs space-y-3">
        <h2 className="text-[15px] font-black text-[var(--label)] text-center leading-snug">
          آیا آسیب دیدگی خاصی دارید؟
        </h2>

        {/* Yes / No Toggle (مطابق عکس ۴) */}
        <div className="flex justify-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setHasInjuries(false)}
            className={`px-6 py-2 rounded-xl text-[13px] font-black cursor-pointer border ${!hasInjuries ? 'bg-[var(--surface-card)] border-black/15 dark:border-white/15 shadow-sm' : 'bg-transparent border-transparent text-[var(--label-3)]'}`}
          >
            خیر
          </button>
          <button
            type="button"
            onClick={() => setHasInjuries(true)}
            className={`px-6 py-2 rounded-xl text-[13px] font-black cursor-pointer border ${hasInjuries ? 'bg-[#0284C7]/20 border-[#0284C7] text-[#0284C7] shadow-sm' : 'bg-transparent border-transparent text-[var(--label-3)]'}`}
          >
            بله
          </button>
        </div>

        {/* 9 Injury Cards Grid (گردن، مچ پا، مچ دست، لگن، ستون فقرات، شانه، زانو، آرنج، سایر، مطابق عکس ۴) */}
        {hasInjuries && (
          <div className="grid grid-cols-3 gap-2 pt-2">
            {INJURY_BODY_CARDS.map(card => {
              const sel = injuryZones.includes(card.id)
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => toggleMultiItem(injuryZones, setInjuryZones, card.id)}
                  className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all ${
                    sel ? 'bg-red-500/15 border-red-500 text-red-500 font-black shadow-xs' : 'bg-[var(--surface-2)] border-transparent text-[var(--label)]'
                  }`}
                >
                  <Icon name={card.icon} style={{ fontSize: 16 }} className={sel ? 'text-red-500' : 'text-[var(--label-3)]'} />
                  <span className="text-[12px] font-black">{card.labelFa}</span>
                </button>
              )
            })}
          </div>
        )}
      </div>
    </motion.div>
  )
}

export function renderStep16({
  supplements,
  toggleSupplement,
  medications,
  setMedications,
  medicationsOther,
  setMedicationsOther,
}) {
  return (
    <motion.div key="s16" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
      {/* 1. Medications Card */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs">
        <MedicationsSelector
          selected={medications}
          onChange={setMedications}
          otherText={medicationsOther}
          onOtherTextChange={setMedicationsOther}
          title="داروها"
          subtitle="داروهای مصرفی خود را انتخاب کنید."
        />
      </div>

      {/* 2. Supplements Section */}
      <div className="p-3.5 rounded-2xl bg-[var(--surface-card)] border border-black/5 dark:border-white/10 shadow-xs space-y-3">
        <div className="text-center space-y-1">
          <h2 className="text-[16px] font-black text-[var(--label)] leading-snug">
            مکمل‌ها و تغذیه ورزشی
          </h2>
          <p className="text-[11.5px] text-[var(--label-3)]">
            مکمل‌های مصرفی برای تنظیم دوز، ریکاوری و هشدارهای سلامتی
          </p>
        </div>

        {/* Regular Supplements Grid */}
        <div className="analysis-inline-list grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 max-h-[36vh] overflow-y-auto px-0.5">
          {SUPPLEMENT_OPTIONS.filter(s => s.id !== 'none').map(s => {
            const sel = supplements.includes(s.id)
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => toggleSupplement(s.id)}
                className={`p-2.5 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                  sel
                    ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                    : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                    <Icon name={s.icon || 'sparkles'} style={{ fontSize: 14 }} />
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[12.5px] font-black truncate">{s.labelFa}</span>
                      {s.badgeFa && (
                        <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-3)]'}`}>
                          {s.badgeFa}
                        </span>
                      )}
                    </div>
                    {s.descFa && (
                      <div className="text-[9.5px] text-[var(--label-3)] mt-0.5 truncate">{s.descFa}</div>
                    )}
                  </div>
                </div>
                <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'border-black/20 dark:border-white/20'}`}>
                  {sel && <Icon name="check" style={{ fontSize: 10 }} />}
                </div>
              </button>
            )
          })}
        </div>
      </div>

                  {/* Natural Athlete Full-Width Option */}
                  {(() => {
                    const noneOpt = SUPPLEMENT_OPTIONS.find(s => s.id === 'none')
                    if (!noneOpt) return null
                    const sel = supplements.includes('none')
                    return (
                      <button
                        type="button"
                        onClick={() => toggleSupplement('none')}
                        className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
                          sel
                            ? 'bg-emerald-500/15 border-emerald-500 ring-1 ring-emerald-500 text-emerald-600 dark:text-emerald-400'
                            : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-emerald-500 text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                            <Icon name="leaf" style={{ fontSize: 16 }} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="text-[13px] font-black">{noneOpt.labelFa}</span>
                              <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-emerald-500 text-white' : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'}`}>
                                طبیعی (Natural)
                              </span>
                            </div>
                            <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">{noneOpt.descFa}</div>
                          </div>
                        </div>
                        <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-emerald-500 border-emerald-500 text-white' : 'border-black/20 dark:border-white/20'}`}>
                          {sel && <Icon name="check" style={{ fontSize: 10 }} />}
                        </div>
                      </button>
                    )
                  })()}
                </motion.div>
  )
}
