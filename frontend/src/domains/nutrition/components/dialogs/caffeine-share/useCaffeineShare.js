import { useState } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'

export function useCaffeineShare({
  totalMg = 180,
  targetMg = 400,
  cutoffTimeStr = '۱۶:۳۰',
  currentMg = 45,
  isWindowOpen = true,
  onCopySuccess,
}) {
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('light') // 'light' | 'dark'

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const pct = Math.min(100, Math.round((totalMg / targetMg) * 100))
  const roundedCurrent = Math.max(0, Math.round(currentMg))
  const isSleepSafe = roundedCurrent <= 50
  const adenosineOccupancy = Math.min(96, Math.max(8, Math.round(roundedCurrent * 0.72)))

  const shareText = `☕ کارنامه تخصصی پنجره و نیمه‌عمر کافئین در بیوپاد:
⚡ کافئین فعال در خون هم‌اکنون: ${toPersianDigits(roundedCurrent)} میلی‌گرم (${isSleepSafe ? 'زیر آستانه تداخل خواب ✓' : 'بالای آستانه خواب'})
🛑 ساعت قطع مصرف (Cutoff): ${cutoffTimeStr}
📊 کل مصرف امروز: ${toPersianDigits(totalMg)} از سقف مجاز ${toPersianDigits(targetMg)} mg (${toPersianDigits(pct)}٪)
🧠 برآورد اشغال گیرنده‌های آدنوزین: حدود ${toPersianDigits(adenosineOccupancy)}٪
🛌 وضعیت پنجره: ${isWindowOpen ? 'پنجره باز است ✓' : 'پنجره بسته شد • منع مصرف قبل از خواب'}
🔬 پایش دقیق فارماکوکینتیک و محافظت از خواب عمیق • بیوپاد هلت`

  const handleCopy = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      onCopySuccess?.('خلاصه کافئین کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه تخصصی پنجره کافئین بیوپاد',
          text: shareText,
        })
      } catch {
        handleCopy()
      }
    } else {
      handleCopy()
    }
  }

  const isDark = cardTheme === 'dark'

  return {
    copied,
    copiedImg,
    setCopiedImg,
    isExporting,
    setIsExporting,
    cardTheme,
    setCardTheme,
    isDark,
    pDate,
    dateFormatted,
    pct,
    roundedCurrent,
    isSleepSafe,
    adenosineOccupancy,
    shareText,
    handleCopy,
    handleNativeShare,
  }
}