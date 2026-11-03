import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { useDietUgcShare } from './useDietUgcShare.js'
import DietUgcCardPreview from './DietUgcCardPreview.jsx'
import DietUgcShareActions from './DietUgcShareActions.jsx'

export default function DietUgcShareModal({
  isOpen,
  onClose,
  todayRegimenData,
  onCopySuccess,
}) {
  const {
    copied,
    copiedImg,
    isExporting,
    cardRef,
    dayName,
    planTitle,
    author,
    dateFormatted,
    isDark,
    setCardTheme,
    targetKcal,
    protein,
    carbs,
    fat,
    isRest,
    mealSlots,
    totalMealsCount,
    pPct,
    cPct,
    fPct,
    handleCopyText,
    handleNativeShare,
    handleCopyImage,
  } = useDietUgcShare({ isOpen, todayRegimenData: todayRegimenData || {}, onCopySuccess })

  if (!isOpen || !todayRegimenData) return null

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: 'rtl' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="w-full max-w-md bg-[var(--surface)] rounded-t-[32px] p-5 max-h-[92vh] overflow-y-auto border-t border-black/10 dark:border-white/10 shadow-2xl flex flex-col"
        >
          {/* Top Sheet Drag Handle */}
          <div
            className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3 flex-shrink-0 cursor-pointer"
            onClick={onClose}
          />

          {/* Header */}
          <div className="flex items-start justify-between pb-3 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <CardIcon name="share" tone="emerald" size="md" />
              <div>
                <h3 className="text-base font-black text-[var(--label)] m-0 leading-tight">
                  اشتراک‌گذاری رژیم غذایی امروز (UGC)
                </h3>
                <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                  کارت اختصاصی {dayName} • اقلام ۴ وعده، سقف کالری و ماکروها
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="بستن"
            >
              <Icon name="xmark" style={{ fontSize: 13 }} />
            </button>
          </div>

          {/* Card Preview Body */}
          <div className="py-3 space-y-3 flex-1">
            {/* Theme switcher */}
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="text-[var(--label-2)] font-medium">تم کارت UGC:</span>
              <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setCardTheme('dark')}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                    isDark ? 'bg-emerald-600 text-white' : 'text-[var(--label-2)]'
                  }`}
                >
                  تیره نئونی
                </button>
                <button
                  type="button"
                  onClick={() => setCardTheme('light')}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                    !isDark ? 'bg-emerald-600 text-white' : 'text-[var(--label-2)]'
                  }`}
                >
                  روشن مدرن
                </button>
              </div>
            </div>

            {/* UGC Visual Card */}
            <DietUgcCardPreview
              cardRef={cardRef}
              isDark={isDark}
              dayName={dayName}
              dateFormatted={dateFormatted}
              targetKcal={targetKcal}
              isRest={isRest}
              protein={protein}
              carbs={carbs}
              fat={fat}
              pPct={pPct}
              cPct={cPct}
              fPct={fPct}
              totalMealsCount={totalMealsCount}
              mealSlots={mealSlots}
              planTitle={planTitle}
              author={author}
            />
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-black/5 dark:border-white/5 grid grid-cols-2 gap-2 flex-shrink-0">
            <DietUgcShareActions
              copied={copied}
              copiedImg={copiedImg}
              isExporting={isExporting}
              handleCopyText={handleCopyText}
              handleCopyImage={handleCopyImage}
              handleNativeShare={handleNativeShare}
            />
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}