import { useState } from 'react'
import { toFaNum } from '../../calorie-data.js'
import { getPersianDate, toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function useShareSummary({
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

  return {
    copied,
    copiedImg,
    setCopiedImg,
    isExporting,
    setIsExporting,
    cardTheme,
    setCardTheme,
    isDark,
    remaining,
    pct,
    pDate,
    dateFormatted,
    proteinPct,
    carbsPct,
    fatPct,
    handleCopy,
    handleNativeShare,
  }
}