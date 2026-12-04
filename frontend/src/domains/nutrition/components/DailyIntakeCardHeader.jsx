import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DailyIntakeCardHeader({ id, title, subtitle, icon, done = 0, total = 0, isFa, children }) {
  const count = value => isFa ? toPersianDigits(value) : value
  const status = done === total
    ? (isFa ? 'همه ثبت شد' : 'All logged')
    : (isFa ? `${count(total - done)} نوبت باقی‌مانده` : `${total - done} remaining`)

  return (
    <header className="bg-gradient-to-b from-blue-500/10 to-transparent px-3.5 pb-3 pt-3.5 sm:px-4">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name={icon} tone="blue" size="md" aria-hidden="true" />
          <div className="min-w-0">
            <h2 id={id} className="m-0 text-[15px] font-extrabold leading-tight">{title}</h2>
            {subtitle && <p className="m-0 mt-0.5 text-xs leading-4 text-[var(--label-2)]">{subtitle}</p>}
          </div>
        </div>
        {children}
      </div>
      {total > 0 && (
        <div className="mt-3 rounded-xl bg-[var(--surface-2)] px-3 py-2.5">
          <div className="mb-1.5 flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-xs">
            <span className="font-bold text-[var(--label)]">{status}</span>
            <span className="text-[var(--label-2)]">
              {isFa ? `${count(done)} از ${count(total)} ثبت‌شده` : `${done} of ${total} logged`}
            </span>
          </div>
          <div role="progressbar" aria-label={title} aria-valuemin={0} aria-valuemax={total} aria-valuenow={done}
            className="h-1.5 overflow-hidden rounded-full bg-blue-500/15">
            <div className="h-full rounded-full bg-blue-600 motion-safe:transition-[width] dark:bg-blue-400"
              style={{ width: `${done / total * 100}%` }} />
          </div>
        </div>
      )}
    </header>
  )
}
