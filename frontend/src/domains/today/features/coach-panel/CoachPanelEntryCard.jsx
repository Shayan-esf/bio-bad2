import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { useCoachPanelSummary } from './useCoachPanelSummary.js'

const PANEL_PATH = '/coach/trainees'
const ADMIN_PATH = '/admin?tab=coaches'

const SKINS = {
  coach: {
    tone: 'emerald',
    icon: 'dumbbell',
    ring: 'focus-visible:ring-emerald-500/50',
  },
  ghost: {
    tone: 'purple',
    icon: 'personCircle',
    ring: 'focus-visible:ring-violet-500/50',
  },
  admin: {
    tone: 'blue',
    icon: 'fingerprint',
    ring: 'focus-visible:ring-sky-500/50',
  },
}

const ALERT_TONES = {
  risk: { box: 'border-amber-500/25 bg-amber-500/15 text-amber-700 dark:text-amber-300', icon: 'warning', hot: true },
  checkin: { box: 'border-sky-500/25 bg-sky-500/15 text-sky-700 dark:text-sky-300', icon: 'clipboard', hot: true },
  expiry: { box: 'border-orange-500/25 bg-orange-500/15 text-orange-700 dark:text-orange-300', icon: 'clock', hot: true },
  requests: { box: 'border-indigo-500/25 bg-indigo-500/15 text-indigo-700 dark:text-indigo-300', icon: 'bell', hot: true },
  calm: { box: 'border-emerald-500/25 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300', icon: 'checkCircle', hot: false },
  empty: { box: 'border-sky-500/25 bg-sky-500/15 text-sky-700 dark:text-sky-300', icon: 'users', hot: false },
}

function alertReason(alert, isFa, num) {
  switch (alert.kind) {
    case 'risk':
      return alert.days >= 5
        ? (isFa ? `${num(alert.days)} روز بدون ثبت تمرین` : `${alert.days} days without a session`)
        : (isFa ? 'در خطر ریزش؛ پیگیری امروز' : 'Churn risk — follow up today')
    case 'checkin':
      return isFa ? 'ارزیابی‌اش منتظر بررسی توست' : 'Check-in waiting for your review'
    case 'expiry':
      if (alert.renewal) return isFa ? 'برنامه‌اش نیاز به تمدید دارد' : 'Plan needs renewal'
      if (typeof alert.days === 'number' && alert.days <= 4) {
        return isFa ? `${num(alert.days)} روز تا پایان برنامه` : `${alert.days} days left on the plan`
      }
      return isFa ? 'جلسه‌های برنامه رو به پایان است' : 'Plan sessions running out'
    case 'requests':
      return isFa ? `${num(alert.count)} درخواست در صف بررسی` : `${alert.count} requests waiting`
    case 'calm':
      return isFa ? 'برنامه‌ها به‌روز است؛ مورد فوری برای امروز نیست' : 'Plans are up to date — nothing urgent today'
    case 'empty':
      return isFa ? 'اولین شاگرد را اضافه کن' : 'Add your first trainee'
    default:
      return ''
  }
}

function Stat({ icon, value, label, tone, isFa, hot }) {
  return (
    <span className="relative flex min-w-0 flex-col items-center justify-center gap-1 rounded-xl bg-black/[0.035] p-2.5 dark:bg-white/[0.06]">
      {hot && (
        <span className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-500" aria-hidden="true" />
      )}
      <span className={`flex items-center gap-1.5 ${tone}`}>
        <Icon name={icon} size={14} className="shrink-0" />
        <span className="text-[16px] font-extrabold leading-none tabular-nums">
          {isFa ? toPersianDigits(value) : value}
        </span>
      </span>
      <span className="block max-w-full truncate text-[10px] font-bold text-[var(--label-2)]">{label}</span>
    </span>
  )
}

function AlertRow({ alert, isFa, num, index }) {
  const tone = ALERT_TONES[alert.kind] || ALERT_TONES.calm
  const reason = alertReason(alert, isFa, num)
  return (
    <span
      className="flex min-w-0 items-center gap-2 rounded-xl border border-black/5 bg-white/70 px-2 py-1.5 backdrop-blur-sm dark:border-white/10 dark:bg-black/25 animate-[coachAlertIn_380ms_var(--ease)_both] motion-reduce:animate-none"
      style={{ animationDelay: `${120 + index * 90}ms` }}
    >
      <span className={`flex h-6.5 w-6.5 shrink-0 items-center justify-center rounded-lg border ${tone.box}`}>
        <Icon name={tone.icon} size={13} />
      </span>
      <span className="min-w-0 flex-1 truncate text-[11.5px] font-bold text-[var(--label-2)]">
        <span className="font-extrabold text-[var(--label)]">{alert.name}</span>
        {reason && <span className="text-[var(--label-3)]"> · {reason}</span>}
      </span>
      {tone.hot && (
        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
      )}
    </span>
  )
}

/**
 * The coach's own door, at the top of Today: a coach opens the app and sees who needs them
 * today — named, ranked, one line each — before the athlete cards below. An admin gets the
 * same door into the admin console's coach roster, carrying only the three numbers that
 * matter and no queue of its own. The whole card is the one control.
 */
export default function CoachPanelEntryCard({ className = '' }) {
  const nav = useNavigate()
  const { visible, mode, coachName, counts, alerts, directory } = useCoachPanelSummary()

  if (!visible) return null

  const isFa = baseLang(getLang()) === 'fa'
  const skin = SKINS[mode]
  const num = n => (isFa ? toPersianDigits(n) : String(n))
  const chevron = isFa ? 'chevronLeft' : 'chevronRight'
  const isAdmin = mode === 'admin'
  const pendingProfiles = directory?.pendingProfiles || 0

  const title = isAdmin
    ? (isFa ? 'پنل مربیان' : 'Coach panels')
    : coachName
      ? (isFa ? `پنل مربی · ${coachName}` : `Coach panel · ${coachName}`)
      : (isFa ? 'پنل مربی' : 'Coach panel')

  const rows = alerts.length > 0
    ? alerts
    : counts.activeTrainees === 0
      ? [{ id: 'empty', kind: 'empty', name: isFa ? 'هنوز شاگردی ثبت نشده' : 'No trainees yet' }]
      : [{ id: 'calm', kind: 'calm', name: isFa ? 'همه‌چیز در مسیر' : 'All on track' }]

  const shown = rows.slice(0, 2)
  const overflow = rows.length - shown.length
  const ctaLabel = isAdmin
    ? (pendingProfiles > 0
      ? (isFa ? `بررسی ${num(pendingProfiles)} پروفایل منتظر` : `Review ${num(pendingProfiles)} waiting profiles`)
      : (isFa ? 'ورود به پنل مربیان' : 'Open coach panels'))
    : counts.urgent > 0
      ? (isFa ? `ورود و بررسی ${num(counts.urgent)} مورد فوری` : `Open & review ${num(counts.urgent)} urgent`)
      : counts.pendingRequests > 0
        ? (isFa ? `ورود و بررسی ${num(counts.pendingRequests)} درخواست` : `Open & review ${num(counts.pendingRequests)} requests`)
        : (isFa ? 'ورود به پنل مربی' : 'Open coach panel')

  return (
    <button
      type="button"
      onClick={() => nav(isAdmin ? ADMIN_PATH : PANEL_PATH)}
      aria-label={`${title} — ${ctaLabel}`}
      data-tone={skin.tone}
      className={`card ${skin.tone} group relative isolate mb-4 block w-full cursor-pointer overflow-hidden p-4 text-start transition-all hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 motion-reduce:transition-none motion-reduce:active:scale-100 ${skin.ring} ${className}`}
    >
      <span className="card-header-core" data-tone={skin.tone}>
        <span className="flex min-w-0 flex-1 items-center gap-2.5 text-start">
          <span className="card-header-squircle" aria-hidden="true">
            <IllustratedIcon name={skin.icon} className="card-header-glyph" />
          </span>
          <h3 className="card-header-title min-w-0 truncate">{title}</h3>
        </span>
        <span className="card-circle-open-btn card-header-open-btn" aria-hidden="true">
          <Icon name={chevron} />
        </span>
      </span>

      {isAdmin ? (
        <span className="relative grid grid-cols-3 gap-2">
          <Stat icon="users" value={directory ? directory.coaches : '—'} label={isFa ? 'مربی' : 'Coaches'} tone="text-sky-700 dark:text-sky-300" isFa={isFa} />
          <Stat icon="hourglass" value={directory ? pendingProfiles : '—'} label={isFa ? 'منتظر تایید' : 'Pending'} tone="text-amber-700 dark:text-amber-300" isFa={isFa} hot={pendingProfiles > 0} />
          <Stat icon="checkCircle" value={directory ? directory.published : '—'} label={isFa ? 'فعال' : 'Live'} tone="text-emerald-700 dark:text-emerald-300" isFa={isFa} />
        </span>
      ) : (
        <>
          <span className="relative mb-2 flex flex-col gap-1.5 rounded-2xl bg-emerald-500/[0.06] p-2 dark:bg-emerald-500/[0.08]">
            {shown.map((alert, i) => (
              <AlertRow key={alert.id} alert={alert} isFa={isFa} num={num} index={i} />
            ))}
            {overflow > 0 && (
              <span className="self-end text-[10px] font-bold text-[var(--label-3)]">
                {isFa ? `+${num(overflow)} مورد دیگر` : `+${overflow} more`}
              </span>
            )}
          </span>

          <span className="relative grid grid-cols-4 gap-1.5">
            <Stat icon="users" value={counts.activeTrainees} label={isFa ? 'شاگرد' : 'Trainees'} tone="text-emerald-700 dark:text-emerald-300" isFa={isFa} />
            <Stat icon="bell" value={counts.pendingRequests} label={isFa ? 'درخواست' : 'Requests'} tone="text-sky-700 dark:text-sky-300" isFa={isFa} hot={counts.pendingRequests > 0} />
            <Stat icon="bolt" value={counts.urgent} label={isFa ? 'اقدام فوری' : 'Urgent'} tone="text-amber-700 dark:text-amber-300" isFa={isFa} hot={counts.urgent > 0} />
            <Stat icon="dumbbell" value={counts.classes} label={isFa ? 'سانس' : 'Classes'} tone="text-indigo-700 dark:text-indigo-300" isFa={isFa} />
          </span>
        </>
      )}

    </button>
  )
}
