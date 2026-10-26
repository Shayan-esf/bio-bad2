import React, { useState, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function CoachActionCenterCard({
  trainees = [],
  onOpenDossier,
  onOpenFollowUp,
  onExtendPlan,
}) {
  const [activeTab, setActiveTab] = useState('at_risk') // 'at_risk' | 'pending_checkin' | 'expiring'

  // Categorize trainees
  const atRiskTrainees = useMemo(() => {
    return trainees.filter(t =>
      t.churnRiskLevel === 'critical' ||
      t.churnRiskLevel === 'high' ||
      (t.daysSinceLastSession || 0) >= 5
    )
  }, [trainees])

  const pendingCheckins = useMemo(() => {
    return trainees.filter(t => t.hasPendingCheckin)
  }, [trainees])

  const expiringPlans = useMemo(() => {
    return trainees.filter(t =>
      t.planStatus === 'needs_renewal' ||
      (t.planExpiryDays !== undefined && t.planExpiryDays <= 4) ||
      ((t.sessionQuota?.remainingSessions ?? 12) <= 2)
    )
  }, [trainees])

  const totalUrgentCount = atRiskTrainees.length + pendingCheckins.length + expiringPlans.length

  if (totalUrgentCount === 0) {
    return null
  }

  const currentList = activeTab === 'at_risk'
    ? atRiskTrainees
    : activeTab === 'pending_checkin'
    ? pendingCheckins
    : expiringPlans

  return (
    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border border-amber-500/25 shadow-xs space-y-3.5 mb-6 text-[var(--label)]">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center text-base shrink-0">
            ⚡
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0 flex items-center gap-2">
              <span>مرکز اقدام فوری و پیگیری شاگردان</span>
              <span className="text-[10px] px-2 py-0.2 rounded-full bg-rose-500 text-white font-mono font-black animate-pulse">
                {toPersianDigits(totalUrgentCount)} اقدام معوق
              </span>
            </h3>
            <p className="text-[11px] text-[var(--label-2)] m-0 mt-0.5">
              موارد اولویت‌دار جهت افزایش ماندگاری (Retention) و پیشگیری از ریزش شاگردان
            </p>
          </div>
        </div>

        {/* Action Category Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('at_risk')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-[11px] ${
              activeTab === 'at_risk'
                ? 'bg-rose-500 text-white shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <span>⚠️ خطر ریزش</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-black/20">
              {toPersianDigits(atRiskTrainees.length)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('pending_checkin')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-[11px] ${
              activeTab === 'pending_checkin'
                ? 'bg-amber-600 text-white shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <span>📋 ارزیابی چک‌این</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-black/20">
              {toPersianDigits(pendingCheckins.length)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('expiring')}
            className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 text-[11px] ${
              activeTab === 'expiring'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <span>⏳ تمدید شهریه</span>
            <span className="font-mono text-[10px] px-1.5 py-0.2 rounded-full bg-black/20">
              {toPersianDigits(expiringPlans.length)}
            </span>
          </button>
        </div>
      </div>

      {/* Trainees Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1">
        <AnimatePresence mode="popLayout">
          {currentList.map(trainee => {
            const daysSince = trainee.daysSinceLastSession || 0
            const expiryDays = trainee.planExpiryDays ?? 0
            const remainingSessions = trainee.sessionQuota?.remainingSessions ?? 12

            let reasonText = ''
            let reasonColor = 'text-amber-600 dark:text-amber-400'

            if (activeTab === 'at_risk') {
              reasonText = `${toPersianDigits(daysSince)} روز بدون ثبت تمرین یا لاگ`
              reasonColor = 'text-rose-600 dark:text-rose-400 font-bold'
            } else if (activeTab === 'pending_checkin') {
              reasonText = 'ارزیابی هفتگی و عکس ارسالی منتظر فیدبک'
              reasonColor = 'text-amber-600 dark:text-amber-400 font-bold'
            } else {
              reasonText = expiryDays <= 3
                ? `${toPersianDigits(expiryDays)} روز تا پایان اعتبار دوره`
                : `${toPersianDigits(remainingSessions)} جلسه باقیمانده از بسته`
              reasonColor = 'text-blue-600 dark:text-blue-400 font-bold'
            }

            return (
              <motion.div
                key={trainee.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="p-3 rounded-xl bg-[var(--surface-1)] border border-black/5 dark:border-white/5 flex flex-col justify-between gap-2.5 shadow-2xs"
              >
                <div className="flex items-start gap-2.5">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-300 font-black text-xs flex items-center justify-center shrink-0 border border-amber-500/25">
                    {trainee.initials || trainee.name?.slice(0, 2)}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-extrabold text-xs text-[var(--label)] truncate">
                      {trainee.name}
                    </div>
                    <div className={`text-[10.5px] mt-0.5 line-clamp-1 ${reasonColor}`}>
                      {reasonText}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 pt-1 border-t border-black/5 dark:border-white/5">
                  <button
                    type="button"
                    onClick={() => onOpenFollowUp?.(trainee, activeTab)}
                    className="flex-1 py-1 px-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold cursor-pointer transition-all flex items-center justify-center gap-1 shadow-2xs"
                    title="ارسال پیام آماده پیگیری در واتساپ"
                  >
                    <span>💬</span>
                    <span>پیام واتساپ</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenDossier?.(trainee.id)}
                    className="py-1 px-2.5 rounded-lg bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] text-[10.5px] font-bold cursor-pointer border border-black/5 dark:border-white/5 transition-all"
                    title="مشاهده پرونده شاگرد"
                  >
                    پرونده
                  </button>

                  {activeTab === 'expiring' && onExtendPlan && (
                    <button
                      type="button"
                      onClick={() => onExtendPlan(trainee.id)}
                      className="py-1 px-2 rounded-lg bg-blue-500/15 hover:bg-blue-500/25 text-blue-700 dark:text-blue-300 text-[10.5px] font-bold cursor-pointer transition-all"
                      title="تمدید فوری ۴ هفته‌ای"
                    >
                      +۴ هفته
                    </button>
                  )}
                </div>
              </motion.div>
            )
          })}
        </AnimatePresence>
      </div>
    </div>
  )
}
