import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

function Tile({
  metricKey,
  label,
  value,
  unit,
  sub,
  icon,
  attention = false,
  muted = false,
  onInspect,
}) {
  const content = (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-bold text-[var(--label-2)]" title={label}>
          {label}
        </span>
        <Icon
          name={icon}
          size={15}
          className={attention ? 'shrink-0 text-amber-500' : 'shrink-0 text-[var(--label-3)]'}
        />
      </div>

      <div className="mt-2 flex items-baseline gap-1">
        <span
          className={`coach-stat__value ${muted ? 'text-[var(--label-2)]' : ''} ${
            attention ? 'text-amber-600 dark:text-amber-400' : ''
          }`}
        >
          {toPersianDigits(value)}
        </span>
        {unit && <span className="text-[10.5px] font-bold text-[var(--label-3)]">{unit}</span>}
      </div>

      {sub && (
        <p className="m-0 mt-1.5 truncate text-[10.5px] font-medium text-[var(--label-3)]" title={sub}>
          {sub}
        </p>
      )}
    </>
  )

  if (!onInspect) return <div className="coach-stat">{content}</div>

  return (
    <button
      type="button"
      className="coach-stat coach-stat--action"
      aria-haspopup="dialog"
      aria-label={`توضیح شاخص ${label}`}
      onClick={() => onInspect({ key: metricKey, label, value, unit, sub, icon })}
    >
      {content}
    </button>
  )
}

export default function CoachKpiRibbon({ stats = {}, onInspect }) {
  const s = stats || {}
  const activeTrainees = s.activeTrainees || 0
  const atRisk = s.atRisk || 0
  const pendingCheckins = s.pendingCheckins || 0
  const expiringPlans = s.expiringPlans || 0
  const classes = s.classes || 0
  const pendingRequests = s.pendingRequests || 0

  return (
    <section className="space-y-3" aria-label="شاخص‌های زنده پنل مربی">
      <div className="flex flex-wrap items-end justify-between gap-2 px-0.5">
        <div>
          <h2 className="coach-section-title">شاخص‌های زنده</h2>
          <p className="coach-section-sub">تصویر امروز از شاگردان، کلاس‌ها و صف درخواست‌ها</p>
        </div>
        <span className="text-[10.5px] font-bold text-[var(--label-3)]">
          {toPersianDigits(s.totalSessionsRemaining || 0)} جلسه در گردش
        </span>
      </div>

      <div className="grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Tile
          metricKey="activeTrainees"
          label="شاگردان فعال"
          value={activeTrainees}
          unit="نفر"
          sub={`${toPersianDigits(s.privateTrainees || 0)} خصوصی · ${toPersianDigits(
            s.semiPrivateTrainees || 0
          )} نیمه‌خصوصی`}
          icon="users"
          onInspect={onInspect}
        />
        <Tile
          metricKey="atRisk"
          label="در خطر ریزش"
          value={atRisk}
          unit="نفر"
          sub={atRisk > 0 ? 'نیازمند پیگیری امروز' : 'کسی در خطر نیست'}
          icon="warning"
          attention={atRisk > 0}
          onInspect={onInspect}
        />
        <Tile
          metricKey="pendingCheckins"
          label="ارزیابی معلق"
          value={pendingCheckins}
          unit="مورد"
          sub={pendingCheckins > 0 ? 'منتظر فیدبک مربی' : 'همه پاسخ داده شده'}
          icon="clipboard"
          attention={pendingCheckins > 0}
          onInspect={onInspect}
        />
        <Tile
          metricKey="expiringPlans"
          label="تمدید و سهمیه"
          value={expiringPlans}
          unit="پرونده"
          sub={expiringPlans > 0 ? 'نزدیک پایان دوره' : 'همه دوره‌ها معتبر'}
          icon="timer"
          attention={expiringPlans > 0}
          onInspect={onInspect}
        />
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <Tile
          metricKey="classes"
          label="کلاس‌های در جریان"
          value={classes}
          unit="کلاس"
          icon="dumbbell"
          onInspect={onInspect}
        />
        <Tile
          metricKey="pendingRequests"
          label="درخواست‌های جدید"
          value={pendingRequests}
          unit="درخواست"
          icon="bell"
          attention={pendingRequests > 0}
          onInspect={onInspect}
        />
      </div>
    </section>
  )
}
