import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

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
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('dark')
  const cardRef = useRef(null)

  if (!isOpen) return null

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const pct = Math.min(100, Math.round((totalProtein / targetProtein) * 100))
  const isDark = cardTheme === 'dark'
  const isMpsTriggered = totalProtein >= targetProtein * 0.85

  const shareText = `🥩 کارنامه تخصصی تغذیه و سنتز پروتئین عضلانی (MPS) در بیوپاد:
🔥 پروتئین دریافتی: ${toPersianDigits(totalProtein)}g از هدف ${toPersianDigits(targetProtein)}g (${toPersianDigits(pct)}٪ تأمین)
⚡ اشباع کراتین فسفات: ${toPersianDigits(creatineTotal)}g از هدف ${toPersianDigits(targetCreatine)}g
💊 پایش ریزمغذی‌ها: ${toPersianDigits(vitaminsCount)} ویتامین و مینرال فعال
🎯 وضعیت متابولیک: ${isMpsTriggered ? 'سنتز پروتئین عضلانی فعال (MPS Triggered) ✓' : 'در حال بارگیری اسیدهای آمینه شاخه‌دار'}
🔬 بهینه‌سازی هایپرتروفی و تعادل مثبت نیتروژن • بیوپاد هلت`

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
        bgGrad.addColorStop(0, '#1C1304')
        bgGrad.addColorStop(0.5, '#120D03')
        bgGrad.addColorStop(1, '#080501')
      } else {
        bgGrad.addColorStop(0, '#FFFFFF')
        bgGrad.addColorStop(0.45, '#FFFDF7')
        bgGrad.addColorStop(1, '#FFF7ED')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient glows (amber / orange)
      const glow1 = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 150 * scale)
      glow1.addColorStop(0, isDark ? 'rgba(245, 158, 11, 0.32)' : 'rgba(245, 158, 11, 0.22)')
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, width, height)

      const glow2 = ctx.createRadialGradient(40 * scale, height - 60 * scale, 0, 40 * scale, height - 60 * scale, 130 * scale)
      glow2.addColorStop(0, isDark ? 'rgba(234, 88, 12, 0.25)' : 'rgba(234, 88, 12, 0.16)')
      glow2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow2
      ctx.fillRect(0, 0, width, height)

      // Border
      ctx.strokeStyle = isDark ? 'rgba(245, 158, 11, 0.35)' : 'rgba(245, 158, 11, 0.25)'
      ctx.lineWidth = 2 * scale
      ctx.stroke()

      // Header row
      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#FEF3C7' : '#78350F'
      ctx.font = `900 ${16 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('بیوپاد • تغذیه و هایپرتروفی پروتئین', width - 26 * scale, 40 * scale)

      ctx.fillStyle = isDark ? '#FCD34D' : '#92400E'
      ctx.font = `500 ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(dateFormatted, width - 26 * scale, 58 * scale)

      // Pill left
      ctx.direction = 'ltr'
      ctx.textAlign = 'center'
      const pillW = 92 * scale
      const pillH = 24 * scale
      const pillX = 26 * scale
      const pillY = 32 * scale
      ctx.fillStyle = isDark ? 'rgba(245, 158, 11, 0.28)' : '#FEF3C7'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(pillX, pillY, pillW, pillH, 12 * scale) : ctx.rect(pillX, pillY, pillW, pillH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(251, 191, 36, 0.45)' : '#FDE68A'
      ctx.lineWidth = 1 * scale
      ctx.stroke()

      ctx.fillStyle = isDark ? '#FDE68A' : '#92400E'
      ctx.font = `bold ${10.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${toPersianDigits(pct)}٪ پروتئین 🔥`, pillX + pillW / 2, pillY + 16.5 * scale)

      // Hero Protein Box
      const heroX = 26 * scale
      const heroY = 82 * scale
      const heroW = width - 52 * scale
      const heroH = 100 * scale

      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, heroY, heroW, heroH, 20 * scale) : ctx.rect(heroX, heroY, heroW, heroH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(245, 158, 11, 0.28)' : 'rgba(245, 158, 11, 0.2)'
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#FDE68A' : '#B45309'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('تأمین اسیدآمینه‌های ضروری و بارگیری پروتئین', width - 42 * scale, heroY + 28 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#1C1917'
      ctx.font = `900 ${36 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`${toPersianDigits(totalProtein)}g`, width - 42 * scale, heroY + 68 * scale)

      ctx.fillStyle = isDark ? '#FBBF24' : '#D97706'
      ctx.font = `bold ${13 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(`از سقف ${toPersianDigits(targetProtein)} گرم`, width - 180 * scale, heroY + 65 * scale)

      ctx.fillStyle = isDark ? '#34D399' : '#059669'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText(
        isMpsTriggered ? '✓ آستانه لوسین و سنتز پروتئین عضلانی (MPS) فعال' : 'در حال تکمیل ذخایر نیتروژن و اسیدآمینه',
        width - 42 * scale,
        heroY + 88 * scale
      )

      // Specialized MPS & Leucine Chamber
      const mpsY = heroY + heroH + 14 * scale
      const mpsH = 140 * scale
      ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(254, 243, 199, 0.65)'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, mpsY, heroW, mpsH, 18 * scale) : ctx.rect(heroX, mpsY, heroW, mpsH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(245, 158, 11, 0.25)'
      ctx.stroke()

      ctx.fillStyle = isDark ? '#FEF3C7' : '#92400E'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('شاخص‌های آنابولیک و بازسازی بافت عضلانی', width - 40 * scale, mpsY + 22 * scale)

      // 3 Progress indicators
      const barY = mpsY + 36 * scale
      const barW = heroW - 32 * scale
      const barX = heroX + 16 * scale

      const drawTrack = (y, name, pctVal, color, desc) => {
        ctx.direction = 'rtl'
        ctx.textAlign = 'right'
        ctx.fillStyle = isDark ? '#FDE68A' : '#78350F'
        ctx.font = `bold ${10 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(name, width - barX - 10 * scale, y + 10 * scale)

        ctx.direction = 'ltr'
        ctx.textAlign = 'right'
        ctx.fillStyle = isDark ? '#D97706' : '#B45309'
        ctx.font = `500 ${8.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(desc, barX + 80 * scale, y + 10 * scale)

        const trackY = y + 14 * scale
        const trackH = 6 * scale
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(barX, trackY, barW, trackH, 3 * scale) : ctx.rect(barX, trackY, barW, trackH)
        ctx.fill()

        ctx.fillStyle = color
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(barX, trackY, (barW * Math.min(100, pctVal)) / 100, trackH, 3 * scale) : ctx.rect(barX, trackY, (barW * Math.min(100, pctVal)) / 100, trackH)
        ctx.fill()
      }

      drawTrack(barY, 'سنتز پروتئین (MPS Trigger)', pct, '#F59E0B', `${toPersianDigits(pct)}٪ فعال‌سازی`)
      drawTrack(barY + 28 * scale, 'کراتین فسفات (Phosphocreatine)', Math.round((creatineTotal / targetCreatine) * 100), '#F97316', `${toPersianDigits(creatineTotal)}g از ${toPersianDigits(targetCreatine)}g`)
      drawTrack(barY + 56 * scale, 'حفاظ ریزمغذی‌ها (Micro-Shield)', Math.min(100, vitaminsCount * 25), '#10B981', `${toPersianDigits(vitaminsCount)} ریزمغذی فعال`)

      // 3 Biometric Tiles
      const tilesY = mpsY + mpsH + 14 * scale
      const tileW = (heroW - 16 * scale) / 3
      const tileH = 68 * scale

      const drawTile = (x, label, val, sublabel, accentColor) => {
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
        ctx.fill()
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(245, 158, 11, 0.2)'
        ctx.lineWidth = 1 * scale
        ctx.stroke()

        ctx.direction = 'rtl'
        ctx.textAlign = 'center'
        ctx.fillStyle = isDark ? '#FCD34D' : '#B45309'
        ctx.font = `bold ${9.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

        ctx.fillStyle = accentColor
        ctx.font = `900 ${14 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

        ctx.fillStyle = isDark ? '#A8A29E' : '#78716C'
        ctx.font = `500 ${8.5 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
        ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
      }

      drawTile(heroX, 'کراتین روزانه', `${toPersianDigits(creatineTotal)}g`, 'اشباع سلولی', isDark ? '#FB923C' : '#EA580C')
      drawTile(heroX + tileW + 8 * scale, 'ریزمغذی‌ها', `${toPersianDigits(vitaminsCount)} قلم`, 'میکرونوترینت', isDark ? '#34D399' : '#059669')
      drawTile(heroX + 2 * (tileW + 8 * scale), 'تعادل نیتروژن', isMpsTriggered ? 'مثبت +' : 'نرمال', 'Anabolic State', isDark ? '#FDE68A' : '#D97706')

      // Bottom Watermark
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
      ctx.beginPath()
      ctx.moveTo(heroX, height - 38 * scale)
      ctx.lineTo(width - heroX, height - 38 * scale)
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#FCD34D' : '#92400E'
      ctx.font = `bold ${10 * scale}px "Vazirmatn", "IRANYekanXFaNum", sans-serif`
      ctx.fillText('✓ تأمین اسیدهای آمینه شاخه‌دار و تحریک هایپرتروفی', width - heroX, height - 18 * scale)

      ctx.direction = 'ltr'
      ctx.textAlign = 'left'
      ctx.fillStyle = isDark ? '#78716C' : '#A8A29E'
      ctx.font = `900 ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('BIOPAD NUTRITION LAB', heroX, height - 18 * scale)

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
          onCopySuccess?.('تصویر کارت تخصصی تغذیه در کلیپ‌بورد کپی شد ✨')
          setTimeout(() => setCopiedImg(false), 2500)
        } else {
          const link = document.createElement('a')
          link.download = `biopad-nutrition-${pDate.year}-${pDate.month}-${pDate.day}.png`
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
      onCopySuccess?.('خلاصه تغذیه کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه تغذیه و پروتئین بیوپاد',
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

        {/* ===================== THE DEDICATED UGC NUTRITION STORY CARD ===================== */}
        <div
          ref={cardRef}
          className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
            isDark
              ? 'bg-gradient-to-b from-[#1C1304] via-[#120D03] to-[#080501] text-amber-100 border-amber-500/30'
              : 'bg-gradient-to-b from-white via-[#FFFDF7] to-[#FFF7ED] text-stone-900 border-amber-500/25'
          } ring-1 ring-black/10`}
        >
          {/* Subtle Ambient Lighting Orbs */}
          <div
            className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-amber-500/20' : 'bg-amber-500/12'
            }`}
          />
          <div
            className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-orange-600/15' : 'bg-orange-500/10'
            }`}
          />

          {/* Top Header Row */}
          <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-md shadow-amber-500/25">
                <Icon name="flame" size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>بیوپاد</span>
                  <span className="w-1 h-1 rounded-full bg-amber-500" />
                  <span className={`text-[10px] font-bold ${isDark ? 'text-amber-400' : 'text-amber-600'}`}>سنتز پروتئین و هایپرتروفی</span>
                </div>
                <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-amber-300/70' : 'text-stone-500'}`}>{dateFormatted}</span>
              </div>
            </div>

            <div
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
                isDark
                  ? 'bg-amber-950/60 border-amber-500/40 text-amber-300'
                  : 'bg-amber-50 border-amber-500/30 text-amber-800'
              }`}
            >
              <span>{toPersianDigits(pct)}٪ پروتئین</span>
              <span className="text-amber-400">🔥</span>
            </div>
          </div>

          {/* Hero Protein Intake Lockup */}
          <div className="relative z-10 my-4">
            <div
              className={`p-3.5 rounded-2xl border transition-colors ${
                isDark ? 'bg-white/4 border-amber-500/30' : 'bg-white/80 border-amber-500/20 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10.5px] font-bold ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                  بارگیری اسیدهای آمینه روزانه
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-amber-500/15 text-amber-400 font-black">
                  {toPersianDigits(pct)}٪ تکمیل
                </span>
              </div>

              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-stone-900'}`}>
                  {toPersianDigits(totalProtein)}g
                </span>
                <span className={`text-xs font-bold ${isDark ? 'text-amber-300' : 'text-amber-600'}`}>پروتئین خالص</span>
                <span className={`text-[11px] font-mono mr-auto ${isDark ? 'text-amber-300/70' : 'text-stone-500'}`}>
                  هدف {toPersianDigits(targetProtein)}g
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
                <span className={`w-2 h-2 rounded-full ${isMpsTriggered ? 'bg-emerald-500' : 'bg-amber-500'} animate-pulse`} />
                <span className={isMpsTriggered ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : (isDark ? 'text-amber-300' : 'text-amber-800')}>
                  {isMpsTriggered ? 'آستانه لوسین فعال • ترشح حداکثری MPS عضلانی ✓' : 'در حال بارگیری اسیدهای آمینه شاخه‌دار BCAA'}
                </span>
              </div>
            </div>
          </div>

          {/* Specialized Anabolic Matrix Indicators */}
          <div
            className={`relative z-10 p-3 rounded-2xl border mb-4 ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-amber-50/70 border-amber-500/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className={`text-[11px] font-black ${isDark ? 'text-amber-200' : 'text-amber-900'}`}>
                ماتریس سنتز بافت و بارگیری سلولی
              </span>
              <span className="text-[9.5px] font-mono text-amber-400 font-bold">MPS & Phosphocreatine</span>
            </div>

            <div className="space-y-2">
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-amber-200' : 'text-amber-900'}>سنتز پروتئین عضلانی (MPS)</span>
                  <span className="text-amber-400 text-[9px]">{toPersianDigits(pct)}٪ فعال‌سازی</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-500" style={{ width: `${pct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-orange-200' : 'text-orange-900'}>اشباع کراتین فسفات</span>
                  <span className="text-orange-400 text-[9px]">{toPersianDigits(creatineTotal)}g از {toPersianDigits(targetCreatine)}g</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-orange-600 to-orange-500"
                    style={{ width: `${Math.min(100, (creatineTotal / targetCreatine) * 100)}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-emerald-200' : 'text-emerald-900'}>حفاظ ریزمغذی‌ها (Micro-Shield)</span>
                  <span className="text-emerald-400 text-[9px]">{toPersianDigits(vitaminsCount)} ریزمغذی فعال</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500"
                    style={{ width: `${Math.min(100, vitaminsCount * 25)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* 3 Specialized Biometric Tiles */}
          <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-amber-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                کراتین روزانه
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-orange-400' : 'text-orange-700'}`}>
                {toPersianDigits(creatineTotal)}g
              </span>
              <span className="text-[8.5px] text-stone-500 block mt-0.5">اشباع سلولی</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-amber-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                ریزمغذی‌ها
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                {toPersianDigits(vitaminsCount)} قلم
              </span>
              <span className="text-[8.5px] text-stone-500 block mt-0.5">ویتامین‌های روز</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-amber-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-amber-300' : 'text-amber-700'}`}>
                تراز نیتروژن
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                {isMpsTriggered ? 'مثبت +' : 'نرمال'}
              </span>
              <span className="text-[8.5px] text-stone-500 block mt-0.5">Anabolic State</span>
            </div>
          </div>

          {/* Bottom Watermark */}
          <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-amber-300/70' : 'border-black/5 text-stone-500'}`}>
            <div className="flex items-center gap-1.5 font-medium">
              <Icon name="checkCircle" size={12} className="text-amber-500" />
              <span>تأمین اسیدهای آمینه ضروری و هایپرتروفی</span>
            </div>
            <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD NUTRITION LAB</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleNativeShare}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-amber-500/25 active:scale-98 transition-all cursor-pointer"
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
                ? 'bg-amber-500 text-stone-950 border-amber-500'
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
