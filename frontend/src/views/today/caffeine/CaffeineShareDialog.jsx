import { useState, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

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
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('light') // 'light' | 'dark'
  const cardRef = useRef(null)

  if (!isOpen) return null

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const pct = Math.min(100, Math.round((totalMg / targetMg) * 100))
  const roundedCurrent = Math.max(0, Math.round(currentMg))
  const isSleepSafe = roundedCurrent <= 50
  const adenosineOccupancy = Math.min(96, Math.max(8, Math.round(roundedCurrent * 0.72)))

  const shareText = `☕ کارنامه تخصصی پنجره و نیمه‌عمر کافئین در بیوپاد:
⚡ کافئین فعال در خون هم‌اکنون: ${toPersianDigits(roundedCurrent)} میلی‌گرم (${isSleepSafe ? 'زیر آستانه تداخل خواب ✓' : 'بالای آستانه خواب'})
🛑 ساعت قطع مصرف (Cutoff): ${cutoffTimeStr}
📊 کل مصرف امروز: ${toPersianDigits(totalMg)} از سقف مجاز ${toPersianDigits(targetMg)} mg (${toPersianDigits(pct)}٪)
🧠 برآورد اشغال گیرنده‌های آدنوزین: حدود ${toPersianDigits(adenosineOccupancy)}٪
🛌 وضعیت پنجره: ${isWindowOpen ? 'پنجره باز است ✓' : 'پنجره بسته شد • منع مصرف قبل از خواب'}
🔬 پایش دقیق فارماکوکینتیک و محافظت از خواب عمیق • بیوپاد هلت`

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

      const isDark = cardTheme === 'dark'

      // Clip rounded corners (32px radius)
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

      // Background gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height)
      if (isDark) {
        bgGrad.addColorStop(0, '#1C1512')
        bgGrad.addColorStop(0.5, '#150F0D')
        bgGrad.addColorStop(1, '#0C0908')
      } else {
        bgGrad.addColorStop(0, '#FFFFFF')
        bgGrad.addColorStop(0.45, '#FDFBF9')
        bgGrad.addColorStop(1, '#F7F1EB')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient warm glows
      const glow1 = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 160 * scale)
      glow1.addColorStop(0, isDark ? 'rgba(196, 138, 93, 0.28)' : 'rgba(167, 116, 80, 0.22)')
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, width, height)

      const glow2 = ctx.createRadialGradient(40 * scale, height - 60 * scale, 0, 40 * scale, height - 60 * scale, 140 * scale)
      glow2.addColorStop(0, isDark ? 'rgba(217, 119, 6, 0.18)' : 'rgba(245, 158, 11, 0.12)')
      glow2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow2
      ctx.fillRect(0, 0, width, height)

      // Hairline luxury border
      ctx.strokeStyle = isDark ? 'rgba(196, 138, 93, 0.35)' : 'rgba(167, 116, 80, 0.25)'
      ctx.lineWidth = 2 * scale
      ctx.stroke()

      // Header row
      ctx.direction = 'rtl'
      ctx.textAlign = 'right'

      // Biopad title
      ctx.fillStyle = isDark ? '#F5EBE1' : '#1C1917'
      ctx.font = `900 ${16 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('بیوپاد • پنجره و نیمه‌عمر کافئین', width - 26 * scale, 40 * scale)

      ctx.fillStyle = isDark ? '#A8998C' : '#78716C'
      ctx.font = `500 ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(dateFormatted, width - 26 * scale, 58 * scale)

      // Cutoff Window Pill (left side)
      ctx.direction = 'ltr'
      ctx.textAlign = 'center'
      const pillW = 96 * scale
      const pillH = 24 * scale
      const pillX = 26 * scale
      const pillY = 32 * scale
      ctx.fillStyle = isDark
        ? isWindowOpen ? 'rgba(180, 83, 9, 0.25)' : 'rgba(255, 255, 255, 0.08)'
        : isWindowOpen ? '#FEF3C7' : '#F5F5F4'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(pillX, pillY, pillW, pillH, 12 * scale) : ctx.rect(pillX, pillY, pillW, pillH)
      ctx.fill()
      ctx.strokeStyle = isDark
        ? isWindowOpen ? 'rgba(245, 158, 11, 0.4)' : 'rgba(255, 255, 255, 0.15)'
        : isWindowOpen ? '#FDE68A' : '#E7E5E4'
      ctx.lineWidth = 1 * scale
      ctx.stroke()

      ctx.fillStyle = isDark
        ? isWindowOpen ? '#FCD34D' : '#D6D3D1'
        : isWindowOpen ? '#92400E' : '#57534E'
      ctx.font = `bold ${10.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(isWindowOpen ? 'پنجره باز ☕' : 'پایان پنجره 🌙', pillX + pillW / 2, pillY + 16.5 * scale)

      // Center Hero Active Caffeine Card
      const heroY = 82 * scale
      const heroW = width - 52 * scale
      const heroH = 110 * scale
      const heroX = 26 * scale

      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, heroY, heroW, heroH, 20 * scale) : ctx.rect(heroX, heroY, heroW, heroH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(196, 138, 93, 0.25)' : 'rgba(167, 116, 80, 0.16)'
      ctx.stroke()

      // Active caffeine number
      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#A8998C' : '#8C5835'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('کافئین فعال خون هم‌اکنون (نیمه‌عمر)', width - 42 * scale, heroY + 28 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#1C1917'
      ctx.font = `900 ${36 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${toPersianDigits(roundedCurrent)}`, width - 42 * scale, heroY + 68 * scale)

      ctx.fillStyle = isDark ? '#C48A5D' : '#A77450'
      ctx.font = `bold ${14 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(' میلی‌گرم', width - 110 * scale, heroY + 65 * scale)

      // Sub-status line
      ctx.fillStyle = isSleepSafe ? '#059669' : '#D97706'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(
        isSleepSafe ? '✓ زیر آستانه ۵۰mg (ایمن برای امواج خواب عمیق)' : '⚠️ نیازمند زمان برای تصفیه کبد قبل از خواب',
        width - 42 * scale,
        heroY + 94 * scale
      )

      // Pharmacokinetic Wave Curve Box
      const curveY = heroY + heroH + 14 * scale
      const curveH = 130 * scale
      ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.25)' : 'rgba(250, 245, 240, 0.85)'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, curveY, heroW, curveH, 18 * scale) : ctx.rect(heroX, curveY, heroW, curveH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(167, 116, 80, 0.15)'
      ctx.stroke()

      // Wave title
      ctx.fillStyle = isDark ? '#D6D3D1' : '#78350F'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('منحنی تجزیه فارماکوکینتیک و آستانه خواب', width - 40 * scale, curveY + 22 * scale)

      // Draw pharmacokinetic exponential curve inside box
      const chartX = heroX + 16 * scale
      const chartY = curveY + 36 * scale
      const chartW = heroW - 32 * scale
      const chartH = 70 * scale

      // Threshold line at 50mg
      const thresholdY = chartY + chartH * 0.65
      ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.45)' : 'rgba(5, 150, 105, 0.45)'
      ctx.lineWidth = 1.5 * scale
      ctx.setLineDash([4 * scale, 4 * scale])
      ctx.beginPath()
      ctx.moveTo(chartX, thresholdY)
      ctx.lineTo(chartX + chartW, thresholdY)
      ctx.stroke()
      ctx.setLineDash([])

      ctx.direction = 'ltr'
      ctx.textAlign = 'left'
      ctx.fillStyle = isDark ? '#34D399' : '#059669'
      ctx.font = `bold ${9 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('آستانه خواب (۵۰mg)', chartX + 4 * scale, thresholdY - 4 * scale)

      // Curve path
      const gradCurve = ctx.createLinearGradient(chartX, chartY, chartX + chartW, chartY)
      gradCurve.addColorStop(0, '#C48A5D')
      gradCurve.addColorStop(0.5, '#A77450')
      gradCurve.addColorStop(1, '#10B981')

      ctx.beginPath()
      ctx.moveTo(chartX, chartY + chartH * 0.8)
      ctx.quadraticCurveTo(chartX + chartW * 0.25, chartY + 6 * scale, chartX + chartW * 0.5, chartY + chartH * 0.45)
      ctx.quadraticCurveTo(chartX + chartW * 0.75, chartY + chartH * 0.75, chartX + chartW, chartY + chartH * 0.85)
      ctx.strokeStyle = gradCurve
      ctx.lineWidth = 3 * scale
      ctx.lineCap = 'round'
      ctx.stroke()

      // Area under curve fill
      const gradArea = ctx.createLinearGradient(chartX, chartY, chartX, chartY + chartH)
      gradArea.addColorStop(0, isDark ? 'rgba(196, 138, 93, 0.3)' : 'rgba(167, 116, 80, 0.2)')
      gradArea.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.lineTo(chartX + chartW, chartY + chartH)
      ctx.lineTo(chartX, chartY + chartH)
      ctx.closePath()
      ctx.fillStyle = gradArea
      ctx.fill()

      // Time ticks on curve
      ctx.direction = 'rtl'
      ctx.textAlign = 'center'
      ctx.fillStyle = isDark ? '#A8998C' : '#8C5835'
      ctx.font = `bold ${9.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('۰۸:۰۰', chartX + 16 * scale, chartY + chartH + 14 * scale)
      ctx.fillText(`قطع: ${cutoffTimeStr}`, chartX + chartW * 0.5, chartY + chartH + 14 * scale)
      ctx.fillText('۲۳:۰۰ خواب', chartX + chartW - 20 * scale, chartY + chartH + 14 * scale)

      // 3 Biometric Tiles Row
      const tilesY = curveY + curveH + 14 * scale
      const tileW = (heroW - 16 * scale) / 3
      const tileH = 68 * scale

      const drawTile = (x, label, val, sublabel, accentColor) => {
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
        ctx.fill()
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(167, 116, 80, 0.18)'
        ctx.lineWidth = 1 * scale
        ctx.stroke()

        ctx.direction = 'rtl'
        ctx.textAlign = 'center'
        ctx.fillStyle = isDark ? '#A8998C' : '#8C5835'
        ctx.font = `bold ${9.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

        ctx.fillStyle = accentColor
        ctx.font = `900 ${15 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

        ctx.fillStyle = isDark ? '#78716C' : '#A8A29E'
        ctx.font = `500 ${8.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
      }

      drawTile(heroX, 'ساعت قطع مصرف', cutoffTimeStr, 'Cutoff Marker', isDark ? '#F59E0B' : '#B45309')
      drawTile(heroX + tileW + 8 * scale, 'کل دریافتی روز', `${toPersianDigits(totalMg)} mg`, `از سقف ${toPersianDigits(targetMg)}`, isDark ? '#FCD34D' : '#8C5835')
      drawTile(heroX + 2 * (tileW + 8 * scale), 'اشغال آدنوزین', `${toPersianDigits(adenosineOccupancy)}٪`, 'گیرنده هوشیاری', isDark ? '#34D399' : '#059669')

      // Bottom Footer Seal
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
      ctx.beginPath()
      ctx.moveTo(heroX, height - 38 * scale)
      ctx.lineTo(width - heroX, height - 38 * scale)
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#A8998C' : '#78716C'
      ctx.font = `bold ${10 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('✓ پایش نیمه‌عمر کافئین و محافظت از خواب عمیق', width - heroX, height - 18 * scale)

      ctx.direction = 'ltr'
      ctx.textAlign = 'left'
      ctx.fillStyle = isDark ? '#78716C' : '#A8A29E'
      ctx.font = `900 ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('BIOPAD PHARMACOKINETICS', heroX, height - 18 * scale)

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
          onCopySuccess?.('تصویر کارت تخصصی کافئین در کلیپ‌بورد کپی شد ✨')
          setTimeout(() => setCopiedImg(false), 2500)
        } else {
          const link = document.createElement('a')
          link.download = `biopad-caffeine-pharmacokinetics-${pDate.year}-${pDate.month}-${pDate.day}.png`
          link.href = canvas.toDataURL('image/png')
          link.click()
          setCopiedImg(true)
          onCopySuccess?.('تصویر کارت با کیفیت بالا ذخیره شد 🖼️')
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
      onCopySuccess?.('خلاصه کافئین کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه تخصصی پنجره کافئین بیوپاد',
          text: shareText,
        })
      } catch {
        handleCopy()
      }
    } else {
      handleCopy()
    }
  }

  const isDark = cardTheme === 'dark'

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

        {/* ===================== THE DEDICATED UGC CAFFEINE STORY CARD ===================== */}
        <div
          ref={cardRef}
          className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
            isDark
              ? 'bg-gradient-to-b from-[#1C1512] via-[#150F0D] to-[#0C0908] text-stone-100 border-[#C48A5D]/30'
              : 'bg-gradient-to-b from-white via-[#FCFAF8] to-[#F7F1EB] text-stone-900 border-[#A77450]/25'
          } ring-1 ring-black/10`}
        >
          {/* Atmospheric Category Glows */}
          <div
            className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-[#C48A5D]/25' : 'bg-[#A77450]/15'
            }`}
          />
          <div
            className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-amber-600/15' : 'bg-amber-500/10'
            }`}
          />

          {/* Top Header Row */}
          <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#A77450] to-[#784728] flex items-center justify-center shadow-md shadow-[#A77450]/25">
                <Icon name="coffee" size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>بیوپاد</span>
                  <span className="w-1 h-1 rounded-full bg-[#A77450]" />
                  <span className={`text-[10px] font-bold ${isDark ? 'text-[#C48A5D]' : 'text-[#8C5835]'}`}>پنجره و نیمه‌عمر کافئین</span>
                </div>
                <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{dateFormatted}</span>
              </div>
            </div>

            <div
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
                isWindowOpen
                  ? isDark
                    ? 'bg-amber-950/60 border-amber-600/40 text-amber-300'
                    : 'bg-amber-50 border-amber-500/30 text-amber-900'
                  : isDark
                    ? 'bg-stone-900 border-stone-700 text-stone-300'
                    : 'bg-stone-100 border-stone-300 text-stone-700'
              }`}
            >
              <span>{isWindowOpen ? 'پنجره باز است' : 'پایان پنجره'}</span>
              <span className="text-amber-500">☕</span>
            </div>
          </div>

          {/* Hero Active Concentration Lockup */}
          <div className="relative z-10 my-4">
            <div
              className={`p-3.5 rounded-2xl border transition-colors ${
                isDark ? 'bg-white/4 border-[#C48A5D]/30' : 'bg-white/80 border-[#A77450]/20 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10.5px] font-bold ${isDark ? 'text-stone-400' : 'text-[#8C5835]'}`}>
                  کافئین فعال خون هم‌اکنون (نیمه‌عمر)
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-[#A77450]/15 text-[#C48A5D] font-black">
                  {toPersianDigits(entriesCount)} نوبت ثبت
                </span>
              </div>

              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-stone-900'}`}>
                  {toPersianDigits(roundedCurrent)}
                </span>
                <span className={`text-xs font-bold ${isDark ? 'text-[#C48A5D]' : 'text-[#8C5835]'}`}>میلی‌گرم در پلاسما</span>
                <span className={`text-[11px] font-mono mr-auto ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>
                  کل: {toPersianDigits(totalMg)} / {toPersianDigits(targetMg)} mg
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
                <span className={`w-2 h-2 rounded-full ${isSleepSafe ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                <span className={isSleepSafe ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : (isDark ? 'text-amber-400' : 'text-amber-800')}>
                  {isSleepSafe ? 'غلظت ایمن برای امواج عمیق خواب (زیر ۵۰ mg)' : 'بالای سقف خواب؛ نیازمند گذر نیمه‌عمر کبد'}
                </span>
              </div>
            </div>
          </div>

          {/* Pharmacokinetic Decay Curve Wave Visualizer */}
          <div
            className={`relative z-10 p-3 rounded-2xl border mb-4 ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-[#FAF5F0]/90 border-[#A77450]/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[11px] font-black ${isDark ? 'text-stone-200' : 'text-[#78350F]'}`}>
                منحنی فارماکوکینتیک و آستانه خواب عمیق
              </span>
              <span className="text-[9.5px] font-mono text-[#A77450] font-bold">Sleep Threshold: 50mg</span>
            </div>

            <div className="relative h-20 w-full">
              <svg className="w-full h-full overflow-visible" viewBox="0 0 300 80">
                {/* 50mg Clinical Threshold Line */}
                <line
                  x1="0"
                  y1="52"
                  x2="300"
                  y2="52"
                  stroke={isDark ? '#10B981' : '#059669'}
                  strokeWidth="1.2"
                  strokeDasharray="4 4"
                  opacity="0.6"
                />
                <text x="4" y="47" fill={isDark ? '#34D399' : '#059669'} fontSize="8" fontWeight="bold">
                  آستانه بالینی خواب (۵۰mg)
                </text>

                {/* Shaded Area under curve */}
                <path
                  d="M 10 65 Q 75 10 150 38 T 290 68 L 290 76 L 10 76 Z"
                  fill={isDark ? 'url(#caffAreaDark)' : 'url(#caffAreaLight)'}
                  opacity="0.4"
                />

                {/* Exponential Clearance Curve */}
                <path
                  d="M 10 65 Q 75 10 150 38 T 290 68"
                  fill="none"
                  stroke="url(#caffCurveGrad)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />

                {/* Peak Consumption Indicator */}
                <circle cx="85" cy="18" r="4.5" fill="#C48A5D" stroke="#FFFFFF" strokeWidth="1.5" />
                <circle cx="150" cy="38" r="3.5" fill="#A77450" />

                <defs>
                  <linearGradient id="caffCurveGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#C49B7A" />
                    <stop offset="40%" stopColor="#A77450" />
                    <stop offset="80%" stopColor="#D97706" />
                    <stop offset="100%" stopColor="#10B981" />
                  </linearGradient>
                  <linearGradient id="caffAreaLight" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#A77450" />
                    <stop offset="100%" stopColor="#FFFFFF" />
                  </linearGradient>
                  <linearGradient id="caffAreaDark" x1="0%" y1="0%" x2="0%" y2="100%">
                    <stop offset="0%" stopColor="#C48A5D" />
                    <stop offset="100%" stopColor="#000000" />
                  </linearGradient>
                </defs>
              </svg>

              {/* Time stamps */}
              <div className="flex items-center justify-between text-[9px] font-mono text-stone-500 mt-1">
                <span>۰۸:۰۰ صبح</span>
                <span className="font-bold text-[#A77450]">قطع مصرف: ساعت {cutoffTimeStr}</span>
                <span>۲۳:۰۰ خواب شبانه</span>
              </div>
            </div>
          </div>

          {/* 3 Specialized Biometric Sub-Cards */}
          <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-[#A77450]/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-stone-400' : 'text-[#8C5835]'}`}>
                ساعت قطع مصرف
              </span>
              <span className={`text-sm font-black font-mono block ${isDark ? 'text-amber-400' : 'text-amber-800'}`}>
                {cutoffTimeStr}
              </span>
              <span className="text-[8.5px] text-stone-500 block mt-0.5">سقف محافظتی</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-[#A77450]/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-stone-400' : 'text-[#8C5835]'}`}>
                دریافت کل روز
              </span>
              <span className={`text-sm font-black font-mono block ${isDark ? 'text-white' : 'text-stone-900'}`}>
                {toPersianDigits(totalMg)}
                <span className="text-[9.5px] font-normal text-stone-500"> mg</span>
              </span>
              <span className="text-[8.5px] text-stone-500 block mt-0.5">{toPersianDigits(pct)}٪ از مجاز</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-[#A77450]/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-stone-400' : 'text-[#8C5835]'}`}>
                اشغال آدنوزین
              </span>
              <span className={`text-sm font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                {toPersianDigits(adenosineOccupancy)}٪
              </span>
              <span className="text-[8.5px] text-stone-500 block mt-0.5">گیرنده خواب</span>
            </div>
          </div>

          {/* Bottom Watermark / Biometric Seal */}
          <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-stone-400' : 'border-black/5 text-stone-500'}`}>
            <div className="flex items-center gap-1.5 font-medium">
              <Icon name="checkCircle" size={12} className={isDark ? 'text-[#C48A5D]' : 'text-[#A77450]'} />
              <span>پایش نیمه‌عمر و امواج دلتای خواب</span>
            </div>
            <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD PHARMACOKINETICS</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleNativeShare}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#A77450] to-[#784728] hover:from-[#94613D] hover:to-[#6E3F22] text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-[#A77450]/25 active:scale-98 transition-all cursor-pointer"
          >
            <Icon name="share" size={16} />
            <span>{copied ? 'کپی شد ✓' : 'اشتراک‌گذاری کارنامه'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyImage}
            disabled={isExporting}
            className={`w-11 h-11 rounded-2xl border transition-all active:scale-95 cursor-pointer shadow-sm flex items-center justify-center ${
              copiedImg
                ? 'bg-[#A77450] text-white border-[#A77450]'
                : 'bg-white/10 hover:bg-white/20 border-white/15 text-white'
            }`}
            title="کپی عکس کارت با کیفیت بالا"
            aria-label="کپی عکس کارت با کیفیت بالا"
          >
            {copiedImg ? <Icon name="check" size={16} /> : <Icon name="image" size={16} />}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-sm"
            title="کپی متن"
            aria-label="کپی متن"
          >
            <Icon name="link" size={16} />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-stone-300 hover:text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-sm"
            title="بستن"
            aria-label="بستن"
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>
      </motion.div>
    </div>
  )
}
