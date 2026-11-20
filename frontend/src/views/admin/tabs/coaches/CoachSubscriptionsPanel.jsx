import React, { useCallback, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { getCoachSubscriptionMeta } from './coach-subscription-helper.js'
import { openCoachSubscription } from './CoachSubscriptionModal.jsx'

const TONE_BADGE = {
  pro: 'bg-purple-500/12 text-purple-600 dark:text-purple-400',
  expired: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
  free: 'bg-[var(--surface-3)] text-[var(--label-3)]',
}

function statusLine(meta) {
  if (meta.isPro) {
    if (!meta.hasExpiry) return 'اشتراک PRO فعال بدون تاریخ انقضا'
    return `اعتبار تا ${meta.expiresAtJalali || '—'} · ${toPersianDigits(meta.daysRemaining)} روز مانده`
  }
  if (meta.isExpired) {
    return meta.expiresAtJalali ? `منقضی شده در ${meta.expiresAtJalali}` : 'اشتراک منقضی شده است'
  }
  return 'بدون اشتراک فعال؛ پرداخت به ازای هر ارسال'
}

function CoachSubscriptionRow({ coach, meta, busy, onOpen, onGrant }) {
  return (
    <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-2.5 py-2.5 transition-colors hover:border-[var(--border)] sm:px-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="h-9 w-9 shrink-0 overflow-hidden rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]">
          {coach.photoUrl ? (
            <img src={coach.photoUrl} alt="" className="h-full w-full object-cover" />
          ) : coach.avatarId ? (
            <CharacterAvatar id={coach.avatarId} size={36} ring={false} />
          ) : (
            <div className="grid h-full w-full place-items-center text-[var(--label-3)]">
              <Icon name="person" size={15} />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="truncate text-[12px] font-black text-[var(--label)]">{coach.name}</span>
            <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-black ${TONE_BADGE[meta.tone] || TONE_BADGE.free}`}>
              {meta.isPro ? 'PRO' : meta.isExpired ? 'منقضی' : 'رایگان'}
            </span>
          </div>
          <div className={`mt-0.5 text-[10px] font-bold ${meta.isPro ? 'text-purple-600 dark:text-purple-400' : 'text-[var(--label-3)]'}`}>
            {statusLine(meta)}
          </div>
        </div>

        <div className="ms-auto flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onOpen(coach)}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[10.5px] font-black text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
          >
            <Icon name="history" size={12} />
            جزئیات
          </button>
          {meta.isPro ? (
            <button
              type="button"
              onClick={() => onOpen(coach, 'manage')}
              className="rounded-lg border border-purple-500/30 bg-purple-500/10 px-2.5 py-1.5 text-[10.5px] font-black text-purple-600 transition-transform active:scale-[0.98] dark:text-purple-400"
            >
              تمدید
            </button>
          ) : (
            <button
              type="button"
              disabled={busy}
              onClick={() => onGrant(coach.id, 30)}
              className="rounded-lg bg-purple-600 px-2.5 py-1.5 text-[10.5px] font-black text-white transition-transform active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {busy ? '…' : meta.isExpired ? 'تمدید PRO ماهانه' : 'اعطای PRO ماهانه'}
            </button>
          )}
        </div>
      </div>

      {meta.isPro && meta.hasExpiry && (
        <div className="mt-2 flex items-center gap-2 ps-[46px]">
          <div className="h-1 flex-1 overflow-hidden rounded-full bg-[var(--surface-3)]">
            <div
              className={`h-full rounded-full ${meta.isEndingSoon ? 'bg-amber-500' : 'bg-purple-500'}`}
              style={{ width: `${meta.remainingPct}%` }}
            />
          </div>
          <span className="shrink-0 text-[9px] font-bold tabular-nums text-[var(--label-3)]">
            {toPersianDigits(meta.remainingPct)}٪
          </span>
        </div>
      )}
    </div>
  )
}

/**
 * The roster inside «مدیریت اشتراک مربیان»: one compact row per coach with what is left of PRO,
 * a direct month grant, and the dossier modal behind «جزئیات».
 */
export default function CoachSubscriptionsPanel({ coaches = [], toast, onRefresh }) {
  const [subscriptions, setSubscriptions] = useState({})
  const [pending, setPending] = useState(null)

  const rows = useMemo(
    () => coaches.map(coach => (
      subscriptions[coach.id] ? { ...coach, subscription: subscriptions[coach.id] } : coach
    )),
    [coaches, subscriptions]
  )

  const remember = useCallback((coachId, subscription) => {
    setSubscriptions(prev => ({ ...prev, [coachId]: subscription }))
  }, [])

  const openDossier = useCallback((coach, tab = 'status') => {
    openCoachSubscription({
      coach,
      initialTab: tab,
      onChanged: subscription => {
        remember(coach.id, subscription)
        onRefresh?.()
      },
    })
  }, [onRefresh, remember])

  const grant = useCallback(async (coachId, days) => {
    setPending(coachId)
    try {
      const res = await api('/api/admin/coach/subscription', {
        method: 'POST',
        body: JSON.stringify({
          coachId,
          tier: 'pro',
          durationDays: days,
          cycle: days >= 365 ? 'yearly' : days >= 180 ? 'halfYear' : 'monthly',
        }),
      })
      if (!res?.ok || !res.subscription) throw new Error(res?.error || 'خطا در اعطای اشتراک')
      remember(coachId, res.subscription)
      toast?.(`اشتراک PRO برای ${toPersianDigits(days)} روز اعطا شد.`)
      onRefresh?.()
    } catch (err) {
      toast?.(err?.message || 'خطا در اعطای اشتراک')
    } finally {
      setPending(null)
    }
  }, [onRefresh, remember, toast])

  return (
    <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-[var(--surface-2)] text-[var(--label-2)]">
            <Icon name="users" size={14} />
          </span>
          <span className="text-[13px] font-black text-[var(--label)]">مدیریت اشتراک مربیان</span>
        </div>
        <span className="text-[10px] font-bold text-[var(--label-3)]">
          {toPersianDigits(rows.filter(row => getCoachSubscriptionMeta(row).isPro).length)} مربی PRO از {toPersianDigits(rows.length)} مربی
        </span>
      </div>
      <p className="mb-3 text-[10px] font-bold leading-6 text-[var(--label-3)]">
        برای دیدن ماندگاری دقیق، سهمیه ماهانه و تاریخچه کامل اعطا/تمدید/لغو، روی «جزئیات» هر مربی بزنید.
      </p>

      {rows.length === 0 ? (
        <div className="py-6 text-center text-[12px] font-bold text-[var(--label-3)]">مربی‌ای یافت نشد</div>
      ) : (
        <div className="flex flex-col gap-1.5">
          {rows.map(coach => {
            const meta = getCoachSubscriptionMeta(coach)
            return (
              <CoachSubscriptionRow
                key={coach.id}
                coach={coach}
                meta={meta}
                busy={pending === coach.id}
                onOpen={openDossier}
                onGrant={grant}
              />
            )
          })}
        </div>
      )}
    </div>
  )
}
