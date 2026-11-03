import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function HistoryFilters({
  q,
  setQ,
  isFa,
  progressionType,
  setProgressionType,
  exerciseRecords,
  weightGainsCount,
  volumeGainsCount,
  maintainedCount,
  muscleChips,
  selectedMuscle,
  setSelectedMuscle,
}) {
  return (
              <div className="flex flex-col gap-2.5">
                <div className="rec-search">
                  <Icon name="magnifier" />
                  <input
                    type="text"
                    value={q}
                    onChange={e => setQ(e.target.value)}
                    placeholder={isFa ? 'جستجو در نام حرکت تمرینی…' : t('Search exercise…')}
                    className="input"
                    aria-label={isFa ? 'جستجوی حرکت' : t('Search exercise')}
                  />
                  {q && (
                    <button
                      type="button"
                      onClick={() => setQ('')}
                      className="rec-search-clear"
                      aria-label={isFa ? 'پاک کردن جستجو' : t('Clear search')}
                    >
                      ✕
                    </button>
                  )}
                </div>

                {/* Overload Dimension Quick Filter Chips */}
                <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                  <button
                    type="button"
                    onClick={() => setProgressionType('all')}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer ${
                      progressionType === 'all'
                        ? 'bg-black text-white dark:bg-white dark:text-black font-extrabold shadow-xs border-0'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 font-medium'
                    }`}
                  >
                    {isFa ? `همه حرکات (${toPersianDigits(exerciseRecords.length)})` : `All (${exerciseRecords.length})`}
                  </button>

                  <button
                    type="button"
                    onClick={() => setProgressionType('weight')}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      progressionType === 'weight'
                        ? 'bg-emerald-600 text-white font-extrabold shadow-xs border-0'
                        : 'bg-emerald-500/10 text-emerald-700 dark:text-emerald-400 border border-emerald-500/20 font-bold'
                    }`}
                  >
                    <Icon name="arrowUp" style={{ fontSize: 11 }} />
                    <span>{isFa ? `افزایش وزنه (${toPersianDigits(weightGainsCount)})` : `Weight Gains (${weightGainsCount})`}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setProgressionType('volume')}
                    className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                      progressionType === 'volume'
                        ? 'bg-blue-600 text-white font-extrabold shadow-xs border-0'
                        : 'bg-blue-500/10 text-blue-700 dark:text-blue-400 border border-blue-500/20 font-bold'
                    }`}
                  >
                    <Icon name="flame" style={{ fontSize: 11 }} />
                    <span>{isFa ? `افزایش ست/تکرار (${toPersianDigits(volumeGainsCount)})` : `Sets/Reps Gains (${volumeGainsCount})`}</span>
                  </button>

                  {maintainedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => setProgressionType('maintained')}
                      className={`px-3 py-1.5 rounded-full text-xs transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                        progressionType === 'maintained'
                          ? 'bg-[var(--surface-3)] text-[var(--label)] font-extrabold shadow-xs border border-black/10'
                          : 'bg-[var(--surface-2)] text-[var(--label-3)] border border-black/5 dark:border-white/5 font-medium'
                      }`}
                    >
                      <span>{isFa ? `تثبیت‌شده (${toPersianDigits(maintainedCount)})` : `Maintained (${maintainedCount})`}</span>
                    </button>
                  )}
                </div>

                {/* Muscle Filter Pill Chips */}
                <div className="chips">
                  {muscleChips.map(m => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setSelectedMuscle(m.id)}
                      className={'chip' + (selectedMuscle === m.id ? ' on' : '')}
                      aria-pressed={selectedMuscle === m.id}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>
  )
}