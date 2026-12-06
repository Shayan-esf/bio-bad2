import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const TEMPLATES = [
  {
    id: 'at_risk',
    label: '⚠️ پیگیری غیبت و افت استمرار',
    buildText: (name, coach) =>
      `سلام ${name} جان، وقتت بخیر.\nچند روزی هست در سامانه ورزشی لاگ تمرین یا تغذیه ثبت نکردی؛ مشکلی پیش اومده یا کمکی نیاز داری؟\nیادت باشه استمرار مهم‌ترین اصل در رسیدن به هدفته. منتظر خبرت هستم تا پرقدرت ادامه بدیم! 💪\n— ارادتمند، ${coach}`,
  },
  {
    id: 'pending_checkin',
    label: '📋 یادآوری ارسال چک‌این و عکس',
    buildText: (name, coach) =>
      `سلام ${name} عزیز.\nموعد ارزیابی هفتگی (Check-in) و بررسی عکس‌های پیشرفت این هفته فرارسیده است.\nلطفاً وزن ناشتا، درصد رضایت از رژیم و عکس‌های بدنی‌ات رو ثبت کن تا آنالیز کنم و برنامه دوره رو ارتقا بدیم.\n— مربی شما، ${coach}`,
  },
  {
    id: 'expiring',
    label: '⏳ یادآوری تمدید شهریه و دوره',
    buildText: (name, coach) =>
      `سلام ${name} گرامی.\nمهلت بسته ورزشی شما رو به پایان است. برای حفظ پیوستگی تمرینات و جلوگیری از توقف پیشرفت عضلانی، لطفاً جهت تمدید دوره اقدام فرمایید.\nدر صورت تمایل، شماره کارت یا لینک پرداخت تقدیم می‌شود.\n— با آرزوی موفقیت، ${coach}`,
  },
  {
    id: 'plan_ready',
    label: '⚡ اعلام آماده شدن برنامه جدید',
    buildText: (name, coach) =>
      `سلام ${name} جان! 🎉\nبرنامه تمرینی و رژیم غذایی ورزشی جدیدت در سامانه آماده و بارگذاری شد.\nتوصیه‌ها، جایگزین‌های غذایی و سیستم‌های تمرینی جدید رو بررسی کن و آماده شروع یک فاز پرانرژی باش!\n— مربی شما، ${coach}`,
  },
]

export default function QuickFollowUpModal({
  isOpen,
  onClose,
  trainee,
  initialContext = 'at_risk',
  coachName = 'مربی فیتنس',
  onSendInAppNote,
}) {
  const [selectedTemplateId, setSelectedTemplateId] = useState(initialContext || 'at_risk')
  const [messageText, setMessageText] = useState('')
  const [customPhone, setCustomPhone] = useState('')
  const [isCopied, setIsCopied] = useState(false)

  // Re-sync selected template & phone every time the modal opens for a trainee/context.
  useEffect(() => {
    if (!isOpen) return
    setSelectedTemplateId(initialContext || 'at_risk')
    setCustomPhone(trainee?.phone || '')
    setIsCopied(false)
  }, [isOpen, initialContext, trainee?.id, trainee?.phone])

  // Update text when trainee or template changes
  useEffect(() => {
    if (!trainee) return
    const tmpl = TEMPLATES.find(t => t.id === selectedTemplateId) || TEMPLATES[0]
    setMessageText(tmpl.buildText(trainee.name, coachName))
  }, [trainee, selectedTemplateId, coachName])

  if (!isOpen || !trainee) return null

  const cleanPhone = (customPhone || '').replace(/[^0-9]/g, '')
  const hasValidPhone = cleanPhone.length >= 10
  const intlPhone = cleanPhone.startsWith('0')
    ? '98' + cleanPhone.slice(1)
    : cleanPhone.startsWith('98')
      ? cleanPhone
      : cleanPhone ? '98' + cleanPhone : ''

  const handleCopy = () => {
    navigator?.clipboard?.writeText?.(messageText).then(() => {
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
    }).catch(() => {})
  }

  const handleOpenWhatsApp = () => {
    if (!hasValidPhone) return
    const url = `https://wa.me/${intlPhone}?text=${encodeURIComponent(messageText)}`
    window.open(url, '_blank')
    onClose()
  }

  const handleOpenTelegram = () => {
    if (!hasValidPhone) return
    const url = `https://t.me/+${intlPhone}`
    navigator?.clipboard?.writeText?.(messageText).catch(() => {})
    window.open(url, '_blank')
    onClose()
  }

  const handleSendInApp = () => {
    if (!messageText.trim() || !onSendInAppNote) return
    onSendInAppNote(trainee.id, messageText.trim())
    onClose()
  }

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.94, y: 15 }}
          transition={{ duration: 0.2 }}
          className="relative w-full max-w-xl flex flex-col rounded-3xl bg-[var(--surface-1)] border border-black/10 dark:border-white/10 shadow-2xl overflow-hidden text-[var(--label)]"
          dir="rtl"
        >
          {/* Header */}
          <div className="p-4 sm:p-5 border-b border-black/5 dark:border-white/5 bg-gradient-to-r from-emerald-500/10 via-teal-500/10 to-blue-500/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center text-xl shadow-md shadow-emerald-500/25">
                💬
              </div>
              <div>
                <h3 className="text-base font-black text-[var(--label)] flex items-center gap-2">
                  <span>پیگیری سریع و پیام واتساپ</span>
                </h3>
                <p className="text-xs text-[var(--label-2)] mt-0.5">
                  ارسال مستقیم پیام اختصاصی به {trainee.name} ({customPhone || 'بدون شماره'})
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-black/5 dark:bg-white/5 hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label-2)] flex items-center justify-center text-sm cursor-pointer transition-all"
            >
              ✕
            </button>
          </div>

          {/* Template Selector Chips */}
          <div className="p-4 space-y-3">
            <div className="text-xs font-bold text-[var(--label-2)]">انتخاب الگوی پیام:</div>
            <div className="grid grid-cols-2 gap-2">
              {TEMPLATES.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTemplateId(t.id)}
                  className={`p-2.5 rounded-xl text-right text-xs font-bold transition-all cursor-pointer border ${
                    selectedTemplateId === t.id
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-2xs'
                      : 'bg-[var(--surface-2)] border-black/5 dark:border-white/5 text-[var(--label-2)] hover:border-emerald-500/50'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            {/* Phone warning / manual input when phone is missing */}
            {!hasValidPhone && (
              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/10 p-3 space-y-2">
                <div className="text-[11.5px] font-extrabold text-amber-700 dark:text-amber-300">
                  شماره تماس معتبری برای {trainee.name} ثبت نشده است. برای ارسال در واتساپ یا تلگرام شماره را وارد کنید یا پیام را درون برنامه ثبت کنید.
                </div>
                <input
                  type="tel"
                  dir="ltr"
                  value={customPhone}
                  onChange={e => setCustomPhone(e.target.value)}
                  placeholder="09123456789"
                  aria-label="شماره تماس شاگرد"
                  className="w-full rounded-xl border border-amber-500/30 bg-[var(--surface-1)] px-3 py-2 text-xs font-mono text-[var(--label)] focus:outline-amber-500"
                />
              </div>
            )}

            {/* Editable message textarea */}
            <div className="space-y-1.5 pt-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[var(--label-2)]">متن پیام (قابل ویرایش):</span>
                <span className="text-[10.5px] text-[var(--label-3)] font-mono">
                  {toPersianDigits(messageText.length)} کاراکتر
                </span>
              </div>
              <textarea
                rows={7}
                value={messageText}
                onChange={e => setMessageText(e.target.value)}
                className="w-full p-3 rounded-2xl bg-[var(--surface-2)] border border-black/10 dark:border-white/10 text-xs sm:text-sm text-[var(--label)] leading-relaxed focus:outline-emerald-500 resize-none font-sans"
              />
            </div>
          </div>

          {/* Footer Action buttons */}
          <div className="p-4 sm:p-5 border-t border-black/5 dark:border-white/5 bg-[var(--surface-2)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopy}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer border ${
                  isCopied
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-[var(--surface-1)] text-[var(--label-2)] border-black/10 dark:border-white/10 hover:border-emerald-500'
                }`}
              >
                <span>{isCopied ? '✓ کپی شد' : '📋 کپی متن'}</span>
              </button>

              {onSendInAppNote && (
                <button
                  type="button"
                  onClick={handleSendInApp}
                  disabled={!messageText.trim()}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer border border-black/10 dark:border-white/10 bg-[var(--surface-1)] text-[var(--label)] hover:border-[var(--acc)] disabled:opacity-50"
                >
                  ثبت در یادداشت شاگرد
                </button>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleOpenTelegram}
                disabled={!hasValidPhone}
                title={hasValidPhone ? 'کپی متن و باز کردن تلگرام' : 'ابتدا شماره تماس را وارد کنید'}
                className="px-3.5 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-black transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed active:scale-95"
              >
                تلگرام
              </button>

              <button
                type="button"
                onClick={handleOpenWhatsApp}
                disabled={!hasValidPhone}
                title={hasValidPhone ? 'ارسال مستقیم در واتساپ' : 'ابتدا شماره تماس را وارد کنید'}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-black transition-all cursor-pointer shadow-md shadow-emerald-600/25 active:scale-95 disabled:opacity-45 disabled:cursor-not-allowed flex items-center gap-1.5"
              >
                <span>ارسال در واتساپ</span>
                <span>💬</span>
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
