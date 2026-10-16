import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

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
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('light') // 'light' | 'dark'
  const cardRef = useRef(null)

  if (!isOpen) return null

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const remaining = Math.max(0, target - total)
  const clampedPct = Math.min(100, Math.max(0, pct))
  const isDark = cardTheme === 'dark'

  const shareText = `💧 کارنامه تخصصی هیدراتاسیون و الکترولیت در بیوپاد:
🌊 حجم کل مصرفی: ${toPersianDigits(total)} از هدف ${toPersianDigits(target)} میلی‌لیتر (${toPersianDigits(clampedPct)}٪)
⚡ مایعات الکترولیتی حین تمرین: ${toPersianDigits(intraTotal)} میلی‌لیتر
🧂 نوبت‌های مکمل الکترولیت: ${toPersianDigits(electrolytesCount)} نوبت ثبت‌شده
🎯 وضعیت توازن سلولی: ${isMet ? 'هدف روزانه با موفقیت تکمیل شد ✓' : `${toPersianDigits(remaining)} میلی‌لیتر تا هدف روزانه`}
🧬 پایش اسمزی سلول و تعریق ورزشی • هوش مصنوعی بیوپاد`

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
        bgGrad.addColorStop(0, '#091522')
        bgGrad.addColorStop(0.5, '#060E18')
        bgGrad.addColorStop(1, '#03080E')
      } else {
        bgGrad.addColorStop(0, '#FFFFFF')
        bgGrad.addColorStop(0.45, '#F7FAFD')
        bgGrad.addColorStop(1, '#EEF6FC')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient glows
      const glow1 = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 160 * scale)
      glow1.addColorStop(0, isDark ? 'rgba(56, 189, 248, 0.28)' : 'rgba(2, 132, 199, 0.20)')
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, width, height)

      const glow2 = ctx.createRadialGradient(40 * scale, height - 60 * scale, 0, 40 * scale, height - 60 * scale, 140 * scale)
      glow2.addColorStop(0, isDark ? 'rgba(14, 165, 233, 0.20)' : 'rgba(56, 189, 248, 0.14)')
      glow2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow2
      ctx.fillRect(0, 0, width, height)

      // Border
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(2, 132, 199, 0.25)'
      ctx.lineWidth = 2 * scale
      ctx.stroke()

      // Top row
      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#E0F2FE' : '#0F172A'
      ctx.font = `900 ${16 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('بیوپاد • هیدراتاسیون و تعادل اسمزی', width - 26 * scale, 40 * scale)

      ctx.fillStyle = isDark ? '#7DD3FC' : '#64748B'
      ctx.font = `500 ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(dateFormatted, width - 26 * scale, 58 * scale)

      // Pill left
      ctx.direction = 'ltr'
      ctx.textAlign = 'center'
      const pillW = 96 * scale
      const pillH = 24 * scale
      const pillX = 26 * scale
      const pillY = 32 * scale
      ctx.fillStyle = isDark
        ? isMet ? 'rgba(16, 185, 129, 0.25)' : 'rgba(2, 132, 199, 0.25)'
        : isMet ? '#ECFDF5' : '#E0F2FE'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(pillX, pillY, pillW, pillH, 12 * scale) : ctx.rect(pillX, pillY, pillW, pillH)
      ctx.fill()
      ctx.strokeStyle = isDark
        ? isMet ? 'rgba(52, 211, 153, 0.4)' : 'rgba(56, 189, 248, 0.4)'
        : isMet ? '#A7F3D0' : '#BAE6FD'
      ctx.lineWidth = 1 * scale
      ctx.stroke()

      ctx.fillStyle = isDark
        ? isMet ? '#6EE7B7' : '#7DD3FC'
        : isMet ? '#047857' : '#0284C7'
      ctx.font = `bold ${10.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(isMet ? 'تکمیل شد ✓' : `${toPersianDigits(clampedPct)}٪ هیدراته`, pillX + pillW / 2, pillY + 16.5 * scale)

      // Hero Volume Card
      const heroX = 26 * scale
      const heroY = 82 * scale
      const heroW = width - 52 * scale
      const heroH = 100 * scale

      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, heroY, heroW, heroH, 20 * scale) : ctx.rect(heroX, heroY, heroW, heroH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.25)' : 'rgba(2, 132, 199, 0.16)'
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#7DD3FC' : '#0284C7'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('حجم کل مایعات مصرفی روز', width - 42 * scale, heroY + 28 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A'
      ctx.font = `900 ${36 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${toPersianDigits(total)}`, width - 42 * scale, heroY + 68 * scale)

      ctx.fillStyle = isDark ? '#38BDF8' : '#0284C7'
      ctx.font = `bold ${14 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(` از ${toPersianDigits(target)} ml`, width - 130 * scale, heroY + 65 * scale)

      ctx.fillStyle = isMet ? '#059669' : (isDark ? '#38BDF8' : '#0369A1')
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(
        isMet ? '✓ تارگت آبرسانی روزانه به طور کامل تأمین شد' : `${toPersianDigits(remaining)} میلی‌لیتر تا جبران کامل تعریق`,
        width - 42 * scale,
        heroY + 88 * scale
      )

      // Fluid Dynamic Wave Reservoir Container
      const resY = heroY + heroH + 14 * scale
      const resH = 140 * scale
      ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.25)' : 'rgba(240, 249, 255, 0.85)'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, resY, heroW, resH, 18 * scale) : ctx.rect(heroX, resY, heroW, resH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(2, 132, 199, 0.15)'
      ctx.stroke()

      // Header inside reservoir
      ctx.fillStyle = isDark ? '#E0F2FE' : '#0369A1'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('مخزن دینامیک توازن سیالات و الکترولیت', width - 40 * scale, resY + 22 * scale)

      // Draw the wave fluid reservoir
      const tankX = heroX + 16 * scale
      const tankY = resY + 36 * scale
      const tankW = heroW - 32 * scale
      const tankH = 80 * scale

      // Reservoir background chamber
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.03)' : '#E2E8F0'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(tankX, tankY, tankW, tankH, 12 * scale) : ctx.rect(tankX, tankY, tankW, tankH)
      ctx.fill()

      // Fluid height based on pct
      const fluidH = (tankH * clampedPct) / 100
      const fluidTop = tankY + tankH - fluidH

      ctx.save()
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(tankX, tankY, tankW, tankH, 12 * scale) : ctx.rect(tankX, tankY, tankW, tankH)
      ctx.clip()

      // Fluid gradient
      const fluidGrad = ctx.createLinearGradient(tankX, fluidTop, tankX, tankY + tankH)
      fluidGrad.addColorStop(0, '#38BDF8')
      fluidGrad.addColorStop(0.5, '#0284C7')
      fluidGrad.addColorStop(1, '#0369A1')
      ctx.fillStyle = fluidGrad

      // Draw wavy fluid top
      ctx.beginPath()
      ctx.moveTo(tankX, tankY + tankH)
      ctx.lineTo(tankX, fluidTop + 4 * scale)
      ctx.bezierCurveTo(
        tankX + tankW * 0.25, fluidTop - 4 * scale,
        tankX + tankW * 0.75, fluidTop + 8 * scale,
        tankX + tankW, fluidTop + 2 * scale
      )
      ctx.lineTo(tankX + tankW, tankY + tankH)
      ctx.closePath()
      ctx.fill()

      // Osmotic Bubbles
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)'
      ctx.beginPath()
      ctx.arc(tankX + 40 * scale, fluidTop + fluidH * 0.5, 4 * scale, 0, Math.PI * 2)
      ctx.arc(tankX + 110 * scale, fluidTop + fluidH * 0.3, 3 * scale, 0, Math.PI * 2)
      ctx.arc(tankX + 180 * scale, fluidTop + fluidH * 0.6, 5 * scale, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()

      // Percentage label inside tank
      ctx.direction = 'rtl'
      ctx.textAlign = 'center'
      ctx.fillStyle = '#FFFFFF'
      ctx.font = `900 ${16 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${toPersianDigits(clampedPct)}٪ پرشدگی مخزن سلولی`, tankX + tankW / 2, tankY + tankH / 2 + 5 * scale)

      // 3 Biometric Tiles
      const tilesY = resY + resH + 14 * scale
      const tileW = (heroW - 16 * scale) / 3
      const tileH = 68 * scale

      const drawTile = (x, label, val, sublabel, accentColor) => {
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
        ctx.fill()
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(2, 132, 199, 0.18)'
        ctx.lineWidth = 1 * scale
        ctx.stroke()

        ctx.direction = 'rtl'
        ctx.textAlign = 'center'
        ctx.fillStyle = isDark ? '#7DD3FC' : '#0284C7'
        ctx.font = `bold ${9.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

        ctx.fillStyle = accentColor
        ctx.font = `900 ${15 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B'
        ctx.font = `500 ${8.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
      }

      drawTile(heroX, 'آب حین تمرین', `${toPersianDigits(intraTotal)} ml`, 'Intra-workout', isDark ? '#38BDF8' : '#0284C7')
      drawTile(heroX + tileW + 8 * scale, 'مکمل الکترولیت', `${toPersianDigits(electrolytesCount)} نوبت`, 'Na+ / K+ Balance', isDark ? '#F59E0B' : '#D97706')
      drawTile(heroX + 2 * (tileW + 8 * scale), 'مانده تا تارگت', `${toPersianDigits(remaining)} ml`, 'Remaining', isDark ? '#34D399' : '#059669')

      // Bottom Watermark
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
      ctx.beginPath()
      ctx.moveTo(heroX, height - 38 * scale)
      ctx.lineTo(width - heroX, height - 38 * scale)
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#7DD3FC' : '#64748B'
      ctx.font = `bold ${10 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('✓ پایش توازن مایعات و تعریق سلولی', width - heroX, height - 18 * scale)

      ctx.direction = 'ltr'
      ctx.textAlign = 'left'
      ctx.fillStyle = isDark ? '#64748B' : '#94A3B8'
      ctx.font = `900 ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('BIOPAD HYDRATION', heroX, height - 18 * scale)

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
          onCopySuccess?.('تصویر کارت هیدراتاسیون در کلیپ‌بورد کپی شد ✨')
          setTimeout(() => setCopiedImg(false), 2500)
        } else {
          const link = document.createElement('a')
          link.download = `biopad-hydration-${pDate.year}-${pDate.month}-${pDate.day}.png`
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
      onCopySuccess?.('خلاصه هیدراتاسیون کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه تخصصی هیدراتاسیون بیوپاد',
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

        {/* ===================== THE DEDICATED UGC HYDRATION STORY CARD ===================== */}
        <div
          ref={cardRef}
          className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
            isDark
              ? 'bg-gradient-to-b from-[#091522] via-[#060E18] to-[#03080E] text-sky-100 border-sky-500/30'
              : 'bg-gradient-to-b from-white via-[#F7FAFD] to-[#EEF6FC] text-gray-900 border-sky-500/25'
          } ring-1 ring-black/10`}
        >
          {/* Subtle Ambient Lighting Orbs */}
          <div
            className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-sky-500/25' : 'bg-sky-500/15'
            }`}
          />
          <div
            className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-blue-600/15' : 'bg-blue-500/10'
            }`}
          />

          {/* Top Header Row */}
          <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-sky-500 to-blue-600 flex items-center justify-center shadow-md shadow-sky-500/25">
                <Icon name="drop" size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>بیوپاد</span>
                  <span className="w-1 h-1 rounded-full bg-sky-500" />
                  <span className={`text-[10px] font-bold ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>هیدراتاسیون و الکترولیت</span>
                </div>
                <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-sky-300/70' : 'text-gray-500'}`}>{dateFormatted}</span>
              </div>
            </div>

            <div
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
                isMet
                  ? isDark
                    ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                    : 'bg-emerald-50 border-emerald-500/30 text-emerald-800'
                  : isDark
                    ? 'bg-sky-950/60 border-sky-500/40 text-sky-300'
                    : 'bg-sky-50 border-sky-500/30 text-sky-800'
              }`}
            >
              <span>{isMet ? 'تکمیل هدف 🎉' : `${toPersianDigits(clampedPct)}٪ تکمیل`}</span>
              <span className="text-sky-500">💧</span>
            </div>
          </div>

          {/* Hero Intake Lockup */}
          <div className="relative z-10 my-4">
            <div
              className={`p-3.5 rounded-2xl border transition-colors ${
                isDark ? 'bg-white/4 border-sky-500/30' : 'bg-white/80 border-sky-500/20 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10.5px] font-bold ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
                  حجم کل مایعات مصرفی روز
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-sky-500/15 text-sky-400 font-black">
                  تارگت: {toPersianDigits(target)} ml
                </span>
              </div>

              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {toPersianDigits(total)}
                </span>
                <span className={`text-xs font-bold ${isDark ? 'text-sky-400' : 'text-sky-600'}`}>میلی‌لیتر آب و الکترولیت</span>
                <span className={`text-[11px] font-mono mr-auto ${isDark ? 'text-sky-300/70' : 'text-gray-500'}`}>
                  {toPersianDigits(clampedPct)}٪ تارگت
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
                <span className={`w-2 h-2 rounded-full ${isMet ? 'bg-emerald-500' : 'bg-sky-500'} animate-pulse`} />
                <span className={isMet ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : (isDark ? 'text-sky-300' : 'text-sky-800')}>
                  {isMet ? 'تارگت آبرسانی روزانه به طور کامل تأمین شد ✓' : `${toPersianDigits(remaining)} میلی‌لیتر مانده تا جبران کامل تعریق`}
                </span>
              </div>
            </div>
          </div>

          {/* Specialized Fluid Dynamic Reservoir Tank */}
          <div
            className={`relative z-10 p-3 rounded-2xl border mb-4 ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-sky-50/70 border-sky-500/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className={`text-[11px] font-black ${isDark ? 'text-sky-200' : 'text-sky-900'}`}>
                مخزن زیستی توازن مایعات و تعریق
              </span>
              <span className="text-[9.5px] font-mono text-sky-500 font-bold">Cellular Osmotic Wave</span>
            </div>

            {/* Graduated reservoir chamber */}
            <div className="relative h-20 w-full rounded-xl overflow-hidden bg-black/10 dark:bg-white/5 border border-sky-500/20">
              {/* Fluid wave */}
              <div
                className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-sky-600 via-sky-500 to-sky-400 transition-all duration-700 ease-out"
                style={{ height: `${clampedPct}%` }}
              >
                {/* Wave crest */}
                <svg className="absolute -top-2 inset-x-0 w-full h-3 text-sky-400 fill-current opacity-80" preserveAspectRatio="none" viewBox="0 0 100 12">
                  <path d="M0 6 C 25 12, 75 0, 100 6 L 100 12 L 0 12 Z" />
                </svg>
              </div>

              {/* Inside label */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-xs font-black font-mono text-white drop-shadow-sm px-3 py-1 rounded-full bg-black/25 backdrop-blur-xs">
                  {toPersianDigits(clampedPct)}٪ توازن اشباع هیدراتاسیون
                </span>
              </div>
            </div>
          </div>

          {/* 3 Specialized Biometric Tiles */}
          <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-sky-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
                آب حین تمرین
              </span>
              <span className={`text-sm font-black font-mono block ${isDark ? 'text-white' : 'text-gray-900'}`}>
                {toPersianDigits(intraTotal)}
                <span className="text-[9.5px] font-normal text-gray-500"> ml</span>
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">Intra-workout</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-sky-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
                مکمل الکترولیت
              </span>
              <span className={`text-sm font-black font-mono block ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                {toPersianDigits(electrolytesCount)}
                <span className="text-[9.5px] font-normal text-gray-500"> نوبت</span>
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">سدیم و پتاسیم</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-sky-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-sky-300' : 'text-sky-700'}`}>
                مانده تا هدف
              </span>
              <span className={`text-sm font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                {toPersianDigits(remaining)}
                <span className="text-[9.5px] font-normal text-gray-500"> ml</span>
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">توازن اسمزی</span>
            </div>
          </div>

          {/* Bottom Watermark */}
          <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-sky-300/70' : 'border-black/5 text-gray-500'}`}>
            <div className="flex items-center gap-1.5 font-medium">
              <Icon name="checkCircle" size={12} className="text-sky-500" />
              <span>توازن اسمزی و شادابی بافت سلولی</span>
            </div>
            <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD HYDRATION</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleNativeShare}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-sky-500/25 active:scale-98 transition-all cursor-pointer"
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
                ? 'bg-sky-500 text-white border-sky-500'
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
