import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function WeightShareDialog({
  isOpen,
  onClose,
  currentWeight,
  unit = 'kg',
  firstWeight,
  targetWeight,
  weekDelta,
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

  const totalDelta = currentWeight && firstWeight ? Math.round((currentWeight - firstWeight) * 10) / 10 : null
  const goalDelta = currentWeight && targetWeight ? Math.round((currentWeight - targetWeight) * 10) / 10 : null

  const shareText = `⚖️ کارنامه تغییرات وزن و ترکیب بدنی در بیوپاد:
📊 وزن کنونی: ${currentWeight ? toPersianDigits(currentWeight) : '–'} ${unit}
📈 تغییر از شروع دوره: ${totalDelta != null ? (totalDelta > 0 ? `+${toPersianDigits(totalDelta)}` : toPersianDigits(totalDelta)) : '–'} ${unit}
🔄 نوسان میانگین هفتگی: ${weekDelta != null ? (weekDelta > 0 ? `+${toPersianDigits(weekDelta)}` : toPersianDigits(weekDelta)) : '–'} ${unit}
🎯 فاصله تا وزن هدف: ${goalDelta != null ? toPersianDigits(Math.abs(goalDelta)) + ` ${unit}` : 'تعیین‌نشده'}
🧬 پایش روند وزن و متابولیسم • هوش مصنوعی بیوپاد`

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
        bgGrad.addColorStop(0, '#1E1B18')
        bgGrad.addColorStop(0.5, '#141210')
        bgGrad.addColorStop(1, '#0C0A09')
      } else {
        bgGrad.addColorStop(0, '#FFFBF8')
        bgGrad.addColorStop(0.5, '#FDF6F0')
        bgGrad.addColorStop(1, '#F7EDE4')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient glows
      const glow1 = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 160 * scale)
      glow1.addColorStop(0, isDark ? 'rgba(249, 115, 22, 0.25)' : 'rgba(251, 146, 60, 0.20)')
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, width, height)

      // Border
      ctx.strokeStyle = isDark ? 'rgba(249, 115, 22, 0.35)' : 'rgba(234, 88, 12, 0.25)'
      ctx.lineWidth = 2 * scale
      ctx.stroke()

      // Top row
      ctx.direction = 'rtl'
      ctx.fillStyle = isDark ? '#FFFFFF' : '#1C1917'
      ctx.font = `900 ${16 * scale}px "IRANYekanXFaNum", "Vazirmatn", sans-serif`
      ctx.fillText('بیوپاد • پایش وزن و بادی‌کامپوزیشن', width - 28 * scale, 46 * scale)

      ctx.fillStyle = isDark ? '#A8A29E' : '#78716C'
      ctx.font = `500 ${10.5 * scale}px "IRANYekanXFaNum", "Vazirmatn", sans-serif`
      ctx.fillText(dateFormatted, width - 28 * scale, 64 * scale)

      // Hero Center Pill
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
      ctx.fillStyle = isDark ? '#FDBA74' : '#EA580C'
      ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('وزن کنونی ثبت‌شده', width / 2, heroY + 32 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#1C1917'
      ctx.font = `900 ${44 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${currentWeight ? toPersianDigits(currentWeight) : '–'} ${unit}`, width / 2, heroY + 84 * scale)

      ctx.fillStyle = isDark ? '#A8A29E' : '#78716C'
      ctx.font = `500 ${11 * scale}px "IRANYekanXFaNum", sans-serif`
      const changeStr = totalDelta != null
        ? `${totalDelta > 0 ? '+' : ''}${toPersianDigits(totalDelta)} ${unit} تغییر نسبت به وزن آغازین`
        : 'نقطه مرجع آغاز مسیر'
      ctx.fillText(changeStr, width / 2, heroY + 120 * scale)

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
        ctx.fillStyle = isDark ? '#A8A29E' : '#78716C'
        ctx.font = `bold ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
        ctx.fillText(label, x + tileW / 2, tilesY + 22 * scale)

        ctx.fillStyle = accentColor
        ctx.font = `900 ${15 * scale}px "IRANYekanXFaNum", sans-serif`
        ctx.fillText(val, x + tileW / 2, tilesY + 46 * scale)

        ctx.fillStyle = isDark ? '#78716C' : '#A8A29E'
        ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", sans-serif`
        ctx.fillText(sublabel, x + tileW / 2, tilesY + 64 * scale)
      }

      drawTile(heroX, 'نوسان هفته', weekDelta != null ? `${weekDelta > 0 ? '+' : ''}${toPersianDigits(weekDelta)}` : '–', 'میانگین ۷ روز', isDark ? '#38BDF8' : '#0284C7')
      drawTile(heroX + tileW + 8 * scale, 'هدف نهایی', targetWeight ? `${toPersianDigits(targetWeight)}` : '–', unit, isDark ? '#34D399' : '#059669')
      drawTile(heroX + 2 * (tileW + 8 * scale), 'فاصله تا هدف', goalDelta != null ? `${toPersianDigits(Math.abs(goalDelta))}` : '–', unit, isDark ? '#F472B6' : '#DB2777')

      // Bottom Footer Seal
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
      ctx.beginPath()
      ctx.moveTo(heroX, height - 38 * scale)
      ctx.lineTo(width - heroX, height - 38 * scale)
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#A8A29E' : '#78716C'
      ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('✓ تحلیل متابولیک و فیلتر نوسانات کاذب آب', width - heroX, height - 18 * scale)

      ctx.direction = 'ltr'
      ctx.textAlign = 'left'
      ctx.fillStyle = isDark ? '#78716C' : '#A8A29E'
      ctx.font = `900 ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('BIOPAD BODYWEIGHT METRICS', heroX, height - 18 * scale)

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
          onCopySuccess?.('تصویر کارت تخصصی وزن در کلیپ‌بورد کپی شد ✨')
          setTimeout(() => setCopiedImg(false), 2500)
        } else {
          const link = document.createElement('a')
          link.download = `biopad-weight-trend-${pDate.year}-${pDate.month}-${pDate.day}.png`
          link.href = canvas.toDataURL('image/png')
          link.click()
          setCopiedImg(true)
          onCopySuccess?.('تصویر کارت ذخیره شد 🖼️')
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
      onCopySuccess?.('متن خلاصه وزن کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه روند وزن بیوپاد',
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
          <span className="text-[11px] font-bold text-stone-300">قالب اشتراک‌گذاری</span>
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10">
            <button
              type="button"
              onClick={() => setCardTheme('light')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                !isDark ? 'bg-orange-100 text-stone-900 shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              روشن
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('dark')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                isDark ? 'bg-orange-500 text-stone-950 font-black shadow-xs' : 'text-stone-400 hover:text-white'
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
              ? 'bg-gradient-to-b from-[#1C1512] via-[#140F0D] to-[#0C0A09] text-stone-100 border-orange-500/30'
              : 'bg-gradient-to-b from-white via-[#FFF8F3] to-[#FDF1E7] text-stone-900 border-orange-500/20'
          } ring-1 ring-black/10`}
        >
          {/* Header */}
          <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-orange-400 to-amber-600 flex items-center justify-center shadow-md shadow-orange-500/25">
                <Icon name="scale" size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>بیوپاد</span>
                  <span className="w-1 h-1 rounded-full bg-orange-500" />
                  <span className={`text-[10px] font-bold ${isDark ? 'text-orange-400' : 'text-orange-600'}`}>پایش وزن و بادی‌کامپوزیشن</span>
                </div>
                <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{dateFormatted}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className={`w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer transition-colors ${
                isDark ? 'bg-white/10 text-stone-300 hover:text-white' : 'bg-black/5 text-stone-500 hover:text-stone-900'
              }`}
            >
              <Icon name="xmark" size={14} />
            </button>
          </div>

          {/* Center Hero Display */}
          <div className={`my-5 text-center py-4 px-3 rounded-2xl border ${
            isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.03] border-black/5'
          }`}>
            <span className="text-[11px] font-bold text-orange-500 block mb-1">وزن کنونی</span>
            <div className={`text-4xl font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>
              {currentWeight ? toPersianDigits(currentWeight) : '–'}
              <span className={`text-sm font-bold mr-1.5 ${isDark ? 'text-stone-300' : 'text-stone-500'}`}>{unit}</span>
            </div>
            <div className={`text-[11px] font-medium mt-2 ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>
              {totalDelta != null
                ? `${totalDelta > 0 ? '+' : ''}${toPersianDigits(totalDelta)} ${unit} تغییر از ابتدا`
                : 'شروع مسیر'}
            </div>
          </div>

          {/* 3 Metric Pills */}
          <div className="grid grid-cols-3 gap-2">
            <div className={`p-2.5 rounded-xl text-center border ${
              isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.02] border-black/5'
            }`}>
              <span className={`text-[9.5px] block font-bold ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>نوسان هفته</span>
              <span className="text-xs font-black text-sky-400 mt-1 block">
                {weekDelta != null ? `${weekDelta > 0 ? '+' : ''}${toPersianDigits(weekDelta)}` : '–'}
              </span>
            </div>
            <div className={`p-2.5 rounded-xl text-center border ${
              isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.02] border-black/5'
            }`}>
              <span className={`text-[9.5px] block font-bold ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>هدف</span>
              <span className="text-xs font-black text-emerald-400 mt-1 block">
                {targetWeight ? toPersianDigits(targetWeight) : '–'}
              </span>
            </div>
            <div className={`p-2.5 rounded-xl text-center border ${
              isDark ? 'bg-white/[0.04] border-white/10' : 'bg-black/[0.02] border-black/5'
            }`}>
              <span className={`text-[9.5px] block font-bold ${isDark ? 'text-stone-400' : 'text-stone-600'}`}>فاصله تا هدف</span>
              <span className="text-xs font-black text-pink-400 mt-1 block">
                {goalDelta != null ? toPersianDigits(Math.abs(goalDelta)) : '–'}
              </span>
            </div>
          </div>

          {/* Actions */}
          <div className="mt-5 space-y-2">
            <button
              type="button"
              onClick={handleCopyImage}
              disabled={isExporting}
              className="w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white text-xs font-black flex items-center justify-center gap-2 shadow-md shadow-orange-500/20 active:scale-98 transition-all cursor-pointer"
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
