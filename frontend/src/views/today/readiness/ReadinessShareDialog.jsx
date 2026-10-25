import { useState, useRef } from 'react'
import { motion } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '../../../lib/i18n/persian-date.js'
import { fmtNum } from '../../../lib/i18n/format.js'
import { t, useLang, baseLang, getLang, dateLocale } from '../../../lib/i18n/i18n.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function ReadinessShareDialog({
  isOpen,
  onClose,
  score = 85,
  label,
  labelFa = 'شارژ بهینه و اوج توان',
  sleepScore = 90,
  moodScore = 80,
  strainScore = 85,
  prescription = 'امروز آماده اجرای تمرینات پرفشار و افزایش رکورد (PR) هستید.',
  onCopySuccess,
}) {
  useLang()
  const isFa = baseLang(getLang()) === 'fa'
  const displayLabel = label || labelFa || t('Optimal Recovery & Peak CNS Output')

  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('dark')
  const cardRef = useRef(null)

  if (!isOpen) return null

  const dateFormatted = isFa
    ? (() => {
        const pDate = getPersianDate(new Date())
        return `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
      })()
    : new Date().toLocaleDateString(dateLocale(), { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

  const isDark = cardTheme === 'dark'

  const shareText = isFa
    ? `⚡ کارنامه اختصاصی باتری آمادگی و انرژی بیولوژیک در بیوپاد:
🔋 شاخص ریکاوری و توان روز: ${toPersianDigits(score)}٪ (${displayLabel})
🌙 سهم خواب و بازسازی شبانه: ${toPersianDigits(sleepScore)}٪
🧘 توازن سیستم عصبی خودکار (HRV/Mood): ${toPersianDigits(moodScore)}٪
🏋️ آمادگی عصبی‌عضلانی: ${toPersianDigits(strainScore)}٪
📋 نسخه تمرینی پیشنهادی: ${prescription}
🔬 سنجش ۳ بعدی زیست‌انرژی • بیوپاد هلت`
    : `⚡ BioPad Daily CNS Readiness & Biological Energy Card:
🔋 Daily Recovery & Readiness: ${fmtNum(score)}% (${displayLabel})
🌙 Sleep & Overnight Restoration: ${fmtNum(sleepScore)}%
🧘 Autonomic Nervous Balance (HRV/Mood): ${fmtNum(moodScore)}%
🏋️ Neuromuscular Capacity: ${fmtNum(strainScore)}%
📋 Daily Prescription: ${prescription}
🔬 3D Bio-Energy Assessment • BioPad Health`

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
        bgGrad.addColorStop(0, '#041B14')
        bgGrad.addColorStop(0.5, '#03120E')
        bgGrad.addColorStop(1, '#020907')
      } else {
        bgGrad.addColorStop(0, '#FFFFFF')
        bgGrad.addColorStop(0.45, '#F7FCF9')
        bgGrad.addColorStop(1, '#EDFAF2')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient glows (emerald / teal)
      const glow1 = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 160 * scale)
      glow1.addColorStop(0, isDark ? 'rgba(16, 185, 129, 0.35)' : 'rgba(16, 185, 129, 0.22)')
      glow1.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow1
      ctx.fillRect(0, 0, width, height)

      const glow2 = ctx.createRadialGradient(40 * scale, height - 60 * scale, 0, 40 * scale, height - 60 * scale, 140 * scale)
      glow2.addColorStop(0, isDark ? 'rgba(20, 184, 166, 0.25)' : 'rgba(20, 184, 166, 0.16)')
      glow2.addColorStop(1, 'rgba(0, 0, 0, 0)')
      ctx.fillStyle = glow2
      ctx.fillRect(0, 0, width, height)

      // Border
      ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.35)' : 'rgba(16, 185, 129, 0.25)'
      ctx.lineWidth = 2 * scale
      ctx.stroke()

      // Header row
      ctx.direction = isFa ? 'rtl' : 'ltr'
      ctx.textAlign = isFa ? 'right' : 'left'
      ctx.fillStyle = isDark ? '#D1FAE5' : '#064E3B'
      ctx.font = `900 ${16 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      const headerTitle = isFa ? 'بیوپاد • باتری آمادگی و زیست‌انرژی' : 'BioPad • CNS Battery & Readiness'
      ctx.fillText(headerTitle, isFa ? width - 26 * scale : 26 * scale, 40 * scale)

      ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
      ctx.font = `500 ${11 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      ctx.fillText(dateFormatted, isFa ? width - 26 * scale : 26 * scale, 58 * scale)

      // Pill
      ctx.direction = 'ltr'
      ctx.textAlign = 'center'
      const pillW = 96 * scale
      const pillH = 24 * scale
      const pillX = isFa ? 26 * scale : width - 26 * scale - pillW
      const pillY = 32 * scale
      ctx.fillStyle = isDark ? 'rgba(16, 185, 129, 0.28)' : '#ECFDF5'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(pillX, pillY, pillW, pillH, 12 * scale) : ctx.rect(pillX, pillY, pillW, pillH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.45)' : '#A7F3D0'
      ctx.lineWidth = 1 * scale
      ctx.stroke()

      ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
      ctx.font = `bold ${10.5 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      ctx.fillText(`${fmtNum(score)}% ⚡`, pillX + pillW / 2, pillY + 16.5 * scale)

      // Hero Bio-Battery Box
      const heroX = 26 * scale
      const heroY = 82 * scale
      const heroW = width - 52 * scale
      const heroH = 104 * scale

      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, heroY, heroW, heroH, 20 * scale) : ctx.rect(heroX, heroY, heroW, heroH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(16, 185, 129, 0.28)' : 'rgba(16, 185, 129, 0.2)'
      ctx.stroke()

      ctx.direction = isFa ? 'rtl' : 'ltr'
      ctx.textAlign = isFa ? 'right' : 'left'
      ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      const recoveryTitle = isFa ? 'پتانسیل ریکاوری و توان عضلانی-عصبی' : 'Neuromuscular Recovery Potential'
      ctx.fillText(recoveryTitle, isFa ? width - 42 * scale : heroX + 16 * scale, heroY + 28 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A'
      ctx.font = `900 ${36 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      ctx.fillText(`${fmtNum(score)}%`, isFa ? width - 42 * scale : heroX + 16 * scale, heroY + 68 * scale)

      ctx.fillStyle = isDark ? '#34D399' : '#059669'
      ctx.font = `bold ${13 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      ctx.fillText(displayLabel, isFa ? width - 150 * scale : heroX + 130 * scale, heroY + 65 * scale)

      // 4-Segment 3D battery glyph
      const batX = isFa ? heroX + 16 * scale : width - heroX - 90 * scale
      const batY = heroY + 44 * scale
      const batW = 74 * scale
      const batH = 30 * scale
      ctx.fillStyle = isDark ? 'rgba(0,0,0,0.4)' : '#E2E8F0'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(batX, batY, batW, batH, 6 * scale) : ctx.rect(batX, batY, batW, batH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(52, 211, 153, 0.4)' : '#CBD5E1'
      ctx.lineWidth = 1.5 * scale
      ctx.stroke()

      // Battery nipple
      ctx.fillStyle = isDark ? '#34D399' : '#94A3B8'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(batX - 4 * scale, batY + 9 * scale, 4 * scale, 12 * scale, 2 * scale) : ctx.rect(batX - 4 * scale, batY + 9 * scale, 4 * scale, 12 * scale)
      ctx.fill()

      // Segments
      const filledBars = score >= 85 ? 4 : score >= 65 ? 3 : score >= 40 ? 2 : 1
      for (let i = 0; i < 4; i++) {
        const segX = batX + batW - (i + 1) * 16.5 * scale
        const segY = batY + 3.5 * scale
        const segW = 13 * scale
        const segH = batH - 7 * scale
        if (i < filledBars) {
          ctx.fillStyle = i === 3 ? '#10B981' : i === 2 ? '#34D399' : i === 1 ? '#6EE7B7' : '#A7F3D0'
          ctx.beginPath()
          ctx.roundRect ? ctx.roundRect(segX, segY, segW, segH, 3 * scale) : ctx.rect(segX, segY, segW, segH)
          ctx.fill()
        }
      }

      // Prescription Banner
      ctx.direction = isFa ? 'rtl' : 'ltr'
      ctx.textAlign = isFa ? 'right' : 'left'
      ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
      ctx.font = `500 ${10 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      const shortPrescription = prescription.length > 55 ? `${prescription.slice(0, 52)}...` : prescription
      ctx.fillText(`✦ ${shortPrescription}`, isFa ? width - 42 * scale : heroX + 16 * scale, heroY + 92 * scale)

      // Tri-Pillar Section
      const pillarY = heroY + heroH + 14 * scale
      const pillarH = 108 * scale
      ctx.fillStyle = isDark ? 'rgba(0, 0, 0, 0.35)' : 'rgba(236, 253, 245, 0.7)'
      ctx.beginPath()
      ctx.roundRect ? ctx.roundRect(heroX, pillarY, heroW, pillarH, 20 * scale) : ctx.rect(heroX, pillarY, heroW, pillarH)
      ctx.fill()
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(16, 185, 129, 0.25)'
      ctx.stroke()

      ctx.fillStyle = isDark ? '#D1FAE5' : '#064E3B'
      ctx.font = `bold ${11 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      const pillarSectionTitle = isFa ? 'توازن سه‌گانه ارکان آمادگی (Tri-Pillar Balance)' : 'Tri-Pillar Biological Equilibrium'
      ctx.fillText(pillarSectionTitle, isFa ? width - 40 * scale : heroX + 16 * scale, pillarY + 22 * scale)

      const barY = pillarY + 36 * scale
      const barW = heroW - 32 * scale
      const barX = heroX + 16 * scale

      const drawPillarTrack = (y, name, pctVal, color, desc) => {
        ctx.direction = isFa ? 'rtl' : 'ltr'
        ctx.textAlign = isFa ? 'right' : 'left'
        ctx.fillStyle = isDark ? '#A7F3D0' : '#064E3B'
        ctx.font = `bold ${10 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
        ctx.fillText(name, isFa ? width - barX - 10 * scale : barX + 10 * scale, y + 10 * scale)

        ctx.direction = isFa ? 'ltr' : 'rtl'
        ctx.textAlign = isFa ? 'right' : 'left'
        ctx.fillStyle = isDark ? '#6EE7B7' : '#059669'
        ctx.font = `500 ${8.5 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
        ctx.fillText(desc, isFa ? barX + 80 * scale : width - barX - 80 * scale, y + 10 * scale)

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

      drawPillarTrack(barY, isFa ? 'کیفیت خواب دیشب (Sleep Rebound)' : 'Sleep Rebound', sleepScore, '#0284C7', `${fmtNum(sleepScore)}%`)
      drawPillarTrack(barY + 28 * scale, isFa ? 'آرامش روانی و مود (Autonomic Tone)' : 'Autonomic Tone', moodScore, '#10B981', `${fmtNum(moodScore)}%`)
      drawPillarTrack(barY + 56 * scale, isFa ? 'آمادگی عضلانی (Muscular Capacity)' : 'Muscular Capacity', strainScore, '#F59E0B', `${fmtNum(strainScore)}%`)

      // 3 Biometric Tiles
      const tilesY = pillarY + pillarH + 14 * scale
      const tileW = (heroW - 16 * scale) / 3
      const tileH = 68 * scale

      const drawTile = (x, tileLabel, val, sublabel, accentColor) => {
        ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.04)' : '#FFFFFF'
        ctx.beginPath()
        ctx.roundRect ? ctx.roundRect(x, tilesY, tileW, tileH, 16 * scale) : ctx.rect(x, tilesY, tileW, tileH)
        ctx.fill()
        ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(16, 185, 129, 0.2)'
        ctx.lineWidth = 1 * scale
        ctx.stroke()

        ctx.direction = isFa ? 'rtl' : 'ltr'
        ctx.textAlign = 'center'
        ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
        ctx.font = `bold ${9.5 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
        ctx.fillText(tileLabel, x + tileW / 2, tilesY + 20 * scale)

        ctx.fillStyle = accentColor
        ctx.font = `900 ${14 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
        ctx.fillText(val, x + tileW / 2, tilesY + 42 * scale)

        ctx.fillStyle = isDark ? '#94A3B8' : '#64748B'
        ctx.font = `500 ${8.5 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
        ctx.fillText(sublabel, x + tileW / 2, tilesY + 58 * scale)
      }

      drawTile(heroX, isFa ? 'خواب شبانه' : 'Sleep', `${fmtNum(sleepScore)}%`, isFa ? 'بازسازی سلولی' : 'Cellular', isDark ? '#38BDF8' : '#0284C7')
      drawTile(heroX + tileW + 8 * scale, isFa ? 'سیستم خودمختار' : 'Autonomic', `${fmtNum(moodScore)}%`, isFa ? 'توازن HRV' : 'HRV Balance', isDark ? '#34D399' : '#059669')
      drawTile(heroX + 2 * (tileW + 8 * scale), isFa ? 'استقامت عضله' : 'Muscle', `${fmtNum(strainScore)}%`, isFa ? 'بار تجمعی' : 'Strain', isDark ? '#FBBF24' : '#D97706')

      // Bottom Watermark
      ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
      ctx.beginPath()
      ctx.moveTo(heroX, height - 38 * scale)
      ctx.lineTo(width - heroX, height - 38 * scale)
      ctx.stroke()

      ctx.direction = isFa ? 'rtl' : 'ltr'
      ctx.textAlign = isFa ? 'right' : 'left'
      ctx.fillStyle = isDark ? '#6EE7B7' : '#059669'
      ctx.font = `bold ${8.5 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      const footerTag = isFa ? 'سنجش ۳ بعدی توان زیستی • BIOPAD' : '3D Bio-Energy Assessment • BIOPAD'
      ctx.fillText(footerTag, isFa ? width - 26 * scale : 26 * scale, height - 18 * scale)

      ctx.direction = isFa ? 'ltr' : 'rtl'
      ctx.textAlign = isFa ? 'left' : 'right'
      ctx.fillStyle = isDark ? '#34D399' : '#047857'
      ctx.font = `900 ${8.5 * scale}px "Vazirmatn", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif`
      ctx.fillText('BIOPAD HEALTH LAB', isFa ? 26 * scale : width - 26 * scale, height - 18 * scale)

      ctx.restore()

      canvas.toBlob(async blob => {
        if (!blob) return
        try {
          if (navigator.clipboard && window.ClipboardItem) {
            await navigator.clipboard.write([
              new window.ClipboardItem({ 'image/png': blob }),
            ])
            setCopiedImg(true)
            if (onCopySuccess) onCopySuccess(t('Card image copied to clipboard ✦'))
            setTimeout(() => setCopiedImg(false), 2400)
          } else {
            const url = URL.createObjectURL(blob)
            const a = document.createElement('a')
            a.href = url
            a.download = `biopad-readiness-${new Date().toISOString().slice(0, 10)}.png`
            a.click()
            URL.revokeObjectURL(url)
            if (onCopySuccess) onCopySuccess(t('Image downloaded ✦'))
          }
        } catch {
          const url = URL.createObjectURL(blob)
          const a = document.createElement('a')
          a.href = url
          a.download = `biopad-readiness-${new Date().toISOString().slice(0, 10)}.png`
          a.click()
          URL.revokeObjectURL(url)
          if (onCopySuccess) onCopySuccess(t('Image downloaded ✦'))
        } finally {
          setIsExporting(false)
        }
      }, 'image/png')
    } catch {
      setIsExporting(false)
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      if (onCopySuccess) onCopySuccess(t('Readiness summary copied ✦'))
      setTimeout(() => setCopied(false), 2400)
    } catch {
      // Fallback
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: t('BioPad CNS Battery & Readiness'),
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
      style={{ direction: isFa ? 'rtl' : 'ltr' }}
      onClick={e => {
        if (e.target === e.currentTarget) onClose()
      }}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.93, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.93, y: 14 }}
        transition={{ type: 'spring', damping: 26, stiffness: 340 }}
        className="w-full max-w-[360px] my-auto text-start"
      >
        {/* Style Selector Pill */}
        <div className="mb-2.5 flex items-center justify-between px-1">
          <span className="text-[11px] font-bold text-stone-300">{t('Card Theme')}</span>
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-full border border-white/10">
            <button
              type="button"
              onClick={() => setCardTheme('dark')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                isDark ? 'bg-emerald-500 text-stone-950 font-black shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              {t('Emerald Obsidian')}
            </button>
            <button
              type="button"
              onClick={() => setCardTheme('light')}
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
                !isDark ? 'bg-emerald-100 text-stone-900 shadow-xs' : 'text-stone-400 hover:text-white'
              }`}
            >
              {t('Biogenic Ivory')}
            </button>
          </div>
        </div>

        {/* Dedicated Story Card */}
        <div
          ref={cardRef}
          className={`relative rounded-[32px] overflow-hidden p-5 transition-colors duration-300 shadow-2xl border ${
            isDark
              ? 'bg-gradient-to-b from-[#041B14] via-[#03120E] to-[#020907] text-emerald-100 border-emerald-500/30'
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
                <Icon name="bolt" size={16} className="text-white" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className={`text-xs font-black tracking-tight ${isDark ? 'text-white' : 'text-gray-900'}`}>{t('BioPad')}</span>
                  <span className="w-1 h-1 rounded-full bg-emerald-500" />
                  <span className={`text-[10px] font-bold ${isDark ? 'text-emerald-400' : 'text-emerald-600'}`}>{t('Readiness & Bio-Battery')}</span>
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
              <span>{t('Charge {0}%', fmtNum(score))}</span>
              <span className="text-emerald-400">⚡</span>
            </div>
          </div>

          {/* Hero Bio-Battery Readout Lockup */}
          <div className="relative z-10 my-4">
            <div
              className={`p-3.5 rounded-2xl border transition-colors ${
                isDark ? 'bg-white/4 border-emerald-500/30' : 'bg-white/80 border-emerald-500/20 shadow-2xs'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className={`text-[10.5px] font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                  {t('Recovery & Performance Index')}
                </span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 font-black">
                  Bio-Battery
                </span>
              </div>

              <div className="mt-1 flex items-baseline gap-2">
                <span className={`text-4xl font-black font-mono tracking-tight leading-none ${isDark ? 'text-white' : 'text-gray-900'}`}>
                  {fmtNum(score)}%
                </span>
                <span className={`text-xs font-bold ${isDark ? 'text-emerald-300' : 'text-emerald-600'}`}>{displayLabel}</span>
              </div>

              {/* 3D Segmented Battery Bar */}
              <div className="mt-3 flex items-center gap-1.5 p-1 rounded-xl bg-black/20 border border-white/5">
                {[1, 2, 3, 4].map(seg => {
                  const isFilled = seg <= (score >= 85 ? 4 : score >= 65 ? 3 : score >= 40 ? 2 : 1)
                  return (
                    <div
                      key={seg}
                      className={`flex-1 h-3 rounded-lg transition-all duration-500 ${
                        isFilled
                          ? 'bg-gradient-to-r from-emerald-500 to-teal-400 shadow-xs shadow-emerald-500/40'
                          : 'bg-white/5'
                      }`}
                    />
                  )
                })}
              </div>

              <div className="mt-2.5 flex items-center gap-1.5 text-[10.5px] font-bold">
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className={isDark ? 'text-emerald-300' : 'text-emerald-800'}>
                  {prescription}
                </span>
              </div>
            </div>
          </div>

          {/* Tri-Pillar Biological Equilibrium */}
          <div
            className={`relative z-10 p-3 rounded-2xl border mb-4 ${
              isDark ? 'bg-black/30 border-white/10' : 'bg-emerald-50/70 border-emerald-500/20'
            }`}
          >
            <div className="flex items-center justify-between mb-2.5">
              <span className={`text-[11px] font-black ${isDark ? 'text-emerald-200' : 'text-emerald-900'}`}>
                {t('Tri-Pillar Biological Equilibrium')}
              </span>
              <span className="text-[9.5px] font-mono text-emerald-400 font-bold">Sleep • Mood • Strain</span>
            </div>

            <div className="space-y-2">
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-sky-200' : 'text-sky-900'}>{t('Nocturnal Sleep (Sleep Rebound)')}</span>
                  <span className="text-sky-400 text-[9px]">{fmtNum(sleepScore)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-sky-600 to-sky-500" style={{ width: `${sleepScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-emerald-200' : 'text-emerald-900'}>{t('Mental Calm & Mood (Autonomic Tone)')}</span>
                  <span className="text-emerald-400 text-[9px]">{fmtNum(moodScore)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-emerald-600 to-emerald-500" style={{ width: `${moodScore}%` }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-[10px] font-bold mb-1">
                  <span className={isDark ? 'text-amber-200' : 'text-amber-900'}>{t('Muscle Capacity (Strain Load)')}</span>
                  <span className="text-amber-400 text-[9px]">{fmtNum(strainScore)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-black/15 dark:bg-white/10 overflow-hidden">
                  <div className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-500" style={{ width: `${strainScore}%` }} />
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
                {t('Sleep')}
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-sky-400' : 'text-sky-700'}`}>
                {fmtNum(sleepScore)}%
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">{t('Cellular Repair')}</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-emerald-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                {t('Autonomic')}
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-emerald-400' : 'text-emerald-700'}`}>
                {fmtNum(moodScore)}%
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">{t('HRV Balance')}</span>
            </div>

            <div
              className={`p-2.5 rounded-2xl border text-center ${
                isDark ? 'bg-white/4 border-white/10' : 'bg-white/90 border-emerald-500/20 shadow-2xs'
              }`}
            >
              <span className={`text-[9.5px] font-bold block mb-1 ${isDark ? 'text-emerald-300' : 'text-emerald-700'}`}>
                {t('Muscles')}
              </span>
              <span className={`text-xs font-black font-mono block ${isDark ? 'text-amber-400' : 'text-amber-700'}`}>
                {fmtNum(strainScore)}%
              </span>
              <span className="text-[8.5px] text-gray-500 block mt-0.5">{t('Strain Load')}</span>
            </div>
          </div>

          {/* Bottom Watermark */}
          <div className={`relative z-10 pt-3 border-t flex items-center justify-between text-[10px] ${isDark ? 'border-white/10 text-emerald-300/70' : 'border-black/5 text-gray-500'}`}>
            <div className="flex items-center gap-1.5 font-medium">
              <Icon name="checkCircle" size={12} className="text-emerald-500" />
              <span>{t('Bioenergetic assessment & homeostatic monitoring')}</span>
            </div>
            <span className="font-mono tracking-wider font-bold opacity-75">BIOPAD READINESS LAB</span>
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
            <span>{copied ? t('Copied ✓') : t('Share summary')}</span>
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
            title={t('Copy card image')}
            aria-label={t('Copy card image')}
          >
            {copiedImg ? <Icon name="check" size={16} /> : <Icon name="image" size={16} />}
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-sm"
            title={t('Copy text')}
            aria-label={t('Copy text')}
          >
            <Icon name="link" size={16} />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="w-11 h-11 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/15 text-stone-300 hover:text-white flex items-center justify-center transition-all active:scale-95 cursor-pointer shadow-sm"
            title={t('Close')}
            aria-label={t('Close')}
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>
      </motion.div>
    </div>
  )
}
