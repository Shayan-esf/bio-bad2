import { useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { calcCaffeineWeeklyTrend } from '@domains/nutrition/lib/caffeine/caffeine.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export function CaffeineToleranceCard({
  caffeineState,
  taperStatus,
  selectedIso,
  isFa = true,
  onStartTaper,
  onStopTaper,
}) {
  const num = n => (isFa ? toPersianDigits(String(n)) : String(n))

  const tolerance = useMemo(() => {
    const trend14 = calcCaffeineWeeklyTrend(caffeineState || {}, selectedIso, 14)
    const activeDays = trend14.days.filter(d => d.totalMg >= 150).length
    const avg = trend14.avgDailyMg
    const loadPct = Math.min(100, Math.round((activeDays / 14) * 100))

    if (activeDays >= 11 && avg >= 280) {
      return {
        activeDays,
        avg,
        loadPct,
        badgeFa: 'تلرانس بالا',
        badgeEn: 'High Tolerance',
        badgeCls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300',
        tipFa: 'مصرف پیوسته در ۱۴ روز اخیر حساسیت گیرنده‌های آدنوزین را کم کرده است. با پروتکل کاهش پلکانی ۷ روزه (۷۵٪ ← ۵۰٪ ← ۲۵٪)، اثر انرژی‌زایی بدون سردرد برمی‌گردد.',
        tipEn: 'Sustained intake over 14 days lowers sensitivity. Use the 7-day taper (75% → 50% → 25%) to reset without headaches.',
      }
    }
    if (activeDays >= 8 || avg >= 220) {
      return {
        activeDays,
        avg,
        loadPct,
        badgeFa: 'تلرانس متوسط',
        badgeEn: 'Moderate Tolerance',
        badgeCls: 'bg-[#A77450]/15 text-[#8A5A38] dark:text-[#DFB494]',
        tipFa: 'مصرف منظم است. داشتن ۱ تا ۲ روز کم‌کافئین در هفته یا اجرای یک دوره ریست ۷ روزه اثر پمپ تمرینی را تازه نگه می‌دارد.',
        tipEn: 'Steady intake. Adding 1–2 low-caffeine days per week or a 7-day taper keeps response sharp.',
      }
    }
    return {
      activeDays,
      avg,
      loadPct,
      badgeFa: 'حساسیت بهینه ✓',
      badgeEn: 'Optimal Sensitivity ✓',
      badgeCls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
      tipFa: 'گیرنده‌های بدنت به کافئین پاسخ عالی می‌دهند؛ دوزهای سبک (۶۰ تا ۱۵۰mg) برای تمرکز و تمرین کافی است.',
      tipEn: 'Receptors are well-sensitized; modest doses (60–150mg) deliver strong focus.',
    }
  }, [caffeineState, selectedIso])

  return (
    <section className="card coffee p-4">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <CardIcon name="bolt" tone="coffee" size="sm" />
          <div className="min-w-0">
            <h3 className="m-0 text-sm font-black text-(--label)">
              {isFa ? 'پایش تلرانس و پروتکل ریست (۱۴ روز)' : '14-Day Tolerance & Reset'}
            </h3>
            <p className="m-0 mt-0.5 text-[11px] text-(--label-2)">
              {isFa
                ? `${num(tolerance.activeDays)} از ۱۴ روز بالای ۱۵۰mg · میانگین ${num(tolerance.avg)}mg`
                : `${tolerance.activeDays}/14 days ≥150mg · Avg ${tolerance.avg}mg`}
            </p>
          </div>
        </div>
        <span className={`shrink-0 rounded-full px-2.5 py-1 text-[10.5px] font-extrabold ${tolerance.badgeCls}`}>
          {isFa ? tolerance.badgeFa : tolerance.badgeEn}
        </span>
      </div>

      <div className="mb-2.5 h-2 overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/10">
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${tolerance.loadPct}%`,
            background: tolerance.loadPct >= 75 ? '#d97706' : '#A77450',
          }}
        />
      </div>

      <p className="m-0 mb-3 text-xs leading-relaxed text-(--label-2)">
        {isFa ? tolerance.tipFa : tolerance.tipEn}
      </p>

      {/* 7-Day Taper Control */}
      {taperStatus?.active ? (
        <div className="flex items-center justify-between gap-2 rounded-xl border border-[#A77450]/25 bg-[#A77450]/10 px-3 py-2.5">
          <div className="min-w-0">
            <div className="text-xs font-black text-[#8A5A38] dark:text-[#DFB494]">
              {isFa
                ? `ریست فعال · روز ${num(taperStatus.dayNumber)} از ۷ (${num(taperStatus.pctReduction)}٪ کاهش)`
                : `Active Taper · Day ${taperStatus.dayNumber}/7 (-${taperStatus.pctReduction}%)`}
            </div>
            <div className="mt-0.5 text-[10.5px] text-(--label-2)">
              {isFa
                ? `سقف امروز به‌طور خودکار روی ${num(taperStatus.effectiveGoal)}mg تنظیم شده`
                : `Today's cap is auto-scaled to ${taperStatus.effectiveGoal}mg`}
            </div>
          </div>
          {onStopTaper && (
            <button
              type="button"
              onClick={onStopTaper}
              className="min-h-8 shrink-0 cursor-pointer rounded-xl border border-rose-500/25 bg-rose-500/10 px-2.5 text-[11px] font-bold text-rose-700 hover:bg-rose-500/20 dark:text-rose-300"
            >
              {isFa ? 'توقف' : 'Stop'}
            </button>
          )}
        </div>
      ) : onStartTaper ? (
        <button
          type="button"
          onClick={onStartTaper}
          className="flex min-h-10 w-full cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#A77450]/30 bg-[#A77450]/10 px-3 text-xs font-extrabold text-[#8A5A38] transition-colors hover:bg-[#A77450]/15 dark:text-[#DFB494]"
        >
          <Icon name="arrowPath" size={13} />
          <span>{isFa ? 'شروع پروتکل ریست ۷ روزه (کاهش پلکانی)' : 'Start 7-Day Tolerance Reset'}</span>
        </button>
      ) : null}
    </section>
  )
}
