import Icon from '@shared/ui/Icon.jsx'
import { isVideoSrc } from '@domains/exercises/lib/exercises.js'
import { resolveExerciseMedia } from './constants.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

export function renderWorkouts({ densityStyles, effectiveRoutines, includeExerciseGifs, includeRpeGuide, includeVolumeStats, muscleVolumeSummary, theme, weeklyEnergySummary }) {
  return (
    <div className="space-y-3.5">
                  <div
                    className="flex flex-wrap items-center justify-between gap-2 border-b pb-2 font-black text-base print-break-inside-avoid"
                    style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
                  >
                    <div className="flex items-center gap-2">
                      <Icon name="dumbbell" size={17} />
                      <span>جدول زمان‌بندی و پروتکل حرکات تمرینی ({toPersianDigits(effectiveRoutines.length)} جلسه)</span>
                    </div>
                  </div>

                  {/* Routine Tables */}
                  <div className="space-y-3.5">
                    {effectiveRoutines.map((routine, rIdx) => {
                      const exercises = routine.exercises || routine.ex || []
                      return (
                        <div
                          key={routine.id || rIdx}
                          className="rounded-xl border border-neutral-200 overflow-hidden plan-export-print-flow"
                        >
                          <div className="bg-neutral-100 px-3.5 py-2 font-bold flex items-center justify-between text-xs text-neutral-900 border-b border-neutral-200">
                            <span className="flex items-center gap-2 font-black">
                              <span
                                className="w-5 h-5 rounded-md text-white flex items-center justify-center text-[10px] font-mono shadow-xs"
                                style={{ backgroundColor: theme.primaryColor }}
                              >
                                {toPersianDigits(rIdx + 1)}
                              </span>
                              <span>{routine.name || `جلسه تمرینی ${toPersianDigits(rIdx + 1)}`}</span>
                            </span>
                            <span className="text-[11px] text-neutral-500 font-mono flex items-center gap-2">
                              <span>{toPersianDigits(exercises.length)} حرکت</span>
                              {weeklyEnergySummary?.perRoutine?.[rIdx] && (
                                <span className="text-orange-700 font-bold">
                                  · ~{toPersianDigits(fmtNum(weeklyEnergySummary.perRoutine[rIdx].grossKcal))} kcal ({toPersianDigits(weeklyEnergySummary.perRoutine[rIdx].avgMet)} MET)
                                </span>
                              )}
                            </span>
                          </div>

                          {/* Responsive horizontal scroll wrapper for mobile screens */}
                          <div className="overflow-x-auto -mx-0.5 px-0.5 print:overflow-visible print:m-0 print:p-0">
                            <table className="w-full text-right border-collapse plan-export-table plan-export-workouts">
                              <thead>
                                <tr className="bg-neutral-50 border-b border-neutral-200 text-neutral-600 text-[10.5px]">
                                  <th className={`${densityStyles.tableCellPadding} font-bold w-8 text-center`}>#</th>
                                  <th className={`${densityStyles.tableCellPadding} font-bold`}>نام حرکت تمرینی</th>
                                  <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>ست</th>
                                  <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>تکرار</th>
                                  <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>RPE / شدت</th>
                                  <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>استراحت</th>
                                  <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>سوپرست</th>
                                  <th className={`${densityStyles.tableCellPadding} font-bold`}>نکات اجرای تکنیک و تمپو</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-neutral-200">
                                {exercises.map((ex, eIdx) => {
                                  const superset = ex.supersetGroup || ex.sg
                                  const notes = ex.notes || ex.note || ex.cue
                                  const media = includeExerciseGifs ? resolveExerciseMedia(ex) : null
                                  return (
                                    <tr key={eIdx} className="hover:bg-neutral-50/60 transition-colors">
                                      <td className={`${densityStyles.tableCellPadding} font-mono text-center text-neutral-500`}>
                                        <span className="w-5 h-5 inline-flex items-center justify-center rounded-full bg-neutral-100 text-[10px]">
                                          {toPersianDigits(eIdx + 1)}
                                        </span>
                                      </td>
                                      <td className={`${densityStyles.tableCellPadding} font-bold text-neutral-900`}>
                                        <div className="flex items-center gap-2.5">
                                          {includeExerciseGifs && (
                                            <div className="plan-export-exercise-media w-10 h-10 rounded-lg overflow-hidden bg-neutral-100 border border-neutral-200 shrink-0 flex items-center justify-center shadow-2xs">
                                              {media?.gif ? (
                                                isVideoSrc(media.gif) ? (
                                                  <>
                                                    <video
                                                      src={media.gif}
                                                      poster={media.img || undefined}
                                                      autoPlay
                                                      muted
                                                      loop
                                                      playsInline
                                                      className="w-full h-full object-cover print:hidden"
                                                    />
                                                    {media.img && (
                                                      <img
                                                        src={media.img}
                                                        alt={ex.name}
                                                        className="w-full h-full object-cover hidden print:block"
                                                        loading="lazy"
                                                      />
                                                    )}
                                                  </>
                                                ) : (
                                                  <img
                                                    src={media.gif}
                                                    alt={ex.name}
                                                    className="w-full h-full object-cover"
                                                    loading="lazy"
                                                  />
                                                )
                                              ) : media?.img ? (
                                                <img
                                                  src={media.img}
                                                  alt={ex.name}
                                                  className="w-full h-full object-cover"
                                                  loading="lazy"
                                                />
                                              ) : (
                                                <Icon name="dumbbell" size={16} className="text-neutral-400" />
                                              )}
                                            </div>
                                          )}
                                          <div className="min-w-0">
                                            <div className="font-extrabold text-[11.5px] text-neutral-900 leading-snug plan-export-exercise-name">{ex.name}</div>
                                            {ex.secondaryMuscle && (
                                              <div className="text-[9.5px] text-neutral-400 font-normal">
                                                عضله هدف: {ex.secondaryMuscle}
                                              </div>
                                            )}
                                          </div>
                                        </div>
                                      </td>
                                      <td data-mobile-label="ست" className={`${densityStyles.tableCellPadding} text-center`}>
                                        <span className="px-2 py-0.5 rounded-md bg-neutral-100 font-mono font-black text-neutral-900 text-xs">
                                          {toPersianDigits(ex.sets || 3)}
                                        </span>
                                      </td>
                                      <td data-mobile-label="تکرار" className={`${densityStyles.tableCellPadding} text-center`}>
                                        <span className="px-2 py-0.5 rounded-md bg-neutral-100 font-mono font-bold text-neutral-900 text-xs">
                                          {toPersianDigits(ex.reps || 10)}
                                        </span>
                                      </td>
                                      <td data-mobile-label="RPE" className={`${densityStyles.tableCellPadding} text-center`}>
                                        <span className="px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-800 border border-amber-500/20 font-mono font-bold text-[10.5px]">
                                          {toPersianDigits(ex.rpe || 8)}
                                        </span>
                                      </td>
                                      <td data-mobile-label="استراحت" className={`${densityStyles.tableCellPadding} text-center`}>
                                        <span className="px-1.5 py-0.5 rounded-md bg-blue-500/10 text-blue-700 font-mono text-[10.5px]">
                                          {toPersianDigits(ex.restSec || 60)}s
                                        </span>
                                      </td>
                                      <td data-mobile-label="سوپرست" className={`${densityStyles.tableCellPadding} text-center`}>
                                        {superset ? (
                                          <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-800 font-bold text-[10px] border border-purple-200">
                                            {superset}
                                          </span>
                                        ) : (
                                          <span className="text-neutral-300">–</span>
                                        )}
                                      </td>
                                      <td data-has-notes={Boolean(notes)} className={`${densityStyles.tableCellPadding} text-[10px] text-neutral-600`}>
                                        <span className="plan-export-table-note">{notes || '—'}</span>
                                        {notes && (
                                          <details className="plan-export-mobile-note">
                                            <summary>یادداشت</summary>
                                            <div>{notes}</div>
                                          </details>
                                        )}
                                      </td>
                                    </tr>
                                  )
                                })}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Muscle Volume Breakdown Strip */}
                  {includeVolumeStats && muscleVolumeSummary.length > 0 && (
                    <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50/70 print-break-inside-avoid space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-bold text-neutral-600">
                        <span className="flex items-center gap-1">
                          <Icon name="chart-bar" size={12} />
                          <span>توزیع حجم هفتگی ست‌ها در عضلات (Weekly Volume Distribution):</span>
                        </span>
                        <span className="font-mono text-neutral-600">
                          مجموع ست‌ها: {toPersianDigits(muscleVolumeSummary.reduce((acc, [_, s]) => acc + s, 0))} ست
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {muscleVolumeSummary.map(([mName, sets]) => (
                          <span
                            key={mName}
                            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-white border border-neutral-200 text-[10px] font-bold text-neutral-800 shadow-2xs"
                          >
                            <span>{mName.replace(/_/g, ' ')}:</span>
                            <span className="font-mono font-extrabold" style={{ color: theme.primaryColor }}>
                              {toPersianDigits(sets)} ست
                            </span>
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Weekly METs Energy Expenditure & Diet-Load Alignment (Coach Report) */}
                  {includeVolumeStats && weeklyEnergySummary && (
                    <div className="p-2.5 rounded-xl border border-orange-200/80 bg-orange-50/45 print-break-inside-avoid space-y-1.5">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-bold text-orange-950">
                        <span className="flex items-center gap-1.5">
                          <Icon name="flame" size={12} className="text-orange-600" />
                          <span>برآورد انرژی مصرفی هفتگی و فشار متابولیک (Compendium METs):</span>
                        </span>
                        <span className="font-mono text-orange-800" dir="ltr">
                          Avg {toPersianDigits(weeklyEnergySummary.avgMet)} MET · ~{toPersianDigits(weeklyEnergySummary.totalMinutes)} min/wk
                        </span>
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
                        <div className="rounded-lg bg-white border border-orange-200/70 px-2 py-1.5">
                          <span className="block text-[9.5px] text-neutral-500">کالری خالص فعال هفتگی</span>
                          <strong className="font-mono text-xs font-black text-orange-700">
                            {toPersianDigits(fmtNum(weeklyEnergySummary.weeklyNetActiveKcal))} kcal
                          </strong>
                        </div>
                        <div className="rounded-lg bg-white border border-orange-200/70 px-2 py-1.5">
                          <span className="block text-[9.5px] text-neutral-500">مجموع کالری کل جلسات</span>
                          <strong className="font-mono text-xs font-black text-neutral-800">
                            {toPersianDigits(fmtNum(weeklyEnergySummary.weeklyGrossKcal))} kcal
                          </strong>
                        </div>
                        <div className="col-span-2 sm:col-span-1 rounded-lg bg-white border border-orange-200/70 px-2 py-1.5">
                          <span className="block text-[9.5px] text-neutral-500">
                            {weeklyEnergySummary.dietTargetKcal ? 'هم‌خوانی رژیم با تمرین' : 'میانگین تمرین فعال روزانه'}
                          </span>
                          <strong className="font-mono text-xs font-black text-emerald-700">
                            {weeklyEnergySummary.dietTargetKcal
                              ? `رژیم ${toPersianDigits(fmtNum(weeklyEnergySummary.dietTargetKcal))} / +${toPersianDigits(fmtNum(weeklyEnergySummary.dailyActiveAvg))} تمرین`
                              : `+${toPersianDigits(fmtNum(weeklyEnergySummary.dailyActiveAvg))} kcal/روز`}
                          </strong>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* RPE & Intensity Quick Guide */}
                  {includeRpeGuide && (
                    <div className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50/80 text-[10px] text-neutral-600 flex items-center justify-between flex-wrap gap-2 print-break-inside-avoid">
                      <div className="flex items-center gap-1.5 font-bold text-neutral-800">
                        <Icon name="bolt" size={13} className="text-amber-500" />
                        <span>راهنمای شاخص RPE (شدت تمرین):</span>
                      </div>
                      <div className="flex items-center gap-3 flex-wrap font-mono">
                        <span><b>RPE 8:</b> ۲ تکرار تا ناتوانی (۲ RIR)</span>
                        <span><b>RPE 8.5:</b> ۱ تا ۲ تکرار تا ناتوانی</span>
                        <span><b>RPE 9:</b> ۱ تکرار تا ناتوانی قطعی (۱ RIR)</span>
                        <span><b>RPE 10:</b> نهایت توان، بدون امکان تکرار بیشتر</span>
                      </div>
                    </div>
                  )}
                </div>
  )
}
