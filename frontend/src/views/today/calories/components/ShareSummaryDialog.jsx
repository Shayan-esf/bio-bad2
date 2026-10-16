import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { toFaNum } from '../../../../domains/calories/calorie-data.js'
import { getPersianDate, toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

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
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('dark')
  const cardRef = useRef(null)

  if (!isOpen) return null

  const remaining = Math.max(0, targetKcal - eatenKcal)
  const pct = Math.min(100, Math.round((eatenKcal / targetKcal) * 100))
  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const isDark = cardTheme === 'dark'

  // Macro calorie math
  const proteinKcal = protein * 4
  const carbsKcal = carbs * 4
  const fatKcal = fat * 9
  const totalMacroKcal = Math.max(1, proteinKcal + carbsKcal + fatKcal)
  const proteinPct = Math.round((proteinKcal / totalMacroKcal) * 100)
  const carbsPct = Math.round((carbsKcal / totalMacroKcal) * 100)
  const fatPct = Math.max(0, 100 - proteinPct - carbsPct)

  const shareText = `🥗 کارنامه تخصصی تراز متابولیک و کالری‌شمار بیوپاد:
🔥 کالری مصرفی: ${toFaNum(eatenKcal)} از سقف ${toFaNum(targetKcal)} kcal (${toFaNum(pct)}٪ بودجه انرژی)
🥩 پروتئین: ${toFaNum(protein)}g (${toFaNum(proteinPct)}٪ کالری)
🍞 کربوهیدرات: ${toFaNum(carbs)}g (${toFaNum(carbsPct)}٪ کالری)
🥑 چربی سالم: ${toFaNum(fat)}g (${toFaNum(fatPct)}٪ کالری)
⚡ وضعیت تراز: ${remaining > 0 ? `${toFaNum(remaining)} کیلوکالری تا سقف مجاز` : 'تکمیل دقیق بودجه کالری ✓'}
📊 پایش ${toFaNum(itemCount)} وعده غذایی • هوش مصنوعی بیوپاد هلت`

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
        bgGrad.addColorStop(0, '#041B15')
        bgGrad.addColorStop(0.5, '#03140F')
        bgGrad.addColorStop(1, '#020A07')
      } else {
        bgGrad.addColorStop(0, '#FFFFFF')
        bgGrad.addColorStop(0.45, '#F7FCF9')
        bgGrad.addColorStop(1, '#EDFAF2')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient glows (emerald / lime)
      const glow1 = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 150 * scale)
      glow1.addColorStop(0, isDark ? 'rgba(16, 185, 129, 0.32)' : 'rgba(16, 185, 129, 0.2)')
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, width, height)

      const glow2 = ctx.createRadialGradient(40 * scale, height - 60 * scale, 0, 40 * scale, height - 60 * scale, 130 * scale)
      glow2.addColorStop(0, isDark ? 'rgba(52, 211, 153, 0.22)' : 'rgba(52, 211, 153, 0.15)')
      glow2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow2
      ctx.fillRect(0, 0, width, height)

      // Border
      ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.35)' : 'rgba(16, 185, 129, 0.25)'
      ctx.lineWidth = 2 * scale
      ctx.stroke()

      // Header row
      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#D1FAE5' : '#064E3B'
      ctx.font = `900 ${16 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('بیوپاد • تراز متابولیک و کالری‌شمار', width - 26 * scale, 40 * scale)

      ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
      ctx.font = `500 ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(dateFormatted, width - 26 * scale, 58 * scale)

      // Pill left
      ctx.direction = 'ltr'
      ctx.textAlign = 'center'
      const pillW = 96 * scale
      const pillH = 24 * scale
      const pillX = 26 * scale
      const pillY = 32 * scale
      ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.28)' : '#ECFDF5'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(pillX, pillY, pillW, pillH, 12 * scale) : ctx.rect(pillX, pillY, pillW, pillH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.45)' : '#A7F3D0'
      ctx.lineWidth = 1 * scale
      ctx.stroke()

      ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
      ctx.font = `bold ${10.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`تکمیل: ${toFaNum(pct)}٪ ✦`, pillX + pillW / 2, pillY + 16.5 * scale)

      // Hero Calorie Lockup
      const heroX = 26 * scale
      const heroY = 82 * scale
      const heroW = width - 52 * scale
      const heroH = 100 * scale

      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, heroY, heroW, heroH, 20 * scale) : ctx.rect(heroX, heroY, heroW, heroH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.28)' : 'rgba(16, 185, 129, 0.2)'
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('انرژی دریافتی در مقابل بودجه متابولیک', width - 42 * scale, heroY + 28 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A'
      ctx.font = `900 ${36 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${toFaNum(eatenKcal)}`, width - 42 * scale, heroY + 68 * scale)

      ctx.fillStyle = isDark ? '#34D399' : '#059669'
      ctx.font = `bold ${13 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`از سقف ${toFaNum(targetKcal)} kcal`, width - 150 * scale, heroY + 65 * scale)

      ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(
        remaining > 0 ? `✓ ${toFaNum(remaining)} کیلوکالری مانده تا سقف بودجه` : '✓ هدف بودجه کالری با موفقیت تکمیل شد',
        width - 42 * scale,
        heroY + 88 * scale
      )

      // Specialized Macro Ratio Spectrum
      const macroY = heroY + heroH + 14 * scale
      const macroH = 140 * scale
      ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(237, 250, 242, 0.7)'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, macroY, heroW, macroH, 18 * scale) : ctx.rect(heroX, macroY, heroW, macroH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(16, 185, 129, 0.25)'
      ctx.stroke()

      ctx.fillStyle = isDark ? '#D1FAE5' : '#064E3B'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('منشور توازن درشت‌مغذی‌ها (Macro Triad)', width - 40 * scale, macroY + 22 * scale)

      const barY = macroY + 36 * scale
      const barW = heroW - 32 * scale
      const barX = heroX + 16 * scale

      const drawMacroRow = (y, name, grams, macroPercent, color, desc) => {
        ctx.direction = 'rtl'
        ctx.textAlign = 'right'
        ctx.fillStyle = isDark ? '#D1FAE5' : '#064E3B'
        ctx.font = `bold ${10 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(name, width - barX - 10 * scale, y + 10 * scale)

        ctx.direction = 'ltr'
        ctx.textAlign = 'right'
        ctx.fillStyle = isDark ? '#6EE7B7' : '#059669'
        ctx.font = `500 ${8.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(`${toFaNum(grams)}g (${toFaNum(macroPercent)}٪)`, barX + 80 * scale, y + 10 * scale)

        const trackY = y + 14 * scale
        const trackH = 6 * scale
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(barX, trackY, barW, trackH, 3 * scale) : ctx.rect(barX, trackY, barW, trackH)
        ctx.fill()

        ctx.fillStyle = color
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(barX, trackY, (barW * Math.min(100, macroPercent)) / 100, trackH, 3 * scale) : ctx.rect(barX, trackY, (barW * Math.min(100, macroPercent)) / 100, trackH)
        ctx.fill()
      }

      drawMacroRow(barY, 'پروتئین (Protein)', protein, proteinPct, '#0284C7', 'تأمین اسیدآمینه')
      drawMacroRow(barY + 28 * scale, 'کربوهیدرات (Carbs)', carbs, carbsPct, '#F59E0B', 'گلیکوژن عضلانی')
      drawMacroRow(barY + 56 * scale, 'چربی سالم (Fat)', fat, fatPct, '#8B5CF6', 'توازن هورمونی')

      // 3 Biometric Tiles
      const tilesY = macroY + macroH + 14 * scale
      const tileW = (heroW - 16 * scale) / 3
      const tileH = 68 * scale

      const drawTile = (x, label, val, sublabel, accentColor) => {
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
        ctx.fill()
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(16, 185, 129, 0.2)'
        ctx.lineWidth = 1 * scale
        ctx.stroke()

        ctx.direction = 'rtl'
        ctx.textAlign = 'center'
        ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
        ctx.font = `bold ${9.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

        ctx.fillStyle = accentColor
        ctx.font = `900 ${14 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B'
        ctx.font = `500 ${8.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
      }

      drawTile(heroX, 'وعده‌ها', `${toFaNum(itemCount)} وعده`, 'ثبت دقیق', isDark ? '#34D399' : '#059669')
      drawTile(heroX + tileW + 8 * scale, 'پروتئین خالص', `${toFaNum(protein)}g`, `${toFaNum(proteinPct)}٪ انرژی`, isDark ? '#38BDF8' : '#0284C7')
      drawTile(heroX + 2 * (tileW + 8 * scale), 'باقی‌مانده', `${toFaNum(remaining)}`, 'kcal تا سقف', isDark ? '#FBBF24' : '#D97706')

      // Bottom Watermark
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
      ctx.beginPath()
      ctx.moveTo(heroX, height - 38 * scale)
      ctx.lineTo(width - heroX, height - 38 * scale)
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
      ctx.font = `bold ${10 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('✓ پایش هوشمند تراز انرژی و درشت‌مغذی‌ها', width - heroX, height - 18 * scale)

      ctx.direction = 'ltr'
      ctx.textAlign = 'left'
      ctx.fillStyle = isDark ? '#64748B' : '#94A3B8'
      ctx.font = `900 ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('BIOPAD METABOLIC LAB', heroX, height - 18 * scale)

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
          onCopySuccess?.('تصویر کارت تخصصی کالری در کلیپ‌بورد کپی شد ✨')
          setTimeout(() => setCopiedImg(false), 2500)
        } else {
          const link = document.createElement('a')
          link.download = `biopad-calories-${pDate.year}-${pDate.month}-${pDate.day}.png`
          link.href = canvas.toDataURL('image/png')
          link.click()
          setCopiedImg(true)
          onCopySuccess?.('تصویر ذخیره شد 🖼️')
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
      onCopySuccess?.('خلاصه تغذیه در کلیپ‌بورد کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه متابولیک و کالری‌شمار بیوپاد',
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

        {/* ===================== THE DEDICATED UGC CALORIE STORY CARD ===================== */}
        <div
          ref={cardRef}
          className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
            isDark
              ? 'bg-gradient-to-b from-[#041B15] via-[#03140F] to-[#020A07] text-emerald-100 border-emerald-500/30'
              : 'bg-gradient-to-b from-white via-[#F7FCF9] to-[#EDFAF2] text-gray-900 border-emerald-500/25'
          } ring-1 ring-black/10`}
        >
          {/* Subtle Ambient Lighting Orbs */}
          <div
            className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-emerald-500/20' : 'bg-emerald-500/12'
            }`}
          />
          <div
            className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-teal-600/15' : 'bg-teal-500/10'
            }`}
          />

          {/* Top Header Row */}
          <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center shadow-md shadow-emerald-500/25">
                <Icon name="apple" size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>بیوپاد</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  <span className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>تراز متابولیک و کالری</span>
                </div>
                <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-emerald-300/70' : 'text-gray-500'}`}>{dateFormatted}</span>
              </div>
            </div>

            <div
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
                isDark
                  ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                  : 'bg-emerald-50 border-emerald-500/30 text-emerald-800'
              }`}
            >
              <span>{toFaNum(pct)}٪ تکمیل</span>
              <span className="text-emerald-400">✦</span>
            </div>
          </div>

          {/* Hero Calorie Intake Lockup */}
          <div className="relative z-10 my-4">
            <div
              className={`p-3.5 rounded-2xl border transition-colors ${
                isDark ? 'bg-white/4 border-emerald-500/30' : 'bg-white/80 border-emerald-500/20 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10.5px] font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                  انرژی دریافتی امروز
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-black">
                  Metabolic Load
                </span>
              </div>

              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {toFaNum(eatenKcal)}
                </span>
                <span className={`text-xs font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`}>kcal</span>
                <span className={`text-[11px] font-mono mr-auto ${isDark ? 'text-emerald-300/70' : 'text-gray-500'}`}>
                  از سقف {toFaNum(targetKcal)} kcal
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className={isDark ? 'text-emerald-300' : 'text-emerald-800'}>
                  {remaining > 0 ? `${toFaNum(remaining)} کیلوکالری مانده تا سقف بودجه مجاز` : 'تکمیل دقیق بودجه کالری روزانه ✓'}
                </span>
              </div>
            </div>
          </div>

          {/* Specialized Macro Triad Spectrum */}
          <div
            className={`relative z-10 p-3 rounded-2xl border mb-4 ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-emerald-50/70 border-emerald-500/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className={`text-[11px] font-black ${isDark ? 'text-emerald-200' : 'text-emerald-900'}`}>
                منشور توازن درشت‌مغذی‌ها
              </span>
              <span className="text-[9.5px] font-mono text-emerald-400 font-bold">Protein • Carbs • Fat</span>
            </div>

            <div className="space-y-2">
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-sky-200' : 'text-sky-900'}>پروتئین (Protein)</span>
                  <span className="text-sky-400 text-[9px]">{toFaNum(protein)}g • {toFaNum(proteinPct)}٪ کالری</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-600 to-sky-500" style={{ width: `${proteinPct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-amber-200' : 'text-amber-900'}>کربوهیدرات (Carbohydrates)</span>
                  <span className="text-amber-400 text-[9px]">{toFaNum(carbs)}g • {toFaNum(carbsPct)}٪ کالری</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-500" style={{ width: `${carbsPct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-purple-200' : 'text-purple-900'}>چربی سالم (Fat)</span>
                  <span className="text-purple-400 text-[9px]">{toFaNum(fat)}g • {toFaNum(fatPct)}٪ کالری</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-purple-600 to-purple-500" style={{ width: `${fatPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* 3 Specialized Biometric Tiles */}
          <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-emerald-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                وعده‌های ثبت‌شده
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {toFaNum(itemCount)} وعده
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">ثبت دقیق</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-emerald-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                پروتئین خالص
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-sky-400' : 'text-sky-700'}`}>
                {toFaNum(protein)}g
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">{toFaNum(proteinPct)}٪ کل کالری</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-emerald-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                مانده تا سقف
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                {toFaNum(remaining)}
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">kcal بودجه آزاد</span>
            </div>
          </div>

          {/* Bottom Watermark */}
          <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-emerald-300/70' : 'border-black/5 text-gray-500'}`}>
            <div className="flex items-center gap-1.5 font-medium">
              <Icon name="checkCircle" size={12} className="text-emerald-500" />
              <span>پایش هوشمند تراز انرژی و درشت‌مغذی‌ها</span>
            </div>
            <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD METABOLIC LAB</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleNativeShare}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 active:scale-98 transition-all cursor-pointer"
          >
            <Icon name="share" size={16} />
            <span>{copied ? 'کپی شد ✓' : 'اشتراک‌گذاری خلاصه'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopyImage}
            disabled={isExporting}
            className={`w-11 h-11 rounded-2xl border transition-all active:scale-95 cursor-pointer shadow-sm flex items-center justify-center ${
              copiedImg
                ? 'bg-emerald-500 text-stone-950 border-emerald-500'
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
