import { ACCESSIBLE_EQUIPMENT_OPTIONS, BLOOD_TYPES, DIETARY_STYLE_OPTIONS, GYM_MACHINES_OPTIONS, WORKOUT_LOCATION_OPTIONS } from '@shared/lib/profile/profile-model.js'
import { BodyMeasurementMap } from '../../../stats/index.js'
import CircadianSkyDial from '@shared/ui/pickers/CircadianSkyDial.jsx'
import Icon from '@shared/ui/Icon.jsx'
import TactileWeightScaleDial from '@shared/ui/pickers/TactileWeightScaleDial.jsx'
import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function renderStep6({ bloodType, bmiInfo, gender, heightCm, setBloodType, setTargetWeightKg, setWeightKg, targetWeightKg, weightKg }) {
  return (
    <motion.div key="s6" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
                  <div className="text-center space-y-1">
                    <h2 className="text-[19px] font-black text-[var(--label)]">وزن، وزن هدف و گروه خونی</h2>
                    <p className="text-[11.5px] text-[var(--label-3)]">
                      ترازوی عقربه‌ای هپتیک با تحلیل دلتای هدف و محدوده ایده‌آل
                    </p>
                  </div>

                  <TactileWeightScaleDial
                    weight={weightKg}
                    targetWeight={targetWeightKg}
                    onWeightChange={setWeightKg}
                    onTargetWeightChange={setTargetWeightKg}
                    heightCm={heightCm}
                    gender={gender}
                  />

                  {/* Blood Type Selector */}
                  <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2 max-w-sm mx-auto">
                    <div className="flex items-center justify-between">
                      <span className="text-[11.5px] font-bold text-[var(--label)]">گروه خونی (اختیاری)</span>
                      {bloodType && (
                        <span className="text-[11px] font-black text-rose-500 font-mono">
                          {bloodType}
                        </span>
                      )}
                    </div>
                    <div className="grid grid-cols-4 gap-1.5">
                      {(BLOOD_TYPES || ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-']).map(bt => (
                        <button
                          key={bt}
                          type="button"
                          onClick={() => setBloodType(b => (b === bt ? '' : bt))}
                          className={`py-1.5 rounded-xl text-[12px] font-black font-mono transition-all cursor-pointer ${
                            bloodType === bt
                              ? 'bg-rose-500 text-white shadow-xs'
                              : 'bg-[var(--surface-3)] text-[var(--label-2)] hover:bg-[var(--surface-card)]'
                          }`}
                        >
                          {bt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Live BMI Preview Card */}
                  <div className="p-4 rounded-3xl bg-emerald-500/10 border border-emerald-500/25 space-y-2 text-center max-w-sm mx-auto">
                    <div className="text-[12px] font-black text-emerald-600 dark:text-emerald-400">
                      پیش‌نمایش شاخص توده بدنی (BMI)
                    </div>
                    <div className="inline-flex items-center gap-3 bg-[var(--surface-card)] px-5 py-2.5 rounded-2xl shadow-sm border border-emerald-500/30">
                      <div className="text-start">
                        <div className="text-[13px] font-black text-emerald-600 dark:text-emerald-400">{bmiInfo.labelFa}</div>
                        <div className="text-[10px] text-[var(--label-3)]">وضعیت سلامت وزنی</div>
                      </div>
                      <div className="text-[24px] font-black font-mono text-emerald-500 tabular-nums">
                        {bmiInfo.bmi}
                      </div>
                    </div>
                  </div>
                </motion.div>
  )
}

export function renderStep7({ activeMeasurementKey, measurements, setActiveMeasurementKey, setMeasurements }) {
  return (
    <motion.div key="s7" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
                  <div className="text-center space-y-1">
                    <h2 className="text-[18px] font-black text-[var(--label)]">اندازه‌گیری اعضای بدن (اختیاری)</h2>
                    <p className="text-[11px] text-[var(--label-3)]">
                      روی هر بخش از نقشه آناتومیک بدن کلیک کنید و ابعاد را ثبت کنید (یا اکنون رد کنید).
                    </p>
                  </div>

                  <BodyMeasurementMap
                    className="!my-0"
                    selected={activeMeasurementKey}
                    onSelectMetric={setActiveMeasurementKey}
                    measurements={measurements}
                    onMeasurementChange={(key, val) => {
                      setMeasurements(prev => ({ ...prev, [key]: val }))
                    }}
                  />
                </motion.div>
  )
}

export function renderStep8({ setSleepTime, setWakeTime, sleepTime, wakeTime }) {
  return (
    <motion.div key="s8" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
                  <div className="text-center space-y-1">
                    <h2 className="text-[18px] font-black text-[var(--label)]">زمان خواب و بیداری روزانه</h2>
                    <p className="text-[11px] text-[var(--label-3)]">
                      دایره ۲۴ ساعته شبانه‌روزی با تحلیل ریکاوری و زمان بهینه کافئین و ورزش
                    </p>
                  </div>

                  <CircadianSkyDial
                    wakeTime={wakeTime}
                    sleepTime={sleepTime}
                    onWakeChange={setWakeTime}
                    onSleepChange={setSleepTime}
                  />
                </motion.div>
  )
}

export function renderStep9({ dietaryStyle, handleListSelect, setDietaryStyle }) {
  return (
    <motion.div key="s9" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
                  <div className="text-center space-y-1">
                    <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                      آیا رژیم غذایی خاصی دارید؟
                    </h2>
                    <p className="text-[11.5px] text-[var(--label-3)]">
                      الگوی تغذیه برای تطبیق هوشمند کالری، درشت‌مغذی‌ها و زمان‌بندی وعده‌ها
                    </p>
                  </div>
                  <div className="flex flex-col gap-3 pt-1">
                    {DIETARY_STYLE_OPTIONS.map(opt => {
                      const sel = dietaryStyle === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => handleListSelect('diet', opt.id, () => setDietaryStyle(opt.id))}
                          className={`w-full min-h-[72px] px-4 py-3.5 rounded-2xl border text-start flex items-center gap-3 cursor-pointer transition-all ${
                            sel
                              ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                          }`}
                        >
                          <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                            <Icon name={opt.icon || 'utensils'} style={{ fontSize: 15 }} />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                              <span className="text-[13px] font-black">{opt.labelFa}</span>
                              {opt.badgeFa && (
                                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-3)]'}`}>
                                  {opt.badgeFa}
                                </span>
                              )}
                            </div>
                            {opt.descFa && (
                              <div className="text-[11px] leading-relaxed text-[var(--label-3)] mt-1">
                                {opt.descFa}
                              </div>
                            )}
                          </div>
                          <div className={`w-4 h-4 rounded-full border flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] border-[#0284C7]' : 'border-black/20 dark:border-white/20'}`}>
                            {sel && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                </motion.div>
  )
}

export function renderStep10({ handleListSelect, setWorkoutLocation, workoutLocation }) {
  return (
    <motion.div key="s10" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3">
                  <div className="text-center space-y-1">
                    <h2 className="text-[18px] font-black text-[var(--label)] leading-snug">
                      کجا می‌توانید تمرین کنید؟
                    </h2>
                    <p className="text-[11.5px] text-[var(--label-3)]">
                      تجهیزات و حرکات متناسب با فضای ورزشی شما شخصی‌سازی می‌شود
                    </p>
                  </div>
                  <div className="space-y-2 pt-1">
                    {WORKOUT_LOCATION_OPTIONS.map(opt => {
                      const sel = workoutLocation === opt.id
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => handleListSelect('location', opt.id, () => setWorkoutLocation(opt.id))}
                          className={`w-full p-3 rounded-2xl border text-start flex items-center justify-between cursor-pointer transition-all ${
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
                              <div className="flex items-center gap-2">
                                <span className="text-[13px] font-black">{opt.labelFa}</span>
                                {opt.badgeFa && (
                                  <span className={`text-[9.5px] font-bold px-1.5 py-0.5 rounded-md ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-3)]'}`}>
                                    {opt.badgeFa}
                                  </span>
                                )}
                              </div>
                              {opt.descFa && (
                                <div className="text-[10px] text-[var(--label-3)] mt-0.5 truncate">{opt.descFa}</div>
                              )}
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

export function renderStep11({ equipment, preferredMachines, setEquipment, toggleMachine, toggleMultiItem }) {
  return (
    <motion.div key="s11" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-4">
                  <div className="text-center space-y-1">
                    <h2 className="text-[19px] font-black text-[var(--label)] leading-snug">
                      کدوم دستگاه‌ها کار می‌کنی؟
                    </h2>
                    <p className="text-[11.5px] text-[var(--label-3)]">
                      دستگاه‌های موردعلاقه‌ات را انتخاب کن؛ تجهیزات متناسب خودکار برایت فیلتر و فعال می‌شوند
                    </p>
                  </div>

                  {/* Gym machine options */}
                  <div className="analysis-inline-list analysis-machine-grid grid grid-cols-1 gap-3 pt-1 px-0.5">
                    {GYM_MACHINES_OPTIONS.map(opt => {
                      const sel = preferredMachines.includes(opt.id)
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          aria-pressed={sel}
                          onClick={() => toggleMachine(opt.id)}
                          className={`min-h-16 w-full px-4 py-3 rounded-2xl border text-start flex items-center justify-between gap-3 cursor-pointer transition-all ${
                            sel
                              ? 'bg-[#0284C7]/15 border-[#0284C7] ring-1 ring-[#0284C7] text-[#0284C7]'
                              : 'bg-[var(--surface-2)] border-transparent text-[var(--label)] hover:bg-[var(--surface-3)]'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${sel ? 'bg-[#0284C7] text-white' : 'bg-[var(--surface-3)] text-[var(--label-2)]'}`}>
                              <Icon name={opt.icon || 'figureStrength'} style={{ fontSize: 15 }} />
                            </div>
                            <span className="text-[13px] leading-relaxed font-black break-words">{opt.labelFa}</span>
                          </div>
                          <div className={`w-4 h-4 rounded-md border flex items-center justify-center shrink-0 mr-1.5 ${sel ? 'bg-[#0284C7] border-[#0284C7] text-white' : 'border-black/20 dark:border-white/20'}`}>
                            {sel && <Icon name="check" style={{ fontSize: 10 }} />}
                          </div>
                        </button>
                      )
                    })}
                  </div>

                  {/* Auto-synced Accessible Equipment Badges */}
                  <div className="p-3.5 rounded-3xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-bold">
                      <span className="text-[var(--label)] flex items-center gap-1.5">
                        <span className="text-emerald-500">⚡</span>
                        <span>تجهیزات فعال‌شده (خودکار + دستی):</span>
                      </span>
                      <span className="text-[10px] text-[var(--label-3)] font-mono">
                        {toPersianDigits(equipment.length)} مورد
                      </span>
                    </div>
                    <div className="analysis-inline-list flex flex-wrap gap-1.5 max-h-[18vh] overflow-y-auto">
                      {ACCESSIBLE_EQUIPMENT_OPTIONS.map(eq => {
                        const active = equipment.includes(eq.id)
                        return (
                          <button
                            key={eq.id}
                            type="button"
                            onClick={() => toggleMultiItem(equipment, setEquipment, eq.id)}
                            className={`px-2.5 py-1 rounded-xl text-[11px] font-black cursor-pointer transition-all flex items-center gap-1.5 ${
                              active
                                ? 'bg-[#0284C7] text-white shadow-xs'
                                : 'bg-[var(--surface-3)] text-[var(--label-3)] hover:text-[var(--label)]'
                            }`}
                          >
                            {active && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                            <span>{eq.labelFa}</span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                </motion.div>
  )
}
