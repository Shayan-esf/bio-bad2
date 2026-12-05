import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import Glp1SectionNav from './Glp1SectionNav.jsx'
import Glp1Journey from './Glp1Journey.jsx'
import Glp1LogShotModal from './Glp1LogShotModal.jsx'
import Glp1TodayTab from './Glp1TodayTab.jsx'
import Glp1TrendsTab from './Glp1TrendsTab.jsx'
import Glp1SettingsTab from './Glp1SettingsTab.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { todayISO, toPersianDigits } from '@shared/lib/i18n/format.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { MEAL_SLOTS } from '../calories/calorie-data.js'
import { addGlp1Injection, archiveGlp1Course, logGlp1Symptoms } from '../../lib/glp1/glp1-store.js'
import { getGlp1Overview } from '../../lib/glp1/glp1-overview.js'
import { withElectrolyteToggled, withWaterLogged } from '../../lib/hydration/hydration-model.js'
import { addNutritionEntry, DEFAULT_NUTRITION_TARGETS } from '../../lib/nutrition/nutrition.js'

const ADDON_PATH = '/addons/glp1_companion'
const ACTION = 'inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-500'
const PRIMARY = `${ACTION} bg-blue-700 text-white hover:bg-blue-800`
const SECONDARY = `${ACTION} bg-(--surface-2) text-(--label) hover:bg-(--surface-3)`

const PHASE_TONE = {
  neutral: 'bg-blue-500/10 text-(--label-2)',
  blue: 'bg-blue-500/15 text-blue-700 dark:text-blue-300',
  purple: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300',
  emerald: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  amber: 'bg-blue-500/15 text-blue-800 dark:text-blue-200',
}

const resolveInitialTab = section => {
  if (section === 'settings') return 'settings'
  if (section === 'trends') return 'trends'
  return 'today'
}

export default function Glp1DetailView() {
  const { state } = useLocation()
  const fromToday = state?.from === 'today'
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const [viewTab, setViewTab] = useState(() => resolveInitialTab(state?.section))
  const [showShotDialog, setShowShotDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [plannedFor, setPlannedFor] = useState(null)
  const [editing, setEditing] = useState(null)
  const share = useShareCard()

  const date = todayISO()
  const [checkInDate, setCheckInDate] = useState(date)

  const jumpTo = section => {
    const targetTab = resolveInitialTab(section)
    setViewTab(targetTab)
    if (section === 'symptoms') {
      setTimeout(() => document.getElementById('glp1-checkin')?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' }), 0)
    } else {
      document.getElementById('glp1-section')?.scrollIntoView?.({ block: 'nearest' })
    }
  }

  const { injections = [], mealLogs = [], symptoms = [] } = S?.glp1 || {}
  const recordedSymptoms = symptoms.find(entry => entry.date === checkInDate)
  const overview = getGlp1Overview(S, date)
  const { activeDrug, dose, lastShot, phaseInfo, scheduleLabel, courseProgress, dayMeals } = overview

  const loggedSlots = Object.values(MEAL_SLOTS).flatMap(slot => {
    const items = (dayMeals[slot.id] || []).filter(item => item.consumed !== false)
    return items.length ? [{ ...slot, items }] : []
  })

  const saveShot = shot => {
    update(s => { s.glp1 = addGlp1Injection(s.glp1, shot) })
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

  const addProtein = (grams, title) => {
    update(s => {
      s.nutrition = addNutritionEntry(s.nutrition, date, {
        title: title || `پروتئین (${toPersianDigits(grams)} گرم)`,
        type: 'protein',
        amount: grams,
        unit: 'گرم',
        proteinGrams: grams,
        creatineGrams: 0,
      })
    })
    toast?.(`${toPersianDigits(grams)} گرم پروتئین در تغذیه امروز ثبت شد`)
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
    toast?.('تنظیمات دوره ذخیره شد')
  }

  const toggleReminder = enabled => {
    update(s => {
      if (s.glp1?.protocol?.scheduleStart) s.glp1.protocol.reminderEnabled = enabled
    })
    toast?.(enabled ? 'یادآور تزریق فعال شد' : 'یادآور تزریق خاموش شد')
  }

  const saveHydrationGoal = targetMl => {
    if (!Number.isFinite(targetMl) || targetMl < 1000) return
    update(s => {
      s.hydrationGoalMode = 'manual'
      s.hydrationGoal = Math.round(targetMl)
      if (s.hydration?.[date]) s.hydration[date].target = Math.round(targetMl)
    })
    toast?.('هدف آب روزانه در کل اپ به‌روزرسانی شد')
  }

  const resetHydrationGoal = () => {
    update(s => {
      s.hydrationGoalMode = 'smart'
      delete s.hydrationGoal
      if (s.hydration?.[date]) delete s.hydration[date].target
    })
    toast?.('محاسبه هوشمند آب فعال شد')
  }

  const saveProteinGoal = grams => {
    if (!Number.isFinite(grams) || grams < 40) return
    update(s => {
      const prev = s.nutrition || {}
      s.nutrition = {
        ...prev,
        targets: {
          ...DEFAULT_NUTRITION_TARGETS,
          ...(prev.targets || {}),
          mode: 'manual',
          manualProtein: Math.round(grams),
          configured: true,
        },
      }
    })
    toast?.('هدف پروتئین روزانه در کل اپ به‌روزرسانی شد')
  }

  const toggleElectrolyte = () => {
    const wasLogged = (overview.hydration.electrolytes || []).includes('electrolytes')
    update(s => {
      const next = withElectrolyteToggled(s, date, 'electrolytes')
      s.hydration = next.hydration
    })
    toast?.(wasLogged ? 'الکترولیت امروز برداشته شد' : 'الکترولیت امروز در آب‌رسانی ثبت شد')
  }

  const saveWeightTargets = (startWeightKg, targetWeightKg) => {
    update(s => {
      s.glp1 = {
        ...s.glp1,
        protocol: {
          ...s.glp1?.protocol,
          startWeightKg: startWeightKg || null,
          targetWeightKg: targetWeightKg || null,
        },
      }
      if (targetWeightKg) {
        s.goals = { ...(s.goals || {}), targetWeight: targetWeightKg }
      }
    })
    toast?.('وزن شروع و هدف دوره ذخیره شد')
  }

  const archiveCourse = () => {
    update(s => {
      s.glp1 = archiveGlp1Course(s.glp1, {
        displayDrugName: courseProgress.displayDrugName,
        courseTitle: courseProgress.courseTitle,
      })
    })
    toast?.('دوره قبلی آرشیو شد و پرونده دوره جدید آماده است')
  }

  const drugLabel = courseProgress.displayDrugName
  const protocolLine = [
    courseProgress.courseTitle || null,
    activeDrug.type === 'weekly' ? 'پروتکل هفتگی' : 'پروتکل روزانه',
    courseProgress.remainingShots != null
      ? (courseProgress.remainingShots === 0
          ? 'دوره تکمیل شد'
          : `${toPersianDigits(courseProgress.remainingShots)} نوبت (${toPersianDigits(courseProgress.remainingWeeks)} هفته) مانده`)
      : null,
  ].filter(Boolean).join(' • ')

  const buildGlp1ShareCard = () => {
    const waterTotal = Math.round(overview.hydration?.total || 0)
    const waterTarget = Math.round(overview.hydration?.target || 2500)
    const proteinVal = Math.round(overview.todayProtein || 0)
    const proteinGoal = overview.proteinTarget ? Math.round(overview.proteinTarget) : null

    return {
      category: 'همیار بیومتابولیک GLP-1',
      title: dose ? `${drugLabel} · ${toPersianDigits(dose)} میلی‌گرم` : drugLabel,
      subtitle: protocolLine || scheduleLabel,
      hero: courseProgress.pct != null
        ? {
            label: 'پیشرفت دوره',
            value: `${toPersianDigits(courseProgress.pct)}٪`,
            unit: '',
            caption: `${toPersianDigits(courseProgress.completedShots)} از ${toPersianDigits(courseProgress.plannedShots)} نوبت ثبت‌شده`,
            trend: 'up',
          }
        : {
            label: 'نوبت‌های ثبت‌شده',
            value: toPersianDigits(courseProgress.completedShots),
            unit: 'تزریق',
            caption: phaseInfo.labelFa,
            trend: courseProgress.completedShots > 0 ? 'up' : 'flat',
          },
      metrics: [
        {
          label: 'وضعیت فعلی',
          value: phaseInfo.labelFa,
          sub: scheduleLabel,
          tone: 'info',
        },
        {
          label: 'پروتئین امروز',
          value: `${toPersianDigits(proteinVal)}g`,
          sub: proteinGoal ? `هدف ${toPersianDigits(proteinGoal)}g` : 'ثبت‌شده',
          tone: proteinGoal && proteinVal >= proteinGoal * 0.8 ? 'success' : 'accent',
        },
        {
          label: 'آب امروز',
          value: `${toPersianDigits(waterTotal)}`,
          sub: `از ${toPersianDigits(waterTarget)} ml`,
          tone: waterTotal >= waterTarget * 0.8 ? 'success' : 'info',
        },
      ],
      quote: 'تداوم در پروتئین کافی، آبرسانی و ثبت منظم تزریق، بهترین نتیجه را در دوره GLP-1 می‌سازد.',
      hashtags: ['#GLP1', '#همیار_بیومتابولیک', '#بیوپاد'],
    }
  }

  return (
    <div className="narrow glp1-view pb-24 text-(--label)" dir="rtl">
      <PageHeader
        title="همیار بیومتابولیک GLP-1"
        subtitle="زمان‌بندی تزریق، تغذیه و روند دوره"
        icon="cross"
        iconColor="blue"
        iconSize="lg"
        backTo={fromToday ? '/home' : ADDON_PATH}
        infoTitle="راهنمای همیار بیومتابولیک"
        onInfo={() => setShowInfoDialog(true)}
        shareTitle="اشتراک‌گذاری گزارش دوره GLP-1"
        onShare={() => share.open(buildGlp1ShareCard())}
      />

      {/* Hero Card — expanded on Today, compact on Trends & Settings */}
      <section className="card blue mb-4 p-4" data-tone="blue">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="cross" tone="blue" size="md" />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5">
              <h2 className="m-0 truncate text-base font-black text-(--label)">
                {drugLabel}{dose ? ` · ${toPersianDigits(dose)} میلی‌گرم` : ''}
              </h2>
              <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-bold ${PHASE_TONE[phaseInfo.tone] || PHASE_TONE.neutral}`}>
                {phaseInfo.labelFa}
              </span>
            </div>
            <p className="m-0 mt-1 truncate text-[11px] text-(--label-2)">{protocolLine}</p>
          </div>
        </div>

        {viewTab !== 'today' ? (
          <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-blue-500/[0.07] px-3 py-2 text-xs text-(--label-2)">
            <span className="truncate">{scheduleLabel}</span>
            <strong className="shrink-0 font-black tabular-nums text-blue-700 dark:text-blue-300">
              {courseProgress.remainingShots != null
                ? `${toPersianDigits(courseProgress.remainingShots)} نوبت مانده`
                : `${toPersianDigits(courseProgress.completedShots)} تزریق`}
            </strong>
          </div>
        ) : (
          <>
            <div className="mt-4">
              <Glp1Journey
                glp1={S?.glp1}
                lastShot={lastShot}
                onSection={jumpTo}
                onShot={slot => { setPlannedFor(slot); setShowShotDialog(true) }}
              />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 border-t border-black/5 pt-3 dark:border-white/10">
              <button
                type="button"
                className={PRIMARY}
                onClick={() => { setEditing(null); setPlannedFor(null); setShowShotDialog(true) }}
              >
                <Icon name="plus" size={16} /> ثبت تزریق
              </button>
              <Link to="/calories" state={{ openFoodEntry: true }} className={SECONDARY}>
                <Icon name="utensils" size={16} /> ثبت وعده
              </Link>
            </div>
          </>
        )}
      </section>

      {/* 3-Tab Segmented Navigation */}
      <Glp1SectionNav active={viewTab} onSelect={setViewTab} />

      <div id="glp1-section" className="scroll-mt-24">
        {viewTab === 'today' && (
          <Glp1TodayTab
            overview={overview}
            date={date}
            checkInDate={checkInDate}
            setCheckInDate={setCheckInDate}
            recordedSymptoms={recordedSymptoms}
            loggedSlots={loggedSlots}
            mealLogs={mealLogs}
            symptomsCount={symptoms.length}
            onAddWater={addWater}
            onAddProtein={addProtein}
            onToggleElectrolyte={toggleElectrolyte}
            onSaveSymptom={saveSymptom}
            onQuickShot={() => { setEditing(null); setPlannedFor(null); setShowShotDialog(true) }}
            onOpenTrends={() => setViewTab('trends')}
            onOpenSettings={() => setViewTab('settings')}
          />
        )}

        {viewTab === 'trends' && (
          <Glp1TrendsTab
            overview={overview}
            injections={injections}
            symptoms={symptoms}
            weights={S?.bodyweight}
            unit={S?.unit}
            date={date}
            onAddShot={() => { setEditing(null); setPlannedFor(null); setShowShotDialog(true) }}
            onEditShot={shot => { setEditing(shot); setPlannedFor(shot.plannedFor); setShowShotDialog(true) }}
            onCopyToast={msg => toast?.(msg)}
          />
        )}

        {viewTab === 'settings' && (
          <Glp1SettingsTab
            S={S}
            overview={overview}
            saveProtocol={saveProtocol}
            onSaveHydrationGoal={saveHydrationGoal}
            onResetHydrationGoal={resetHydrationGoal}
            onSaveProteinGoal={saveProteinGoal}
            onSaveWeightTargets={saveWeightTargets}
            onToggleReminder={toggleReminder}
            onArchiveCourse={archiveCourse}
            toast={toast}
          />
        )}
      </div>

      {showShotDialog && (
        <Glp1LogShotModal
          isOpen
          onClose={() => { setShowShotDialog(false); setEditing(null); setPlannedFor(null) }}
          onSave={saveShot}
          shot={editing}
          plannedFor={plannedFor}
          injections={injections}
          lastSite={lastShot?.site}
          currentDoseMg={dose}
          drugId={activeDrug.id}
          drugName={S?.glp1?.protocol?.customDrugName?.trim() || undefined}
        />
      )}

      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa
        icon="cross"
        tone="blue"
        category="زمان‌بندی تزریق، تغذیه و پایش دوره"
        title="راهنمای همیار بیومتابولیک GLP-1"
        bannerText="در دورهٔ مصرف GLP-1، نظم در ثبت تزریق‌ها، دریافت پروتئین کافی و آبرسانی منظم کمک می‌کند کاهش وزن با حفظ عضله و کمترین عوارض گوارشی پیش برود."
        pillars={[
          {
            tone: 'blue',
            icon: 'cross',
            tag: 'ثبت و یادآور',
            title: 'ثبت تزریق و چرخش محل تزریق',
            desc: 'هر نوبت تزریق را همراه با دوز و محل تزریق ثبت کنید تا نوبت بعدی به‌طور خودکار برآورد شود و محل تزریق هر بار تغییر کند.',
          },
          {
            tone: 'emerald',
            icon: 'drop',
            tag: 'تغذیه و ایمنی',
            title: 'پروتئین کافی و آب روزانه',
            desc: 'کاهش اشتها می‌تواند باعث کمبود پروتئین و آب شود. مقدارهای امروز مستقیماً از دفتر آب، کالری‌شمار و تغذیه خوانده می‌شوند.',
          },
          {
            tone: 'purple',
            icon: 'chart',
            tag: 'پایش روند',
            title: 'ثبت حال روزانه و روند وزن',
            desc: 'علائم گوارشی و سطح انرژی را ثبت کنید تا الگوی بدنتان بعد از هر تزریق مشخص شود. تغییر وزن از اولین وزنِ پس از شروع دوره محاسبه می‌شود.',
          },
        ]}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
