import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useShareSummary } from './share-summary/useShareSummary.js'
import { copyShareSummaryCardImage } from './share-summary/share-summary-canvas.js'
import ShareSummaryCard from './share-summary/ShareSummaryCard.jsx'
import ShareSummaryActions from './share-summary/ShareSummaryActions.jsx'

export default function ShareSummaryDialog({
  isOpen,
  onClose,
  eatenKcal = 1486,
  targetKcal = 2000,
  protein = 86,
  carbs = 168,
  fat = 49,
  itemCount = 6,
  onCopySuccess,
}) {
  const cardRef = useRef(null)
  const vm = useShareSummary({ eatenKcal, targetKcal, protein, carbs, fat, itemCount, onCopySuccess })
  const { copied, copiedImg, setCopiedImg, isExporting, setIsExporting, cardTheme, setCardTheme, isDark, pct, pDate, dateFormatted, proteinPct, carbsPct, fatPct, remaining, handleCopy, handleNativeShare } = vm

  if (!isOpen) return null

  const handleCopyImage = () => copyShareSummaryCardImage({ isExporting, setIsExporting, cardTheme, dateFormatted, pct, eatenKcal, targetKcal, protein, carbs, fat, proteinPct, carbsPct, fatPct, remaining, itemCount, pDate, onCopySuccess, setCopiedImg, handleCopy })

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-md select-none overflow-y-auto"
      style={{ direction: 'rtl' }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 14 }}
        transition={{ type: 'spring', damping: 26, stiffness: 340 }}
        className="w-full max-w-[360px] my-auto"
      >
        {/* Style Selector Pill */}
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold text-stone-300">طراحی اختصاصی اشتراک‌گذاری</span>
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10">
            <button
              type="button"
              onClick={() => setCardTheme('dark')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                isDark ? 'bg-emerald-500 text-stone-950 font-black shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              آبسیدین نئون
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('light')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                !isDark ? 'bg-emerald-100 text-stone-900 shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              عاجی زمردین
            </button>
          </div>
        </div>

        <ShareSummaryCard vm={{ ...vm, eatenKcal, targetKcal, protein, carbs, fat, itemCount }} cardRef={cardRef} />

        <ShareSummaryActions
          copied={copied}
          copiedImg={copiedImg}
          isExporting={isExporting}
          handleNativeShare={handleNativeShare}
          handleCopyImage={handleCopyImage}
          handleCopy={handleCopy}
          onClose={onClose}
        />
      </motion.div>
    </div>
  )
}