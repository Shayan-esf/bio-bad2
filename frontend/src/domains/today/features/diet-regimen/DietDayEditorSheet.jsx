import { useState, useMemo, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { FoodSubstitutesModal, AutoBalanceMealModal } from '@domains/coaching/index.js'
import { calculateRegimenQualityMetrics } from '../../../nutrition/lib/diet/diet-service.js'
import { useDietDayEditor } from './hooks/useDietDayEditor.js'
import { useFoodCatalog } from './hooks/useFoodCatalog.js'
import DietDayEditorHeader from './DietDayEditorHeader.jsx'
import DietTargetsCard from './DietTargetsCard.jsx'
import DietProteinAnalyzerCard from './DietProteinAnalyzerCard.jsx'
import DietSlotTabs from './DietSlotTabs.jsx'
import DietActiveSlotCard from './DietActiveSlotCard.jsx'
import DietFoodAdder from './DietFoodAdder.jsx'

export default function DietDayEditorSheet({
  isOpen,
  onClose,
  dayIndex,
  dayData,
  onSaveDay,
  onDuplicateToDay,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [editorTab, setEditorTab] = useState('meals') // 'meals' | 'targets' | 'quality'
  const [addMode, setAddMode] = useState('catalog') // 'catalog' | 'manual'
  const [targetCopyDay, setTargetCopyDay] = useState(dayIndex === 6 ? 0 : dayIndex + 1)

  useEffect(() => {
    if (!isOpen) return undefined
    const onKeyDown = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [isOpen, onClose])

  const {
    formData,
    selectedSlot,
    setSelectedSlot,
    manualItem,
    setManualItem,
    showCombosSection,
    setShowCombosSection,
    editingItemId,
    setEditingItemId,
    tempItemGrams,
    setTempItemGrams,
    isCopySlotOpen,
    setIsCopySlotOpen,
    isSubstitutesModalOpen,
    setIsSubstitutesModalOpen,
    substituteTargetItem,
    isAutoBalanceModalOpen,
    setIsAutoBalanceModalOpen,
    handleUpdateField,
    handleAddCatalogFood,
    handleAddFrequentFood,
    handleAddMealCombo,
    handleAdjustItemGrams,
    handleSetItemGrams,
    handleCopySlotToOtherSlot,
    handleAddManualItem,
    handleRemoveItem,
    handleOpenSubstitutes,
    handleApplySubstitute,
    handleAppendNoteToFood,
    handleAddAutoBalancedItems,
    currentSlotItems,
    slotTotals,
    dayTotals,
    targetProtein,
    proteinGap,
    proteinProgress,
  } = useDietDayEditor({ dayData })

  const {
    filteredFoods,
    categories,
    totalDatabaseCount,
    isDatabaseConnected,
    isLoadingFoods,
    isLoadingMore,
    hasMore,
    handleLoadMore,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    setSelectedCategory,
    athleteOnly,
    setAthleteOnly,
    minProtein,
    setMinProtein,
    proteinSource,
    setProteinSource,
  } = useFoodCatalog()

  const qualityMetrics = useMemo(
    () => (formData ? calculateRegimenQualityMetrics(formData) : null),
    [formData]
  )

  if (!isOpen || !dayData || typeof document === 'undefined') return null

  const handleSave = () => {
    onSaveDay(dayIndex, formData)
    onClose()
  }

  const handleFixProteinGap = () => {
    setEditorTab('meals')
    setAddMode('catalog')
    setAthleteOnly(true)
    if (minProtein === 0) setMinProtein(15)
  }

  const slots = [
    { key: 'breakfast', label: 'صبحانه', icon: 'cup' },
    { key: 'lunch', label: 'ناهار', icon: 'utensils' },
    { key: 'dinner', label: 'شام', icon: 'moon' },
    { key: 'snack', label: 'میان‌وعده', icon: 'apple' },
  ]

  const targetKcal = formData.targetKcal || 2000
  const kcalPct = targetKcal > 0 ? Math.min(100, Math.round(((dayTotals.kcal || 0) / targetKcal) * 100)) : 0

  return createPortal(
    <div
      className="fixed inset-0 z-[80] flex h-dvh w-screen flex-col overflow-hidden bg-[var(--bg)] text-[var(--label)]"
      dir={isFa ? 'rtl' : 'ltr'}
      role="dialog"
      aria-modal="true"
      aria-label={isFa ? `ویرایش برنامهٔ ${formData.dayName || ''}` : 'Edit day plan'}
    >
      {/* 1. Clean Single-Row Sticky Header */}
      <DietDayEditorHeader
        isFa={isFa}
        formData={formData}
        dayTotals={dayTotals}
        onClose={onClose}
        onSave={handleSave}
      />

      {/* 2. Unified 3-Tab Segmented Navigation */}
      <div className="flex-none border-b border-[var(--sep)] bg-[var(--surface-1)] px-4 py-2.5">
        <div
          role="tablist"
          aria-label={isFa ? 'بخش‌های ویرایش روز' : 'Day editor sections'}
          className="mx-auto grid max-w-3xl grid-cols-3 gap-1 rounded-2xl border border-emerald-500/15 bg-[var(--surface-2)] p-1"
        >
          {[
            ['meals', 'وعده‌ها', 'Meals', 'utensils'],
            ['targets', 'اهداف روز', 'Targets', 'target'],
            ['quality', 'تحلیل کیفیت', 'Quality', 'chart'],
          ].map(([tab, fa, en, icon]) => (
            <button
              key={tab}
              type="button"
              role="tab"
              aria-selected={editorTab === tab}
              onClick={() => setEditorTab(tab)}
              className={`flex min-h-10 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-extrabold transition-all ${
                editorTab === tab
                  ? 'bg-emerald-600 text-white shadow-2xs'
                  : 'text-[var(--label-2)] hover:text-[var(--label)]'
              }`}
            >
              <Icon name={icon} size={14} />
              <span>{isFa ? fa : en}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Scrollable Main Content */}
      <div className="mx-auto w-full max-w-3xl flex-1 space-y-3.5 overflow-y-auto px-4 pt-3.5 pb-[max(2rem,env(safe-area-inset-bottom))]">
        {/* TAB 1: MEALS (Primary workflow — immediately above the fold) */}
        {editorTab === 'meals' && (
          <>
            {/* Compact 1-Line Live Progress Strip */}
            <div className="rounded-2xl border border-emerald-500/15 bg-[var(--surface-1)] px-3.5 py-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex items-center gap-2 font-bold tabular-nums text-[var(--label)]">
                  <span>کالری: {toPersianDigits(Math.round(dayTotals.kcal || 0))} / {toPersianDigits(targetKcal)}</span>
                  <span className="text-[var(--label-3)]">·</span>
                  <span className="text-emerald-700 dark:text-emerald-300">
                    پروتئین: {toPersianDigits(Math.round(dayTotals.protein || 0))} / {toPersianDigits(targetProtein)} گرم
                  </span>
                </div>
                {proteinGap > 0 && (
                  <button
                    type="button"
                    onClick={handleFixProteinGap}
                    className="cursor-pointer rounded-lg bg-emerald-500/12 px-2 py-0.5 text-[10.5px] font-extrabold text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300"
                  >
                    کسری {toPersianDigits(proteinGap)} گرم
                  </button>
                )}
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-500/12">
                <div
                  className="h-full rounded-full bg-emerald-600 transition-all dark:bg-emerald-400"
                  style={{ width: `${kcalPct}%` }}
                />
              </div>
            </div>

            <DietSlotTabs
              slots={slots}
              meals={formData.meals}
              selectedSlot={selectedSlot}
              onSelect={setSelectedSlot}
            />

            <DietActiveSlotCard
              slots={slots}
              selectedSlot={selectedSlot}
              currentSlotItems={currentSlotItems}
              slotTotals={slotTotals}
              showCombosSection={showCombosSection}
              onToggleCombos={() => setShowCombosSection(prev => !prev)}
              onCloseCombos={() => setShowCombosSection(false)}
              isCopySlotOpen={isCopySlotOpen}
              onToggleCopySlot={() => setIsCopySlotOpen(prev => !prev)}
              onCloseCopySlot={() => setIsCopySlotOpen(false)}
              onCopySlotToOtherSlot={handleCopySlotToOtherSlot}
              onOpenAutoBalance={() => setIsAutoBalanceModalOpen(true)}
              onAddCombo={handleAddMealCombo}
              onAdjustItemGrams={handleAdjustItemGrams}
              onSetItemGrams={handleSetItemGrams}
              editingItemId={editingItemId}
              setEditingItemId={setEditingItemId}
              tempItemGrams={tempItemGrams}
              setTempItemGrams={setTempItemGrams}
              onOpenSubstitutes={handleOpenSubstitutes}
              onRemoveItem={handleRemoveItem}
            />

            <DietFoodAdder
              slotLabel={slots.find(s => s.key === selectedSlot)?.label}
              isDatabaseConnected={isDatabaseConnected}
              totalDatabaseCount={totalDatabaseCount}
              isLoadingFoods={isLoadingFoods}
              addMode={addMode}
              setAddMode={setAddMode}
              searchQuery={searchQuery}
              setSearchQuery={setSearchQuery}
              categories={categories}
              selectedCategory={selectedCategory}
              setSelectedCategory={setSelectedCategory}
              athleteOnly={athleteOnly}
              setAthleteOnly={setAthleteOnly}
              minProtein={minProtein}
              setMinProtein={setMinProtein}
              proteinSource={proteinSource}
              setProteinSource={setProteinSource}
              filteredFoods={filteredFoods}
              hasMore={hasMore}
              isLoadingMore={isLoadingMore}
              onLoadMore={handleLoadMore}
              onAddCatalogFood={handleAddCatalogFood}
              onAddFrequentFood={handleAddFrequentFood}
              manualItem={manualItem}
              setManualItem={setManualItem}
              onAddManualItem={handleAddManualItem}
            />
          </>
        )}

        {/* TAB 2: TARGETS & NOTES */}
        {editorTab === 'targets' && (
          <DietTargetsCard
            formData={formData}
            dayIndex={dayIndex}
            targetCopyDay={targetCopyDay}
            setTargetCopyDay={setTargetCopyDay}
            onDuplicateToDay={onDuplicateToDay}
            onUpdateField={handleUpdateField}
          />
        )}

        {/* TAB 3: QUALITY & PROTEIN ANALYSIS */}
        {editorTab === 'quality' && (
          <div className="space-y-3">
            <DietProteinAnalyzerCard
              dayTotals={dayTotals}
              targetProtein={targetProtein}
              proteinProgress={proteinProgress}
              proteinGap={proteinGap}
              onFixGap={handleFixProteinGap}
            />

            {qualityMetrics && (
              <section
                className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 space-y-3"
                data-tone="emerald"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
                      <Icon name="chart" size={18} />
                    </span>
                    <div>
                      <h3 className="m-0 text-sm font-black text-[var(--label)]">کیفیت تغذیهٔ روز</h3>
                      <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                        شاخص‌های تراکم پروتئین، گلایسمیک، فیبر و سدیم
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  {[
                    {
                      label: 'تراکم پروتئین',
                      value: `${toPersianDigits(qualityMetrics.proteinEnergyRatio)}٪`,
                      note: qualityMetrics.proteinRatioScore === 'elite' ? 'ایده‌آل ورزشی' : qualityMetrics.proteinRatioScore === 'athletic' ? 'مناسب تمرین' : 'قابل افزایش',
                    },
                    {
                      label: 'شاخص گلایسمیک',
                      value: toPersianDigits(qualityMetrics.avgGi),
                      note: qualityMetrics.giLabelFa,
                    },
                    {
                      label: 'فیبر غذایی',
                      value: `${toPersianDigits(qualityMetrics.totalFiber)} گرم`,
                      note: qualityMetrics.fiberScore === 'optimal' ? 'کافی و مطلوب' : qualityMetrics.fiberScore === 'moderate' ? 'متوسط' : 'نیاز به افزایش',
                    },
                    {
                      label: 'سدیم روز',
                      value: `${toPersianDigits(qualityMetrics.totalSodium)} mg`,
                      note: qualityMetrics.sodiumScore === 'optimal' ? 'کنترل‌شده' : qualityMetrics.sodiumScore === 'elevated' ? 'کمی بالا' : 'بالا',
                    },
                  ].map(card => (
                    <div
                      key={card.label}
                      className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 text-center"
                    >
                      <span className="block text-[11px] font-semibold text-[var(--label-2)]">
                        {card.label}
                      </span>
                      <strong className="mt-1 block text-base font-black tabular-nums text-emerald-700 dark:text-emerald-300">
                        {card.value}
                      </strong>
                      <span className="mt-0.5 block text-[10.5px] font-bold text-[var(--label-2)]">
                        {card.note}
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </div>
        )}

        {/* Child Modals */}
        <FoodSubstitutesModal
          isOpen={isSubstitutesModalOpen}
          onClose={() => setIsSubstitutesModalOpen(false)}
          sourceFood={substituteTargetItem}
          onApplySubstitute={handleApplySubstitute}
          onAppendNote={handleAppendNoteToFood}
        />

        <AutoBalanceMealModal
          isOpen={isAutoBalanceModalOpen}
          onClose={() => setIsAutoBalanceModalOpen(false)}
          initialTargetProtein={Math.round((formData.proteinGrams || 160) / 4)}
          initialTargetKcal={Math.round((formData.targetKcal || 2200) / 4)}
          mealTitle={slots.find(s => s.key === selectedSlot)?.label || 'وعده'}
          onAddItems={handleAddAutoBalancedItems}
        />
      </div>
    </div>,
    document.body
  )
}
