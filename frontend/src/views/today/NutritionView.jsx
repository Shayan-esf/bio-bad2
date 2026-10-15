import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store/core/useStore.js'
import { useUI } from '../../store/ui/useUI.js'
import { t, baseLang, getLang } from '../../lib/i18n/i18n.js'
import { todayISO } from '../../lib/i18n/format.js'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import PageHeader from '../../components/ui/PageHeader.jsx'
import Icon from '../../components/ui/Icon.jsx'
import {
  calcDailyProteinTarget,
  getNutritionDayLog,
  addNutritionEntry,
  removeNutritionEntry,
  toggleVitaminLog,
  toggleMedicalSupplementLog,
  toggleActiveMedicalSupplement,
  DEFAULT_NUTRITION_PRESETS,
} from '../../lib/nutrition/nutrition.js'
import {
  NutritionHeroGauge,
  NutritionQuickFillGrid,
  NutritionLogsTimeline,
  NutritionMedicalSupplementsSection,
  NutritionAnalyticsSection,
  NutritionSettingsSection,
} from '../../domains/today/features/nutrition/index.js'

export default function NutritionView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const today = todayISO()
  const [selectedIso, setSelectedIso] = useState(today)
  const [activeTab, setActiveTab] = useState('log') // 'log' | 'analytics' | 'settings'

  const targets = S?.nutrition?.targets || {}
  const presets = S?.nutrition?.presets || DEFAULT_NUTRITION_PRESETS
  const targetProtein = useMemo(() => calcDailyProteinTarget(S), [S])
  const targetCreatine = targets.creatineTarget || 5
  const activeVitamins = targets.activeVitamins || ['vit_d3', 'zinc', 'omega3', 'multivitamin']
  const activeMedicalSupplements = targets.activeMedicalSupplements || []

  const dayLog = useMemo(() => {
    return getNutritionDayLog(S, selectedIso)
  }, [S?.nutrition?.logs, selectedIso])

  // Handlers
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

  const handleAddPreset = preset => {
    update(s => {
      s.nutrition = addNutritionEntry(s.nutrition, selectedIso, {
        presetId: preset.id,
        title: preset.title,
        proteinGrams: preset.proteinGrams || 0,
        creatineGrams: preset.creatineGrams || 0,
        type: preset.type,
      })
    })
    toast(isFa ? `ثبت شد: ${preset.title}` : `Logged: ${preset.title}`)
  }

  const handleAddCustom = customData => {
    update(s => {
      s.nutrition = addNutritionEntry(s.nutrition, selectedIso, customData)
    })
    toast(isFa ? `ثبت شد: ${customData.title}` : `Logged: ${customData.title}`)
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
      {/* 1. Page Header */}
      <PageHeader
        title={isFa ? 'تغذیه و مکمل‌های ورزشی' : 'Nutrition & Supplements'}
        subtitle={isFa ? 'رهگیری هوشمند پروتئین، کراتین و ویتامین‌های ضروری' : 'Track protein, creatine and essential vitamins'}
        icon="flame"
        iconColor="amber"
        onBack={() => (window.history.length > 1 ? nav(-1) : nav('/home'))}
      />

      {/* 2. Top Segmented Navigation Tabs */}
      <div className="grid grid-cols-3 gap-1.5 p-1 mb-5 rounded-2xl bg-[var(--surface-2)] border border-black/5 dark:border-white/5">
        <button
          type="button"
          onClick={() => setActiveTab('log')}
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
          onClick={() => setActiveTab('analytics')}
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
          onClick={() => setActiveTab('settings')}
          className={`py-2 px-3 rounded-xl text-[12px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'settings'
              ? 'bg-[var(--surface)] text-amber-500 shadow-xs'
              : 'text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          <Icon name="gear" style={{ fontSize: 13 }} />
          <span>{isFa ? 'اهداف و منابع' : 'Settings'}</span>
        </button>
      </div>

      {/* Tab 1: Today Log */}
      {activeTab === 'log' && (
        <>
          {/* Quick Date Switcher if viewing previous days */}
          {selectedIso !== today && (
            <div className="mb-4 p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-between text-[12px]">
              <span className="text-amber-600 dark:text-amber-400 font-bold">
                {isFa ? `در حال مشاهده لاگ تاریخ: ${toPersianDigits(selectedIso)}` : `Viewing date: ${selectedIso}`}
              </span>
              <button
                type="button"
                onClick={() => setSelectedIso(today)}
                className="px-2.5 py-1 rounded-lg bg-amber-500 text-black font-bold text-[11px] cursor-pointer"
              >
                {isFa ? 'بازگشت به امروز' : 'Back to Today'}
              </button>
            </div>
          )}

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

          <NutritionQuickFillGrid
            presets={presets}
            onAddPreset={handleAddPreset}
            onAddCustom={handleAddCustom}
          />

          <NutritionLogsTimeline
            entries={dayLog.entries}
            onDeleteEntry={handleDeleteEntry}
          />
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
    </div>
  )
}
