import CardIcon from '@shared/ui/CardIcon.jsx'
import { lazy, Suspense, useState, useMemo } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  calcDailyProteinTarget,
  addNutritionEntry,
  DEFAULT_NUTRITION_PRESETS,
  getNutritionDayLog,
  removeNutritionEntry,
  updateNutritionEntry,
  toggleVitaminLog,
  toggleMedicalSupplementLog,
  toggleActiveMedicalSupplement,
  VITAMIN_CATALOG,
  MEDICAL_SUPPLEMENTS_CATALOG,
} from '@domains/nutrition/lib/nutrition/nutrition.js'
import { SUPPLEMENT_CATALOG } from '@domains/nutrition/lib/supplements/supplement-catalog.js'
import {
  NutritionHeroGauge,
  NutritionLogsTimeline,
  NutritionAnalyticsSection,
  NutritionSettingsSection,
} from '@domains/today/features/nutrition/index.js'
import AchievementBadgesCard from '@domains/badges/components/AchievementBadgesCard.jsx'
import { evaluateNutritionBadges } from '@domains/badges/lib/badges-model.js'
import DateStrip from '@shared/ui/DateStrip.jsx'
import {
  NutritionShareDialog,
  NutritionInfoDialog,
} from '@domains/nutrition/index.js'
import { NutritionVitaminChecklist } from '@domains/today/features/nutrition/components/NutritionHeroGauge.jsx'
import { useMedicalSupplementsModel } from '@domains/today/features/nutrition/components/useMedicalSupplementsModel.jsx'
import NutritionBlogCard from './nutrition/NutritionBlogCard.jsx'
import NutritionQuickAdd from './nutrition/NutritionQuickAdd.jsx'
import './nutrition/nutrition-detail.css'

const MedicationSection = lazy(() => import('./nutrition/MedicationSection.jsx'))
const MedicationDailyLog = lazy(() => import('./nutrition/MedicationDailyLog.jsx'))
const QUICK_ADD_IDS = ['whey', 'eggs', 'chicken', 'yogurt_greek', 'creatine']
const greekYogurt = FOOD_DATABASE.find(food => food.id === 'yogurt_greek')

export default function NutritionView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const today = todayISO()
  const [chosenIso, setChosenIso] = useState(today)
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const activeTab = ['settings', 'analytics'].includes(tabParam) ? tabParam : 'log'
  const showMedications = searchParams.get('section') === 'medications' || tabParam === 'medications'
  const jumpToDailyMedications = activeTab === 'log' && showMedications
  const selectedIso = jumpToDailyMedications ? today : chosenIso
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  const handleTabChange = tab => {
    setSearchParams(previous => {
      const next = new URLSearchParams(previous)
      next.delete('section')
      next.delete('kind')
      if (tab === 'log') next.delete('tab')
      else next.set('tab', tab)
      return next
    }, { replace: true })
  }

  const selectDate = date => {
    setChosenIso(date)
    if (jumpToDailyMedications) handleTabChange('log')
  }

  const targets = S?.nutrition?.targets || {}
  const targetProtein = useMemo(() => calcDailyProteinTarget(S), [S])
  const targetCreatine = targets.creatineTarget || 5
  const activeVitamins = targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin']
  const activeMedicalSupplements = targets.activeMedicalSupplements || []
  const savedPresets = S?.nutrition?.presets || DEFAULT_NUTRITION_PRESETS
  const defaultQuickAddPresets = QUICK_ADD_IDS.map(id => savedPresets.find(preset => preset.id === id)
    ?? DEFAULT_NUTRITION_PRESETS.find(preset => preset.id === id)
    ?? {
      id: greekYogurt.id,
      foodId: greekYogurt.id,
      title: isFa ? 'ماست یونانی (۱۰۰ گرم)' : 'Greek yogurt (100 g)',
      type: 'protein',
      amount: 100,
      unit: isFa ? 'گرم' : 'g',
      proteinGrams: greekYogurt.proteinPer100g,
      icon: 'cup',
      tone: 'mint',
    })
  const quickAddPresets = [
    ...savedPresets.filter(preset => !QUICK_ADD_IDS.includes(preset.id) && !DEFAULT_NUTRITION_PRESETS.some(item => item.id === preset.id)),
    ...defaultQuickAddPresets,
  ]

  const dayLog = useMemo(() => {
    return getNutritionDayLog(S, selectedIso)
  }, [S?.nutrition?.logs, selectedIso])

  // Resolve ticked supplement IDs (dayLog.medicalSupplements) into display rows for the timeline
  const takenSupplements = useMemo(() => {
    const customSupplements = S?.nutrition?.targets?.customSupplements || []
    return (dayLog.medicalSupplements || [])
      .map(id => {
        const inCatalog = SUPPLEMENT_CATALOG.find(c => c.id === id)
        if (inCatalog) {
          return { id, title: inCatalog.name, dose: inCatalog.defaultDosage, timing: inCatalog.defaultTiming }
        }
        const inMedical = MEDICAL_SUPPLEMENTS_CATALOG.find(m => m.id === id)
        if (inMedical) {
          return { id, title: inMedical.title, dose: inMedical.dose, timing: inMedical.timing }
        }
        const inCustom = customSupplements.find(c => c.id === id)
        if (inCustom) {
          return { id, title: inCustom.name, dose: inCustom.dosage, timing: inCustom.timing }
        }
        return { id, title: id, dose: '', timing: '' }
      })
  }, [dayLog.medicalSupplements, S?.nutrition?.targets?.customSupplements])

  // Resolve ticked vitamin IDs (dayLog.vitamins) into display rows for the timeline
  const takenVitamins = useMemo(() => {
    return (dayLog.vitamins || [])
      .map(id => {
        const found = VITAMIN_CATALOG.find(v => v.id === id)
        return found ? { id, title: found.title, dose: found.dose } : { id, title: id, dose: '' }
      })
  }, [dayLog.vitamins])

  const nutritionBadgeScopes = useMemo(
    () => evaluateNutritionBadges(S, selectedIso),
    [S, selectedIso]
  )

  // Handlers
  const handleQuickAdd = entry => {
    update(s => {
      s.nutrition = addNutritionEntry(s.nutrition, selectedIso, entry)
    })
    toast(isFa ? 'مصرف ثبت شد' : 'Intake logged')
  }

  const handleToggleVitamin = vId => {
    update(s => {
      s.nutrition = toggleVitaminLog(s.nutrition, selectedIso, vId)
    })
  }

  const handleToggleDayMedicalSupplement = mId => {
    update(s => {
      s.nutrition = toggleMedicalSupplementLog(s.nutrition, selectedIso, mId)
    })
  }

  const handleToggleActiveMedicalSupplement = mId => {
    const isAdding = !(targets.activeMedicalSupplements || []).includes(mId)
    update(s => {
      s.nutrition = toggleActiveMedicalSupplement(s.nutrition, mId)
    })
    toast(isFa ? (isAdding ? 'مکمل دارویی به روتین اضافه شد' : 'مکمل از روتین حذف شد') : 'Routine updated')
  }

  const { activeItems: legacySupplements } = useMedicalSupplementsModel({
    activeMedicalSupplements,
    dayLog,
    onToggleActiveMedicalSupplement: handleToggleActiveMedicalSupplement,
    onToggleDayMedicalSupplement: handleToggleDayMedicalSupplement,
  })

  const handleDeleteEntry = entryId => {
    update(s => {
      s.nutrition = removeNutritionEntry(s.nutrition, selectedIso, entryId)
    })
    toast(isFa ? 'مورد حذف شد' : 'Item deleted')
  }

  const handleUpdateFoodEntry = (entryId, changes) => {
    update(s => {
      s.nutrition = updateNutritionEntry(s.nutrition, selectedIso, entryId, changes)
    })
    toast(isFa ? 'مقدار مصرف به‌روز شد' : 'Intake updated')
  }

  const handleUpdateTargets = newTargets => {
    update(s => {
      if (!s.nutrition) s.nutrition = {}
      s.nutrition.targets = {
        ...(s.nutrition.targets || {}),
        ...newTargets,
      }
    })
    toast(isFa ? 'اهداف تغذیه به‌روزرسانی شد' : 'Targets updated')
  }

  const handleUpdatePresets = updatePresets => {
    update(s => {
      if (!s.nutrition) s.nutrition = {}
      s.nutrition.presets = updatePresets(s.nutrition.presets || DEFAULT_NUTRITION_PRESETS)
    })
  }

  return (
    <div className="nutrition-detail narrow pb-28">
      {/* 1. Universal Centralized Page Header */}
      <PageHeader
        title={isFa ? 'تغذیه و مکمل‌های ورزشی' : 'Nutrition & Supplements'}
        icon="pill"
        subtitle={isFa ? 'ثبت مصرف و پیگیری هدف‌ها' : 'Log intake and track targets'}
        iconColor="blue"
        iconSize="md"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری خلاصه تغذیه' : 'Share nutrition summary'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی پروتئین و مکمل‌ها' : 'Nutrition & supplements guide'}
      />

      <div className="mb-4">
        <DateStrip
          selectedIso={selectedIso}
          onSelectIso={selectDate}
          S={S}
          showBiofeedback={false}
          tone="blue"
          icon="pill"
          title={isFa ? 'تقویم تغذیه و پروتئین' : 'Nutrition Calendar'}
        />
      </div>

      <nav aria-label={isFa ? 'بخش‌های تغذیه' : 'Nutrition sections'} className="mb-4 grid grid-cols-3 gap-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-1">
        {[
          ['log', 'ثبت روزانه', 'Daily log'],
          ['analytics', 'روندها', 'Trends'],
          ['settings', 'تنظیمات', 'Settings'],
        ].map(([tab, fa, en]) => (
          <button
            key={tab}
            type="button"
            aria-current={activeTab === tab ? 'page' : undefined}
            onClick={() => handleTabChange(tab)}
            className={`min-h-11 rounded-xl px-1 text-xs font-bold transition-colors ${activeTab === tab
              ? 'bg-[var(--surface)] text-blue-700 shadow-xs dark:text-blue-300'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'}`}
          >
            {isFa ? fa : en}
          </button>
        ))}
      </nav>

      {/* Tab 1: Today Log */}
      {activeTab === 'log' && (
        <>
          <NutritionHeroGauge
            targetProtein={targetProtein}
            targetCreatine={targetCreatine}
            dayLog={dayLog}
          />

          <NutritionQuickAdd key={selectedIso} isFa={isFa} presets={quickAddPresets} onAdd={handleQuickAdd} />

          <Suspense fallback={null}>
            <MedicationDailyLog date={selectedIso} today={today} isFa={isFa} jump={jumpToDailyMedications}
              renderSupplements={rows => (
                <NutritionVitaminChecklist
                  activeVitamins={activeVitamins}
                  vitaminsTaken={dayLog.vitamins || []}
                  onToggleVitamin={handleToggleVitamin}
                  onOpenSettings={() => handleTabChange('settings')}
                  onAddSupplement={() => nav('/nutrition?tab=settings&section=medications&kind=supplement')}
                  legacySupplements={legacySupplements}
                  supplementsTaken={dayLog.medicalSupplements || []}
                  onToggleSupplement={handleToggleDayMedicalSupplement}
                  isFuture={selectedIso > today}
                >
                  {rows}
                </NutritionVitaminChecklist>
              )} />
          </Suspense>

          <NutritionLogsTimeline
            entries={dayLog.entries}
            takenSupplements={takenSupplements}
            takenVitamins={takenVitamins}
            onDeleteEntry={handleDeleteEntry}
            onUntickSupplement={handleToggleDayMedicalSupplement}
            onUntickVitamin={handleToggleVitamin}
          />

          <section className="card mb-4 rounded-2xl p-4">
            <div className="mb-3 flex items-center gap-2">
              <CardIcon name="utensils" tone="blue" size="md" />
              <div>
                <h2 className="m-0 text-sm font-extrabold">{isFa ? 'ابزارهای تغذیه' : 'Nutrition tools'}</h2>
                <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">{isFa ? 'ثبت آب، کالری و مدیریت برنامه غذایی' : 'Log water and calories or manage your meal plan'}</p>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {[
                ['/calories', 'کالری‌شمار', 'Calorie tracker'],
                ['/hydration', 'ثبت آب', 'Water log'],
                ['/diet-plan', 'برنامه غذایی', 'Meal plan'],
                ['/temptations', 'مدیریت وسوسه', 'Craving tracker'],
              ].map(([path, fa, en]) => (
                <Link
                  key={path}
                  to={path}
                  className="flex min-h-11 items-center justify-between gap-1 rounded-xl bg-[var(--surface-2)] px-2.5 text-xs font-bold text-[var(--label)] no-underline hover:bg-blue-500/10"
                >
                  {isFa ? fa : en}
                  <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} size={14} className="shrink-0 text-[var(--label-2)]" />
                </Link>
              ))}
            </div>
          </section>

          <NutritionBlogCard />
        </>
      )}

      {/* Tab 2: Analytics & Trends */}
      {activeTab === 'analytics' && (
        <>
          <NutritionAnalyticsSection
            nutritionState={S?.nutrition}
            targetProtein={targetProtein}
            targetCreatine={targetCreatine}
            currentIso={selectedIso}
          />
          {nutritionBadgeScopes.length > 0 && (
            <div className="mt-4">
              <AchievementBadgesCard
                title={isFa ? 'نشان‌های تغذیه و مکمل‌ها' : 'Nutrition & Supplement Badges'}
                subtitle={isFa ? 'دستاوردهای ثبت مصرف و پایبندی' : 'Intake and adherence achievements'}
                scopes={nutritionBadgeScopes}
                accent="#2563EB"
                unitLabel={isFa ? 'نشان' : 'Badge'}
              />
            </div>
          )}
        </>
      )}

      {/* Tab 3: Settings & Presets */}
      {activeTab === 'settings' && (
        <>
          <Suspense fallback={null}>
            <MedicationSection isFa={isFa} jump={showMedications}
              initialKind={searchParams.get('kind') === 'supplement' ? 'supplement' : 'medication'} />
          </Suspense>
          <NutritionSettingsSection S={S} onUpdateTargets={handleUpdateTargets} onUpdatePresets={handleUpdatePresets} onAddFoodToIntake={handleQuickAdd} todayEntries={dayLog.entries} onUpdateFoodEntry={handleUpdateFoodEntry} onDeleteFoodEntry={handleDeleteEntry} />
        </>
      )}

      {/* Share Dialog */}
      <NutritionShareDialog
        isOpen={showShareDialog}
        onClose={() => setShowShareDialog(false)}
        totalProtein={dayLog.protein}
        targetProtein={targetProtein || 160}
        creatineTotal={dayLog.creatine}
        targetCreatine={targetCreatine || 5}
        vitaminsCount={dayLog.vitamins?.length || 0}
        onCopySuccess={msg => toast?.(msg)}
      />

      {/* Info Dialog */}
      <NutritionInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />
    </div>
  )
}
