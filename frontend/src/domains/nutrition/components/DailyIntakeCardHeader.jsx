import { t } from '@shared/lib/i18n/i18n.js'
import { CardHeader } from '@shared/ui'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function DailyIntakeCardHeader({ id, title, subtitle, icon, done = 0, total = 0, isFa, children }) {
  const count = value => isFa ? toPersianDigits(value) : value
  const status = done === total
    ? (t("All logged"))
    : (isFa ? `${count(total - done)} نوبت باقی‌مانده` : `${total - done} remaining`)

  return (
    <header className="px-3.5 pb-3 pt-3.5 sm:px-4">
      <CardHeader
        title={title}
        subtitle={subtitle}
        icon={icon}
        tone="blue"
        showOpen={false}
        className="!mb-0"
        actions={children}
      />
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
