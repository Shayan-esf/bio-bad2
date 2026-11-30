import { useState, useMemo, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { FOOD_DATABASE } from '@shared/lib/nutrition/calorie-dataset.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import {
  calcDailyProteinTarget,
  addNutritionEntry,
  DEFAULT_NUTRITION_PRESETS,
  getNutritionDayLog,
  removeNutritionEntry,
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
  NutritionMedicalSupplementsSection,
  NutritionAnalyticsSection,
  NutritionSettingsSection,
} from '@domains/today/features/nutrition/index.js'
import AchievementBadgesCard from '@domains/badges/components/AchievementBadgesCard.jsx'
import { evaluateNutritionBadges } from '@domains/badges/lib/badges-model.js'
import DateStrip from '@shared/ui/DateStrip.jsx'
import {
  NutritionShareDialog,
  NutritionInfoDialog,
  getTodayTemptationLogs,
  calcTodayScore,
} from '@domains/nutrition/index.js'
import NutritionBlogCard from './nutrition/NutritionBlogCard.jsx'
import NutritionQuickAdd from './nutrition/NutritionQuickAdd.jsx'

const QUICK_ADD_IDS = ['whey', 'eggs', 'chicken', 'yogurt_greek']
const greekYogurt = FOOD_DATABASE.find(food => food.id === 'yogurt_greek')

export default function NutritionView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const today = todayISO()
  const [selectedIso, setSelectedIso] = useState(today)
  const [searchParams, setSearchParams] = useSearchParams()
  const tabParam = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(
    tabParam === 'settings' || tabParam === 'analytics' ? tabParam : 'log'
  )
  const [showShareDialog, setShowShareDialog] = useState(false)
  const [showInfoDialog, setShowInfoDialog] = useState(false)

  useEffect(() => {
    const tab = searchParams.get('tab')
    if (tab && (tab === 'settings' || tab === 'analytics' || tab === 'log')) {
      setActiveTab(tab)
    }
  }, [searchParams])

  const handleTabChange = newTab => {
    setActiveTab(newTab)
    setSearchParams(newTab === 'log' ? {} : { tab: newTab }, { replace: true })
  }

  const targets = S?.nutrition?.targets || {}
  const targetProtein = useMemo(() => calcDailyProteinTarget(S), [S])
  const targetCreatine = targets.creatineTarget || 5
  const activeVitamins = targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin']
  const activeMedicalSupplements = targets.activeMedicalSupplements || []
  const quickAddPresets = QUICK_ADD_IDS.map(id => S?.nutrition?.presets?.find(preset => preset.id === id)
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

  const todayTemptationScore = useMemo(() => {
    const todayLogs = getTodayTemptationLogs(S?.temptations?.logs, today)
    return calcTodayScore(todayLogs)
  }, [S?.temptations?.logs, today])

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

  const handleDeleteEntry = entryId => {
    update(s => {
      s.nutrition = removeNutritionEntry(s.nutrition, selectedIso, entryId)
    })
    toast(isFa ? 'مورد حذف شد' : 'Item deleted')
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

  const handleUpdatePresets = newPresets => {
    update(s => {
      if (!s.nutrition) s.nutrition = {}
      s.nutrition.presets = newPresets
    })
    toast(isFa ? 'فهرست منابع به‌روز شد' : 'Presets updated')
  }

  return (
    <div className="narrow pb-28">
      {/* 1. Universal Centralized Page Header */}
      <PageHeader
        title={isFa ? 'تغذیه و مکمل‌های ورزشی' : 'Nutrition & Supplements'}
        subtitle={
          isFa
            ? 'رهگیری هوشمند پروتئین، کراتین و ویتامین‌های ضروری'
            : 'Track protein, creatine and essential vitamins'
        }
        icon="flame"
        iconColor="amber"
        iconSize="lg"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
        onShare={() => setShowShareDialog(true)}
        shareTitle={isFa ? 'اشتراک‌گذاری خلاصه تغذیه' : 'Share nutrition summary'}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={isFa ? 'راهنمای علمی پروتئین و مکمل‌ها' : 'Nutrition & supplements guide'}
      />

      {/* 2. Top Segmented Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 mb-5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
        <button
          type="button"
          onClick={() => handleTabChange('log')}
          className={`py-2 px-3 rounded-xl text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'log'
              ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="clipboard" style={{ fontSize: 13 }} />
          <span>{isFa ? 'ثبت و امروز' : 'Today Log'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('analytics')}
          className={`py-2 px-3 rounded-xl text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'analytics'
              ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="chart" style={{ fontSize: 13 }} />
          <span>{isFa ? 'روندها و آمار' : 'Analytics'}</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange('settings')}
          className={`py-2 px-3 rounded-xl text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'settings'
              ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="gear" style={{ fontSize: 13 }} />
          <span>{isFa ? 'اهداف' : 'Settings'}</span>
        </button>
      </div>

      {/* Tab 1: Today Log */}
      {activeTab === 'log' && (
        <>
          {/* Date Selector Week Strip */}
          <div className="mb-4">
            <DateStrip
              selectedIso={selectedIso}
              onSelectIso={setSelectedIso}
              S={S}
              tone="amber"
              icon="apple"
              title={isFa ? 'تقویم تغذیه و پروتئین' : 'Nutrition Calendar'}
            />
          </div>

          <NutritionQuickAdd key={selectedIso} isFa={isFa} presets={quickAddPresets} onAdd={handleQuickAdd} />

          <NutritionHeroGauge
            targetProtein={targetProtein}
            targetCreatine={targetCreatine}
            activeVitamins={activeVitamins}
            dayLog={dayLog}
            onToggleVitamin={handleToggleVitamin}
          />

          <NutritionMedicalSupplementsSection
            activeMedicalSupplements={activeMedicalSupplements}
            dayLog={dayLog}
            onToggleDayMedicalSupplement={handleToggleDayMedicalSupplement}
            onToggleActiveMedicalSupplement={handleToggleActiveMedicalSupplement}
          />

          {nutritionBadgeScopes.length > 0 && (
            <div className="mb-4">
              <AchievementBadgesCard
                title={isFa ? 'نشان‌های تغذیه و مکمل‌ها' : 'Nutrition & Supplement Badges'}
                scopes={nutritionBadgeScopes}
                accent="#10B981"
                unitLabel={isFa ? 'نشان' : 'Badge'}
              />
            </div>
          )}

          <NutritionLogsTimeline
            entries={dayLog.entries}
            takenSupplements={takenSupplements}
            takenVitamins={takenVitamins}
            onDeleteEntry={handleDeleteEntry}
            onUntickSupplement={handleToggleDayMedicalSupplement}
            onUntickVitamin={handleToggleVitamin}
          />

          {/* Quick Access Card: Temptations Resistance Tracker */}
          <div
            onClick={() => nav('/temptations')}
            className="mb-4 flex cursor-pointer items-center justify-between rounded-2xl border border-teal-500/20 bg-teal-50/50 p-4 transition-all duration-150 hover:bg-teal-50 active:scale-[0.99] dark:border-teal-500/20 dark:bg-teal-950/20 dark:hover:bg-teal-950/30"
          >
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-white shadow-xs">
                <Icon name="shieldCheck" size={20} />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-800 dark:text-slate-100">
                  خوشمزه‌های وسوسه‌انگیز
                </h3>
                <p className="text-xs font-semibold text-teal-700 dark:text-teal-300">
                  ثبت مقاومت در برابر هوس‌های غذایی • {toPersianDigits(todayTemptationScore)} / {toPersianDigits(60)} امتیاز امروز
                </p>
              </div>
            </div>
            <Icon name="chevronLeft" className="text-slate-400 dark:text-slate-500" size={18} />
          </div>

          {/* Educational & Blog Carousel */}
          <NutritionBlogCard />
        </>
      )}

      {/* Tab 2: Analytics & Trends */}
      {activeTab === 'analytics' && (
        <NutritionAnalyticsSection
          nutritionState={S?.nutrition}
          targetProtein={targetProtein}
          currentIso={today}
        />
      )}

      {/* Tab 3: Settings & Presets */}
      {activeTab === 'settings' && (
        <NutritionSettingsSection
          S={S}
          onUpdateTargets={handleUpdateTargets}
          onUpdatePresets={handleUpdatePresets}
        />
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
