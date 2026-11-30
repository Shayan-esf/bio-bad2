import React, { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import {
  GLP1_DRUGS,
  INJECTION_SITES,
  getInjectionPhase,
  getNextShotCountdown,
  calculateGlp1ProteinTarget,
  calculateActiveDrugLevel,
} from '../../lib/glp1/glp1-model.js'
import {
  addGlp1Injection,
  addGlp1MealLog,
  logGlp1Symptoms,
  getAggregatedProteinToday,
} from '../../lib/glp1/glp1-store.js'
import Glp1MealQuickLogModal from './Glp1MealQuickLogModal.jsx'
import Glp1LogShotModal from './Glp1LogShotModal.jsx'

export default function Glp1DetailView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [activeTab, setActiveTab] = useState('injections') // injections | meals | symptoms | settings
  const [isMealModalOpen, setIsMealModalOpen] = useState(false)
  const [isShotModalOpen, setIsShotModalOpen] = useState(false)

  const todayISO = new Date().toISOString().split('T')[0]
  const glp1 = S?.glp1 || {}
  const protocol = glp1.protocol || { drugId: 'semaglutide', brandName: 'Ozempic', currentDoseMg: 0.5 }
  const injections = glp1.injections || []
  const mealLogs = glp1.mealLogs || []
  const symptomsList = glp1.symptoms || []
  const todaySymptoms = symptomsList.find(s => s.date === todayISO) || {
    nausea: 0,
    acidReflux: 0,
    constipation: 0,
    foodNoiseScore: 2,
  }

  const activeDrug = GLP1_DRUGS[protocol.drugId] || GLP1_DRUGS.semaglutide
  const lastShot = injections[0] || null

  // Elapsed hours since shot
  const hoursSinceShot = useMemo(() => {
    if (!lastShot?.date) return null
    const diffMs = Date.now() - new Date(lastShot.date).getTime()
    return Math.max(0, Math.round(diffMs / 3600000))
  }, [lastShot?.date])

  const phaseInfo = useMemo(() => {
    return getInjectionPhase(hoursSinceShot, activeDrug.type)
  }, [hoursSinceShot, activeDrug.type])

  const countdown = useMemo(() => {
    return getNextShotCountdown(lastShot?.date, activeDrug.frequencyHours)
  }, [lastShot?.date, activeDrug.frequencyHours])

  const activeLevel = useMemo(() => {
    return calculateActiveDrugLevel(injections, new Date())
  }, [injections])

  // Protein targets
  const bodyWeight = S?.profile?.weight || S?.bodyweight?.at(-1)?.w || 70
  const proteinTarget = useMemo(() => {
    return calculateGlp1ProteinTarget(bodyWeight).minGrams
  }, [bodyWeight])

  const todayProtein = useMemo(() => {
    return getAggregatedProteinToday(S, todayISO)
  }, [S, todayISO])

  const proteinProgress = Math.min(100, Math.round((todayProtein / Math.max(1, proteinTarget)) * 100))

  // Handlers
  const handleSaveMeal = mealData => {
    update(s => ({
      ...s,
      glp1: addGlp1MealLog(s.glp1, mealData),
    }))
    toast?.('وعده غذایی و بازخورد هوشمند ثبت شد')
  }

  const handleSaveShot = shotData => {
    update(s => ({
      ...s,
      glp1: addGlp1Injection(s.glp1, shotData),
    }))
    toast?.('تزریق با موفقیت ثبت شد')
  }

  const handleUpdateSymptom = (key, value) => {
    update(s => ({
      ...s,
      glp1: logGlp1Symptoms(s.glp1, todayISO, {
        ...todaySymptoms,
        [key]: value,
      }),
    }))
  }

  return (
    <div className="min-h-screen bg-(--surface-base) text-(--label) pb-24" dir="rtl">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 bg-(--surface-1)/90 backdrop-blur-md border-b border-(--sep) px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => nav('/home')}
            className="w-9 h-9 rounded-full flex items-center justify-center text-(--label) hover:bg-(--surface-2) transition-colors"
          >
            <Icon name="arrowRight" size={18} />
          </button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-bold text-base text-(--label)">همیار بیومتابولیک GLP-1</h1>
              <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-700 dark:text-purple-300">
                پرو
              </span>
            </div>
            <p className="text-[11px] text-(--label-3)">
              {activeDrug.brandFa} · {toPersianDigits(protocol.currentDoseMg || activeDrug.defaultDoseMg)} {activeDrug.unit}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setIsShotModalOpen(true)}
          className="px-3.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-2xs transition-colors"
        >
          <Icon name="cross" size={14} />
          <span>ثبت تزریق</span>
        </button>
      </header>

      {/* Main Container */}
      <main className="max-w-2xl mx-auto px-4 py-4 space-y-4">
        {/* Navigation Tabs */}
        <div className="flex rounded-2xl bg-(--surface-2) p-1 border border-(--sep) text-xs font-semibold">
          {[
            { id: 'injections', label: 'پروتکل تزریق', icon: 'cross' },
            { id: 'meals', label: 'همراه وعده‌ها', icon: 'utensils' },
            { id: 'symptoms', label: 'عوارض و علائم', icon: 'shield' },
            { id: 'settings', label: 'تنظیمات', icon: 'gear' },
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                activeTab === tab.id
                  ? 'bg-(--surface-1) text-(--label) shadow-xs font-bold'
                  : 'text-(--label-2) hover:text-(--label)'
              }`}
            >
              <Icon name={tab.icon} size={14} />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* TAB 1: Injections & Pharmacokinetics */}
        {activeTab === 'injections' && (
          <div className="space-y-4">
            {/* Pharmacokinetics Status Card */}
            <div className="p-4 rounded-3xl border border-purple-500/20 bg-linear-to-br from-purple-500/10 via-(--surface-1) to-(--surface-2)">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-purple-700 dark:text-purple-300">
                  وضعیت غلظت دارویی در پلاسما
                </span>
                <span className="text-xs font-mono font-bold text-(--label-2)">
                  تخمین سطح فعال: {toPersianDigits(activeLevel)} {activeDrug.unit}
                </span>
              </div>

              <div className="p-3 rounded-2xl bg-(--surface-1) border border-(--sep) mb-3">
                <div className="flex items-center justify-between text-xs font-bold mb-1">
                  <span>{phaseInfo.labelFa}</span>
                  {hoursSinceShot !== null && (
                    <span className="text-[11px] font-mono text-(--label-3)">
                      ساعت {toPersianDigits(hoursSinceShot)} پس از تزریق
                    </span>
                  )}
                </div>
                <p className="text-xs text-(--label-2) leading-relaxed">
                  {phaseInfo.descriptionFa}
                </p>
              </div>

              <div className="flex items-center justify-between text-xs text-(--label-2) pt-2 border-t border-(--sep)">
                <span>شمارش معکوس دوز بعدی:</span>
                <span className="font-mono font-bold text-purple-700 dark:text-purple-300">
                  {countdown.daysRemaining > 0
                    ? `${toPersianDigits(countdown.daysRemaining)} روز باقی‌مانده`
                    : 'امروز موعد تزریق است'}
                </span>
              </div>
            </div>

            {/* Injections History List */}
            <div className="p-4 rounded-3xl bg-(--surface-1) border border-(--sep)">
              <h3 className="font-bold text-sm text-(--label) mb-3">تاریخچه تزریق‌ها</h3>
              {injections.length === 0 ? (
                <div className="text-center py-8 text-(--label-3) text-xs">
                  تزریقی هنوز ثبت نشده است. اولین تزریق خود را ثبت کنید.
                </div>
              ) : (
                <div className="space-y-2">
                  {injections.map(inj => {
                    const siteObj = INJECTION_SITES.find(s => s.id === inj.site)
                    return (
                      <div
                        key={inj.id}
                        className="p-3 rounded-2xl bg-(--surface-2) border border-(--sep) flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-bold text-(--label)">
                            {toPersianDigits(inj.doseMg)} میلی‌گرم · {siteObj?.labelFa || inj.site}
                          </div>
                          <span className="text-[11px] text-(--label-3) font-mono">
                            {new Date(inj.date).toLocaleDateString('fa-IR')}
                          </span>
                        </div>
                        <span className="text-[11px] font-mono px-2 py-0.5 rounded-lg bg-purple-500/10 text-purple-700 dark:text-purple-300">
                          ثبت‌شده
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: Nutrition Companion & Meals */}
        {activeTab === 'meals' && (
          <div className="space-y-4">
            {/* Quick Action Prompt */}
            <div className="p-4 rounded-3xl border border-purple-500/20 bg-linear-to-br from-purple-500/10 via-(--surface-1) to-(--surface-2) flex items-center justify-between">
              <div>
                <h3 className="font-bold text-sm text-(--label) mb-0.5">ثبت ساده‌ی وعده‌ها</h3>
                <p className="text-xs text-(--label-3)">چی خوردی و حدوداً چقدر؟ همراه اختصاصی دریافت بازخورد متخصص</p>
              </div>
              <button
                type="button"
                onClick={() => setIsMealModalOpen(true)}
                className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs shrink-0 shadow-2xs"
              >
                + ثبت وعده
              </button>
            </div>

            {/* Protein Shield Tracker */}
            <div className="p-4 rounded-3xl bg-(--surface-1) border border-(--sep)">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-bold text-(--label)">سپر محافظت از بافت عضلانی</span>
                <span className="font-mono font-bold text-emerald-700 dark:text-emerald-400">
                  {toPersianDigits(todayProtein)} / {toPersianDigits(proteinTarget)} گرم ({toPersianDigits(proteinProgress)}٪)
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-black/10 dark:bg-white/10 overflow-hidden mb-2">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    proteinProgress >= 100
                      ? 'bg-emerald-500'
                      : proteinProgress >= 50
                      ? 'bg-purple-500'
                      : 'bg-amber-500'
                  }`}
                  style={{ width: `${proteinProgress}%` }}
                />
              </div>
              <p className="text-[11px] text-(--label-3)">
                حداقل ۱.۶ گرم پروتئین به ازای هر کیلو وزن برای جلوگیری از تحلیل عضلانی در طول دوره GLP-1 ضروری است.
              </p>
            </div>

            {/* Logged Meals with Next-step Advice */}
            <div className="p-4 rounded-3xl bg-(--surface-1) border border-(--sep)">
              <h3 className="font-bold text-sm text-(--label) mb-3">وعده‌های ثبت‌شده و بازخوردها</h3>
              {mealLogs.length === 0 ? (
                <div className="text-center py-8 text-(--label-3) text-xs">
                  هنوز وعده‌ای ثبت نشده است. وعده امروزتان را ثبت کنید تا بازخورد قدم بعدی را ببینید.
                </div>
              ) : (
                <div className="space-y-3">
                  {mealLogs.map(m => (
                    <div
                      key={m.id}
                      className="p-3.5 rounded-2xl bg-(--surface-2) border border-(--sep) space-y-2 text-start"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-(--label)">{m.description}</span>
                        <span className="font-mono font-bold text-xs text-purple-700 dark:text-purple-300">
                          {toPersianDigits(m.proteinEstimateGrams)} گرم پروتئین
                        </span>
                      </div>
                      {m.feedback && (
                        <div className="p-2.5 rounded-xl bg-purple-500/10 text-[11px] text-purple-900 dark:text-purple-200 leading-relaxed">
                          💡 <span className="font-bold">قدم بعدی:</span> {m.feedback}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 3: Symptoms & Digestive Telemetry */}
        {activeTab === 'symptoms' && (
          <div className="space-y-4">
            <div className="p-4 rounded-3xl bg-(--surface-1) border border-(--sep)">
              <h3 className="font-bold text-sm text-(--label) mb-1">پایش عوارض گوارشی امروز</h3>
              <p className="text-xs text-(--label-3) mb-4">
                شدت علائم را مشخص کنید تا راهنمایی‌های غذایی متناسب با هضم معده تنظیم شوند.
              </p>

              <div className="space-y-4">
                {[
                  { key: 'nausea', label: 'تهوع و احساس پری بیش از حد', max: 3 },
                  { key: 'acidReflux', label: 'سوزش سردل و رفلاکس اسید معده', max: 3 },
                  { key: 'constipation', label: 'یبوست و کندی حرکات گوارشی', max: 3 },
                ].map(item => (
                  <div key={item.key} className="p-3 rounded-2xl bg-(--surface-2) border border-(--sep)">
                    <div className="flex items-center justify-between text-xs font-semibold mb-2">
                      <span>{item.label}</span>
                      <span className="font-mono text-purple-700 dark:text-purple-300">
                        {toPersianDigits(todaySymptoms[item.key] || 0)} / ۳
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {[0, 1, 2, 3].map(val => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => handleUpdateSymptom(item.key, val)}
                          className={`flex-1 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                            (todaySymptoms[item.key] || 0) === val
                              ? 'bg-purple-600 text-white border-purple-600'
                              : 'bg-(--surface-1) border-(--sep) text-(--label-2)'
                          }`}
                        >
                          {val === 0 ? 'هیچ' : val === 1 ? 'خفیف' : val === 2 ? 'متوسط' : 'شدید'}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}

                {/* Food Noise Slider */}
                <div className="p-3 rounded-2xl bg-(--surface-2) border border-(--sep)">
                  <div className="flex items-center justify-between text-xs font-semibold mb-2">
                    <span>میزان هوس غذایی و سر و صدای غذا (Food Noise):</span>
                    <span className="font-mono font-bold text-purple-700 dark:text-purple-300">
                      {toPersianDigits(todaySymptoms.foodNoiseScore || 2)} / ۱۰
                    </span>
                  </div>
                  <input
                    type="range"
                    min="1"
                    max="10"
                    value={todaySymptoms.foodNoiseScore || 2}
                    onChange={e => handleUpdateSymptom('foodNoiseScore', Number(e.target.value))}
                    className="w-full accent-purple-600 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-(--label-3) mt-1">
                    <span>ساکت و بی‌اشتها (۱)</span>
                    <span>شدید و هوس مداوم (۱۰)</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 4: Protocol Settings */}
        {activeTab === 'settings' && (
          <div className="p-4 rounded-3xl bg-(--surface-1) border border-(--sep) space-y-4">
            <h3 className="font-bold text-sm text-(--label) mb-2">تنظیمات پروتکل GLP-1</h3>

            <div>
              <label className="block text-xs font-semibold text-(--label-2) mb-1.5">داروی مصرفی:</label>
              <div className="grid grid-cols-3 gap-2">
                {Object.values(GLP1_DRUGS).map(d => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      update(s => ({
                        ...s,
                        glp1: {
                          ...(s.glp1 || {}),
                          protocol: {
                            ...(s.glp1?.protocol || {}),
                            drugId: d.id,
                            brandName: d.brandName,
                            currentDoseMg: d.defaultDoseMg,
                          },
                        },
                      }))
                    }}
                    className={`p-2.5 rounded-xl border text-xs text-center transition-all ${
                      protocol.drugId === d.id
                        ? 'border-purple-500 bg-purple-500/15 text-purple-700 dark:text-purple-300 font-bold'
                        : 'border-(--sep) bg-(--surface-2) text-(--label-2)'
                    }`}
                  >
                    <div>{d.brandFa.split(' / ')[0]}</div>
                    <div className="text-[10px] text-(--label-3)">{d.type === 'weekly' ? 'هفتگی' : 'روزانه'}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-(--label-2) mb-1.5">دوز جاری:</label>
              <div className="flex flex-wrap gap-2">
                {activeDrug.dosesMg.map(dVal => (
                  <button
                    key={dVal}
                    type="button"
                    onClick={() => {
                      update(s => ({
                        ...s,
                        glp1: {
                          ...(s.glp1 || {}),
                          protocol: {
                            ...(s.glp1?.protocol || {}),
                            currentDoseMg: dVal,
                          },
                        },
                      }))
                    }}
                    className={`px-3 py-1.5 rounded-lg border font-mono text-xs transition-all ${
                      protocol.currentDoseMg === dVal
                        ? 'border-purple-500 bg-purple-600 text-white font-bold'
                        : 'border-(--sep) bg-(--surface-2) text-(--label)'
                    }`}
                  >
                    {toPersianDigits(dVal)} {activeDrug.unit}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Modals */}
      <Glp1MealQuickLogModal
        isOpen={isMealModalOpen}
        onClose={() => setIsMealModalOpen(false)}
        onSave={handleSaveMeal}
        todayProtein={todayProtein}
        targetProtein={proteinTarget}
        phase={phaseInfo.phase}
        symptoms={todaySymptoms}
      />

      <Glp1LogShotModal
        isOpen={isShotModalOpen}
        onClose={() => setIsShotModalOpen(false)}
        onSave={handleSaveShot}
        lastSite={lastShot?.site || null}
        currentDoseMg={protocol.currentDoseMg}
        drugId={protocol.drugId}
      />
    </div>
  )
}
