import React, { useState, useMemo, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { CharacterAvatar } from '@domains/companion/index.js'
import {
  isAtRisk,
  hasPendingCheckin,
  isExpiringPlan,
  sessionsRemaining,
} from '../lib/trainer/coach-overview.js'

const TABS = [
  { id: 'at_risk', label: 'خطر ریزش', icon: 'warning' },
  { id: 'pending_checkin', label: 'ارزیابی معلق', icon: 'clipboard' },
  { id: 'expiring', label: 'تمدید و سهمیه', icon: 'timer' },
]

export default function CoachActionCenterCard({
  trainees = [],
  onOpenDossier,
  onOpenFollowUp,
  onExtendPlan,
  onViewMore,
  maxItems,
}) {
  const [activeTab, setActiveTab] = useState('at_risk')

  const buckets = useMemo(() => {
    const list = Array.isArray(trainees) ? trainees : []
    return {
      at_risk: list.filter(isAtRisk),
      pending_checkin: list.filter(hasPendingCheckin),
      expiring: list.filter(isExpiringPlan),
    }
  }, [trainees])

  // Auto-select the first non-empty bucket so the coach never lands on an empty tab while other tabs have urgent items.
  useEffect(() => {
    if ((buckets[activeTab]?.length || 0) > 0) return
    const firstNonEmpty = TABS.find(tab => buckets[tab.id].length > 0)
    if (firstNonEmpty && firstNonEmpty.id !== activeTab) {
      setActiveTab(firstNonEmpty.id)
    }
  }, [buckets, activeTab])

  const totalUrgentCount =
    buckets.at_risk.length + buckets.pending_checkin.length + buckets.expiring.length

  if (totalUrgentCount === 0) {
    return (
      <div className="coach-card">
        <div className="flex items-center gap-2 text-sm font-extrabold text-[var(--label)]">
          <Icon name="checkCircle" size={16} className="text-emerald-600 dark:text-emerald-400" />
          <span>اولویت‌های امروز</span>
        </div>
        <p className="mt-1.5 mb-0 text-xs text-[var(--label-2)]">
          مورد فوری‌ای وجود ندارد؛ همه شاگردان در مسیر هستند.
        </p>
      </div>
    )
  }

  const fullList = buckets[activeTab] || []
  const currentList = typeof maxItems === 'number' ? fullList.slice(0, maxItems) : fullList
  const hiddenCount = fullList.length - currentList.length

  return (
    <div className="coach-card space-y-4">
      <div className="flex items-start justify-between flex-wrap gap-2">
        <div className="min-w-0">
          <h3 className="m-0 flex items-center gap-2 text-sm font-extrabold text-[var(--label)]">
            <span>اولویت‌های امروز</span>
            <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 font-mono text-[10px] font-black text-[var(--label-2)]">
              {toPersianDigits(totalUrgentCount)}
            </span>
          </h3>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto rounded-xl bg-[var(--surface-2)] p-1 text-[11px] font-bold">
          {TABS.map(tab => {
            const count = buckets[tab.id].length
            const active = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-pressed={active}
                className={`flex shrink-0 items-center gap-1 rounded-lg px-2.5 py-1 transition-colors cursor-pointer ${
                  active
                    ? 'bg-[var(--label)] text-[var(--surface)]'
                    : 'text-[var(--label-2)] hover:text-[var(--label)]'
                }`}
              >
                <Icon name={tab.icon} size={12} />
                <span>{tab.label}</span>
                <span className={active ? 'opacity-70' : 'text-[var(--label-3)]'}>
                  {toPersianDigits(count)}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      {currentList.length === 0 ? (
        <p className="m-0 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5 text-[11px] text-[var(--label-2)]">
          در این دسته موردی نیست.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {currentList.map(trainee => {
              const daysSince = trainee.daysSinceLastSession || 0
              const expiryDays = trainee.planExpiryDays
              const remaining = sessionsRemaining(trainee)

              let reasonText = ''
              let reasonTone = 'text-amber-600 dark:text-amber-400'

              if (activeTab === 'at_risk') {
                reasonText = `${toPersianDigits(daysSince)} روز بدون ثبت تمرین`
                reasonTone =
                  trainee.churnRiskLevel === 'critical'
                    ? 'text-rose-600 dark:text-rose-400'
                    : 'text-amber-600 dark:text-amber-400'
              } else if (activeTab === 'pending_checkin') {
                reasonText = 'ارزیابی هفتگی منتظر فیدبک'
                reasonTone = 'text-amber-600 dark:text-amber-400'
              } else {
                if (typeof expiryDays === 'number' && expiryDays <= 4) {
                  reasonText = `${toPersianDigits(expiryDays)} روز تا پایان دوره`
                } else if (typeof trainee.sessionQuota?.remainingSessions === 'number') {
                  reasonText = `${toPersianDigits(remaining)} جلسه از بسته باقی مانده`
                } else {
                  reasonText = 'بسته جلسات در حال اتمام است'
                }
                reasonTone = 'text-[var(--label-2)]'
              }

              return (
                <motion.div
                  key={trainee.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  onClick={() => onOpenDossier?.(trainee.id)}
                  role="button"
                  tabIndex={0}
                  aria-label={`پرونده شاگرد ${trainee.name}`}
                  onKeyDown={e => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (e.target === e.currentTarget || !e.target.closest('button, a, input')) {
                        e.preventDefault()
                        onOpenDossier?.(trainee.id)
                      }
                    }
                  }}
                  className="flex flex-col justify-between gap-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3 cursor-pointer transition-colors hover:border-[var(--sep-strong)]"
                >
                  <div className="flex items-start gap-2.5">
                    {(() => {
                      const photo = trainee.photoUrl || trainee.avatarUrl || trainee.photo || (typeof trainee.avatar === 'string' && (trainee.avatar.startsWith('data:') || trainee.avatar.includes('/') || trainee.avatar.startsWith('http')) ? trainee.avatar : null)
                      const avatarId = trainee.avatarId || (!photo && typeof trainee.avatar === 'string' && !trainee.avatar.includes('/') ? trainee.avatar : null)
                      return (
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[var(--surface)] text-[11px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)] overflow-hidden">
                          {photo ? (
                            <img src={photo} alt={trainee.name} className="w-full h-full object-cover" />
                          ) : avatarId ? (
                            <CharacterAvatar id={avatarId} size={36} ring={false} />
                          ) : (
                            trainee.initials || trainee.name?.slice(0, 2)
                          )}
                        </div>
                      )
                    })()}
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-xs font-extrabold text-[var(--label)]">
                        {trainee.name}
                      </div>
                      <div className={`mt-0.5 truncate text-[10.5px] font-bold ${reasonTone}`}>
                        {reasonText}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 border-t border-[var(--sep)] pt-2">
                    {activeTab === 'pending_checkin' ? (
                      <>
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation()
                            onOpenDossier?.(trainee.id, 'weekly_checkins')
                          }}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[var(--label)] px-2 py-1.5 text-[10.5px] font-bold text-[var(--surface)] transition-opacity hover:opacity-90"
                          title="بررسی ارزیابی هفتگی"
                        >
                          <Icon name="clipboard" size={12} />
                          <span>بررسی چک‌این</span>
                        </button>

                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation()
                            onOpenFollowUp?.(trainee, activeTab)
                          }}
                          className="cursor-pointer rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 py-1.5 text-[10.5px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
                          title="ارسال پیام پیگیری"
                        >
                          پیگیری
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation()
                            onOpenFollowUp?.(trainee, activeTab)
                          }}
                          className="flex flex-1 cursor-pointer items-center justify-center gap-1 rounded-lg bg-[var(--label)] px-2 py-1.5 text-[10.5px] font-bold text-[var(--surface)] transition-opacity hover:opacity-90"
                          title="ارسال پیام پیگیری"
                        >
                          <Icon name="chat" size={12} />
                          <span>پیگیری</span>
                        </button>

                        <button
                          type="button"
                          onClick={e => {
                            e.stopPropagation()
                            onOpenDossier?.(trainee.id)
                          }}
                          className="cursor-pointer rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 py-1.5 text-[10.5px] font-bold text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
                          title="مشاهده پرونده شاگرد"
                        >
                          پرونده
                        </button>
                      </>
                    )}

                    {activeTab === 'expiring' && onExtendPlan && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation()
                          onExtendPlan(trainee.id)
                        }}
                        className="cursor-pointer rounded-lg bg-amber-500/15 px-2 py-1.5 text-[10.5px] font-bold text-amber-700 transition-colors hover:bg-amber-500/25 dark:text-amber-300"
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
      )}

      {hiddenCount > 0 && (
        onViewMore ? (
          <button
            type="button"
            onClick={() => onViewMore(activeTab)}
            className="inline-flex cursor-pointer items-center gap-1 rounded-lg text-[11px] font-extrabold text-[var(--amber)] transition-opacity hover:opacity-80"
          >
            <span>مشاهده {toPersianDigits(hiddenCount)} مورد دیگر</span>
            <Icon name="chevronLeft" size={12} />
          </button>
        ) : (
          <p className="m-0 text-[11px] font-bold text-[var(--label-3)]">
            و {toPersianDigits(hiddenCount)} مورد دیگر
          </p>
        )
      )}
    </div>
  )
}
