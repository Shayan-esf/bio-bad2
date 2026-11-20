import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  buildSubscriptionHistory,
  getCoachSubscriptionMeta,
  getSubscriptionQuotaRows,
  getSubscriptionSummary,
} from './coach-subscription-helper.js'
import CoachSubscriptionStatusPanel from './subscription/CoachSubscriptionStatusPanel.jsx'
import CoachSubscriptionHistoryPanel from './subscription/CoachSubscriptionHistoryPanel.jsx'
import CoachSubscriptionManagePanel from './subscription/CoachSubscriptionManagePanel.jsx'
import CoachSubscriptionTraineesPanel from './subscription/CoachSubscriptionTraineesPanel.jsx'

const TABS = [
  { id: 'status', label: 'وضعیت و ماندگاری', icon: 'crown' },
  { id: 'history', label: 'تاریخچه اشتراک', icon: 'history' },
  { id: 'manage', label: 'مدیریت و تمدید', icon: 'sparkles' },
  { id: 'trainees', label: 'اشتراک شاگردان', icon: 'users' },
]

const TONE_BADGE = {
  pro: 'bg-purple-500/12 text-purple-600 dark:text-purple-400',
  expired: 'bg-rose-500/12 text-rose-600 dark:text-rose-400',
  free: 'bg-[var(--surface-3)] text-[var(--label-2)]',
}

/**
 * The full subscription dossier for one coach: what is left of PRO, how the quota was spent,
 * every past activation / renewal / revoke, and the grant controls. Rendered into the shared
 * sheet host through openCoachSubscription so it sits above the admin page like the other panels.
 */
export default function CoachSubscriptionModal({ coach, initialTab = 'status', onClose, onChanged }) {
  const toast = useUI(s => s.toast)
  const [currentCoach, setCurrentCoach] = useState(coach)
  const [tab, setTab] = useState(initialTab)
  const [busy, setBusy] = useState(false)

  useEffect(() => { setCurrentCoach(coach) }, [coach])

  const meta = useMemo(() => getCoachSubscriptionMeta(currentCoach), [currentCoach])
  const quotaRows = useMemo(
    () => getSubscriptionQuotaRows(currentCoach?.subscription || {}),
    [currentCoach]
  )
  const history = useMemo(
    () => buildSubscriptionHistory(currentCoach?.subscription || {}),
    [currentCoach]
  )
  const summary = useMemo(
    () => getSubscriptionSummary(currentCoach?.subscription || {}),
    [currentCoach]
  )

  const applySubscription = useCallback(subscription => {
    setCurrentCoach(prev => ({ ...prev, subscription }))
    onChanged?.(subscription)
  }, [onChanged])

  const changeSubscription = useCallback(async (body, successMessage) => {
    setBusy(true)
    try {
      const res = await api('/api/admin/coach/subscription', {
        method: 'POST',
        body: JSON.stringify({ coachId: currentCoach.id, ...body }),
      })
      if (!res?.ok || !res.subscription) {
        throw new Error(res?.error || 'خطا در ثبت وضعیت اشتراک')
      }
      applySubscription(res.subscription)
      toast(successMessage)
      return true
    } catch (err) {
      toast(err?.message || 'خطا در تغییر اشتراک مربی')
      return false
    } finally {
      setBusy(false)
    }
  }, [applySubscription, currentCoach.id, toast])

  const grant = useCallback(days => {
    const cycle = days >= 365 ? 'yearly' : days >= 180 ? 'halfYear' : 'monthly'
    return changeSubscription(
      { tier: 'pro', durationDays: days, cycle },
      `اشتراک PRO «${currentCoach.name}» برای ${toPersianDigits(days)} روز فعال/تمدید شد.`
    )
  }, [changeSubscription, currentCoach.name])

  const revoke = useCallback(() => changeSubscription(
    { tier: 'pay_per_send', durationDays: 0 },
    `اشتراک «${currentCoach.name}» به پلن پرداخت به ازای ارسال بازگشت.`
  ), [changeSubscription, currentCoach.name])

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coach-subscription-title"
      dir="rtl"
      className="adm-modal flex max-h-[min(90vh,calc(100dvh-24px))] w-[min(94vw,680px)] flex-col overflow-hidden rounded-3xl border border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] shadow-2xl"
    >
      <header className="flex items-center justify-between gap-3 border-b border-[var(--sep)] bg-[var(--surface-2)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2.5">
          <div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl border border-[var(--sep)] bg-[var(--surface)]">
            {currentCoach?.photoUrl ? (
              <img src={currentCoach.photoUrl} alt="" className="h-full w-full object-cover" />
            ) : (
              <div className="grid h-full w-full place-items-center text-[var(--label-3)]">
                <Icon name="person" size={18} />
              </div>
            )}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h2 id="coach-subscription-title" className="truncate text-[14px] font-black text-[var(--label)]">
                {currentCoach?.name || 'مربی'}
              </h2>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[9.5px] font-black ${TONE_BADGE[meta.tone] || TONE_BADGE.free}`}>
                {meta.badgeText}
              </span>
            </div>
            <div className="mt-0.5 truncate text-[10.5px] font-bold text-[var(--label-3)]">
              {currentCoach?.specialty || 'مربی رسمی بیوپاد'}
              {currentCoach?.phone ? ` · ${toPersianDigits(currentCoach.phone)}` : ''}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="بستن"
          className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] transition-colors hover:text-[var(--label)]"
        >
          <Icon name="xmark" size={14} />
        </button>
      </header>

      <nav className="flex overflow-x-auto border-b border-[var(--sep)] px-2" aria-label="بخش‌های اشتراک">
        {TABS.map(item => {
          const active = tab === item.id
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3 py-2.5 text-[11px] transition-colors ${
                active
                  ? 'border-[var(--brand-blue)] font-black text-[var(--label)]'
                  : 'border-transparent font-bold text-[var(--label-3)] hover:text-[var(--label-2)]'
              }`}
            >
              <Icon name={item.icon} size={13} />
              {item.label}
              {item.id === 'history' && summary.changes > 0 && (
                <span className="rounded-full bg-[var(--surface-3)] px-1.5 py-px text-[9px] font-black text-[var(--label-2)]">
                  {summary.changesText}
                </span>
              )}
            </button>
          )
        })}
      </nav>

      <div className="flex-1 overflow-y-auto px-4 pb-5 pt-3">
        {tab === 'status' && (
          <CoachSubscriptionStatusPanel
            coach={currentCoach}
            meta={meta}
            quotaRows={quotaRows}
            onOpenManage={() => setTab('manage')}
          />
        )}
        {tab === 'history' && (
          <CoachSubscriptionHistoryPanel history={history} summary={summary} />
        )}
        {tab === 'manage' && (
          <CoachSubscriptionManagePanel
            meta={meta}
            busy={busy}
            onGrant={grant}
            onRevoke={revoke}
          />
        )}
        {tab === 'trainees' && (
          <CoachSubscriptionTraineesPanel coachId={currentCoach.id} />
        )}
      </div>

      <footer className="border-t border-[var(--sep)] px-4 py-2 text-center text-[9.5px] font-bold text-[var(--label-3)]">
        تغییرات اشتراک بلافاصله در پنل مربی اعمال می‌شود و در تاریخچه ثبت می‌گردد.
      </footer>
    </div>
  )
}

/** Opens the dossier in the shared sheet host, the way the other admin panels are opened. */
export function openCoachSubscription({ coach, initialTab = 'status', onChanged }) {
  return useUI.getState().openSheet(
    close => (
      <CoachSubscriptionModal
        coach={coach}
        initialTab={initialTab}
        onClose={close}
        onChanged={onChanged}
      />
    ),
    { kind: 'center' }
  )
}
