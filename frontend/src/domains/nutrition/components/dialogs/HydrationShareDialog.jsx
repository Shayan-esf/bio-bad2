import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useHydrationShare } from './hydration-share/useHydrationShare.js'
import { copyHydrationCardImage } from './hydration-share/hydration-card-canvas.js'
import HydrationShareCard from './hydration-share/HydrationShareCard.jsx'
import HydrationShareActions from './hydration-share/HydrationShareActions.jsx'

export default function HydrationShareDialog({
  isOpen,
  onClose,
  total = 2100,
  target = 2800,
  pct = 75,
  isMet = false,
  isDeficit = false,
  intraTotal = 450,
  electrolytesCount = 2,
  onCopySuccess,
}) {
  const cardRef = useRef(null)
  const vm = useHydrationShare({ total, target, pct, isMet, intraTotal, electrolytesCount, onCopySuccess })
  const { copied, copiedImg, setCopiedImg, isExporting, setIsExporting, cardTheme, setCardTheme, isDark, pDate, dateFormatted, remaining, clampedPct, handleCopy, handleNativeShare } = vm

  if (!isOpen) return null

  const handleCopyImage = () => copyHydrationCardImage({ isExporting, setIsExporting, cardTheme, dateFormatted, isMet, clampedPct, total, target, intraTotal, electrolytesCount, remaining, pDate, onCopySuccess, setCopiedImg, handleCopy })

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
              onClick={() => setCardTheme('light')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                !isDark ? 'bg-sky-100 text-stone-900 shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              اقیانوس کریستالی
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('dark')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                isDark ? 'bg-sky-500 text-white font-black shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              آبسیدین ژرف
            </button>
          </div>
        </div>

        <HydrationShareCard vm={{ ...vm, total, target, isMet, intraTotal, electrolytesCount }} cardRef={cardRef} />

        <HydrationShareActions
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