import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { motion } from 'framer-motion'
import { NATIVE_KEYBOARD_EVENT } from '@app/lib/native-keyboard.js'
import { sheetKeyboardInsets } from '@shared/hooks/use-sheet-keyboard.js'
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
  const [keyboardViewport, setKeyboardViewport] = useState({
    open: false,
    offsetTop: 0,
    visualHeight: 0,
  })

  const syncKeyboardViewport = useCallback(() => {
    if (typeof window === 'undefined') return
    const { bottomInset, visualHeight } = sheetKeyboardInsets(window)
    const offsetTop = window.visualViewport?.offsetTop || 0
    setKeyboardViewport(
      bottomInset > 50
        ? { open: true, offsetTop, visualHeight }
        : { open: false, offsetTop: 0, visualHeight: 0 },
    )
  }, [])

  useEffect(() => {
    const wasHidden = document.body.classList.contains('hide-tabbar')
    document.body.classList.add('hide-tabbar')
    return () => {
      if (!wasHidden) document.body.classList.remove('hide-tabbar')
    }
  }, [])

  useEffect(() => {
    if (typeof window === 'undefined') return
    syncKeyboardViewport()
    const vv = window.visualViewport
    vv?.addEventListener('resize', syncKeyboardViewport)
    vv?.addEventListener('scroll', syncKeyboardViewport)
    window.addEventListener('resize', syncKeyboardViewport)
    window.addEventListener(NATIVE_KEYBOARD_EVENT, syncKeyboardViewport)
    return () => {
      vv?.removeEventListener('resize', syncKeyboardViewport)
      vv?.removeEventListener('scroll', syncKeyboardViewport)
      window.removeEventListener('resize', syncKeyboardViewport)
      window.removeEventListener(NATIVE_KEYBOARD_EVENT, syncKeyboardViewport)
    }
  }, [syncKeyboardViewport])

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

  const content = (
    <div
      className={`fixed inset-0 z-[1000] bg-black/60 backdrop-blur-sm flex flex-col justify-end md:justify-center items-center overscroll-contain select-none ${
        keyboardViewport.open ? 'p-0' : 'p-0 md:p-4'
      }`}
      style={
        keyboardViewport.open
          ? {
              direction: 'rtl',
              top: `${keyboardViewport.offsetTop}px`,
              height: `${keyboardViewport.visualHeight}px`,
              bottom: 'auto',
            }
          : { direction: 'rtl' }
      }
      onClick={e => {
        if (e.target === e.currentTarget) onClose?.()
      }}
    >
      <motion.div
        role="dialog"
        aria-modal="true"
        aria-label="بانک غذاها"
        onKeyDown={e => {
          if (e.key === 'Escape') onClose?.()
        }}
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 40 }}
        className={`card emerald select-none w-full !p-0 !mb-0 overflow-hidden shadow-2xl flex flex-col bg-[var(--surface-1)] ${
          keyboardViewport.open
            ? 'h-full max-w-none max-h-full !rounded-none border-0'
            : 'max-w-xl !rounded-t-[28px] !rounded-b-none md:!rounded-3xl border border-b-0 md:border-b border-emerald-500/15 max-h-[92dvh] sm:max-h-[85dvh]'
        }`}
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
          onFocus={syncKeyboardViewport}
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

  return typeof document !== 'undefined' ? createPortal(content, document.body) : content
}