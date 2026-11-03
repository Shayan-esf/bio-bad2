import { useState } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'

export function useHydrationShare({
  total = 2100,
  target = 2800,
  pct = 75,
  isMet = false,
  intraTotal = 450,
  electrolytesCount = 2,
  onCopySuccess,
}) {
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('light') // 'light' | 'dark'

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const remaining = Math.max(0, target - total)
  const clampedPct = Math.min(100, Math.max(0, pct))
  const isDark = cardTheme === 'dark'

  const shareText = `💧 کارنامه تخصصی هیدراتاسیون و الکترولیت در بیوپاد:
🌊 حجم کل مصرفی: ${toPersianDigits(total)} از هدف ${toPersianDigits(target)} میلی‌لیتر (${toPersianDigits(clampedPct)}٪)
⚡ مایعات الکترولیتی حین تمرین: ${toPersianDigits(intraTotal)} میلی‌لیتر
🧂 نوبت‌های مکمل الکترولیت: ${toPersianDigits(electrolytesCount)} نوبت ثبت‌شده
🎯 وضعیت توازن سلولی: ${isMet ? 'هدف روزانه با موفقیت تکمیل شد ✓' : `${toPersianDigits(remaining)} میلی‌لیتر تا هدف روزانه`}
🧬 پایش اسمزی سلول و تعریق ورزشی • هوش مصنوعی بیوپاد`

  const handleCopy = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      onCopySuccess?.('خلاصه هیدراتاسیون کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه تخصصی هیدراتاسیون بیوپاد',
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
    pDate,
    dateFormatted,
    remaining,
    clampedPct,
    handleCopy,
    handleNativeShare,
  }
}