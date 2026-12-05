import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CAFFEINE_REACTIONS } from '@domains/nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export function CaffeineReactionInsightsCard({ reactionInsights, isFa = true }) {
  if (!reactionInsights) return null
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))

  return (
    <section className="card coffee p-4">
      <div className="mb-3 flex items-center gap-2.5">
        <CardIcon name="sparkles" tone="coffee" size="sm" />
        <div>
          <h3 className="m-0 text-sm font-black text-(--label)">
            {isFa ? 'واکنش بدن و آستانهٔ بدون تپش (۳۰ روز)' : 'Body Reaction & Jitter Threshold'}
          </h3>
          <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
            {isFa ? 'بر اساس تگ‌های واکنش روی ثبت‌های روزانه' : 'Derived from your daily reaction tags'}
          </p>
        </div>
      </div>

      {reactionInsights.totalTagged === 0 ? (
        <div className="rounded-xl bg-(--surface-2) px-4 py-4 text-center text-xs text-(--label-2)">
          {isFa
            ? 'روی ثبت‌های امروز تگ واکنش (تمرکز عالی، تپش، افت انرژی) بزن تا آستانهٔ شخصی بدنت مشخص شود.'
            : 'Tag your drinks (Sharp Focus, Jitters, Crash) in Today to discover your personal threshold.'}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {CAFFEINE_REACTIONS.map(r => (
              <div key={r.id} className="rounded-xl bg-black/[0.035] p-2.5 text-center dark:bg-white/[0.06]">
                <div className="flex items-center justify-center gap-1 text-[10.5px] font-bold text-(--label-2)">
                  <Icon name={r.icon} size={11} />
                  <span>{isFa ? r.labelFa : r.labelEn}</span>
                </div>
                <div className="mt-1 text-sm font-black tabular-nums text-(--label)">
                  {num(reactionInsights.counts[r.id] || 0)}
                </div>
              </div>
            ))}
          </div>

          {(reactionInsights.maxFocusDayMg != null || reactionInsights.minJittersDayMg != null) && (
            <div className="mt-2.5 rounded-xl bg-[#A77450]/10 px-3 py-2 text-xs font-bold text-[#8A5A38] dark:text-[#DFB494]">
              {reactionInsights.minJittersDayMg != null
                ? (isFa
                    ? `آستانهٔ بروز تپش قلب در داده‌های تو از حدود ${num(reactionInsights.minJittersDayMg)}mg شروع شده است.`
                    : `Jitters started appearing around ${reactionInsights.minJittersDayMg}mg/day.`)
                : (isFa
                    ? `تا سقف ${num(reactionInsights.maxFocusDayMg)}mg در روز بدون تپش و با تمرکز عالی ثبت کرده‌ای.`
                    : `Smooth focus recorded up to ${reactionInsights.maxFocusDayMg}mg/day without jitters.`)}
            </div>
          )}
        </>
      )}
    </section>
  )
}
