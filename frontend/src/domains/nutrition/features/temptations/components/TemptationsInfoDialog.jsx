import React, { useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

export default function TemptationsInfoDialog({ isOpen, onClose }) {
  useEffect(() => {
    if (!isOpen) return
    document.body.classList.add('hide-tabbar')
    return () => {
      document.body.classList.remove('hide-tabbar')
    }
  }, [isOpen])

  if (!isOpen) return null

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        {/* Backdrop */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 bg-black/60 backdrop-blur-xs"
        />

        {/* Dialog Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 10 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 10 }}
          className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl border border-emerald-500/20 bg-[var(--surface-1)] p-5 shadow-xl sm:p-6"
          dir="rtl"
        >
          {/* Header */}
          <div className="mb-4 flex items-center justify-between gap-3 border-b border-[var(--sep)] pb-3">
            <div className="flex items-center gap-3 min-w-0">
              <CardIcon name="shieldCheck" tone="emerald" size="md" />
              <div className="min-w-0">
                <h3 className="m-0 text-[15px] font-black text-[var(--label)] leading-snug">
                  این ماژول چیست؟
                </h3>
                <p className="m-0 mt-0.5 text-[11.5px] font-medium text-[var(--label-3)]">
                  مدیریت هوس‌های غذایی و پیشگیری از پرخوری
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="بستن"
              className="grid h-8 w-8 cursor-pointer place-items-center rounded-xl bg-[var(--surface-2)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
            >
              <Icon name="x" size={16} />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-3 text-xs font-normal leading-relaxed text-[var(--label-2)] sm:text-sm">
            <p className="m-0 font-bold text-[var(--label)]">
              کمک به مدیریت انتخاب‌های غذایی وسوسه‌انگیز بدون رها کردن کل مسیر.
            </p>
            <p className="m-0">
              هر بار که در برابر وسوسه‌های غذایی «نه» می‌گویید، یک ثبت انجام دهید. محدودیتی در تعداد ثبت‌های روزانه ندارید؛ با این حال مجموع امتیاز قابل دریافت از این ماژول در هر روز حداکثر ۶۰ امتیاز است.
            </p>
            <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/10 p-3">
              <p className="m-0 text-[11.5px] font-bold leading-6 text-emerald-800 dark:text-emerald-200">
                • سقف امتیاز روزانه: ۶۰ امتیاز (هر ثبت مقاومت ۱۵ امتیاز)
                <br />
                • این اطلاعات برای ارزیابی روند و همراهی مربی در پرونده رژیم شما نیز نمایش داده می‌شود.
              </p>
            </div>
          </div>

          {/* Action */}
          <div className="mt-5">
            <button
              type="button"
              onClick={onClose}
              className="w-full cursor-pointer rounded-2xl bg-emerald-600 py-3 text-xs font-black text-white shadow-sm shadow-emerald-600/20 transition-colors hover:bg-emerald-700 active:scale-[0.98]"
            >
              متوجه شدم
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
