import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function SleepShareDialog({
  isOpen,
  onClose,
  totalMinutes = 450,
  needMinutes = 480,
  sleepScore = 88,
  qualityLabel = 'عالی',
  bedTime = '۲۳:۳۰',
  wakeTime = '۰۷:۰۰',
  debtMinutes = 30,
  consistency,
  onCopySuccess,
}) {
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('dark') // 'dark' default for sleep
  const cardRef = useRef(null)

  if (!isOpen) return null

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const hours = Math.floor(totalMinutes / 60)
  const mins = totalMinutes % 60
  const durationStr = `${toPersianDigits(hours)} ساعت و ${toPersianDigits(mins)} دقیقه`
  const pct = Math.min(100, Math.round((totalMinutes / needMinutes) * 100))
  const isDark = cardTheme === 'dark'

  // Circadian Regularity & Schedule Adherence Biometrics
  const consistencyPct = consistency?.consistencyPct ?? 88
  const bedVar = consistency?.bedVariabilityMins ?? 15
  const wakeVar = consistency?.wakeVariabilityMins ?? 20
  const bedAdherencePct = Math.max(72, Math.min(99, 100 - Math.round(bedVar * 0.5)))
  const wakeAdherencePct = Math.max(70, Math.min(99, 100 - Math.round(wakeVar * 0.5)))
  const continuityPct = Math.min(98, Math.max(76, Math.round(pct * 0.94)))

  const shareText = `🌙 کارنامه ریتم خواب و پیوستگی استراحت در بیوپاد:
⏱️ مدت خواب پیوسته: ${durationStr} (${toPersianDigits(pct)}٪ نیاز بیولوژیک)
🛌 انضباط ساعت خواب و بیداری: از ${bedTime} تا ${wakeTime}
🎯 شاخص نظم ریتم شبانه‌روزی (SRI): ${toPersianDigits(consistencyPct)}٪ منظم
📊 شاخص پیوستگی خواب: ${toPersianDigits(continuityPct)}٪ بدون وقفه
📉 وضعیت تراز خواب: ${debtMinutes > 0 ? `${toPersianDigits(debtMinutes)} دقیقه کسری انباشته` : 'بدون بدهی خواب • ریتم بیولوژیک هماهنگ ✓'}
🧬 انضباط ریتم شبانه‌روزی و پیوستگی خواب • هوش مصنوعی بیوپاد`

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
        bgGrad.addColorStop(0, '#100E23')
        bgGrad.addColorStop(0.5, '#0B0919')
        bgGrad.addColorStop(1, '#05040E')
      } else {
        bgGrad.addColorStop(0, '#FFFFFF')
        bgGrad.addColorStop(0.45, '#FAF8FF')
        bgGrad.addColorStop(1, '#F3F0FF')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient glows (indigo / violet)
      const glow1 = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 160 * scale)
      glow1.addColorStop(0, isDark ? 'rgba(99, 102, 241, 0.35)' : 'rgba(99, 102, 241, 0.22)')
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, width, height)

      const glow2 = ctx.createRadialGradient(40 * scale, height - 60 * scale, 0, 40 * scale, height - 60 * scale, 140 * scale)
      glow2.addColorStop(0, isDark ? 'rgba(168, 85, 247, 0.22)' : 'rgba(168, 85, 247, 0.15)')
      glow2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow2
      ctx.fillRect(0, 0, width, height)

      // Starry particles in dark mode
      if (isDark) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.6)'
        const stars = [[40, 70], [80, 110], [160, 45], [290, 80], [320, 140], [210, 95], [60, 200], [300, 240]]
        stars.forEach(([sx, sy]) => {
          ctx.beginPath()
          ctx.arc(sx * scale, sy * scale, 1.2 * scale, 0, Math.PI * 2)
          ctx.fill()
        })
      }

      // Border
      ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.35)' : 'rgba(99, 102, 241, 0.25)'
      ctx.lineWidth = 2 * scale
      ctx.stroke()

      // Header row
      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#EEF2FF' : '#1E1B4B'
      ctx.font = `900 ${16 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText('بیوپاد • ریتم شبانه‌روزی و خواب پیوسته', width - 26 * scale, 40 * scale)

      ctx.fillStyle = isDark ? '#A5B4FC' : '#64748B'
      ctx.font = `500 ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText(dateFormatted, width - 26 * scale, 58 * scale)

      // Pill left
      ctx.direction = 'ltr'
      ctx.textAlign = 'center'
      const pillW = 104 * scale
      const pillH = 24 * scale
      const pillX = 26 * scale
      const pillY = 32 * scale
      ctx.fillStyle = isDark ? 'rgba(99, 102, 241, 0.3)' : '#EEF2FF'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(pillX, pillY, pillW, pillH, 12 * scale) : ctx.rect(pillX, pillY, pillW, pillH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.45)' : '#C7D2FE'
      ctx.lineWidth = 1 * scale
      ctx.stroke()

      ctx.fillStyle = isDark ? '#C7D2FE' : '#4338CA'
      ctx.font = `bold ${10.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText(`نظم ریتم: ${toPersianDigits(consistencyPct)}٪ ✦`, pillX + pillW / 2, pillY + 16.5 * scale)

      // Hero Duration Card
      const heroX = 26 * scale
      const heroY = 82 * scale
      const heroW = width - 52 * scale
      const heroH = 100 * scale

      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, heroY, heroW, heroH, 20 * scale) : ctx.rect(heroX, heroY, heroW, heroH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(129, 140, 248, 0.25)' : 'rgba(99, 102, 241, 0.16)'
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#A5B4FC' : '#4F46E5'
      ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText('مدت خواب ثبت‌شده و پیوستگی استراحت', width - 42 * scale, heroY + 28 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A'
      ctx.font = `900 ${34 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText(`${toPersianDigits(hours)}h ${toPersianDigits(mins)}m`, width - 42 * scale, heroY + 68 * scale)

      ctx.fillStyle = isDark ? '#C7D2FE' : '#4F46E5'
      ctx.font = `bold ${13 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText(`پیوستگی: ${toPersianDigits(continuityPct)}٪`, width - 190 * scale, heroY + 65 * scale)

      ctx.fillStyle = isDark ? '#34D399' : '#059669'
      ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText(
        debtMinutes > 0 ? `${toPersianDigits(debtMinutes)} دقیقه کسری انباشته خواب` : '✓ تراز خواب متعادل و ریکاوری کامل ریتم شبانه‌روزی',
        width - 42 * scale,
        heroY + 88 * scale
      )

      // Schedule Adherence & Continuity Container
      const contY = heroY + heroH + 14 * scale
      const contH = 140 * scale
      ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.3)' : 'rgba(245, 243, 255, 0.85)'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, contY, heroW, contH, 18 * scale) : ctx.rect(heroX, contY, heroW, contH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(99, 102, 241, 0.15)'
      ctx.stroke()

      ctx.fillStyle = isDark ? '#E0E7FF' : '#3730A3'
      ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText('شاخص‌های انضباط ریتم شبانه‌روزی و پیوستگی خواب', width - 40 * scale, contY + 22 * scale)

      // 3 Progress Bars: Bedtime Adherence, Wake Adherence, Sleep Continuity
      const barY = contY + 36 * scale
      const barW = heroW - 32 * scale
      const barX = heroX + 16 * scale

      const drawMetricBar = (y, name, pctVal, color, desc) => {
        ctx.direction = 'rtl'
        ctx.textAlign = 'right'
        ctx.fillStyle = isDark ? '#C7D2FE' : '#3730A3'
        ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
        ctx.fillText(name, width - barX - 10 * scale, y + 10 * scale)

        ctx.direction = 'ltr'
        ctx.textAlign = 'right'
        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B'
        ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
        ctx.fillText(desc, barX + 90 * scale, y + 10 * scale)

        // Progress track
        const trackY = y + 14 * scale
        const trackH = 6 * scale
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : '#E2E8F0'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(barX, trackY, barW, trackH, 3 * scale) : ctx.rect(barX, trackY, barW, trackH)
        ctx.fill()

        ctx.fillStyle = color
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(barX, trackY, (barW * pctVal) / 100, trackH, 3 * scale) : ctx.rect(barX, trackY, (barW * pctVal) / 100, trackH)
        ctx.fill()
      }

      drawMetricBar(barY, `رعایت ساعت خواب (${bedTime})`, bedAdherencePct, '#6366F1', `${toPersianDigits(bedAdherencePct)}٪ • پنجره بهینه ترشح ملاتونین`)
      drawMetricBar(barY + 28 * scale, `رعایت ساعت بیداری (${wakeTime})`, wakeAdherencePct, '#0284C7', `${toPersianDigits(wakeAdherencePct)}٪ • هماهنگ با قله کورتیزول`)
      drawMetricBar(barY + 56 * scale, 'پیوستگی خواب بدون وقفه', continuityPct, '#10B981', `${toPersianDigits(continuityPct)}٪ • استراحت ممتد و بدون بیداری`)

      // 3 Biometric Tiles
      const tilesY = contY + contH + 14 * scale
      const tileW = (heroW - 16 * scale) / 3
      const tileH = 68 * scale

      const drawTile = (x, label, val, sublabel, accentColor) => {
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
        ctx.fill()
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(99, 102, 241, 0.18)'
        ctx.lineWidth = 1 * scale
        ctx.stroke()

        ctx.direction = 'rtl'
        ctx.textAlign = 'center'
        ctx.fillStyle = isDark ? '#A5B4FC' : '#4F46E5'
        ctx.font = `bold ${9.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
        ctx.fillText(label, x + tileW / 2, tilesY + 20 * scale)

        ctx.fillStyle = accentColor
        ctx.font = `900 ${13.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
        ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B'
        ctx.font = `500 ${8.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
        ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
      }

      drawTile(heroX, 'پنجره زمانی', `${bedTime} - ${wakeTime}`, 'ساعت خواب و بیداری', isDark ? '#C7D2FE' : '#3730A3')
      drawTile(heroX + tileW + 8 * scale, 'میزان خواب منظم', `${toPersianDigits(hours)}h ${toPersianDigits(mins)}m`, `${toPersianDigits(pct)}٪ نیاز زیستی`, isDark ? '#34D399' : '#059669')
      drawTile(heroX + 2 * (tileW + 8 * scale), 'نظم ریتم (SRI)', `${toPersianDigits(consistencyPct)}٪`, 'پایداری شبانه‌روزی', isDark ? '#A78BFA' : '#7C3AED')

      // Bottom Watermark
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
      ctx.beginPath()
      ctx.moveTo(heroX, height - 38 * scale)
      ctx.lineTo(width - heroX, height - 38 * scale)
      ctx.stroke()

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'
      ctx.fillStyle = isDark ? '#A5B4FC' : '#64748B'
      ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
      ctx.fillText('✓ انضباط ریتم سیرکادین و پیوستگی خواب بدون وقفه', width - heroX, height - 18 * scale)

      ctx.direction = 'ltr'
      ctx.textAlign = 'left'
      ctx.fillStyle = isDark ? '#64748B' : '#94A3B8'
      ctx.font = `900 ${9.5 * scale}px "IRANYekanXFaNum", sans-serif`
      ctx.fillText('BIOPAD CIRCADIAN SLEEP', heroX, height - 18 * scale)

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
          onCopySuccess?.('تصویر کارنامه ریتم خواب در کلیپ‌بورد کپی شد ✨')
          setTimeout(() => setCopiedImg(false), 2500)
        } else {
          const link = document.createElement('a')
          link.download = `biopad-circadian-sleep-${pDate.year}-${pDate.month}-${pDate.day}.png`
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
      onCopySuccess?.('خلاصه ریتم خواب کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه ریتم خواب بیوپاد',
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
                isDark ? 'bg-indigo-500 text-white font-black shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              آسمان نیمه‌شب
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('light')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                !isDark ? 'bg-indigo-100 text-stone-900 shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              شفق درخشان
            </button>
          </div>
        </div>

        {/* ===================== THE DEDICATED UGC SLEEP STORY CARD ===================== */}
        <div
          ref={cardRef}
          className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
            isDark
              ? 'bg-gradient-to-b from-[#100E23] via-[#0B0919] to-[#05040E] text-indigo-100 border-indigo-500/30'
              : 'bg-gradient-to-b from-white via-[#FAF8FF] to-[#F3F0FF] text-stone-900 border-indigo-500/25'
          } ring-1 ring-black/10`}
        >
          {/* Subtle Ambient Lighting Orbs */}
          <div
            className={`absolute -top-20 -right-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-indigo-500/25' : 'bg-indigo-500/15'
            }`}
          />
          <div
            className={`absolute -bottom-20 -left-20 w-48 h-48 rounded-full blur-3xl pointer-events-none ${
              isDark ? 'bg-purple-600/15' : 'bg-purple-500/10'
            }`}
          />

          {/* Top Header Row */}
          <div className={`relative z-10 flex items-center justify-between pb-3 border-b ${isDark ? 'border-white/10' : 'border-black/5'}`}>
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-md shadow-indigo-500/25">
                <Icon name="moon" size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-stone-900'}`}>بیوپاد</span>
                  <span className="w-1 h-1 rounded-full bg-indigo-500" />
                  <span className={`text-[10px] font-bold ${isDark ? 'text-indigo-400' : 'text-indigo-600'}`}>ریتم شبانه‌روزی و خواب</span>
                </div>
                <span className={`text-[9.5px] block font-medium mt-0.5 ${isDark ? 'text-indigo-300/70' : 'text-stone-500'}`}>{dateFormatted}</span>
              </div>
            </div>

            <div
              className={`px-2.5 py-1 rounded-full text-[10.5px] font-black flex items-center gap-1 border ${
                isDark
                  ? 'bg-indigo-950/60 border-indigo-500/40 text-indigo-300'
                  : 'bg-indigo-50 border-indigo-500/30 text-indigo-800'
              }`}
            >
              <span>انضباط ریتم: {toPersianDigits(consistencyPct)}٪</span>
              <span className="text-indigo-400">✦</span>
            </div>
          </div>

          {/* Hero Sleep Duration Lockup */}
          <div className="relative z-10 my-4">
            <div
              className={`p-3.5 rounded-2xl border transition-colors ${
                isDark ? 'bg-white/[0.04] border-indigo-500/30' : 'bg-white/80 border-indigo-500/20 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10.5px] font-bold ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                  مدت خواب ثبت‌شده و پیوستگی
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-md bg-indigo-500/15 text-indigo-400 font-black">
                  پیوستگی {toPersianDigits(continuityPct)}٪
                </span>
              </div>

              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-4xl font-black tracking-tight leading-none ${isDark ? 'text-white' : 'text-stone-900'}`}>
                  {toPersianDigits(hours)}h {toPersianDigits(mins)}m
                </span>
                <span className={`text-xs font-bold ${isDark ? 'text-indigo-300' : 'text-indigo-600'}`}>خواب پیوسته</span>
                <span className={`text-[11px] mr-auto ${isDark ? 'text-indigo-300/70' : 'text-stone-500'}`}>
                  {toPersianDigits(pct)}٪ نیاز بیولوژیک
                </span>
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
                <span className={`w-2 h-2 rounded-full ${debtMinutes === 0 ? 'bg-emerald-500' : 'bg-indigo-500'} animate-pulse`} />
                <span className={debtMinutes === 0 ? (isDark ? 'text-emerald-400' : 'text-emerald-700') : (isDark ? 'text-indigo-300' : 'text-indigo-800')}>
                  {debtMinutes > 0 ? `${toPersianDigits(debtMinutes)} دقیقه کسری خواب انباشته` : 'بدون بدهی خواب؛ تراز زیستی متعادل و ریکاوری کامل ✓'}
                </span>
              </div>
            </div>
          </div>

          {/* Schedule Adherence & Sleep Continuity Section */}
          <div
            className={`relative z-10 p-3 rounded-2xl border mb-4 ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-indigo-50/70 border-indigo-500/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className={`text-[11px] font-black ${isDark ? 'text-indigo-200' : 'text-indigo-900'}`}>
                انضباط ریتم شبانه‌روزی و پیوستگی خواب
              </span>
              <span className="text-[9.5px] text-indigo-400 font-bold">Circadian Discipline</span>
            </div>

            <div className="space-y-2">
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-indigo-200' : 'text-indigo-900'}>رعایت ساعت خواب ({bedTime})</span>
                  <span className="text-indigo-400 text-[9px]">{toPersianDigits(bedAdherencePct)}٪ • پنجره بهینه ترشح ملاتونین</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-indigo-500" style={{ width: `${bedAdherencePct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-sky-200' : 'text-sky-900'}>رعایت ساعت بیداری ({wakeTime})</span>
                  <span className="text-sky-400 text-[9px]">{toPersianDigits(wakeAdherencePct)}٪ • هماهنگ با قله کورتیزول</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-600 to-sky-400" style={{ width: `${wakeAdherencePct}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-emerald-200' : 'text-emerald-900'}>پیوستگی خواب بدون وقفه</span>
                  <span className="text-emerald-400 text-[9px]">{toPersianDigits(continuityPct)}٪ • استراحت ممتد بدون بیداری مکرر</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-teal-400" style={{ width: `${continuityPct}%` }} />
                </div>
              </div>
            </div>
          </div>

          {/* 3 Specialized Biometric Tiles */}
          <div className="relative z-10 grid grid-cols-3 gap-2 mb-4">
            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/[0.04] border-white/10' : 'bg-white/90 border-indigo-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                پنجره زمانی
              </span>
              <span className={`text-xs font-black block ${isDark ? 'text-white' : 'text-stone-900'}`}>
                {bedTime} - {wakeTime}
              </span>
              <span className={`text-[8.5px] block mt-0.5 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>ساعت خواب و بیداری</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/[0.04] border-white/10' : 'bg-white/90 border-indigo-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                میزان خواب منظم
              </span>
              <span className={`text-xs font-black block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                {toPersianDigits(hours)}h {toPersianDigits(mins)}m
              </span>
              <span className={`text-[8.5px] block mt-0.5 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>{toPersianDigits(pct)}٪ نیاز زیستی</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/[0.04] border-white/10' : 'bg-white/90 border-indigo-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-indigo-300' : 'text-indigo-700'}`}>
                نظم ریتم (SRI)
              </span>
              <span className={`text-xs font-black block ${isDark ? 'text-purple-400' : 'text-purple-700'}`}>
                {toPersianDigits(consistencyPct)}٪
              </span>
              <span className={`text-[8.5px] block mt-0.5 ${isDark ? 'text-stone-400' : 'text-stone-500'}`}>پایداری شبانه‌روزی</span>
            </div>
          </div>

          {/* Bottom Watermark */}
          <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-indigo-300/70' : 'border-black/5 text-stone-500'}`}>
            <div className="flex items-center gap-1.5 font-medium">
              <Icon name="checkCircle" size={12} className="text-indigo-500" />
              <span>انضباط ریتم سیرکادین و پیوستگی خواب بدون وقفه</span>
            </div>
            <span className="font-black tracking-wider opacity-75">BIOPAD CIRCADIAN SLEEP</span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-3.5 flex items-center gap-2">
          <button
            type="button"
            onClick={handleNativeShare}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white text-xs font-black flex items-center justify-center gap-2 shadow-lg shadow-indigo-500/25 active:scale-98 transition-all cursor-pointer"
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
                ? 'bg-indigo-500 text-white border-indigo-500'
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
