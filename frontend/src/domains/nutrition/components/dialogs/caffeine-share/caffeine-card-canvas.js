import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { drawCaffeineCardDetails } from './caffeine-card-details.js'

export async function copyCaffeineCardImage({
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
}) {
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
    ctx.font = `900 ${16 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText('بیوپاد • پنجره و نیمه‌عمر کافئین', width - 26 * scale, 40 * scale)

    ctx.fillStyle = isDark ? '#A8998C' : '#78716C'
    ctx.font = `500 ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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
    ctx.font = `bold ${10.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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
    ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText('کافئین فعال خون هم‌اکنون (نیمه‌عمر)', width - 42 * scale, heroY + 28 * scale)

    ctx.fillStyle = isDark ? '#FFFFFF' : '#1C1917'
    ctx.font = `900 ${36 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(`${toPersianDigits(roundedCurrent)}`, width - 42 * scale, heroY + 68 * scale)

    ctx.fillStyle = isDark ? '#C48A5D' : '#A77450'
    ctx.font = `bold ${14 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(' میلی‌گرم', width - 110 * scale, heroY + 65 * scale)

    // Sub-status line
    ctx.fillStyle = isSleepSafe ? '#059669' : '#D97706'
    ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(
      isSleepSafe ? '✓ زیر آستانه ۵۰mg (ایمن برای امواج خواب عمیق)' : '⚠️ نیازمند زمان برای تصفیه کبد قبل از خواب',
      width - 42 * scale,
      heroY + 94 * scale
    )

    drawCaffeineCardDetails(ctx, { width, scale, isDark, heroX, heroW, heroY, heroH, cutoffTimeStr, totalMg, targetMg, adenosineOccupancy })

    // Bottom Footer Seal
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
    ctx.beginPath()
    ctx.moveTo(heroX, height - 38 * scale)
    ctx.lineTo(width - heroX, height - 38 * scale)
    ctx.stroke()

    ctx.direction = 'rtl'
    ctx.textAlign = 'right'
    ctx.fillStyle = isDark ? '#A8998C' : '#78716C'
    ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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