import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { drawNutritionCardDetails } from './nutrition-card-details.js'

export async function copyNutritionCardImage({
  isExporting,
  setIsExporting,
  cardTheme,
  dateFormatted,
  pct,
  totalProtein,
  targetProtein,
  creatineTotal,
  targetCreatine,
  vitaminsCount,
  isMpsTriggered,
  pDate,
  onCopySuccess,
  setCopiedImg,
  handleCopy,
}) {
  if (isExporting) return
  setIsExporting(true)
  try {
    const isDark = cardTheme === 'dark'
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
    ctx.font = `900 ${16 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText('بیوپاد • تغذیه و هایپرتروفی پروتئین', width - 26 * scale, 40 * scale)

    ctx.fillStyle = isDark ? '#FCD34D' : '#92400E'
    ctx.font = `500 ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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
    ctx.font = `bold ${10.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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
    ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText('تأمین اسیدآمینه‌های ضروری و بارگیری پروتئین', width - 42 * scale, heroY + 28 * scale)

    ctx.fillStyle = isDark ? '#FFFFFF' : '#1C1917'
    ctx.font = `900 ${36 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(`${toPersianDigits(totalProtein)}g`, width - 42 * scale, heroY + 68 * scale)

    ctx.fillStyle = isDark ? '#FBBF24' : '#D97706'
    ctx.font = `bold ${13 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(`از سقف ${toPersianDigits(targetProtein)} گرم`, width - 180 * scale, heroY + 65 * scale)

    ctx.fillStyle = isDark ? '#34D399' : '#059669'
    ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(
      isMpsTriggered ? '✓ آستانه لوسین و سنتز پروتئین عضلانی (MPS) فعال' : 'در حال تکمیل ذخایر نیتروژن و اسیدآمینه',
      width - 42 * scale,
      heroY + 88 * scale
    )

    drawNutritionCardDetails(ctx, { width, scale, isDark, heroX, heroW, heroY, heroH, pct, creatineTotal, targetCreatine, vitaminsCount, isMpsTriggered })

    // Bottom Watermark
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
    ctx.beginPath()
    ctx.moveTo(heroX, height - 38 * scale)
    ctx.lineTo(width - heroX, height - 38 * scale)
    ctx.stroke()

    ctx.direction = 'rtl'
    ctx.textAlign = 'right'
    ctx.fillStyle = isDark ? '#FCD34D' : '#92400E'
    ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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