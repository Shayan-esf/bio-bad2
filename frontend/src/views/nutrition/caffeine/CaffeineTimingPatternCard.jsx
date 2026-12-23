import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardHeader from '@shared/ui/CardHeader.jsx'

export function CaffeineTimingPatternCard({ timingPattern, isFa = true }) {
  if (!timingPattern) return null

  return (
    <section className="card coffee p-4">
      <CardHeader
        title={isFa ? 'الگوی ساعتی' : 'Timing Pattern'}
        icon="clock"
        tone="coffee"
        size="sm"
        className="!mb-3"
      />

      {timingPattern.totalMg === 0 ? (
        <div className="rounded-xl bg-(--surface-2) px-4 py-5 text-center text-xs text-(--label-2)">
          {isFa
            ? 'با ثبت چند نوبت کافئین، الگوی ساعتی مصرف تو اینجا نمایش داده می‌شود.'
            : 'Log a few drinks to unlock your time-of-day pattern.'}
        </div>
      ) : (
        <div className="flex flex-col gap-2.5">
          {timingPattern.buckets.map(b => {
            const isLateBucket = b.id === 'afternoon' || b.id === 'night'
            return (
              <div key={b.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-(--label)">
                    {isFa ? `${b.labelFa} (${b.rangeFa})` : b.labelEn}
                  </span>
                  <span className="font-black tabular-nums text-(--label)">
                    {toPersianDigits(b.mg)} mg{' '}
                    <span className="text-[10.5px] font-bold text-(--label-2)">
                      ({toPersianDigits(b.pct)}٪)
                    </span>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${b.pct}%`,
                      background: isLateBucket && b.mg > 0 ? '#d97706' : '#A77450',
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </section>
  )
}
