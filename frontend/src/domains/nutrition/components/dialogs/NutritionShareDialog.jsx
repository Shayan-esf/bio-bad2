import { useEffect, useRef } from 'react'
import { motion } from 'framer-motion'
import { useNutritionShare } from './nutrition-share/useNutritionShare.js'
import { copyNutritionCardImage } from './nutrition-share/nutrition-card-canvas.js'
import NutritionShareCard from './nutrition-share/NutritionShareCard.jsx'
import NutritionShareActions from './nutrition-share/NutritionShareActions.jsx'

export default function NutritionShareDialog({
  isOpen,
  onClose,
  totalProtein = 145,
  targetProtein = 160,
  creatineTotal = 5,
  targetCreatine = 5,
  vitaminsCount = 4,
  onCopySuccess,
}) {
  const cardRef = useRef(null)
  const vm = useNutritionShare({ totalProtein, targetProtein, creatineTotal, targetCreatine, vitaminsCount, onCopySuccess })
  const { copied, copiedImg, setCopiedImg, isExporting, setIsExporting, cardTheme, setCardTheme, isDark, pDate, dateFormatted, pct, isMpsTriggered, handleCopy, handleNativeShare } = vm

  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleCopyImage = () => copyNutritionCardImage({ isExporting, setIsExporting, cardTheme, dateFormatted, pct, totalProtein, targetProtein, creatineTotal, targetCreatine, vitaminsCount, isMpsTriggered, pDate, onCopySuccess, setCopiedImg, handleCopy })

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/65 backdrop-blur-md select-none overflow-y-auto"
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
                isDark ? 'bg-amber-500 text-stone-950 font-black shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              آبسیدین طلایی
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('light')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                !isDark ? 'bg-amber-100 text-stone-900 shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              کهربایی روشن
            </button>
          </div>
        </div>

        <NutritionShareCard vm={{ ...vm, totalProtein, targetProtein, creatineTotal, targetCreatine, vitaminsCount }} cardRef={cardRef} />

        <NutritionShareActions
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