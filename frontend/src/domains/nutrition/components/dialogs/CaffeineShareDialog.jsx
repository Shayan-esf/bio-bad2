import { useRef } from 'react'
import { motion } from 'framer-motion'
import { useCaffeineShare } from './caffeine-share/useCaffeineShare.js'
import { copyCaffeineCardImage } from './caffeine-share/caffeine-card-canvas.js'
import CaffeineShareCard from './caffeine-share/CaffeineShareCard.jsx'
import CaffeineShareActions from './caffeine-share/CaffeineShareActions.jsx'

export default function CaffeineShareDialog({
  isOpen,
  onClose,
  totalMg = 180,
  targetMg = 400,
  cutoffTimeStr = '۱۶:۳۰',
  currentMg = 45,
  isWindowOpen = true,
  entriesCount = 2,
  onCopySuccess,
}) {
  const cardRef = useRef(null)
  const vm = useCaffeineShare({ totalMg, targetMg, cutoffTimeStr, currentMg, isWindowOpen, onCopySuccess })
  const { copied, copiedImg, setCopiedImg, isExporting, setIsExporting, cardTheme, setCardTheme, isDark, pDate, dateFormatted, roundedCurrent, isSleepSafe, adenosineOccupancy, handleCopy, handleNativeShare } = vm

  if (!isOpen) return null

  const handleCopyImage = () =>
    copyCaffeineCardImage({
      isExporting,
      setIsExporting,
      cardTheme,
      cutoffTimeStr,
      isWindowOpen,
      dateFormatted,
      roundedCurrent,
      isSleepSafe,
      totalMg,
      targetMg,
      adenosineOccupancy,
      pDate,
      onCopySuccess,
      setCopiedImg,
      handleCopy,
    })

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
        {/* Style Selector Pill at top */}
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold text-stone-300">طراحی اختصاصی اشتراک‌گذاری</span>
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10">
            <button
              type="button"
              onClick={() => setCardTheme('light')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                !isDark ? 'bg-amber-100 text-stone-900 shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              عاجی لوکس
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('dark')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                isDark ? 'bg-[#C48A5D] text-stone-950 font-black shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              آبسیدین تیره
            </button>
          </div>
        </div>

        <CaffeineShareCard vm={{ ...vm, entriesCount }} cardRef={cardRef} />

        <CaffeineShareActions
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