import { useState, useRef, useEffect } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { drawDietUgcCard } from './diet-ugc-canvas.js'

export function useDietUgcShare({ isOpen, todayRegimenData, onCopySuccess }) {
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

      drawDietUgcCard(ctx, {
        scale,
        width,
        height,
        isDark,
        dayName,
        dateFormatted,
        targetKcal,
        protein,
        carbs,
        fat,
        pPct,
        cPct,
        fPct,
        isRest,
        mealSlots,
        totalMealsCount,
        author,
      })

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

  return {
    copied,
    copiedImg,
    isExporting,
    cardRef,
    dayName,
    planTitle,
    author,
    dateFormatted,
    isDark,
    setCardTheme,
    targetKcal,
    protein,
    carbs,
    fat,
    isRest,
    mealSlots,
    totalMealsCount,
    pPct,
    cPct,
    fPct,
    handleCopyText,
    handleNativeShare,
    handleCopyImage,
  }
}