import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

export default function RecordsOverviewCard({
  isFa,
  totalSetsSum,
  progressionType,
  setProgressionType,
  weightGainsCount,
  volumeGainsCount,
  top1RM,
  topLiftRecord,
  displayUnit,
  num,
  weight,
}) {
  return (
              <div className="card mint card-spec p-4 sm:p-5 mb-4">
                <div className="card-spec-header">
                  <div className="card-spec-header-right">
                    <span className="card-icon-squircle mint">
                      <Icon name="trophy" />
                    </span>
                    <div>
                      <h2 className="card-spec-title" style={{ margin: 0 }}>
                        {isFa ? 'خلاصه پیشرفت و رکوردهای تمرینی' : t('Records overview')}
                      </h2>
                      <div className="card-spec-sub">
                        {isFa
                          ? `محاسبه از ${toPersianDigits(totalSetsSum)} ست ثبت‌شده در تمام جلسات`
                          : `From ${totalSetsSum} completed sets`}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rec-overview">
                  {/* Metric 1: Weight Gains */}
                  <div
                    className={`rec-overview-cell cursor-pointer p-2 rounded-xl transition-all ${
                      progressionType === 'weight' ? 'bg-emerald-500/10 ring-1 ring-emerald-500/30' : 'hover:bg-[var(--surface-2)]'
                    }`}
                    onClick={() => setProgressionType(p => p === 'weight' ? 'all' : 'weight')}
                    title={isFa ? 'فیلتر حرکات با افزایش وزنه' : 'Filter by weight gains'}
                  >
                    <span className="rec-overview-lbl text-emerald-600 dark:text-emerald-400">
                      <Icon name="dumbbell" />
                      {isFa ? 'افزایش وزنه' : t('Weight up')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num accent text-emerald-600 dark:text-emerald-400">{num(weightGainsCount)}</span>
                      <span className="rec-overview-unit">{isFa ? 'حرکت' : t('lifts')}</span>
                    </span>
                    <span className="rec-overview-sub">{isFa ? 'رکورد وزنه سنگین‌تر از قبل' : t('Heavier weight')}</span>
                  </div>

                  <span className="rec-overview-sep" aria-hidden="true" />

                  {/* Metric 2: Volume / Sets & Reps Gains */}
                  <div
                    className={`rec-overview-cell cursor-pointer p-2 rounded-xl transition-all ${
                      progressionType === 'volume' ? 'bg-blue-500/10 ring-1 ring-blue-500/30' : 'hover:bg-[var(--surface-2)]'
                    }`}
                    onClick={() => setProgressionType(p => p === 'volume' ? 'all' : 'volume')}
                    title={isFa ? 'فیلتر حرکات با افزایش ست و تکرار' : 'Filter by volume gains'}
                  >
                    <span className="rec-overview-lbl text-blue-600 dark:text-blue-400">
                      <Icon name="flame" />
                      {isFa ? 'افزایش ست/تکرار' : t('Volume/Sets up')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num">{num(volumeGainsCount)}</span>
                      <span className="rec-overview-unit">{isFa ? 'حرکت' : t('lifts')}</span>
                    </span>
                    <span className="rec-overview-sub">{isFa ? 'ست یا تکرار بیشتر با همان وزنه' : t('More reps/sets')}</span>
                  </div>

                  <span className="rec-overview-sep" aria-hidden="true" />

                  {/* Metric 3: Top Estimated 1RM */}
                  <div className="rec-overview-cell p-2">
                    <span className="rec-overview-lbl text-amber-600 dark:text-amber-400">
                      <Icon name="target" />
                      {isFa ? 'برترین ۱RM' : t('Top estimated 1RM')}
                    </span>
                    <span className="rec-overview-val">
                      <span className="rec-overview-num">{top1RM > 0 ? weight(top1RM) : '—'}</span>
                      {top1RM > 0 && <span className="rec-overview-unit">{displayUnit}</span>}
                    </span>
                    <span className="rec-overview-sub truncate">
                      {topLiftRecord?.name ? (isFa ? `در ${topLiftRecord.name}` : topLiftRecord.name) : (isFa ? 'ثبت‌شده' : t('Recorded'))}
                    </span>
                  </div>
                </div>

                <div className="card-spec-insight mt-3 p-3 sm:p-3.5 rounded-2xl bg-[var(--surface-2)]/80 border border-[var(--sep)] flex items-start gap-2.5">
                  <div className="w-6 h-6 rounded-lg bg-amber-500/10 text-amber-500 dark:text-amber-400 flex items-center justify-center flex-none mt-0.5">
                    <span className="text-xs font-black leading-none">✦</span>
                  </div>
                  <span className="text-xs text-[var(--label-2)] leading-relaxed flex-1">
                    {weightGainsCount > 0 || volumeGainsCount > 0
                      ? (isFa
                          ? `${toPersianDigits(weightGainsCount)} حرکت در وزنه و ${toPersianDigits(volumeGainsCount)} حرکت در ست و تکرار پیشرفت کرده‌اند؛ اضافه بار تدریجی هر دو بُعد را در بر می‌گیرد.`
                          : `${weightGainsCount} lifts gained weight and ${volumeGainsCount} progressed in sets/reps.`)
                      : (isFa
                          ? 'برای فعال شدن موتور اضافه‌بار تدریجی، در جلسه بعدی یک تکرار یا یک پله وزنه به یکی از حرکات اصلی اضافه کنید.'
                          : t('Add a rep or a small weight step next session to start the overload curve.'))}
                  </span>
                </div>
              </div>
  )
}