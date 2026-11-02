import { useState, useMemo } from 'react'
import { toPersianDigits, getPersianDate } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { BiometricBarChart } from '@shared/ui/charts/index.js'
import { MOCK_OXYGEN_DROPS } from '../../lib/oxygen/oxygen-helper.js'

/**
 * Replicates Figma node 133-5240 (Logged Desaturation Times Below 90%)
 * Discrete red columns scaled 0-20 minutes, 20m & 10m dashed guidelines,
 * 0m solid baseline, cluster date labels, interactive tabs (7d vs 30d, all vs night),
 * and floating dark #1F1F1F tooltip with downward caret.
 */
export default function OxygenDropsCard({
  drops = MOCK_OXYGEN_DROPS,
  totalMinutes = null,
  nightsCount = null,
  hasData = true
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [selectedPeriod, setSelectedPeriod] = useState('30d') // '7d' | '30d'
  const [selectedMode, setSelectedMode] = useState('night') // 'all' | 'night'
  const [selectedId, setSelectedId] = useState(null)

  // Resolve raw source items
  const sourceDrops = useMemo(() => {
    if (Array.isArray(drops) && drops.length > 0) return drops
    return hasData ? MOCK_OXYGEN_DROPS : []
  }, [drops, hasData])

  // Filter drops based on selected period & mode
  const filteredDrops = useMemo(() => {
    if (!sourceDrops || sourceDrops.length === 0) return []
    let list = [...sourceDrops]

    // 1. Filter by mode (night vs all)
    if (selectedMode === 'night') {
      list = list.filter(d => d.isNight !== false)
    }

    // 2. Filter by period (7d vs 30d)
    if (selectedPeriod === '7d') {
      const now = Date.now()
      const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000
      const recentTimeBased = list.filter(d => {
        const t = d.timestamp ? new Date(d.timestamp).getTime() : (d.date ? new Date(d.date).getTime() : null)
        return t ? t >= sevenDaysAgo : false
      })
      if (recentTimeBased.length > 0) {
        list = recentTimeBased
      } else {
        // Fallback for mock/sample drops: slice the last 4 events
        list = list.slice(Math.max(0, list.length - 4))
      }
    }

    return list
  }, [sourceDrops, selectedMode, selectedPeriod])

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
        { label: isFa ? '۲۳ خرداد' : 'Jun 13', position: 0.17 },
        { label: isFa ? '۳۰ خرداد' : 'Jun 20', position: 0.41 },
        { label: isFa ? '۱۰ اردیبهشت' : 'Apr 30', position: 0.685 },
        { label: isFa ? '۱۲ اردیبهشت' : 'May 2', position: 0.895 }
      ]
    }
    return Array.from(groups.entries()).map(([label, positions]) => {
      const avgPos = positions.reduce((a, b) => a + b, 0) / positions.length
      return { label, position: avgPos }
    })
  }, [chartItems, isFa])

  const periodSubtitle = useMemo(() => {
    if (selectedPeriod === '7d') {
      return isFa ? '۷ روز اخیر تا امروز' : 'Last 7 days to today'
    }
    return isFa ? '۳۰ روز اخیر تا امروز' : 'Last 30 days to today'
  }, [selectedPeriod, isFa])

  const insightText = useMemo(() => {
    const periodLabel = selectedPeriod === '7d'
      ? (isFa ? '۷ روز اخیر' : 'last 7 days')
      : (isFa ? '۳۰ روز اخیر' : 'last 30 days')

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
    <div dir="rtl" className="rounded-[24px] bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-right">
      {/* 1. Card Header - Right aligned title, Left aligned mode pills */}
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <div className="text-right">
          <h4 className="text-[14px] font-bold text-[#0A090A] dark:text-white m-0 leading-tight">
            {isFa ? 'زمان‌های ثبت‌شده زیر ۹۰٪' : 'Logged Times Under 90%'}
          </h4>
          <span className="text-[10px] text-[#777677] dark:text-slate-400 mt-0.5 block">
            {periodSubtitle}
          </span>
        </div>

        {/* Left: Mode Pills (همه / شبانه) */}
        <div className="p-0.5 rounded-full bg-[#F4F4F4] dark:bg-slate-800 flex items-center shrink-0">
          {[
            { id: 'all', label: isFa ? 'همه' : 'All' },
            { id: 'night', label: isFa ? 'شبانه' : 'Night' }
          ].map(p => {
            const isSelected = selectedMode === p.id
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  setSelectedMode(p.id)
                  setSelectedId(null)
                }}
                className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-white dark:bg-slate-700 text-[#0A090A] dark:text-white shadow-xs'
                    : 'text-[#777677] dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* 2. Period Tabs: ۷ روز اخیر / ۳۰ روز اخیر */}
      <div className="flex items-center gap-2 mb-3">
        {[
          { id: '7d', label: isFa ? '۷ روز اخیر' : 'Last 7 Days' },
          { id: '30d', label: isFa ? '۳۰ روز اخیر' : 'Last 30 Days' }
        ].map(tab => {
          const isSelected = selectedPeriod === tab.id
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setSelectedPeriod(tab.id)
                setSelectedId(null)
              }}
              className={`px-3 py-1 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${
                isSelected
                  ? 'bg-cyan-500/10 text-cyan-700 dark:text-cyan-300 border border-cyan-500/20'
                  : 'bg-slate-100/80 dark:bg-slate-800 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 border border-transparent'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* 3. Headline Stat - Right aligned */}
      <div className="mb-3 text-right">
        <div className="flex items-baseline justify-start font-mono">
          <span className="text-[24px] font-black text-[#0A090A] dark:text-white leading-none">
            {hasData ? toPersianDigits(computedStats.totalMinutes) : '۰'}
          </span>
          <span className="text-[12px] font-bold text-[#BFBFBF] ms-1">
            {isFa ? 'دقیقه' : 'min'}
          </span>
        </div>
        <div className="text-[10px] text-[#BFBFBF] dark:text-slate-400 mt-0.5 text-right">
          {hasData && computedStats.nightsCount > 0
            ? (isFa ? `مجموع، در ${toPersianDigits(computedStats.nightsCount)} شب` : `Total across ${computedStats.nightsCount} nights`)
            : (isFa ? 'بدون افت تنفسی' : 'No desaturation episodes')}
        </div>
      </div>

      {/* 4. Kit Discrete Bar Chart / Empty state */}
      {!hasData || chartItems.length === 0 ? (
        <div className="h-[145px] rounded-2xl border border-dashed border-slate-200 dark:border-white/10 flex flex-col items-center justify-center p-4 text-center bg-[#FAFAFA] dark:bg-slate-800/40">
          <span className="text-[11px] font-bold text-[#0A090A] dark:text-white">
            {isFa ? 'افت اکسیژنی ثبت نشده است' : 'No desaturations recorded'}
          </span>
          <span className="text-[10px] text-[#777677] dark:text-slate-400 mt-0.5">
            {isFa ? 'تنفس شبانه در سطح نرمال بوده است' : 'Nocturnal respiration remained optimal'}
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
          unit={isFa ? 'دقیقه' : 'min'}
          height={145}
          dateClusters={dateClusters}
          tooltipColor="#1F1F1F"
          tooltipRenderer={(activeItem) => (
            <div className="flex flex-col items-center text-center leading-tight px-1 py-0.5 font-sans">
              <span className="text-[10px] text-white font-bold">
                {toPersianDigits(activeItem.value)} {isFa ? 'دقیقه' : 'min'}
              </span>
              <span className="text-[9px] text-white/80 mt-0.5 font-medium">
                {toPersianDigits(activeItem.dateLabel || activeItem.label)}
              </span>
            </div>
          )}
        />
      )}

      {/* 5. Clinical Context AI Insight */}
      <div className="mt-3 p-3 rounded-2xl bg-[#F7F7F7] dark:bg-slate-800/60 border border-slate-200/40 dark:border-white/5 flex items-start gap-2.5 text-right">
        <Icon name="sparkles" size={14} className="text-cyan-500 shrink-0 mt-0.5" />
        <p className="text-[10px] text-[#0A090A] dark:text-slate-300 leading-[1.6] m-0 text-right">
          {insightText}
        </p>
      </div>
    </div>
  )
}
