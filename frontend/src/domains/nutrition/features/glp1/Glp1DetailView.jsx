import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { MOBILE, ensureNotifyPermission } from '@app/lib/mobile.js'
import Glp1SectionNav from './Glp1SectionNav.jsx'
import Glp1Trends from './Glp1Trends.jsx'
import Glp1Info from './Glp1Info.jsx'
import Glp1WeightCard from './Glp1WeightCard.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { todayISO, toPersianDigits } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { addonsInGroup } from '@domains/addons/lib/addons-data.js'
import { MEAL_SLOTS } from '../calories/calorie-data.js'
import { GLP1_DRUGS, INJECTION_SITES } from '../../lib/glp1/glp1-model.js'
import { addGlp1Injection, logGlp1Symptoms } from '../../lib/glp1/glp1-store.js'
import { getGlp1Overview } from '../../lib/glp1/glp1-overview.js'
import { withWaterLogged } from '../../lib/hydration/hydration-model.js'
import Glp1Journey from './Glp1Journey.jsx'
import { glp1SlotDate } from '../../lib/glp1/glp1-schedule.js'
import Glp1DailySupport from './Glp1DailySupport.jsx'
import Glp1LogShotModal from './Glp1LogShotModal.jsx'

const ADDON_PATH = '/addons/glp1_companion'
const RELATED_ADDONS = addonsInGroup('nutrition').filter(addon => addon.id !== 'glp1_companion')
const SYMPTOMS = [
  ['nausea', 'تهوع و احساس پری'],
  ['acidReflux', 'سوزش سردل'],
  ['constipation', 'یبوست'],
]
const SEVERITY = ['هیچ', 'خفیف', 'متوسط', 'شدید']
const PANEL = 'card p-4 sm:p-5'
const ACTION = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
const PRIMARY = `${ACTION} bg-blue-700 text-white hover:bg-blue-800`
const SECONDARY = `${ACTION} bg-(--surface-2) text-(--label) hover:bg-(--surface-3)`
const choice = selected => `${SECONDARY} ${selected ? 'ring-2 ring-inset ring-blue-500' : ''}`

const formatDate = value => {
  const date = new Date(value?.length === 10 ? `${value}T12:00:00` : value)
  return value && Number.isFinite(date.getTime()) ? date.toLocaleDateString('fa-IR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''
}

export default function Glp1DetailView() {
  const { state } = useLocation()
  const fromToday = state?.from === 'today'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const openSheet = useUI(s => s.openSheet)
  const [activeTab, setActiveTab] = useState(state?.section || 'injections')
  const activeSection = activeTab === 'settings' ? 'injections' : activeTab === 'symptoms' ? 'meals' : activeTab
  const [showShotDialog, setShowShotDialog] = useState(false)
  const [plannedFor, setPlannedFor] = useState(null)
  const [editing, setEditing] = useState(null)
  const date = todayISO()
  const [checkInDate, setCheckInDate] = useState(date)
  const [scheduleStart, setScheduleStart] = useState(S?.glp1?.protocol?.scheduleStart || '')
  const jumpTo = section => {
    setActiveTab(section)
    document.getElementById('glp1-section')?.scrollIntoView?.({ block: 'nearest' })
  }
  const { injections = [], mealLogs = [], symptoms = [] } = S?.glp1 || {}
  const recordedSymptoms = symptoms.find(entry => entry.date === checkInDate)
  const overview = getGlp1Overview(S, date)
  const {
    activeDrug, dose, lastShot, dayMeals, mealTotals,
  } = overview
  const loggedSlots = Object.values(MEAL_SLOTS).flatMap(slot => {
    const items = (dayMeals[slot.id] || []).filter(item => item.consumed !== false)
    return items.length ? [{ ...slot, items }] : []
  })

  const saveShot = shot => {
    update(s => { s.glp1 = addGlp1Injection(s.glp1, shot) })
    setActiveTab('injections')
    toast?.(editing ? 'تزریق به‌روزرسانی شد' : 'تزریق ثبت شد')
  }

  const addWater = (amount, type) => {
    update(s => {
      const { hydration, calories } = withWaterLogged(s, date, amount, type)
      s.hydration = hydration
      if (calories) s.calories = calories
    })
    toast?.(`${toPersianDigits(amount)} میلی‌لیتر آب ثبت شد`)
  }

  const saveSymptom = (key, value) => {
    update(s => {
      s.glp1 = logGlp1Symptoms(s.glp1, checkInDate, { [key]: value })
    })
  }

  const saveProtocol = fields => {
    update(s => {
      s.glp1 = { ...s.glp1, protocol: { ...s.glp1?.protocol, ...fields } }
    })
    toast?.('پروتکل ثبت شد')
  }

  return (
    <div className="narrow pb-24 text-(--label)" dir="rtl">
      <PageHeader title="همیار بیومتابولیک GLP-1" subtitle="ثبت تزریق و مرور روند سلامت" icon="cross" iconColor="blue"
        backTo={fromToday ? '/home' : ADDON_PATH}
        infoTitle="راهنمای همیار بیومتابولیک" onInfo={() => openSheet(close => <Glp1Info close={close} />)} />

      <section className={`${PANEL} blue`}>
        <h2 className="text-sm font-bold text-blue-700 dark:text-blue-300">{dose && lastShot ? activeDrug.brandFa.split(' / ')[0] + ' · ' + toPersianDigits(dose) + ' میلی‌گرم' : 'برنامه و ثبت تزریق'}</h2>
        <div className="mt-4"><Glp1Journey glp1={S?.glp1} lastShot={lastShot} onSection={jumpTo} onShot={slot => { setPlannedFor(slot); setShowShotDialog(true) }} /></div>

        <div className="mt-4 grid grid-cols-2 gap-2">
          <button type="button" className={PRIMARY} onClick={() => { setEditing(null); setPlannedFor(null); setShowShotDialog(true) }}>
            <Icon name="plus" size={16} /> ثبت تزریق
          </button>
          <Link to="/calories" state={{ openFoodEntry: true }} className={SECONDARY}>
            <Icon name="utensils" size={16} /> ثبت وعده
          </Link>
        </div>
      </section>



      {(activeSection === 'injections' || activeSection === 'meals') && <Glp1DailySupport overview={overview} onAddWater={addWater} />}

      <div id="glp1-section" className="mt-4 scroll-mt-24 space-y-3">
        {(activeSection === 'injections' || activeSection === 'trends') && (
          <Glp1WeightCard injections={overview.activeInjections} weights={S?.bodyweight} unit={S?.unit} date={date} />
        )}
        {(activeSection === 'injections' || activeTab === 'trends') && (
          <Glp1Trends key={activeTab} compact={activeSection === 'injections'} injections={injections} symptoms={symptoms} weights={S?.bodyweight} unit={S?.unit} date={date} />
        )}
        {activeTab !== 'trends' && <div className={PANEL}>
        {activeSection === 'injections' && (
          <>
            <h2 className="text-base font-extrabold">تاریخچه تزریق‌ها</h2>
            {injections.length === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-(--label-2)">برای دیدن تاریخچه و برآورد فاصله نوبت‌ها، اولین تزریق انجام‌شده را ثبت کنید.</p>
            ) : (
              <ul className="mt-2 divide-y divide-(--sep)">
                {[...injections].sort((a, b) => new Date(b.date) - new Date(a.date)).map(shot => (
                  <li key={shot.id} className="py-3">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                      <span className="text-sm font-bold">{GLP1_DRUGS[shot.drugId]?.brandFa.split(' / ')[0] || 'تزریق ثبت‌شده'} · {toPersianDigits(shot.doseMg)} میلی‌گرم</span>
                      <time dateTime={shot.date} className="text-xs text-(--label-2)">{formatDate(shot.date)}</time>
                    </div>
                    <p className="mt-1 text-xs text-(--label-2)">{INJECTION_SITES.find(site => site.id === shot.site)?.labelFa || shot.site}</p>
                    {shot.id && <button type="button" className={SECONDARY} onClick={() => { setEditing(shot); setPlannedFor(shot.plannedFor); setShowShotDialog(true) }}>ویرایش تزریق</button>}
                    {shot.note && <p className="mt-1 wrap-anywhere text-xs leading-relaxed text-(--label-2)">{shot.note}</p>}
                  </li>
                ))}
              </ul>
            )}

          </>
        )}

        {activeSection === 'meals' && (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-base font-extrabold">وعده‌های امروز</h2>
              <Link to="/calories" className={SECONDARY}>دفتر غذا <Icon name="chevronLeft" size={14} /></Link>
            </div>
            {loggedSlots.length > 0 && (
              <p className="mt-1 text-xs text-(--label-2)">{toPersianDigits(mealTotals.kcal)} کالری · {toPersianDigits(mealTotals.fiber)} گرم فیبر</p>
            )}
            {loggedSlots.length === 0 ? (
              <p className="mt-2 text-sm leading-relaxed text-(--label-2)">هنوز وعده‌ای در دفتر غذای امروز ثبت نشده.</p>
            ) : (
              <ul className="mt-2 divide-y divide-(--sep)">
                {loggedSlots.map(slot => (
                  <li key={slot.id} className="py-2">
                    <h3 className="text-sm font-bold">{slot.labelFa}</h3>
                    <ul className="mt-1 space-y-1">
                      {slot.items.map(item => (
                        <li key={item.id} className="flex flex-wrap justify-between gap-x-3 text-xs text-(--label-2)">
                          <span className="wrap-anywhere">{item.nameFa || item.name || 'غذای ثبت‌شده'}</span>
                          <span>{toPersianDigits(Number(item.protein) || 0)} گرم پروتئین</span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ul>
            )}
            {mealLogs.length > 0 && (
              <details className="mt-4 border-t border-(--sep) pt-3" open={!loggedSlots.length}>
                <summary className="cursor-pointer rounded-lg py-2 text-sm font-bold">تاریخچه دفتر قبلی همیار</summary>
                <ul className="mt-1 divide-y divide-(--sep)">
                  {mealLogs.map(meal => (
                    <li key={meal.id} className="space-y-1 py-3">
                      <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                        <span className="min-w-0 wrap-anywhere text-sm font-bold">{meal.description}</span>
                        <span className="text-xs text-(--label-2)">{meal.proteinEstimateGrams == null ? 'پروتئین ثبت نشده' : `${toPersianDigits(meal.proteinEstimateGrams)} گرم پروتئین`}</span>
                      </div>
                      <time dateTime={meal.date} className="text-xs text-(--label-2)">{formatDate(meal.date)}</time>
                      {meal.feedback && <p className="wrap-anywhere text-xs leading-relaxed text-(--label-2)">{meal.feedback}</p>}
                    </li>
                  ))}
                </ul>
              </details>
            )}
          </>
        )}

        {activeSection === 'meals' && (
          <>
            <h2 className="text-base font-extrabold">علائم امروز</h2>
            <p className="mt-1 text-xs leading-relaxed text-(--label-2)">شدت هر مورد را انتخاب کنید. تغییرات همان لحظه ثبت می‌شوند.</p>
            <label className="mt-3 flex items-center justify-between gap-2 text-sm font-bold">
              تاریخ ثبت حال
              <PersianDateField max={date} value={checkInDate} onChange={event => { if (event.target.value && event.target.value <= date) setCheckInDate(event.target.value) }} className={SECONDARY} />
            </label>
            {[['appetite', 'اشتها'], ['energy', 'انرژی']].map(([key, label]) => (
              <fieldset key={key} className="mt-3">
                <legend className="mb-1 text-sm font-bold">{label}</legend>
                <div className="grid grid-cols-3 gap-1">
                  {['کم', 'متوسط', 'زیاد'].map((level, index) => <button key={level} type="button" className={choice(recordedSymptoms?.[key] === index + 1)} aria-pressed={recordedSymptoms?.[key] === index + 1} onClick={() => saveSymptom(key, index + 1)}>{level}</button>)}
                </div>
              </fieldset>
            ))}
            <label className="mt-3 block text-sm font-bold">یادداشت اختیاری
              <input key={checkInDate} defaultValue={recordedSymptoms?.note || ''} maxLength={500} onBlur={event => { if (event.target.value.trim() !== (recordedSymptoms?.note || '')) saveSymptom('note', event.target.value) }} className={SECONDARY + ' mt-2 block w-full'} />
            </label>
            {SYMPTOMS.map(([key, label]) => (
              <fieldset key={key} className="mt-4 min-w-0">
                <legend className="mb-2 text-sm font-bold">{label}</legend>
                <div className="grid grid-cols-4 gap-1.5">
                  {SEVERITY.map((severity, value) => (
                    <button key={severity} type="button" aria-pressed={recordedSymptoms?.[key] === value}
                      className={choice(recordedSymptoms?.[key] === value)} onClick={() => saveSymptom(key, value)}>
                      {severity}
                    </button>
                  ))}
                </div>
              </fieldset>
            ))}
            <label className="mt-5 block border-t border-(--sep) pt-4 text-sm font-bold">
              <span className="flex flex-wrap justify-between gap-2">
                شدت هوس غذایی
                <span className="text-xs text-(--label-2)">{recordedSymptoms?.foodNoiseScore == null ? 'ثبت نشده' : `${toPersianDigits(recordedSymptoms.foodNoiseScore)} از ۱۰`}</span>
              </span>
              <select value={recordedSymptoms?.foodNoiseScore ?? ''} onChange={event => saveSymptom('foodNoiseScore', Number(event.target.value))}
                className="mt-2 block min-h-11 w-full rounded-xl border border-(--sep) bg-(--surface-2) px-3 text-sm text-(--label)">
                <option value="" disabled>انتخاب شدت از ۱ تا ۱۰</option>
                {Array.from({ length: 10 }, (_, index) => index + 1).map(value => <option key={value} value={value}>{toPersianDigits(value)}</option>)}
              </select>
            </label>
          </>
        )}

        {activeSection === 'injections' && (
          <details className="mt-4 border-t border-(--sep) pt-3" open={activeTab === 'settings'}>
            <summary className="cursor-pointer py-2 text-sm font-bold">تنظیم برنامه تزریق</summary>
            <form className="mt-3 space-y-2" onSubmit={event => {
              event.preventDefault()
              if (glp1SlotDate(scheduleStart)) saveProtocol({ scheduleStart, drugId: activeDrug.id, reminderEnabled: Boolean(S?.glp1?.protocol?.scheduleStart && S.glp1.protocol.reminderEnabled) })
            }}>
              <label className="block text-sm font-bold">تاریخ و ساعت اولین نوبت طبق برنامهٔ تجویزشده
                <PersianDateField withTime value={scheduleStart} onChange={event => setScheduleStart(event.target.value)} className={SECONDARY + ' mt-2 block w-full'} required />
              </label>
              <button type="submit" className={PRIMARY} disabled={!glp1SlotDate(scheduleStart)}>ذخیره برنامه</button>
              {S?.glp1?.protocol?.scheduleStart && <button type="button" className={SECONDARY + ' ms-2'} onClick={() => { setScheduleStart(''); saveProtocol({ scheduleStart: null, reminderEnabled: false }) }}>توقف برنامه</button>}
            </form>
            {S?.glp1?.protocol?.scheduleStart && (MOBILE ? (
              <label className="mt-3 flex min-h-11 items-center gap-2 text-sm font-bold">
                <input type="checkbox" checked={Boolean(S.glp1.protocol.reminderEnabled)} onChange={async event => {
                  const enabled = event.target.checked
                  if (enabled && !await ensureNotifyPermission()) {
                    toast?.('مجوز اعلان را در تنظیمات گوشی فعال کنید')
                    return
                  }
                  update(s => {
                    if (s.glp1?.protocol?.scheduleStart) s.glp1.protocol.reminderEnabled = enabled
                  })
                }} />
                یادآور نوبت روی این گوشی
              </label>
            ) : <p className="mt-2 text-xs text-(--label-2)">یادآور گوشی در نسخهٔ اندروید در دسترس است.</p>)}
            <p className="mt-1 text-xs leading-relaxed text-(--label-2)">دارو و دوز ثبت‌شده در برنامه تجویزی خودتان را وارد کنید.</p>
            <fieldset className="mt-4 min-w-0">
              <legend className="mb-2 text-sm font-bold">داروی مصرفی</legend>
              <div className="grid grid-cols-3 gap-1.5">
                {Object.values(GLP1_DRUGS).map(drug => (
                  <button key={drug.id} type="button" className={choice(activeDrug.id === drug.id)} aria-pressed={activeDrug.id === drug.id}
                    onClick={() => {
                      if (drug.id === activeDrug.id) return
                      saveProtocol({ drugId: drug.id, brandName: drug.brandName, currentDoseMg: null, scheduleStart: null, reminderEnabled: false })
                      setScheduleStart('')
                    }}>
                    {drug.brandFa.split(' / ')[0]}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="mt-4 min-w-0">
              <legend className="mb-2 text-sm font-bold">دوز ثبت‌شده</legend>
              <div className="flex flex-wrap gap-2">
                {activeDrug.dosesMg.map(value => (
                  <button key={value} type="button" className={choice(dose === value)} aria-pressed={dose === value}
                    onClick={() => saveProtocol({ currentDoseMg: value })}>{toPersianDigits(value)} میلی‌گرم</button>
                ))}
              </div>
            </fieldset>
          </details>
        )}
        </div>}
      </div>

      <Glp1SectionNav active={activeSection} onSelect={jumpTo} />

      <details className={`${PANEL} mt-4`}>
        <summary className="cursor-pointer rounded-lg text-sm font-bold focus-visible:outline-2 focus-visible:outline-blue-500">افزودنی‌های مرتبط با تغذیه</summary>
        <ul className="mt-2 divide-y divide-(--sep)">
          {RELATED_ADDONS.map(addon => (
            <li key={addon.id}>
              <Link to={`/addons/${addon.id}`} className="flex min-h-11 items-center gap-2 rounded-lg py-2 text-xs font-semibold hover:text-blue-700 focus-visible:outline-2 focus-visible:outline-blue-500 dark:hover:text-blue-300">
                <Icon name={addon.icon} size={16} className="shrink-0 text-(--label-2)" />
                <span className="flex-1">{addon.name}</span>
                <Icon name="chevronLeft" size={14} className="shrink-0 text-(--label-2)" />
              </Link>
            </li>
          ))}
        </ul>
      </details>

      {showShotDialog && (
        <Glp1LogShotModal isOpen onClose={() => { setShowShotDialog(false); setEditing(null); setPlannedFor(null) }} onSave={saveShot}
          shot={editing} plannedFor={plannedFor} injections={injections}
          lastSite={lastShot?.site} currentDoseMg={dose} drugId={activeDrug.id}
        />
      )}
    </div>
  )
}
