import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function ProgressPhotosShareDialog({
  isOpen,
  onClose,
  totalPhotos = 0,
  totalDays = 0,
  latestDate = null,
  onCopySuccess,
}) {
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('light')
  const cardRef = useRef(null)

  if (!isOpen) return null

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const isDark = cardTheme === 'dark'

  const shareText = `📸 کارنامه تصاویر پیشرفت و تحول فیزیکی در بیوپاد:
🖼️ تعداد کل عکس‌های ثبت‌شده: ${toPersianDigits(totalPhotos)} تصویر
🗓️ روزهای پایش دوره‌ای: ${toPersianDigits(totalDays)} روز
⚡ آخرین به‌روزرسانی: ${latestDate ? toPersianDigits(latestDate) : dateFormatted}
🧬 پایش بصری تغییرات عضلانی و ریکامپوزیشن • هوش مصنوعی بیوپاد`

  const handleCopyImage = async () => {
    if (isExporting) return
    setIsExporting(true)
    try {
      const scale = 3
      const width = 360 * scale
      const height = 520 * scale
      const canvas = document.createElement('canvas')
      canvas.width = width
      canvas.height = height
      const ctx = canvas.getContext('2d')
      if (!ctx) throw new Error('Canvas not supported')

      const r = 32 * scale
      ctx.save()
      ctx.beginPath()
      ctx.moveTo(r, 0)
      ctx.lineTo(width - r, 0)
      ctx.quadraticCurveTo(width, 0, width, r)
      ctx.lineTo(width, height - r)
      ctx.quadraticCurveTo(width, height, width - r, height)
      ctx.lineTo(r, height)
      ctx.quadraticCurveTo(0, height, 0, height - r)
      ctx.lineTo(0, r)
      ctx.quadraticCurveTo(0, 0, r, 0)
      ctx.closePath()
      ctx.clip()

      // Gradient background
      const bgGrad = ctx.createLinearGradient(0, 0, width, height)
      if (isDark) {
        bgGrad.addColorStop(0, '#0F1E1B')
        bgGrad.addColorStop(0.5, '#0A1513')
        bgGrad.addColorStop(1, '#060D0B')
      } else {
        bgGrad.addColorStop(0, '#F0FDF4')
        bgGrad.addColorStop(0.5, '#DCFCE7')
        bgGrad.addColorStop(1, '#BBF7D0')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient glow
      const glow1 = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 160 * scale)
      glow1.addColorStop(0, isDark ? 'rgba(34, 197, 94, 0.28)' : 'rgba(22, 163, 74, 0.20)')
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, width, height)

      // Border
      ctx.strokeStyle = isDark ? 'rgba(34, 197, 94, 0.35)' : 'rgba(22, 163, 74, 0.25)'
      ctx.lineWidth = 2 * scale
      ctx.stroke()

      // Top row
      ctx.direction = 'rtl'
      ctx.fillStyle = isDark ? '#FFFFFF' : '#14532D'
      ctx.font = `900 ${16 * scale}px "IRANYekanXFaNum", "Vazirmatn", sans-serif`
      ctx.fillText('بیوپاد • پایش بصری فیزیک بدنی', width - 28 * scale, 46 * scale)

      ctx.fillStyle = isDark ? '#86EFAC' : '#16A34A'
      ctx.font = `500 ${10.5 * scale}px "IRANYekanXFaNum", "Vazirmatn", sans-serif`
      ctx.fillText(dateFormatted, width - 28 * scale, 64 * scale)

      // Hero Center Card
      const heroW = width - 56 * scale
      const heroH = 150 * scale
      const heroX = 28 * scale
      const heroY = 88 * scale

      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : '#FFFFFF'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, heroY, heroW, heroH, 24 * scale) : ctx.rect(heroX, heroY, heroW, heroH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.06)'
      ctx.lineWidth = 1 * scale
      ctx.stroke()

      ctx.textAlign = 'center'
      ctx.fillStyle = isDark ? '#4ADE80' : '#16A34A'
      ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('تصاویر ثبت‌شده در مسیر پیشرفت', width / 2, heroY + 32 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#14532D'
      ctx.font = `900 ${44 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${toPersianDigits(totalPhotos)} عکس`, width / 2, heroY + 84 * scale)

      ctx.fillStyle = isDark ? '#BBF7D0' : '#166534'
      ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${toPersianDigits(totalDays)} روز ثبت دوره تحول بدنی`, width / 2, heroY + 120 * scale)

      // 3 Biometric Tiles Row
      const tilesY = heroY + heroH + 16 * scale
      const tileW = (heroW - 16 * scale) / 3
      const tileH = 76 * scale

      const drawTile = (x, label, val, sublabel, accentColor) => {
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
        ctx.fill()
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.05)'
        ctx.lineWidth = 1 * scale
        ctx.stroke()

        ctx.textAlign = 'center'
        ctx.fillStyle = isDark ? '#86EFAC' : '#16A34A'
        ctx.font = `bold ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
        ctx.fillText(label, x + tileW / 2, tilesY + 22 * scale)

        ctx.fillStyle = accentColor
        ctx.font = `900 ${15 * scale}px "IRANYekanXFaNum", sans-serif`
        ctx.fillText(val, x + tileW / 2, tilesY + 46 * scale)

        ctx.fillStyle = isDark ? '#4ADE80' : '#15803D'
        ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", sans-serif`
        ctx.fillText(sublabel, x + tileW / 2, tilesY + 64 * scale)
      }

      drawTile(heroX, 'تعداد عکس‌ها', `${toPersianDigits(totalPhotos)}`, 'آرشیو بصری', isDark ? '#38BDF8' : '#0284C7')
      drawTile(heroX + tileW + 8 * scale, 'روزهای چک‌این', `${toPersianDigits(totalDays)}`, 'نقاط زمانی', isDark ? '#A78BFA' : '#7C3AED')
      drawTile(heroX + 2 * (tileW + 8 * scale), 'ابزار مقایسه', 'فعال', 'Before/After', isDark ? '#F472B6' : '#DB2777')

      // Bottom Footer Seal
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
      ctx.beginPath()
      ctx.moveTo(heroX, height - 38 * scale)
      ctx.lineTo(width - heroX, height - 38 * scale)
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#86EFAC' : '#166534'
      ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('✓ اسلایدر هوشمند مقایسه تحول فیزیک و عضله‌سازی', width - heroX, height - 18 * scale)

      ctx.direction = 'ltr'
      ctx.textAlign = 'left'
      ctx.fillStyle = isDark ? '#4ADE80' : '#15803D'
      ctx.font = `900 ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('BIOPAD PROGRESS PHOTOS', heroX, height - 18 * scale)

      ctx.restore()

      canvas.toBlob(async blob => {
        if (!blob) throw new Error('Blob failed')
        let wrote = false
        if (navigator.clipboard && window.ClipboardItem) {
          try {
            await navigator.clipboard.write([new window.ClipboardItem({ 'image/png': blob })])
            wrote = true
          } catch {}
        }
        if (wrote) {
          setCopiedImg(true)
          onCopySuccess?.('تصویر کارنامه در کلیپ‌بورد کپی شد ✨')
          setTimeout(() => setCopiedImg(false), 2500)
        } else {
          const link = document.createElement('a')
          link.download = `biopad-progress-photos-${pDate.year}-${pDate.month}-${pDate.day}.png`
          link.href = canvas.toDataURL('image/png')
          link.click()
          setCopiedImg(true)
          onCopySuccess?.('تصویر کارنامه ذخیره شد 🖼️')
          setTimeout(() => setCopiedImg(false), 2500)
        }
      }, 'image/png')
    } catch {
      handleCopy()
    } finally {
      setIsExporting(false)
    }
  }

  const handleCopy = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      onCopySuccess?.('متن تصاویر پیشرفت کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه تصاویر پیشرفت بیوپاد',
          text: shareText,
        })
      } catch {
        handleCopy()
      }
    } else {
      handleCopy()
    }
  }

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
        {/* Style Selector */}
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold text-stone-300">قالب کارنامه عکس</span>
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10">
            <button
              type="button"
              onClick={() => setCardTheme('light')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                !isDark ? 'bg-emerald-100 text-emerald-950 shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              روشن
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('dark')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                isDark ? 'bg-emerald-500 text-stone-950 font-black shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              تیره
            </button>
          </div>
        </div>

        {/* Story Card */}
        <div
          ref={cardRef}
          className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
            isDark
              ? 'bg-gradient-to-b from-[#0F241C] via-[#0A1813] to-[#050E0B] text-stone-100 border-emerald-500/30'
              : 'bg-gradient-to-b from-white via-[#F0FDF4] to-[#DCFCE7] text-stone-900 border-emerald-500/20'
          } ring-1 ring-black/10`}
        >
          {/* Header */}
          <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/25">
                <Icon name="camera" size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>بیوپاد</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  <span className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>آرشیو تحول و تصاویر</span>
                </div>
                <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{dateFormatted}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-7 h-7 rounded-lg bg-black/5 dark:bg-white/10 flex items-center justify-center text-stone-400 hover:text-white cursor-pointer"
            >
              <Icon name="xmark" size={14} />
            </button>
          </div>

          {/* Center Hero Display */}
          <div className={`my-5 text-center py-4 px-3 rounded-2xl border ${
            isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.03] border-black/5'
          }`}>
            <span className="text-[11px] font-bold text-emerald-400 block mb-1">تعداد تصاویر ثبت‌شده</span>
            <div className={`text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>
              {toPersianDigits(totalPhotos)}
              <span className={`text-sm font-bold mr-1.5 ${isDark ? 'text-stone-300' : 'text-stone-500'}`}>عکس</span>
            </div>
            <div className={`text-[11px] font-medium mt-2 ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
              پایش دوره‌ای تحول در {toPersianDigits(totalDays)} روز
            </div>
          </div>

          {/* 3 Metric Pills */}
          <div className="grid grid-cols-3 gap-2">
            <div className={`p-2.5 rounded-xl text-center border ${
              isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.02] border-black/5'
            }`}>
              <span className={`text-[9.5px] block font-bold ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>عکس‌ها</span>
              <span className="text-xs font-black text-sky-400 mt-1 block">
                {toPersianDigits(totalPhotos)}
              </span>
            </div>
            <div className={`p-2.5 rounded-xl text-center border ${
              isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.02] border-black/5'
            }`}>
              <span className={`text-[9.5px] block font-bold ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>روزها</span>
              <span className="text-xs font-black text-purple-400 mt-1 block">
                {toPersianDigits(totalDays)}
              </span>
            </div>
            <div className={`p-2.5 rounded-xl text-center border ${
              isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.02] border-black/5'
            }`}>
              <span className={`text-[9.5px] block font-bold ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>مقایسه</span>
              <span className="text-xs font-black text-emerald-400 mt-1 block">
                اسلایدر
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={handleCopyImage}
              disabled={isExporting}
              className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md shadow-emerald-500/20 active:scale-98 transition-all cursor-pointer"
            >
              <Icon name="image" size={14} />
              <span>{copiedImg ? 'کارت ذخیره شد ✓' : 'ذخیره کارت تصویری'}</span>
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer border transition-colors ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/15 text-white border-white/10'
                    : 'bg-black/5 hover:bg-black/10 text-stone-800 border-black/5'
                }`}
              >
                <Icon name="copy" size={13} />
                <span>{copied ? 'کپی شد ✓' : 'کپی متن'}</span>
              </button>
              <button
                type="button"
                onClick={handleNativeShare}
                className={`py-2 rounded-xl text-[11px] font-bold flex items-center justify-center gap-1.5 cursor-pointer border transition-colors ${
                  isDark
                    ? 'bg-white/10 hover:bg-white/15 text-white border-white/10'
                    : 'bg-black/5 hover:bg-black/10 text-stone-800 border-black/5'
                }`}
              >
                <Icon name="share" size={13} />
                <span>اشتراک‌گذاری</span>
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
