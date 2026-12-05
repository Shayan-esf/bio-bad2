import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { formatWaterVolume } from '@domains/nutrition/lib/hydration/hydration-model.js'

export function HydrationTimePatternCard({ timeOfDay, isFa }) {
  if (!timeOfDay) return null

  return (
    <section className="card blue mb-4 p-4" data-tone="blue">
      <div className="mb-3 flex items-center gap-2.5">
        <CardIcon name="clock" tone="blue" size="sm" />
        <div>
          <h3 className="m-0 text-sm font-black text-(--label)">
            {isFa ? 'الگوی زمانی نوشیدن آب (۷ روز)' : 'Time-of-Day Pattern (7d)'}
          </h3>
          <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
            {isFa ? 'بیشتر آبت را در چه ساعتی از روز می‌نوشی؟' : 'When you drink most of your fluids'}
          </p>
        </div>
      </div>

      {timeOfDay.totalMl === 0 ? (
        <div className="rounded-xl bg-(--surface-2) px-4 py-5 text-center text-xs text-(--label-2)">
          {isFa ? 'با ثبت چند نوبت آب در طول روز، الگوی زمانی تو اینجا مشخص می‌شود.' : 'Log a few drinks across the day to unlock your timing pattern.'}
        </div>
      ) : (
        <>
          <div className="flex flex-col gap-2.5">
            {timeOfDay.buckets.map(b => (
              <div key={b.id}>
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="font-bold text-(--label)">
                    {isFa ? `${b.labelFa} (${b.rangeFa})` : b.labelEn}
                  </span>
                  <span className="font-black tabular-nums text-(--label)">
                    {formatWaterVolume(b.ml, isFa)}{' '}
                    <span className="text-[10.5px] font-bold text-(--label-2)">
                      ({toPersianDigits(b.pct)}٪)
                    </span>
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${
                      b.id === timeOfDay.peak?.id ? 'bg-sky-600' : 'bg-sky-400/70'
                    }`}
                    style={{ width: `${b.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {timeOfDay.weakestDaytime && (
            <div className="mt-3 rounded-xl bg-sky-500/[0.08] px-3 py-2 text-[11px] font-bold text-sky-800 dark:text-sky-200">
              {isFa
                ? `کمترین دریافت آبت در بازهٔ «${timeOfDay.weakestDaytime.labelFa}» بوده؛ یک یادآور یا بطری آماده در این ساعت کمک می‌کند بدون فشار شبانه به هدفت برسی.`
                : `Lowest intake is during ${timeOfDay.weakestDaytime.labelEn} — keeping a bottle nearby then prevents late-night catch-up.`}
            </div>
          )}
        </>
      )}
    </section>
  )
}
