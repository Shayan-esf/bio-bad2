import { useState } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'

export function useNutritionShare({
  totalProtein = 145,
  targetProtein = 160,
  creatineTotal = 5,
  targetCreatine = 5,
  vitaminsCount = 4,
  onCopySuccess,
}) {
  const [copied, setCopied] = useState(false)
  const [copiedImg, setCopiedImg] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [cardTheme, setCardTheme] = useState('dark')

  const pDate = getPersianDate(new Date())
  const dateFormatted = `${pDate.weekdayName} ${toPersianDigits(pDate.day)} ${pDate.monthName} ${toPersianDigits(pDate.year)}`
  const pct = Math.min(100, Math.round((totalProtein / targetProtein) * 100))
  const isDark = cardTheme === 'dark'
  const isMpsTriggered = totalProtein >= targetProtein * 0.85

  const shareText = `🥩 کارنامه تخصصی تغذیه و سنتز پروتئین عضلانی (MPS) در بیوپاد:
🔥 پروتئین دریافتی: ${toPersianDigits(totalProtein)}g از هدف ${toPersianDigits(targetProtein)}g (${toPersianDigits(pct)}٪ تأمین)
⚡ اشباع کراتین فسفات: ${toPersianDigits(creatineTotal)}g از هدف ${toPersianDigits(targetCreatine)}g
💊 پایش ریزمغذی‌ها: ${toPersianDigits(vitaminsCount)} ویتامین و مینرال فعال
🎯 وضعیت متابولیک: ${isMpsTriggered ? 'سنتز پروتئین عضلانی فعال (MPS Triggered) ✓' : 'در حال بارگیری اسیدهای آمینه شاخه‌دار'}
🔬 بهینه‌سازی هایپرتروفی و تعادل مثبت نیتروژن • بیوپاد هلت`

  const handleCopy = async () => {
    if (navigator.clipboard) {
      await navigator.clipboard.writeText(shareText)
      setCopied(true)
      onCopySuccess?.('خلاصه تغذیه کپی شد')
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'کارنامه تغذیه و پروتئین بیوپاد',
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
    pct,
    isMpsTriggered,
    handleCopy,
    handleNativeShare,
  }
}