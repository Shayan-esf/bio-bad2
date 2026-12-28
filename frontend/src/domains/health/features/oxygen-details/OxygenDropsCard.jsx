import { useState, useMemo } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import HeartCardHeader, { HeartCardTabs } from '../heart-details/HeartCardHeader.jsx'
import { BiometricBarChart } from '@shared/ui/charts/index.js'
import { MOCK_OXYGEN_DROPS } from '../../lib/oxygen/oxygen-helper.js'

/**
 * Replicates Figma node 133-5240 (Logged Desaturation Times Below 90%)
 * Discrete red columns scaled 0-20 minutes, 20m & 10m dashed guidelines,
 * 0m solid baseline, cluster date labels, interactive tabs (7d vs 30d, all vs night),
 * and floating dark #1F1F1F tooltip with downward caret.
 */
export default function OxygenDropsCard({
  drops = [],
  totalMinutes = null,
  nightsCount = null,
  hasData = true,
  sample = false
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedPeriod, setSelectedPeriod] = useState('30d') // '7d' | '30d' | '180d'
  const [selectedId, setSelectedId] = useState(null)

  // Resolve raw source items (never leak sample drops into live user mode)
  const sourceDrops = useMemo(() => {
    if (Array.isArray(drops) && drops.length > 0) return drops
    return sample && hasData ? MOCK_OXYGEN_DROPS : []
  }, [drops, hasData, sample])

  // Filter drops based on selected period
  const filteredDrops = useMemo(() => {
    if (!sourceDrops || sourceDrops.length === 0) return []
    let list = [...sourceDrops]

    const periodDays = { '7d': 7, '30d': 30, '180d': 180 }[selectedPeriod] || 30
    if (selectedPeriod !== '180d') {
      const cutoff = Date.now() - periodDays * 24 * 60 * 60 * 1000
      const recentTimeBased = list.filter(d => {
        const ts = d.timestamp ? new Date(d.timestamp).getTime() : (d.date ? new Date(d.date).getTime() : null)
        return ts ? ts >= cutoff : false
      })
      if (recentTimeBased.length > 0) {
        list = recentTimeBased
      } else if (selectedPeriod === '7d') {
        // Fallback for mock/sample drops: slice the last 4 events
        list = list.slice(Math.max(0, list.length - 4))
      }
    }

    return list
  }, [sourceDrops, selectedPeriod])

  // Compute aggregate totals dynamically from active filtered drops
  const computedStats = useMemo(() => {
    if (!filteredDrops || filteredDrops.length === 0) {
      return { totalMinutes: 0, nightsCount: 0 }
    }
    const sum = filteredDrops.reduce((acc, d) => acc + (Number(d.durationMinutes || d.value) || 0), 0)
    const uniqueNights = new Set(
      filteredDrops.map(d => {
        if (d.date) return d.date
        if (d.persianDateLabel) return d.persianDateLabel
        if (d.label) return d.label
        if (d.timestamp) return new Date(d.timestamp).toISOString().slice(0, 10)
        return d.id
      })
    ).size

    return {
      totalMinutes: sum,
      nightsCount: Math.max(uniqueNights > 0 ? uniqueNights : (sum > 0 ? 1 : 0), 0)
    }
  }, [filteredDrops])

  // Normalized chart items with positions
  const chartItems = useMemo(() => {
    if (!filteredDrops || filteredDrops.length === 0) return []
    const count = filteredDrops.length

    return filteredDrops.map((d, idx) => {
      let pos = d.position
      // Distribute evenly if period is 7d or if position is not precomputed
      if (selectedPeriod === '7d' || pos == null || drops === filteredDrops) {
        pos = count <= 1 ? 0.5 : 0.12 + (idx / (count - 1)) * 0.76
      }

      let dateLabel = d.persianDateLabel || d.label
      if (!dateLabel && (d.timestamp || d.date)) {
        const p = getPersianDate(d.timestamp || d.date)
        dateLabel = `${toPersianDigits(p.day)} ${p.monthName}`
      }

      return {
        id: d.id || `drop-${idx}`,
        value: Number(d.durationMinutes || d.value) || 0,
        label: dateLabel || '',
        dateLabel: dateLabel || '',
        position: pos
      }
    })
  }, [filteredDrops, selectedPeriod, drops])

  // Compute date cluster positions dynamically from items
  const dateClusters = useMemo(() => {
    if (!chartItems || chartItems.length === 0) return []
    const groups = new Map()
    for (const item of chartItems) {
      const key = item.dateLabel || item.label
      if (!key) continue
      if (!groups.has(key)) groups.set(key, [])
      groups.get(key).push(item.position)
    }
    if (groups.size === 0) {
      return [
        { label: t("Jun 13"), position: 0.17 },
        { label: t("Jun 20"), position: 0.41 },
        { label: t("Apr 30"), position: 0.685 },
        { label: t("May 2"), position: 0.895 }
      ]
    }
    return Array.from(groups.entries()).map(([label, positions]) => {
      const avgPos = positions.reduce((a, b) => a + b, 0) / positions.length
      return { label, position: avgPos }
    })
  }, [chartItems, isFa])

  const periodSubtitle = useMemo(() => {
    if (selectedPeriod === '7d') {
      return t("Last 7 days to today")
    }
    if (selectedPeriod === '180d') {
      return t("Last 6 months to today")
    }
    return t("Last 30 days to today")
  }, [selectedPeriod, isFa])

  const insightText = useMemo(() => {
    const periodLabel = selectedPeriod === '7d'
      ? (t("last 7 days"))
      : selectedPeriod === '180d'
      ? (t("last 6 months"))
      : (t("last 30 days"))

    if (!hasData || computedStats.totalMinutes === 0) {
      return isFa
        ? `در ${periodLabel} هیچ افت اشباع اکسیژن زیر ۹۰٪ ثبت نشده است. کیفیت تهویه ریوی ایده‌آل است.`
        : `No desaturations under 90% recorded in the ${periodLabel}. Pulmonary ventilation is optimal.`
    }

    return isFa
      ? `در ${periodLabel} کاهش‌های زیر آستانه ۹۰٪ (${toPersianDigits(computedStats.totalMinutes)} دقیقه در ${toPersianDigits(computedStats.nightsCount)} شب) ثبت شده است. پایش الگوهای شبانه به بررسی سلامت تنفس کمک می‌کند.`
      : `In the ${periodLabel}, ${computedStats.totalMinutes} minutes under 90% recorded across ${computedStats.nightsCount} nights. Continuous tracking helps detect nocturnal respiration patterns.`
  }, [hasData, computedStats, selectedPeriod, isFa])

  return (
    <section className="rounded-3xl bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-white/10 shadow-xs p-4 sm:p-5 text-start">
      {/* 1. Standardized Header with Squircle Icon & Accessible Tabs */}
      <HeartCardHeader
        icon="trendingDown"
        tone="cyan"
        title={t("Logged Times Under 90%")}
        controls={
          <HeartCardTabs
            fullWidth
            tone="cyan"
            ariaLabel={t("Oxygen desaturation period")}
            value={selectedPeriod}
            onChange={(nextPeriod) => {
              setSelectedPeriod(nextPeriod)
              setSelectedId(null)
            }}
            options={[
              { id: '7d', label: t("Week") },
              { id: '30d', label: t("Month") },
              { id: '180d', label: t("6 Months") },
            ]}
          />
        }
      />

      {/* 2. Headline Stat */}
      <div className="mb-3 text-start">
        <div className="flex items-baseline gap-1.5">
          <span className="text-[30px] sm:text-[32px] font-black text-[var(--label)] leading-none tracking-tight tabular-nums">
            {hasData ? toPersianDigits(computedStats.totalMinutes) : '۰'}
          </span>
          <span className="text-xs font-bold text-slate-400">
            {t("min")}
          </span>
        </div>
        <div className="text-[11px] font-medium text-slate-400 dark:text-slate-500 mt-1">
          {hasData && computedStats.nightsCount > 0
            ? (isFa ? `مجموع، در ${toPersianDigits(computedStats.nightsCount)} شب (${periodSubtitle})` : `Total across ${computedStats.nightsCount} nights (${periodSubtitle})`)
            : (t("No desaturation episodes"))}
        </div>
      </div>

      {/* 4. Kit Discrete Bar Chart / Empty state */}
      {!hasData || chartItems.length === 0 ? (
        <div className="h-[145px] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-[#FAFAFA] dark:bg-slate-800/40">
          <span className="text-[11px] font-bold text-[#0A090A] dark:text-white">
            {t("No desaturations recorded")}
          </span>
          <span className="text-[10px] text-[#777677] dark:text-slate-400 mt-0.5">
            {t("Nocturnal respiration remained optimal")}
          </span>
        </div>
      ) : (
        <BiometricBarChart
          items={chartItems}
          maxScale={20}
          minScale={0}
          guidelines={[
            { value: 20, label: '۲۰' },
            { value: 10, label: '۱۰' },
            { value: 0, label: '۰' }
          ]}
          selectedId={selectedId}
          onSelect={(it) => setSelectedId(it.id)}
          barColor="#E02523"
          barWidth={8}
          unit={t("min")}
          height={145}
          dateClusters={dateClusters}
          tooltipColor="#1F1F1F"
          tooltipRenderer={(activeItem) => (
            <div className="flex flex-col items-center text-center leading-tight px-1 py-0.5 font-sans">
              <span className="text-[10px] text-white font-bold">
                {toPersianDigits(activeItem.value)} {t("min")}
              </span>
              <span className="text-[9px] text-white/80 mt-0.5 font-medium">
                {toPersianDigits(activeItem.dateLabel || activeItem.label)}
              </span>
            </div>
          )}
        />
      )}

    </section>
  )
}
