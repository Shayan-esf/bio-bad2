import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'

/**
 * CycleFertileWindowCard («پنجره‌ی باروری»)
 * 1:1 port of Flutter `FertileWindowCard` from `cycle_phase_cards.dart`.
 * Computes fertile window (ovulation-5 to ovulation+1), renders tactile daily strip
 * with peak illumination & ovulation star, adaptive advice per situation mode,
 * and bodily symptom indicators.
 */
export default function CycleFertileWindowCard({
  day = 14,
  cycleLength = 28,
  mode = 'track'
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const ovulationDay = cycleLength - 14
  const from = ovulationDay - 5
  const to = ovulationDay + 1

  const open = day >= from && day <= to
  const peak = day >= ovulationDay - 2 && day <= ovulationDay
  const daysToOpen = Math.max(0, from - day)

  const accent = peak ? '#00B4D8' : '#10B981'

  const adviceText = (() => {
    if (mode === 'conceive') {
      if (peak) return t("Optimal conception window. Intercourse every other day is most effective.")
      if (open) return t("Window is open — highest probability from today through window close.")
      return isFa ? `تا ${toPersianDigits(daysToOpen)} روز دیگر پنجره باز می‌شود؛ از حالا فولیک اسید را منظم بخور.` : `Window opens in ${daysToOpen} days; maintain daily folic acid.`
    }
    if (mode === 'prevent') {
      if (peak) return t("Highest risk days. Secondary barrier method strongly advised today.")
      if (open) return t("Fertile window is open; do not rely solely on temperature.")
      return t("Currently lower risk, but window approaching.")
    }
    if (peak) return t("Estrogen peak: maximum energy and neuromuscular power window.")
    if (open) return t("Estrogen rising — high training and focus response.")
    return isFa ? `تا ${toPersianDigits(daysToOpen)} روز دیگر وارد پرانرژی‌ترین روزهای چرخه می‌شوی.` : `Entering highest energy phase in ${daysToOpen} days.`
  })()

  const signs = [
    { icon: 'drop', text: t("Clear stretchy discharge") },
    { icon: 'thermometer', text: t("Baseline BBT still low") },
    { icon: 'bolt', text: t("High energy & drive") },
    { icon: 'heart', text: t("Mild breast tenderness") },
  ]

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* 1. Header */}
      <CardHeader
        title={t("Fertile Window")}
        icon="sparkles"
        tone={peak ? 'cyan' : 'mint'}
        showOpen={false}
        className="mb-1.5!"
        actions={
          <div
            className="px-2.5 py-1 rounded-full text-[9.5px] font-extrabold"
            style={{ backgroundColor: `${accent}1F`, color: accent }}
          >
            {peak
              ? (t("Peak"))
              : open
              ? (t("Open"))
              : (isFa ? `تا ${toPersianDigits(daysToOpen)} روز دیگر` : `Opens in ${daysToOpen} days`)}
          </div>
        }
      />

      <p className="text-[9.5px] leading-relaxed text-[#777677] dark:text-slate-400 m-0 mb-3">
        {isFa
          ? `روز ${toPersianDigits(from)} تا ${toPersianDigits(to)} چرخه — تخمک‌گذاری حدود روز ${toPersianDigits(ovulationDay)}.`
          : `Day ${from} to ${to} of cycle — ovulation approximately Day ${ovulationDay}.`}
      </p>

      {/* 2. Days Strip */}
      <div className="flex items-end justify-between gap-1 mb-3.5">
        {Array.from({ length: to - from + 1 }).map((_, i) => {
          const indexDay = from + i
          const isToday = indexDay === day
          const isIndexPeak = indexDay >= ovulationDay - 2 && indexDay <= ovulationDay
          const isOvulation = indexDay === ovulationDay
          const colour = isIndexPeak ? '#00B4D8' : '#10B981'

          return (
            <div key={indexDay} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-[10px] flex items-center justify-center transition-all duration-250"
                style={{
                  height: isToday ? '34px' : '26px',
                  backgroundColor: isIndexPeak ? `${colour}E6` : `${colour}59`,
                  border: isToday ? '1.5px solid rgba(10, 9, 10, 0.55)' : 'none'
                }}
              >
                {isOvulation && (
                  <Icon name="starFill" size={13} className="text-white" />
                )}
              </div>

              <span
                className={`text-[8.5px] ${
                  isToday
                    ? 'font-extrabold text-[#0A090A] dark:text-white'
                    : 'font-medium text-[#777677] dark:text-slate-400'
                }`}
              >
                {toPersianDigits(indexDay)}
              </span>
            </div>
          )
        })}
      </div>

      {/* 3. Adaptive Advice Banner */}
      <div
        className="p-3 rounded-[16px] flex items-start gap-2 mb-2.5"
        style={{ backgroundColor: `${accent}14` }}
      >
        <div style={{ color: accent }} className="shrink-0 mt-0.5">
          <Icon name={mode === 'prevent' ? 'shield' : 'flower'} size={15} />
        </div>

        <p className="text-[10px] leading-relaxed font-bold text-[#0A090A] dark:text-slate-100 m-0">
          {adviceText}
        </p>
      </div>

      {/* 4. Natural Bodily Signs */}
      <span className="text-[10px] font-bold text-[#777677] dark:text-slate-400 block mb-1.5">
        {t("Signs of these days")}
      </span>

      <div className="flex flex-wrap gap-1.5">
        {signs.map((sign, idx) => (
          <div
            key={idx}
            className="px-2.5 py-1.5 rounded-[11px] bg-[var(--surface-2,#F7F7F7)] dark:bg-slate-800/60 flex items-center gap-1.5"
          >
            <div style={{ color: accent }} className="shrink-0">
              <Icon name={sign.icon} size={12} />
            </div>
            <span className="text-[9px] text-[#777677] dark:text-slate-300">
              {sign.text}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}
