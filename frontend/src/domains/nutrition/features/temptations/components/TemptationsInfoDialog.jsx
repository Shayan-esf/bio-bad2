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
          className="relative z-10 w-full max-w-md overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-slate-900 sm:p-6"
        >
          {/* Header */}
          <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3 dark:border-white/10">
            <div className="flex items-center gap-2.5">
              <CardIcon name="shieldCheck" tone="teal" size="sm" />
              <h3 className="text-base font-black text-slate-800 dark:text-slate-100 sm:text-lg">
                این ماژول چیست؟
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="grid h-8 w-8 place-items-center rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/5 dark:hover:text-slate-200"
            >
              <Icon name="x" size={18} />
            </button>
          </div>

          {/* Body */}
          <div className="space-y-3.5 text-xs font-normal leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
            <p className="font-semibold text-slate-800 dark:text-slate-100">
              کمک به مدیریت انتخاب‌های غذایی وسوسه‌انگیز بدون رها کردن کل مسیر.
            </p>
            <p>
              هر بار که در برابر وسوسه‌های غذایی «نه» می‌گویید، یک ثبت انجام دهید. محدودیتی در تعداد ثبت‌های روزانه ندارید؛ با این حال مجموع امتیاز قابل دریافت از این ماژول در هر روز حداکثر ۶۰ امتیاز است.
            </p>
            <div className="rounded-xl border border-teal-500/20 bg-teal-50/60 p-3 dark:bg-teal-950/20">
              <p className="text-[11px] font-bold text-teal-800 dark:text-teal-200">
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
              className="w-full cursor-pointer rounded-xl bg-teal-600 py-2.5 text-sm font-bold text-white transition-colors hover:bg-teal-700 active:scale-[0.98]"
            >
              متوجه شدم
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  )
}
