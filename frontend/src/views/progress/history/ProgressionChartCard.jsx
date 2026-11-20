import { t } from '@shared/lib/i18n/i18n.js'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { exerciseHistorySheet } from '@app/sheets.jsx'
import Icon from '@shared/ui/Icon.jsx'
import LineChart from '@shared/ui/charts/LineChart.jsx'

export default function ProgressionChartCard({
  currentChartEx,
  isFa,
  chartMetric,
  setChartMetric,
  historyData,
  chartPoints,
  displayUnit,
}) {
  return (
    <>
              {currentChartEx && (
                <div className="card blue card-spec p-3.5 sm:p-5 mb-4">
                  <div className="flex flex-col gap-2.5 mb-3">
                    {/* Top row: icon + name + muscle tag */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20 flex items-center justify-center shrink-0 shadow-2xs">
                          <Icon name="dumbbell" style={{ fontSize: 15 }} />
                        </span>
                        <div className="min-w-0 text-start">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h3 className="text-sm font-black text-[var(--label)] truncate m-0">
                              {currentChartEx.name}
                            </h3>
                            {currentChartEx.targetMuscle && (
                              <span className="text-[10px] px-2 py-0.5 rounded-full bg-[var(--surface-3)] text-[var(--label-2)] border border-black/5 dark:border-white/5 font-bold shrink-0">
                                {t(MUSCLE_NAME[currentChartEx.targetMuscle] || currentChartEx.targetMuscle)}
                              </span>
                            )}
                          </div>
                          <span className="text-[10.5px] font-semibold text-[var(--label-3)]">
                            {isFa ? 'نمودار روند پیشرفت در طول جلسات گذشته' : 'Progression curve over sessions'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Metric Switcher — full width on its own row */}
                    <div className="flex items-center gap-1 bg-[var(--surface-2)] p-1 rounded-xl border border-[var(--sep)] text-[11px] font-bold self-start">
                      <button
                        type="button"
                        onClick={() => setChartMetric('weight')}
                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer border-0 ${
                          chartMetric === 'weight'
                            ? 'bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] font-extrabold shadow-xs'
                            : 'text-[var(--label-2)] hover:text-[var(--label)] bg-transparent'
                        }`}
                      >
                        {isFa ? 'وزنه' : 'Weight'}
                      </button>
                      {historyData?.e1rmPoints?.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setChartMetric('e1rm')}
                          className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer border-0 ${
                            chartMetric === 'e1rm'
                              ? 'bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] font-extrabold shadow-xs'
                            : 'text-[var(--label-2)] hover:text-[var(--label)] bg-transparent'
                          }`}
                        >
                          {isFa ? '۱RM' : '1RM'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setChartMetric('volume')}
                        className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer border-0 ${
                          chartMetric === 'volume'
                            ? 'bg-[#0a090a] dark:bg-white text-white dark:text-[#0a090a] font-extrabold shadow-xs'
                            : 'text-[var(--label-2)] hover:text-[var(--label)] bg-transparent'
                        }`}
                      >
                        {isFa ? 'حجم' : 'Volume'}
                      </button>
                    </div>
                  </div>

                  <div className="chart pt-1 pb-1">
                    {chartPoints.length > 0 ? (
                      <LineChart
                        points={chartPoints}
                        h={135}
                        unit={chartMetric === 'volume' ? displayUnit : (historyData?.metric === 'reps' ? (isFa ? 'تکرار' : 'reps') : displayUnit)}
                        color="var(--brand-blue, #2563eb)"
                        axes={true}
                      />
                    ) : (
                      <div className="h-[135px] flex flex-col items-center justify-center text-center p-4 rounded-xl bg-[var(--surface-2)]/40 border border-dashed border-[var(--sep)] my-1">
                        <span className="text-xs font-semibold text-[var(--label-3)]">
                          {isFa ? 'داده‌ای برای این شاخص در جلسات گذشته ثبت نشده است.' : 'No data recorded for this metric yet.'}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-black/5 dark:border-white/5 text-[11.5px]">
                    <span className="text-[var(--label-3)] font-medium">
                      {isFa ? 'برای تغییر نمودار، روی هر حرکت در لیست زیر کلیک کنید.' : 'Click any exercise below to display its chart.'}
                    </span>
                    <button
                      type="button"
                      onClick={() => exerciseHistorySheet(currentChartEx.id)}
                      className="text-blue-600 dark:text-blue-400 font-bold hover:underline cursor-pointer bg-transparent border-0 inline-flex items-center gap-1"
                    >
                      <span>{isFa ? 'مشاهده تاریخچه کامل' : 'Full history'}</span>
                      <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} style={{ fontSize: 11 }} />
                    </button>
                  </div>
                </div>
              )}
    </>
  )
}