import { t } from '@shared/lib/i18n/i18n.js'
import { CHALLENGE_OPTIONS, EXPERIENCE_YEARS_OPTIONS, FITNESS_GOALS, isChoiceLocked, toggleCappedChoice } from '@shared/lib/profile/profile-model.js'
import HeightStadiometerRuler from '@shared/ui/pickers/HeightStadiometerRuler.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { PersianBirthDatePicker } from './fields.jsx'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const WORK_ACTIVITY_OPTIONS = [
  { id: 'sitting', intensity: 'sedentary', labelFa: 'بیشتر نشسته', descFa: 'بیشتر روز پشت میز یا نشسته‌ام', icon: 'person' },
  { id: 'mixed', intensity: 'light', labelFa: 'نشسته و ایستاده', descFa: 'نشستن همراه با کمی حرکت', icon: 'refresh' },
  { id: 'standing', intensity: 'light', labelFa: 'بیشتر سرپا', descFa: 'بیشتر روز ایستاده‌ام', icon: 'person' },
  { id: 'walking', intensity: 'moderate', labelFa: 'در حال راه رفتن', descFa: 'در طول روز زیاد راه می‌روم', icon: 'figureRun' },
  { id: 'physical', intensity: 'heavy', labelFa: 'کار بدنی فعال', descFa: 'تحرک و جابه‌جایی مداوم دارم', icon: 'bolt' },
  { id: 'heavy_labor', intensity: 'extreme', labelFa: 'کار بدنی سنگین', descFa: 'فعالیت سنگین یا حمل بار دارم', icon: 'figureStrength' },
]

export function renderStep0({ hasCompletedAnalysis, isFa, workActivityType, setWorkActivityType, setDailyActivity }) {
  return (
    <motion.div key="s0" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3.5">
                  {/* Upfront Value Proposition & Incentive Gift Card */}
                  {!hasCompletedAnalysis && (
                    <details className="p-3 rounded-2xl bg-[#0284C7]/10 border border-[#0284C7]/25 text-start">
                      <summary className="flex cursor-pointer items-center gap-2 list-none">
                        <Icon name="gift" size={19} className="shrink-0 text-[#0284C7] dark:text-sky-400" />
                        <span className="flex-1 text-[13px] leading-relaxed font-black text-[#0284C7] dark:text-sky-400">
                          {t("Free Comprehensive Body Analysis Gift")}
                        </span>
                        <Icon name="chevronDown" size={15} className="shrink-0 text-[var(--label-2)]" />
                      </summary>
                      <p className="mt-2 text-[12px] text-[var(--label)] leading-relaxed font-medium">
                        {isFa
                          ? 'با تکمیل پرسش‌نامه جامع، گزارش ترکیب بدن، کالری متابولیک و برنامه درشت‌مغذی‌ها را رایگان دریافت کنید.'
                          : 'Complete your full profile to receive your body composition and nutrition report.'}
                      </p>
                      <div className="mt-2.5 pt-2 border-t border-black/5 dark:border-white/10 flex flex-wrap items-center justify-between gap-2 text-[10.5px] text-[var(--label-2)]">
                        <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                          <Icon name="refresh" style={{ fontSize: 11 }} />
                          {t("Free renewal every 3 weeks")}
                        </span>
                        <span className="text-[#0284C7] font-bold">
                          {t("⚡ Advanced AI analysis coming soon")}
                        </span>
                      </div>
                    </details>
                  )}

                  <div className="text-center space-y-1">
                    <span className="text-[12px] font-bold text-[var(--label-3)]">کمی دربارهٔ تو</span>
                    <h2 className="text-[20px] font-black text-[var(--label)]">فعالیت روزانه‌ات چطوره؟</h2>
                    <p className="text-[11.5px] text-[var(--label-2)] font-bold">
                      فعالیت معمولت در طول کار یا روز را انتخاب کن؛ ورزش را حساب نکن.
                    </p>
                    <p className="text-[11px] text-[var(--label-3)]">
                      یک گزینه را انتخاب کن؛ می‌توانی بعداً هم آن را تغییر دهی.
                    </p>
                  </div>

                  <div className="analysis-occupation-grid grid grid-cols-1 gap-2 pt-1">
                    {WORK_ACTIVITY_OPTIONS.map(opt => {
                      const sel = workActivityType === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => { setWorkActivityType(sel ? '' : opt.id); setDailyActivity(sel ? '' : opt.intensity) }}
                          aria-pressed={sel}
                          className={`analysis-occupation-option p-3.5 rounded-2xl border text-start flex items-center justify-between transition-all ${
                            sel
                              ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7] cursor-pointer'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`analysis-occupation-icon w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                              <Icon name={opt.icon || 'person'} style={{ fontSize: 15 }} />
                            </div>
                            <div className="truncate">
                              <div className="analysis-occupation-label text-[13px] font-black truncate">{opt.labelFa}</div>
                              {opt.descFa && <div className="analysis-occupation-desc text-[10px] text-[var(--label-3)] truncate mt-0.5">{opt.descFa}</div>}
                            </div>
                          </div>
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1 ${sel ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'border-black/20 dark:border-white/20'}`}>
                            {sel && <Icon name="check" style={{ fontSize: 9 }} />}
                          </div>
                        </button>
                      )
                    })}
                  </div>

                </motion.div>
  )
}

export function renderStep1({ birthDate, fullName, gender, handleImportAppleHealth, healthImporting, setBirthDate, setFullName, setGender }) {
  return (
    <motion.div key="s1" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="flex flex-col gap-6 text-center">
                  <div className="space-y-2">
                    <h2 className="text-[19px] font-black text-[var(--label)]">مشخصات فردی و هویت</h2>
                    <p className="text-[11.5px] text-[var(--label-3)]">
                      اطلاعات فردی برای دقت در محاسبات متابولیک و فیزیولوژی
                    </p>
                  </div>

                  {/* Apple Health Quick Sync Button */}
                  <div className="w-full max-w-sm mx-auto">
                    <button
                      type="button"
                      onClick={handleImportAppleHealth}
                      disabled={healthImporting}
                      className="w-full min-h-12 py-3 px-4 rounded-2xl bg-black/5 dark:bg-white/10 hover:bg-black/10 dark:hover:bg-white/15 border border-black/10 dark:border-white/10 flex items-center justify-center gap-2.5 text-[12px] leading-relaxed font-black text-[var(--label)] transition-all cursor-pointer shadow-xs active:scale-[0.99]"
                    >
                      <Icon name="heart" style={{ fontSize: 15 }} className="text-rose-500" />
                      <span>{healthImporting ? 'در حال دریافت اطلاعات...' : 'تکمیل خودکار از Apple Health (سن، جنسیت، قد، وزن)'}</span>
                    </button>
                  </div>

                  {/* Personal Details Form */}
                  <div className="flex w-full max-w-sm mx-auto flex-col gap-5 text-start">
                    <div>
                      <label htmlFor="analysis-full-name" className="mb-2 block text-[12px] font-bold text-[var(--label-3)]">نام و نام خانوادگی</label>
                      <input
                        id="analysis-full-name"
                        type="text"
                        name="name"
                        autoComplete="name"
                        value={fullName}
                        onChange={e => setFullName(e.target.value)}
                        placeholder="نام کامل"
                        className="w-full min-h-12 px-4 py-3 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/10 text-[13px] font-bold text-[var(--label)] focus:border-[#0284C7] outline-none transition-colors"
                      />
                    </div>

                    {/* Gender */}
                    <div>
                      <div className="mb-2 text-[12px] font-bold text-[var(--label-3)]">جنسیت</div>
                      <div className="grid grid-cols-2 gap-3">
                        <button
                          type="button"
                          onClick={() => setGender('male')}
                          className={`min-h-[104px] p-4 rounded-2xl border text-start flex flex-col justify-between cursor-pointer transition-all ${
                            gender === 'male'
                              ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full mb-2">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${gender === 'male' ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                              <Icon name="person" style={{ fontSize: 16 }} />
                            </div>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${gender === 'male' ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                              {gender === 'male' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                          </div>
                          <div>
                            <div className="text-[13.5px] font-black">آقا</div>
                            <div className="text-[10px] text-[var(--label-3)] mt-0.5 leading-snug">فرمول متابولیسم آقایان</div>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setGender('female')}
                          className={`min-h-[104px] p-4 rounded-2xl border text-start flex flex-col justify-between cursor-pointer transition-all ${
                            gender === 'female'
                              ? 'bg-rose-500/15 border-rose-500 ring-1 ring-rose-500 text-rose-500'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                          }`}
                        >
                          <div className="flex items-center justify-between w-full mb-2">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${gender === 'female' ? 'bg-rose-500 text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                              <Icon name="person" style={{ fontSize: 16 }} />
                            </div>
                            <div className={`w-4 h-4 rounded-full border flex items-center justify-center ${gender === 'female' ? 'bg-rose-500 border-rose-500' : 'border-black/20 dark:border-white/20'}`}>
                              {gender === 'female' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                            </div>
                          </div>
                          <div>
                            <div className="text-[13.5px] font-black">بانو</div>
                            <div className="text-[10px] text-[var(--label-3)] mt-0.5 leading-snug">فرمول متابولیسم بانوان</div>
                          </div>
                        </button>
                      </div>
                    </div>

                    {/* Persian Solar Birth Date Picker */}
                    <PersianBirthDatePicker value={birthDate} onChange={setBirthDate} />
                  </div>
                </motion.div>
  )
}

export function renderStep2({ biggestChallenges, setBiggestChallenges }) {
  return (
    <motion.div key="s2" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
                  <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                    بزرگترین چالش‌های شما برای رسیدن به هدفتان چیست؟
                  </h2>
                  <p className="text-[11px] text-[var(--label-3)] text-center">
                    چند مورد را می‌توانید با هم انتخاب کنید، اما نه همه را؛ انتخاب‌نکردن هم آزاد است.
                  </p>
                  <div className="space-y-2 pt-2">
                    {CHALLENGE_OPTIONS.map(opt => {
                      const sel = biggestChallenges.includes(opt.id)
                      const locked = isChoiceLocked(biggestChallenges, opt.id, CHALLENGE_OPTIONS.length)
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          disabled={locked}
                          onClick={() => setBiggestChallenges(toggleCappedChoice(biggestChallenges, opt.id, CHALLENGE_OPTIONS.length))}
                          className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between transition-all ${
                            locked
                              ? 'bg-[var(--surface-2)] border-transparent text-[var(--label)] opacity-45 cursor-not-allowed'
                              : sel
                              ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7] font-black cursor-pointer'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                              <Icon name={opt.icon || 'sparkles'} style={{ fontSize: 14 }} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-[13px] font-black truncate">{opt.labelFa}</div>
                              {opt.descFa && <div className="text-[10px] text-[var(--label-3)] truncate mt-0.5">{opt.descFa}</div>}
                            </div>
                          </div>
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1 ${sel ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'border-black/20 dark:border-white/20'}`}>
                            {sel && <Icon name="check" style={{ fontSize: 9 }} />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                  <div className="text-[10.5px] text-[var(--label-3)] font-bold text-center">
                    {biggestChallenges.length > 0
                      ? `${toPersianDigits(biggestChallenges.length)} مورد انتخاب شده`
                      : 'هیچ موردی انتخاب نشده — می‌توانید این مرحله را خالی رد کنید'}
                  </div>
                </motion.div>
  )
}

export function renderStep3({ handleListSelect, setTrainingExperience, trainingExperience }) {
  return (
    <motion.div key="s3" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-5">
                  <div className="text-center space-y-2">
                    <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                      چقدر تجربه تمرین دارید؟
                    </h2>
                    <p className="text-[11.5px] text-[var(--label-3)]">
                      سطح سابقه ورزشی برای تنظیم دقیق شدت و حجم برنامه‌ها
                    </p>
                  </div>
                  <div className="flex flex-col gap-3">
                    {EXPERIENCE_YEARS_OPTIONS.map(opt => {
                      const sel = trainingExperience === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => handleListSelect('experience', opt.id, () => setTrainingExperience(opt.id))}
                          className={`w-full min-h-[72px] px-4 py-3.5 rounded-2xl border text-start flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            sel
                              ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                          }`}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                              <Icon name={opt.icon || 'dumbbell'} style={{ fontSize: 16 }} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                                <span className="text-[13.5px] font-black">{opt.labelFa}</span>
                                <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                                  {opt.levelFa}
                                </span>
                              </div>
                              <div className="text-[11px] leading-relaxed text-[var(--label-3)] mt-1">{opt.descFa}</div>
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

export function renderStep4({ goals, setGoals }) {
  return (
    <motion.div key="s4" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
                  <h2 className="text-[18px] font-black text-[var(--label)] text-center leading-snug">
                    اهدافتان از تمرین چیست؟
                  </h2>
                  <p className="text-[11px] text-[var(--label-3)] text-center">
                    چند هدف را می‌توانید با هم انتخاب کنید، اما نه همه را؛ انتخاب‌نکردن هم آزاد است.
                  </p>
                  <div className="space-y-2 pt-2">
                    {FITNESS_GOALS.map(g => {
                      const sel = goals.includes(g.id)
                      const locked = isChoiceLocked(goals, g.id, FITNESS_GOALS.length)
                      const accentColor = g.color || '#0284C7'
                      return (
                        <button
                          key={g.id}
                          type="button"
                          disabled={locked}
                          onClick={() => setGoals(toggleCappedChoice(goals, g.id, FITNESS_GOALS.length))}
                          className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between transition-all ${
                            locked
                              ? 'bg-[var(--surface-2)] border-transparent text-[var(--label)] opacity-45 cursor-not-allowed'
                              : sel
                              ? 'ring-1 shadow-xs cursor-pointer'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer'
                          }`}
                          style={{
                            backgroundColor: sel ? `${accentColor}18` : undefined,
                            borderColor: sel ? accentColor : undefined,
                            boxShadow: sel ? `0 0 0 1px ${accentColor}` : undefined,
                          }}
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div
                              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all"
                              style={{
                                backgroundColor: sel ? accentColor : 'var(--surface-3)',
                                color: sel ? '#ffffff' : 'var(--label-2)',
                              }}
                            >
                              <Icon name={g.icon || 'dumbbell'} style={{ fontSize: 16 }} />
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <span className="text-[13.5px] font-black text-[var(--label)]">{g.labelFa}</span>
                                {g.badgeFa && (
                                  <span
                                    className="text-[10px] font-bold px-1.5 py-0.5 rounded-md"
                                    style={{
                                      backgroundColor: sel ? `${accentColor}28` : 'var(--surface-3)',
                                      color: sel ? accentColor : 'var(--label-3)',
                                    }}
                                  >
                                    {g.badgeFa}
                                  </span>
                                )}
                              </div>
                              <div className="text-[10.5px] text-[var(--label-3)] mt-0.5 truncate">{g.desc}</div>
                            </div>
                          </div>
                          <div
                            className="w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1.5 transition-colors"
                            style={{
                              borderColor: sel ? accentColor : 'var(--border-subtle, rgba(128,128,128,0.3))',
                              backgroundColor: sel ? accentColor : 'transparent',
                              color: '#ffffff',
                            }}
                          >
                            {sel && <Icon name="check" style={{ fontSize: 9 }} />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                  <div className="text-[10.5px] text-[var(--label-3)] font-bold text-center">
                    {goals.length > 0
                      ? `${toPersianDigits(goals.length)} مورد انتخاب شده`
                      : 'هیچ هدفی انتخاب نشده — می‌توانید این مرحله را خالی رد کنید'}
                  </div>
                </motion.div>
  )
}

export function renderStep5({ gender, heightCm, heightUnit, setHeightCm, setHeightUnit }) {
  return (
    <motion.div key="s5" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4 text-center">
                  <div className="space-y-1">
                    <h2 className="text-[19px] font-black text-[var(--label)]">قد و ساختار بدنی</h2>
                    <p className="text-[11.5px] text-[var(--label-3)]">
                      استادیومتر هوشمند با سیلئوت تطبیق‌پذیر بدنی بر اساس جنسیت
                    </p>
                  </div>

                  <HeightStadiometerRuler
                    value={heightCm}
                    onChange={setHeightCm}
                    gender={gender}
                    unit={heightUnit}
                    onUnitChange={setHeightUnit}
                  />
                </motion.div>
  )
}
