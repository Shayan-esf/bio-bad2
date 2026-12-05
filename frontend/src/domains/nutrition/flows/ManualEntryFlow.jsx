import { motion } from 'framer-motion'
import { useManualEntryData } from './manual-entry/useManualEntryData.js'
import ManualEntryHeader from './manual-entry/ManualEntryHeader.jsx'
import ManualEntrySearchBar from './manual-entry/ManualEntrySearchBar.jsx'
import ManualEntryFilters from './manual-entry/ManualEntryFilters.jsx'
import ManualEntryFoodList from './manual-entry/ManualEntryFoodList.jsx'

export default function ManualEntryFlow({
  initialSlot = 'lunch',
  activeRestrictions = [],
  onClose,
  onSelectItemForPortion,
  onCommitBasket,
}) {
  const vm = useManualEntryData({ initialSlot, onSelectItemForPortion })
  const {
    selectedSlot,
    setSelectedSlot,
    searchQuery,
    setSearchQuery,
    activeCategory,
    setActiveCategory,
    categories,
    totalDatabaseCount,
    isDatabaseConnected,
    favoritesList,
    isLoading,
    isLoadingMore,
    isAthleteMode,
    setIsAthleteMode,
    minProtein,
    setMinProtein,
    proteinSource,
    setProteinSource,
    isLeanOnly,
    setIsLeanOnly,
    isLowCarbOnly,
    setIsLowCarbOnly,
    filteredFoods,
    handleListScroll,
    handleToggleFav,
    handleSelectFood,
  } = vm

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center p-0 md:p-4 select-none" style={{ direction: 'rtl' }}>
      <motion.div
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className="card emerald select-none w-full max-w-xl rounded-t-[28px] md:rounded-3xl border border-emerald-500/15 p-0 overflow-hidden shadow-2xl flex flex-col max-h-[92vh] sm:max-h-[85vh] bg-[var(--surface-1)]"
        data-tone="emerald"
      >
        <ManualEntryHeader
          onClose={onClose}
          isDatabaseConnected={isDatabaseConnected}
          totalDatabaseCount={totalDatabaseCount}
          selectedSlot={selectedSlot}
          setSelectedSlot={setSelectedSlot}
        />

        {/* Search Bar */}
        <ManualEntrySearchBar
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          isLoading={isLoading}
        />

        {/* Categories Strip */}
        <ManualEntryFilters
          categories={categories}
          activeCategory={activeCategory}
          setActiveCategory={setActiveCategory}
          isAthleteMode={isAthleteMode}
          setIsAthleteMode={setIsAthleteMode}
          filteredFoods={filteredFoods}
          minProtein={minProtein}
          setMinProtein={setMinProtein}
          proteinSource={proteinSource}
          setProteinSource={setProteinSource}
          isLeanOnly={isLeanOnly}
          setIsLeanOnly={setIsLeanOnly}
          isLowCarbOnly={isLowCarbOnly}
          setIsLowCarbOnly={setIsLowCarbOnly}
        />

        {/* Food List */}
        <ManualEntryFoodList
          filteredFoods={filteredFoods}
          favoritesList={favoritesList}
          activeRestrictions={activeRestrictions}
          isLoadingMore={isLoadingMore}
          handleListScroll={handleListScroll}
          handleSelectFood={handleSelectFood}
          handleToggleFav={handleToggleFav}
        />
      </motion.div>
    </div>
  )
}