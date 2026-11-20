import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import CoachWhistle3dSvg from '@shared/ui/CoachWhistle3dSvg.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { useCoachPanelSummary } from './useCoachPanelSummary.js'

const PANEL_PATH = '/coach/trainees'
const ADMIN_PATH = '/admin?tab=coaches'

const SKINS = {
  coach: {
    shell: 'border-emerald-500/25 dark:border-emerald-400/20 bg-gradient-to-br from-emerald-500/15 via-teal-500/10 to-cyan-500/15 dark:from-emerald-500/12 dark:via-teal-500/8 dark:to-cyan-500/10',
    glow: 'bg-emerald-400/30 dark:bg-emerald-500/20',
    badge: 'border-emerald-500/25 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200',
    mark: 'border-emerald-500/20 bg-emerald-500/12 text-emerald-700 dark:text-emerald-300',
    cta: 'from-emerald-500 via-teal-600 to-emerald-600 border-emerald-400/30 shadow-emerald-500/25',
    ring: 'focus-visible:ring-emerald-500/50',
  },
  ghost: {
    shell: 'border-violet-500/25 dark:border-violet-400/20 bg-gradient-to-br from-indigo-500/15 via-violet-500/10 to-purple-500/15 dark:from-indigo-500/12 dark:via-violet-500/8 dark:to-purple-500/10',
    glow: 'bg-violet-400/30 dark:bg-violet-500/20',
    badge: 'border-violet-500/25 bg-violet-500/15 text-violet-800 dark:text-violet-200',
    mark: 'border-violet-500/20 bg-violet-500/12 text-violet-700 dark:text-violet-300',
    cta: 'from-violet-600 via-indigo-600 to-purple-600 border-violet-400/30 shadow-violet-500/25',
    ring: 'focus-visible:ring-violet-500/50',
  },
  admin: {
    shell: 'border-sky-500/25 dark:border-sky-400/20 bg-gradient-to-br from-sky-500/15 via-indigo-500/10 to-slate-500/15 dark:from-sky-500/12 dark:via-indigo-500/8 dark:to-slate-500/10',
    glow: 'bg-sky-400/30 dark:bg-sky-500/20',
    badge: 'border-sky-500/25 bg-sky-500/15 text-sky-800 dark:text-sky-200',
    mark: 'border-sky-500/20 bg-sky-500/12 text-sky-700 dark:text-sky-300',
    cta: 'from-sky-600 via-indigo-600 to-sky-700 border-sky-400/30 shadow-sky-500/25',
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
    <span className="relative block min-w-0 rounded-2xl border border-black/5 bg-white/70 px-2 py-2 backdrop-blur-sm dark:border-white/10 dark:bg-black/25">
      {hot && (
        <span className="absolute end-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-500 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
      )}
      <span className={`flex items-center gap-1 ${tone}`}>
        <Icon name={icon} size={12} className="shrink-0" />
        <span className="text-[15px] font-black leading-none tabular-nums">
          {isFa ? toPersianDigits(value) : value}
        </span>
      </span>
      <span className="mt-1 block truncate text-[10px] font-bold text-[var(--label-3)]">{label}</span>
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

  const badge = isAdmin
    ? (isFa ? 'دسترسی ادمین' : 'Admin access')
    : mode === 'ghost'
      ? (isFa ? 'حالت گوست' : 'Ghost mode')
      : (isFa ? 'حساب مربی' : 'Coach account')

  const subtitle = isAdmin
    ? (isFa ? 'مدیریت مربیان · ورود به پنل هر مربی' : 'Manage coaches · open any panel')
    : (isFa ? 'امروز چه کسی به تو نیاز دارد؟' : 'Who needs you today?')

  const rows = alerts.length > 0
    ? alerts
    : counts.activeTrainees === 0
      ? [{ id: 'empty', kind: 'empty', name: isFa ? 'هنوز شاگردی ثبت نشده' : 'No trainees yet' }]
      : [{ id: 'calm', kind: 'calm', name: isFa ? 'همه‌چیز در مسیر' : 'All on track' }]

  const shown = rows.slice(0, 2)
  const overflow = rows.length - shown.length
  const hot = isAdmin ? pendingProfiles > 0 : counts.urgent > 0 || counts.pendingRequests > 0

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
      className={`group relative mb-3.5 block w-full overflow-hidden rounded-3xl border p-3.5 text-start shadow-sm transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 sm:p-4 motion-reduce:transition-none motion-reduce:hover:translate-y-0 motion-reduce:active:scale-100 animate-[coachEntryIn_420ms_var(--ease)_both] motion-reduce:animate-none ${skin.shell} ${skin.ring} ${className}`}
    >
      <span className={`pointer-events-none absolute -top-16 -end-12 h-40 w-40 rounded-full blur-2xl ${skin.glow}`} aria-hidden="true" />
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/25 to-transparent animate-[coachEntrySheen_6s_ease-in-out_infinite] motion-reduce:hidden dark:via-white/10" aria-hidden="true" />

      <span className="relative flex items-center gap-3">
        {mode === 'coach' ? (
          <CoachWhistle3dSvg size={46} className="transition-transform duration-300 group-hover:scale-105 group-hover:-rotate-6 motion-reduce:transition-none" />
        ) : (
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${skin.mark}`}>
            <Icon name={mode === 'ghost' ? 'personCircle' : 'fingerprint'} size={22} />
          </span>
        )}

        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="truncate text-[16px] font-extrabold text-[var(--label)]">{title}</span>
            <span className={`shrink-0 rounded-full border px-2 py-0.5 text-[9.5px] font-black ${skin.badge}`}>
              {badge}
            </span>
          </span>
          <span className="mt-1 flex items-center gap-1.5">
            {hot && (
              <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500 animate-pulse motion-reduce:animate-none" aria-hidden="true" />
            )}
            <span className="truncate text-[11.5px] font-bold text-[var(--label-2)]">
              {subtitle}
            </span>
          </span>
        </span>
      </span>

      {isAdmin ? (
        <span className="relative mt-3 grid grid-cols-3 gap-1.5">
          <Stat icon="users" value={directory ? directory.coaches : '—'} label={isFa ? 'مربی' : 'Coaches'} tone="text-sky-700 dark:text-sky-300" isFa={isFa} />
          <Stat icon="hourglass" value={directory ? pendingProfiles : '—'} label={isFa ? 'منتظر تایید' : 'Pending'} tone="text-amber-700 dark:text-amber-300" isFa={isFa} hot={pendingProfiles > 0} />
          <Stat icon="checkCircle" value={directory ? directory.published : '—'} label={isFa ? 'فعال' : 'Live'} tone="text-emerald-700 dark:text-emerald-300" isFa={isFa} />
        </span>
      ) : (
        <>
          <span className="relative mt-3 block rounded-2xl border border-black/5 bg-white/45 p-1.5 backdrop-blur-sm dark:border-white/10 dark:bg-black/20">
            <span className="mb-1 flex items-center justify-between gap-2 px-1">
              <span className="truncate text-[9.5px] font-black tracking-wide text-[var(--label-3)]">
                {isFa ? 'مهم‌ترین‌های امروز' : 'Today’s priorities'}
              </span>
              {overflow > 0 && (
                <span className="shrink-0 rounded-full border border-black/10 bg-white/70 px-1.5 py-px text-[9px] font-black text-[var(--label-2)] dark:border-white/15 dark:bg-black/30">
                  {isFa ? `+${num(overflow)} مورد دیگر` : `+${overflow} more`}
                </span>
              )}
            </span>
            <span className="flex flex-col gap-1">
              {shown.map((alert, i) => (
                <AlertRow key={alert.id} alert={alert} isFa={isFa} num={num} index={i} />
              ))}
            </span>
          </span>

          <span className="relative mt-2.5 grid grid-cols-4 gap-1.5">
            <Stat icon="users" value={counts.activeTrainees} label={isFa ? 'شاگرد' : 'Trainees'} tone="text-emerald-700 dark:text-emerald-300" isFa={isFa} />
            <Stat icon="bell" value={counts.pendingRequests} label={isFa ? 'درخواست' : 'Requests'} tone="text-sky-700 dark:text-sky-300" isFa={isFa} hot={counts.pendingRequests > 0} />
            <Stat icon="bolt" value={counts.urgent} label={isFa ? 'اقدام فوری' : 'Urgent'} tone="text-amber-700 dark:text-amber-300" isFa={isFa} hot={counts.urgent > 0} />
            <Stat icon="dumbbell" value={counts.classes} label={isFa ? 'سانس' : 'Classes'} tone="text-indigo-700 dark:text-indigo-300" isFa={isFa} />
          </span>
        </>
      )}

      <span className={`relative mt-3 flex w-full items-center justify-center gap-1.5 rounded-2xl border bg-gradient-to-r px-4 py-2.5 text-[12.5px] font-black text-white shadow-md transition-transform duration-300 group-hover:scale-[1.01] motion-reduce:transition-none ${skin.cta} ${hot ? 'animate-[coachCtaGlow_2.6s_ease-in-out_infinite] motion-reduce:animate-none' : ''}`}>
        <span className="truncate">{ctaLabel}</span>
        <Icon name={chevron} size={13} className="shrink-0 transition-transform duration-300 group-hover:-translate-x-0.5 rtl:group-hover:-translate-x-0.5 ltr:group-hover:translate-x-0.5 motion-reduce:transition-none" />
      </span>

      {!isAdmin && (
        <span className="relative mt-2 block truncate text-center text-[10px] font-bold text-[var(--label-3)]">
          {isFa
            ? 'شاگردان · سانس‌ها · بانک برنامه و رژیم · چالش ۳۰ روزه · استودیو ویدیو'
            : 'Trainees · Classes · Plan & diet banks · 30-day challenges · Video studio'}
        </span>
      )}
    </button>
  )
}