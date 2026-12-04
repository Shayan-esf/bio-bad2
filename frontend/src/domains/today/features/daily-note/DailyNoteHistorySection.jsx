import { useState, useMemo } from 'react'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import {
  ENERGY_LEVELS,
  WORKOUT_QUALITY_OPTIONS,
  SORENESS_REGIONS,
} from '../../../workout/lib/day-notes.js'

export default function DailyNoteHistorySection({
  historyEntries = [],
  selectedIso,
  onSelectIso,
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const [filter, setFilter] = useState('all') // 'all' | 'soreness' | 'low_energy'

  const filteredEntries = useMemo(() => {
    if (filter === 'soreness') {
      return historyEntries.filter(
        e => e.note?.soreness && e.note.soreness.length > 0 && !e.note.soreness.includes('none')
      )
    }
    if (filter === 'low_energy') {
      return historyEntries.filter(e => e.note?.energy && e.note.energy <= 2)
    }
    return historyEntries
  }, [historyEntries, filter])

  return (
    <section className="card p-4 rounded-2xl bg-[var(--surface)] border border-black/5 dark:border-white/5 shadow-xs flex flex-col gap-3.5 transition-all">
      {/* Header & Filter Controls */}
      <div className="flex items-center justify-between gap-2.5 flex-wrap">
        <div className="flex items-center gap-2.5 min-w-0">
          <CardIcon name="calendar" tone="blue" size="md" />
          <div className="min-w-0">
            <h3 className="text-sm font-black text-[var(--label)] m-0 truncate">
              {isFa ? 'تاریخچه یادداشت‌ها و ارزیابی‌ها' : t('Past Logs & History')}
            </h3>
            <p className="text-xs text-[var(--label-3)] m-0 mt-0.5 truncate font-medium">
              {isFa ? 'سوابق ثبت‌شده و مرور تغییرات حس‌وحال' : t('Review daily trends and biofeedback')}
            </p>
          </div>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 bg-[var(--surface-2)]/80 p-1 rounded-xl border border-black/5 dark:border-white/5">
          <button
            type="button"
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
              filter === 'all'
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs font-black'
                : 'bg-[var(--surface)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'همه' : 'All'}
          </button>
          <button
            type="button"
            onClick={() => setFilter('soreness')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
              filter === 'soreness'
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs font-black'
                : 'bg-[var(--surface)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'کوفتگی' : 'Soreness'}
          </button>
          <button
            type="button"
            onClick={() => setFilter('low_energy')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
              filter === 'low_energy'
                ? 'bg-blue-600 text-white border-blue-600 shadow-2xs font-black'
                : 'bg-[var(--surface)] text-[var(--label-2)] border-black/5 dark:border-white/5 hover:text-[var(--label)]'
            }`}
          >
            {isFa ? 'افت انرژی' : 'Low Energy'}
          </button>
        </div>
      </div>

      {filteredEntries.length === 0 ? (
        <div className="p-6 rounded-xl bg-[var(--surface-2)]/40 border border-black/5 dark:border-white/5 text-center text-xs text-[var(--label-3)] font-medium">
          {isFa ? 'موردی در این دسته‌بندی یافت نشد.' : t('No daily notes logged yet.')}
        </div>
      ) : (
        <div className="flex flex-col gap-2 pt-1">
          {filteredEntries.map(({ iso, note: entry }) => {
            const entryEnergy = entry?.energy ? ENERGY_LEVELS.find(e => e.val === entry.energy) : null
            const entryQuality = entry?.quality ? WORKOUT_QUALITY_OPTIONS.find(q => q.id === entry.quality) : null
            const isCurrent = iso === selectedIso
            const activeSoreness = (entry?.soreness || [])
              .filter(s => s !== 'none')
              .map(s => SORENESS_REGIONS.find(r => r.id === s)?.label || s)

            return (
              <button
                key={iso}
                type="button"
                onClick={() => onSelectIso(iso)}
                className={`w-full text-start p-3 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 select-none active:scale-[0.99] ${
                  isCurrent
                    ? 'bg-blue-500/10 border-blue-500/35 ring-1 ring-blue-500/20'
                    : 'bg-[var(--surface-2)]/50 hover:bg-[var(--surface-2)] border-black/5 dark:border-white/5'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-[var(--label)]">
                      {fmtDate(iso, true)}
                    </span>
                    {isCurrent && (
                      <span className="text-[10px] font-bold px-1.5 py-0.2 rounded bg-blue-600 text-white">
                        {isFa ? 'انتخاب شده' : 'Selected'}
                      </span>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 flex-wrap">
                    {entryEnergy && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-blue-500/15 text-blue-700 dark:text-blue-300">
                        <Icon name={entryEnergy.icon} style={{ fontSize: 11 }} />
                        <span>{isFa ? entryEnergy.label : entryEnergy.enLabel}</span>
                      </span>
                    )}
                    {entryQuality && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10.5px] font-black bg-blue-500/15 text-blue-600 dark:text-blue-400">
                        <Icon name={entryQuality.icon} style={{ fontSize: 11 }} />
                        <span>{isFa ? entryQuality.label : entryQuality.enLabel}</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Soreness tags if any */}
                {activeSoreness.length > 0 && (
                  <div className="flex items-center gap-1 flex-wrap">
                    <span className="text-[10px] text-blue-700 dark:text-blue-300 font-bold">{isFa ? 'کوفتگی:' : 'Soreness:'}</span>
                    {activeSoreness.map((sLabel, idx) => (
                      <span
                        key={idx}
                        className="px-1.5 py-0.2 rounded text-[10px] bg-blue-500/10 text-blue-700 dark:text-blue-300 border border-blue-500/20 font-bold"
                      >
                        {sLabel}
                      </span>
                    ))}
                  </div>
                )}

                {entry?.text && (
                  <p className="text-xs text-[var(--label-2)] m-0 line-clamp-2 leading-relaxed font-medium">
                    {entry.text}
                  </p>
                )}
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
