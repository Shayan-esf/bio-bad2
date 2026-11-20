import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { drawHydrationCardDetails } from './hydration-card-details.js'

export async function copyHydrationCardImage({
  isExporting,
  setIsExporting,
  cardTheme,
  dateFormatted,
  isMet,
  clampedPct,
  total,
  target,
  intraTotal,
  electrolytesCount,
  remaining,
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
    ctx.font = `900 ${16 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText('بیوپاد • هیدراتاسیون و تعادل اسمزی', width - 26 * scale, 40 * scale)

    ctx.fillStyle = isDark ? '#7DD3FC' : '#64748B'
    ctx.font = `500 ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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
    ctx.font = `bold ${10.5 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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
    ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText('حجم کل مایعات مصرفی روز', width - 42 * scale, heroY + 28 * scale)

    ctx.fillStyle = isDark ? '#FFFFFF' : '#0F172A'
    ctx.font = `900 ${36 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(`${toPersianDigits(total)}`, width - 42 * scale, heroY + 68 * scale)

    ctx.fillStyle = isDark ? '#38BDF8' : '#0284C7'
    ctx.font = `bold ${14 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(` از ${toPersianDigits(target)} ml`, width - 130 * scale, heroY + 65 * scale)

    ctx.fillStyle = isMet ? '#059669' : (isDark ? '#38BDF8' : '#0369A1')
    ctx.font = `bold ${11 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
    ctx.fillText(
      isMet ? '✓ تارگت آبرسانی روزانه به طور کامل تأمین شد' : `${toPersianDigits(remaining)} میلی‌لیتر تا جبران کامل تعریق`,
      width - 42 * scale,
      heroY + 88 * scale
    )

    drawHydrationCardDetails(ctx, { width, scale, isDark, heroX, heroY, heroW, heroH, clampedPct, intraTotal, electrolytesCount, remaining })

    // Bottom Watermark
    ctx.strokeStyle = isDark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(0, 0, 0, 0.06)'
    ctx.beginPath()
    ctx.moveTo(heroX, height - 38 * scale)
    ctx.lineTo(width - heroX, height - 38 * scale)
    ctx.stroke()

    ctx.direction = 'rtl'
    ctx.textAlign = 'right'
    ctx.fillStyle = isDark ? '#7DD3FC' : '#64748B'
    ctx.font = `bold ${10 * scale}px "IRANYekanXFaNum", "IRANYekanX", sans-serif`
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