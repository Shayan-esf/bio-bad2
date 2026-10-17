import { useState, useRef, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits, getPersianDate } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'

export default function DietUgcShareModal({
  isOpen,
  onClose,
  todayRegimenData,
  onCopySuccess,
}) {
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('dark')
  const cardRef = useRef(null)

  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen || !todayRegimenData) return null

  const { dayName, regimen, planTitle, author } = todayRegimenData
  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const isDark = cardTheme === 'dark'

  const targetKcal = regimen?.targetKcal || 2000
  const protein = regimen?.proteinGrams || 0
  const carbs = regimen?.carbsGrams || 0
  const fat = regimen?.fatGrams || 0
  const isRest = !!regimen?.isRestDay

  const meals = regimen?.meals || {}
  const mealSlots = [
    { key: 'breakfast', label: 'صبحانه', items: meals.breakfast || [] },
    { key: 'lunch', label: 'ناهار', items: meals.lunch || [] },
    { key: 'dinner', label: 'شام', items: meals.dinner || [] },
    { key: 'snack', label: 'میان‌وعده', items: meals.snack || [] },
  ]
  const totalMealsCount = mealSlots.reduce((acc, s) => acc + s.items.length, 0)

  // Macro calorie shares
  const pKcal = protein * 4
  const cKcal = carbs * 4
  const fKcal = fat * 9
  const totalMacroKcal = Math.max(1, pKcal + cKcal + fKcal)
  const pPct = Math.round((pKcal / totalMacroKcal) * 100)
  const cPct = Math.round((cKcal / totalMacroKcal) * 100)
  const fPct = Math.max(0, 100 - pPct - cPct)

  // Meal breakdown text for sharing
  const mealSummaryText = mealSlots
    .map(s => {
      const foods = s.items.map(it => it.name).join('، ')
      return `🍳 ${s.label}: ${foods || 'بدون ثبت'}`
    })
    .join('\n')

  const shareText = `🥗 رژیم غذایی و بودجه انرژی امروز (${dayName}) در بیوپاد:
📋 برنامه: ${planTitle || 'رژیم هفتگی اختصاصی'}
🎯 سقف کالری هدف: ${toPersianDigits(targetKcal)} kcal (${isRest ? 'روز استراحت و ریکاوری' : 'روز تمرین و بارگیری'})
🥩 پروتئین: ${toPersianDigits(protein)}g (${toPersianDigits(pPct)}٪ کالری)
🍞 کربوهیدرات: ${toPersianDigits(carbs)}g (${toPersianDigits(cPct)}٪ کالری)
🥑 چربی سالم: ${toPersianDigits(fat)}g (${toPersianDigits(fPct)}٪ کالری)

🍽️ لیست وعده‌ها و اقلام روزانه:
${mealSummaryText}

⚡ مربی طراح: ${author || 'مربی'} • هوش مصنوعی ورزشی بیوپاد`

  const handleCopyText = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(shareText)
      } else {
        const ta = document.createElement('textarea')
        ta.value = shareText
        document.body.appendChild(ta)
        ta.select()
        document.execCommand('copy')
        document.body.removeChild(ta)
      }
      setCopied(true)
      onCopySuccess?.('متن رژیم امروز کپی شد')
      setTimeout(() => setCopied(false), 2500)
    } catch {
      onCopySuccess?.('خطا در کپی متن')
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `رژیم غذایی امروز - ${dayName}`,
          text: shareText,
        })
      } catch {
        handleCopyText()
      }
    } else {
      handleCopyText()
    }
  }

  const handleCopyImage = async () => {
    if (isExporting) return
    setIsExporting(true)
    try {
      const scale = 3
      const width = 380 * scale
      const height = 660 * scale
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

      // Background Gradient
      const bgGrad = ctx.createLinearGradient(0, 0, width, height)
      if (isDark) {
        bgGrad.addColorStop(0, '#041B15')
        bgGrad.addColorStop(0.35, '#07261D')
        bgGrad.addColorStop(0.75, '#02120E')
        bgGrad.addColorStop(1, '#010A08')
      } else {
        bgGrad.addColorStop(0, '#F0FDF4')
        bgGrad.addColorStop(0.4, '#DCFCE7')
        bgGrad.addColorStop(1, '#FFFFFF')
      }
      ctx.fillStyle = bgGrad
      ctx.fillRect(0, 0, width, height)

      // Ambient radial glow top-right
      const glow = ctx.createRadialGradient(width - 40 * scale, 40 * scale, 0, width - 40 * scale, 40 * scale, 220 * scale)
      glow.addColorStop(0, 'rgba(16, 185, 129, 0.4)')
      glow.addColorStop(1, 'rgba(16, 185, 129, 0)')
      ctx.fillStyle = glow
      ctx.fillRect(0, 0, width, height)

      ctx.direction = 'rtl'
      ctx.textAlign = 'right'

      // Top Header Badge
      ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
      ctx.font = `bold ${12 * scale}px Vazirmatn, sans-serif`
      ctx.fillText(`بیوپاد هلت • برنامه رژیم غذایی ${dayName}`, width - 24 * scale, 40 * scale)

      ctx.fillStyle = isDark ? '#6EE7B7' : '#065F46'
      ctx.font = `${10 * scale}px Vazirmatn, sans-serif`
      ctx.fillText(dateFormatted, width - 24 * scale, 58 * scale)

      // Target Calorie Banner
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.07)' : 'rgba(0, 0, 0, 0.04)'
      ctx.fillRect(24 * scale, 76 * scale, width - 48 * scale, 120 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#064E3B'
      ctx.font = `900 ${36 * scale}px Vazirmatn, sans-serif`
      ctx.fillText(toPersianDigits(targetKcal), width - 40 * scale, 128 * scale)

      ctx.fillStyle = isDark ? '#A7F3D0' : '#047857'
      ctx.font = `bold ${13 * scale}px Vazirmatn, sans-serif`
      ctx.fillText('سقف کالری هدف روزانه (kcal)', width - 40 * scale, 156 * scale)

      ctx.fillStyle = isDark ? '#9CA3AF' : '#4B5563'
      ctx.font = `${10.5 * scale}px Vazirmatn, sans-serif`
      ctx.fillText(
        isRest ? 'روز استراحت و ریکاوری با کالری بهینه‌شده' : 'روز تمرین و بارگیری انرژی گلیکوژن',
        width - 40 * scale,
        180 * scale
      )

      // 3 Macros boxes
      const boxW = (width - 48 * scale - 16 * scale) / 3
      const boxY = 208 * scale
      const boxH = 80 * scale

      const drawMacroBox = (x, label, grams, pct, color) => {
        ctx.fillStyle = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(0,0,0,0.03)'
        ctx.fillRect(x, boxY, boxW, boxH)

        ctx.fillStyle = color
        ctx.font = `900 ${17 * scale}px Vazirmatn, sans-serif`
        ctx.fillText(`${toPersianDigits(grams)}g`, x + boxW - 12 * scale, boxY + 32 * scale)

        ctx.fillStyle = isDark ? '#E5E7EB' : '#1F2937'
        ctx.font = `bold ${10 * scale}px Vazirmatn, sans-serif`
        ctx.fillText(label, x + boxW - 12 * scale, boxY + 52 * scale)

        ctx.fillStyle = isDark ? '#9CA3AF' : '#6B7280'
        ctx.font = `${9 * scale}px Vazirmatn, sans-serif`
        ctx.fillText(`${toPersianDigits(pct)}٪ انرژی`, x + boxW - 12 * scale, boxY + 68 * scale)
      }

      drawMacroBox(width - 24 * scale - boxW, 'پروتئین', protein, pPct, '#10B981')
      drawMacroBox(width - 24 * scale - boxW * 2 - 8 * scale, 'کربوهیدرات', carbs, cPct, '#F59E0B')
      drawMacroBox(24 * scale, 'چربی سالم', fat, fPct, '#3B82F6')

      // Detailed Meals List Container
      let mealY = 302 * scale
      ctx.fillStyle = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.03)'
      ctx.fillRect(24 * scale, mealY, width - 48 * scale, 290 * scale)

      ctx.fillStyle = isDark ? '#FFFFFF' : '#111827'
      ctx.font = `900 ${12.5 * scale}px Vazirmatn, sans-serif`
      ctx.fillText(`وعده‌های غذایی امروز (${toPersianDigits(totalMealsCount)} آیتم)`, width - 38 * scale, mealY + 28 * scale)

      let itemY = mealY + 52 * scale
      for (const slot of mealSlots) {
        ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
        ctx.font = `bold ${11 * scale}px Vazirmatn, sans-serif`
        ctx.fillText(`${slot.label}:`, width - 38 * scale, itemY)

        const foodNames = slot.items.length
          ? slot.items.map(it => `${it.name} (${toPersianDigits(it.kcal)}c)`).join('، ')
          : 'برنامه اختصاصی ثبت نشده'

        ctx.fillStyle = isDark ? '#D1D5DB' : '#374151'
        ctx.font = `${10 * scale}px Vazirmatn, sans-serif`

        // truncate string if exceeds width
        const maxTextW = width - 110 * scale
        let renderedText = foodNames
        if (ctx.measureText(renderedText).width > maxTextW) {
          while (ctx.measureText(renderedText + '...').width > maxTextW && renderedText.length > 0) {
            renderedText = renderedText.slice(0, -1)
          }
          renderedText += '...'
        }

        ctx.fillText(renderedText, width - 96 * scale, itemY)
        itemY += 58 * scale
      }

      // Footer branding
      ctx.fillStyle = isDark ? '#6EE7B7' : '#047857'
      ctx.font = `bold ${10 * scale}px Vazirmatn, sans-serif`
      ctx.fillText(`طراحی هوشمند • ${author || 'مربی'}`, width - 24 * scale, 626 * scale)

      ctx.restore()

      canvas.toBlob(async blob => {
        if (!blob) throw new Error('Blob generation failed')
        if (navigator.clipboard?.write && window.ClipboardItem) {
          try {
            await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })])
            setCopiedImg(true)
            onCopySuccess?.('کارت تصویری رژیم امروز کپی شد')
            setTimeout(() => setCopiedImg(false), 2500)
            setIsExporting(false)
            return
          } catch {
            // Fallback to file download
          }
        }
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `diet-regimen-${dayName}.png`
        a.click()
        URL.revokeObjectURL(url)
        setCopiedImg(true)
        onCopySuccess?.('تصویر کارت رژیم ذخیره شد')
        setTimeout(() => setCopiedImg(false), 2500)
        setIsExporting(false)
      }, 'image/png')
    } catch {
      setIsExporting(false)
      onCopySuccess?.('خطا در صدور کارت تصویری')
    }
  }

  return (
    <AnimatePresence>
      <div
        className="fixed inset-0 z-[60] flex items-end justify-center bg-black/65 backdrop-blur-md select-none"
        style={{ direction: 'rtl' }}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose()
        }}
      >
        <motion.div
          initial={{ y: '100%', opacity: 0.6 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: '100%', opacity: 0 }}
          transition={{ type: 'spring', damping: 28, stiffness: 300 }}
          className="w-full max-w-md bg-[var(--surface)] rounded-t-[32px] p-5 max-h-[92vh] overflow-y-auto border-t border-black/10 dark:border-white/10 shadow-2xl flex flex-col"
        >
          {/* Top Sheet Drag Handle */}
          <div
            className="w-12 h-1.5 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3 flex-shrink-0 cursor-pointer"
            onClick={onClose}
          />

          {/* Header */}
          <div className="flex items-start justify-between pb-3 border-b border-black/5 dark:border-white/5 flex-shrink-0">
            <div className="flex items-center gap-2.5">
              <CardIcon name="share" tone="emerald" size="md" />
              <div>
                <h3 className="text-base font-black text-[var(--label)] m-0 leading-tight">
                  اشتراک‌گذاری رژیم غذایی امروز (UGC)
                </h3>
                <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                  کارت اختصاصی {dayName} • اقلام ۴ وعده، سقف کالری و ماکروها
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center transition-colors cursor-pointer"
              aria-label="بستن"
            >
              <Icon name="xmark" style={{ fontSize: 13 }} />
            </button>
          </div>

          {/* Card Preview Body */}
          <div className="py-3 space-y-3 flex-1">
            {/* Theme switcher */}
            <div className="flex items-center justify-between px-1 text-xs">
              <span className="text-[var(--label-2)] font-medium">تم کارت UGC:</span>
              <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl">
                <button
                  type="button"
                  onClick={() => setCardTheme('dark')}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                    isDark ? 'bg-emerald-600 text-white' : 'text-[var(--label-2)]'
                  }`}
                >
                  تیره نئونی
                </button>
                <button
                  type="button"
                  onClick={() => setCardTheme('light')}
                  className={`px-3 py-1 rounded-lg font-bold text-[11px] transition-colors cursor-pointer ${
                    !isDark ? 'bg-emerald-600 text-white' : 'text-[var(--label-2)]'
                  }`}
                >
                  روشن مدرن
                </button>
              </div>
            </div>

            {/* UGC Visual Card */}
            <div
              ref={cardRef}
              className={`p-4 rounded-3xl border transition-colors shadow-xl ${
                isDark
                  ? 'bg-gradient-to-br from-[#041B15] via-[#07261D] to-[#010A08] border-emerald-500/25 text-white'
                  : 'bg-gradient-to-br from-[#F0FDF4] via-[#DCFCE7] to-[#FFFFFF] border-emerald-500/30 text-emerald-950'
              }`}
            >
              <div className="flex items-center justify-between mb-3 text-xs">
                <span className="font-bold text-emerald-400">بیوپاد هلت • برنامه {dayName}</span>
                <span className="text-[10px] opacity-75">{dateFormatted}</span>
              </div>

              {/* Main Calorie Ceiling Stat */}
              <div className="p-3.5 rounded-2xl bg-black/15 dark:bg-white/5 border border-white/5 mb-3 text-center">
                <span className="text-3xl font-black font-mono block text-emerald-400">
                  {toPersianDigits(targetKcal)}
                </span>
                <span className="text-xs font-bold block mt-0.5">سقف کالری هدف روزانه (kcal)</span>
                <span className="text-[10px] opacity-70 block mt-1">
                  {isRest ? 'روز استراحت و ریکاوری' : 'روز تمرین و بارگیری انرژی'}
                </span>
              </div>

              {/* 3 Macro boxes */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs mb-3">
                <div className="p-2 rounded-xl bg-black/15 dark:bg-white/5">
                  <span className="font-mono font-black text-emerald-400 block">{toPersianDigits(protein)}g</span>
                  <span className="text-[10px] font-bold block mt-0.5">پروتئین</span>
                  <span className="text-[9px] opacity-60 block">{toPersianDigits(pPct)}٪</span>
                </div>
                <div className="p-2 rounded-xl bg-black/15 dark:bg-white/5">
                  <span className="font-mono font-black text-amber-400 block">{toPersianDigits(carbs)}g</span>
                  <span className="text-[10px] font-bold block mt-0.5">کربوهیدرات</span>
                  <span className="text-[9px] opacity-60 block">{toPersianDigits(cPct)}٪</span>
                </div>
                <div className="p-2 rounded-xl bg-black/15 dark:bg-white/5">
                  <span className="font-mono font-black text-blue-400 block">{toPersianDigits(fat)}g</span>
                  <span className="text-[10px] font-bold block mt-0.5">چربی سالم</span>
                  <span className="text-[9px] opacity-60 block">{toPersianDigits(fPct)}٪</span>
                </div>
              </div>

              {/* Detailed Daily Meals List Box */}
              <div className="p-3 rounded-2xl bg-black/15 dark:bg-white/5 border border-white/5 space-y-2 mb-3">
                <div className="flex items-center justify-between text-xs font-bold border-b border-white/10 pb-1.5">
                  <span>منوی وعده‌های روزانه ({toPersianDigits(totalMealsCount)} آیتم)</span>
                  <span className="text-[10px] text-emerald-400">۴ وعده</span>
                </div>
                <div className="space-y-1.5 text-[11px]">
                  {mealSlots.map(slot => (
                    <div key={slot.key} className="flex items-start justify-between gap-2">
                      <span className="font-bold shrink-0 text-emerald-400/90">{slot.label}:</span>
                      <span className="truncate opacity-85 text-left text-[10.5px]">
                        {slot.items.length
                          ? slot.items.map(it => it.name).join('، ')
                          : 'بدون ثبت'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center justify-between text-[10px] opacity-75">
                <span>{planTitle}</span>
                <span>طراح: {author}</span>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="pt-3 border-t border-black/5 dark:border-white/5 grid grid-cols-2 gap-2 flex-shrink-0">
            <button
              type="button"
              onClick={handleCopyText}
              className="py-2.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Icon name={copied ? 'check' : 'clipboard'} style={{ fontSize: 13 }} />
              <span>{copied ? 'کپی شد!' : 'کپی متن کامل'}</span>
            </button>

            <button
              type="button"
              onClick={handleCopyImage}
              disabled={isExporting}
              className="py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-500/20"
            >
              <Icon name={copiedImg ? 'check' : 'image'} style={{ fontSize: 13 }} />
              <span>{isExporting ? 'در حال صدور...' : copiedImg ? 'تصویر ذخیره شد' : 'صدور کارت عکس'}</span>
            </button>

            <div className="col-span-2">
              <button
                type="button"
                onClick={handleNativeShare}
                className="w-full py-2.5 rounded-xl bg-black/5 dark:bg-white/5 hover:bg-black/10 text-[var(--label-2)] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Icon name="share" style={{ fontSize: 12 }} />
                <span>اشتراک‌گذاری در شبکه‌های اجتماعی</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
