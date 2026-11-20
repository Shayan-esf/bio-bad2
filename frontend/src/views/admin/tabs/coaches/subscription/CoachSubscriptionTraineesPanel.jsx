import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtTomanFa } from '@shared/lib/i18n/format.js'
import { formatSubscriptionDay } from '../coach-subscription-helper.js'

const STATUS = {
  active: { label: 'فعال', className: 'bg-emerald-500/12 text-emerald-600 dark:text-emerald-400' },
  expired: { label: 'منقضی', className: 'bg-[var(--surface-3)] text-[var(--label-2)]' },
  pending: { label: 'در انتظار', className: 'bg-amber-500/15 text-amber-700 dark:text-amber-400' },
}

/** Purchases trainees made from this coach — the coach's own revenue, not their PRO plan. */
export default function CoachSubscriptionTraineesPanel({ coachId }) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setFailed(false)
    api(`/api/coach/subscriptions?coachId=${encodeURIComponent(coachId)}`)
      .then(res => {
        if (cancelled) return
        setItems(Array.isArray(res?.subscriptions) ? res.subscriptions : [])
      })
      .catch(() => {
        if (cancelled) return
        setItems([])
        setFailed(true)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [coachId])

  if (loading) {
    return (
      <div className="py-10 text-center text-[11px] font-bold text-[var(--label-3)]">
        در حال دریافت اشتراک‌های شاگردان…
      </div>
    )
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--sep)] px-4 py-10 text-center">
        <Icon name="users" size={22} className="mx-auto text-[var(--label-3)]" />
        <div className="mt-2 text-[12px] font-black text-[var(--label-2)]">
          {failed ? 'دریافت اطلاعات ممکن نشد' : 'هنوز اشتراکی توسط شاگردان خریداری نشده'}
        </div>
        <p className="mx-auto mt-1 max-w-[280px] text-[10.5px] font-bold leading-6 text-[var(--label-3)]">
          اشتراک‌های خریداری‌شده شاگردان این مربی در این بخش فهرست می‌شود.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between px-1">
        <span className="text-[11px] font-black text-[var(--label)]">اشتراک‌های خریداری‌شده</span>
        <span className="text-[10px] font-bold text-[var(--label-3)]">{toPersianDigits(items.length)} مورد</span>
      </div>

      {items.map((item, index) => {
        const status = STATUS[item.status] || { label: item.status || '—', className: 'bg-[var(--surface-3)] text-[var(--label-2)]' }
        return (
          <div
            key={item.id || index}
            className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2.5"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="truncate text-[11.5px] font-black text-[var(--label)]">
                  {item.packageName || item.packageTitle || 'پکیج مربیگری'}
                </div>
                <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">
                  شاگرد: <span className="text-[var(--label-2)]">{item.traineeName || 'کاربر'}</span>
                  {item.traineePhone && item.traineePhone !== '—' ? ` · ${toPersianDigits(item.traineePhone)}` : ''}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className={`rounded-full px-2 py-0.5 text-[9.5px] font-black ${status.className}`}>{status.label}</span>
                {item.finalPrice ? (
                  <span className="text-[10.5px] font-black tabular-nums text-[var(--label)]">
                    {fmtTomanFa(item.finalPrice)} <span className="text-[9px] font-bold text-[var(--label-3)]">تومان</span>
                  </span>
                ) : null}
              </div>
            </div>

            {(item.startDate || item.endDate) && (
              <div className="mt-1 flex flex-wrap gap-x-3 text-[9.5px] font-bold text-[var(--label-3)]">
                {item.startDate && <span className="tabular-nums">شروع {formatSubscriptionDay(item.startDate)}</span>}
                {item.endDate && item.endDate !== '—' && <span className="tabular-nums">پایان {formatSubscriptionDay(item.endDate)}</span>}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
