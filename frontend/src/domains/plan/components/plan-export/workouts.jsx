import Icon from '@shared/ui/Icon.jsx'
import { isVideoSrc } from '@domains/exercises/lib/exercises.js'
import { resolveExerciseMedia } from './constants.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'

export function renderWorkouts({
  densityStyles,
  effectiveRoutines,
  includeExerciseGifs,
  includeRpeGuide,
  includeVolumeStats,
  muscleVolumeSummary,
  pageBreakPerRoutine,
  theme,
  weeklyEnergySummary,
}) {
  return (
    <div className="space-y-4">
      <div
        className="plan-export-section-heading print-break-inside-avoid"
        style={{ borderColor: theme.primaryColor, color: theme.primaryColor }}
      >
        <div className="flex items-center gap-2">
          <Icon name="dumbbell" size={17} />
          <span>جدول زمان‌بندی و پروتکل حرکات تمرینی ({toPersianDigits(effectiveRoutines.length)} جلسه)</span>
        </div>
      </div>

      {/* Routine Tables */}
      <div className="space-y-4">
        {effectiveRoutines.map((routine, rIdx) => {
          const exercises = routine.exercises || routine.ex || []
          const totalSets = exercises.reduce((sum, e) => sum + (Number(e.sets) || 3), 0)
          const breakClass = pageBreakPerRoutine && rIdx > 0 ? 'plan-export-page-break' : ''

          return (
            <div
              key={routine.id || rIdx}
              data-export-routine={rIdx}
              tabIndex={-1}
              className={`plan-export-routine-card plan-export-print-flow ${breakClass}`}
            >
              <div className="plan-export-routine-header">
                <span className="flex items-center gap-2 font-black text-slate-900 min-w-0">
                  <span
                    className="size-6 rounded-lg text-white flex items-center justify-center text-[11px] font-black shrink-0 tabular-nums"
                    style={{ backgroundColor: theme.primaryColor }}
                  >
                    {toPersianDigits(rIdx + 1)}
                  </span>
                  <span className="truncate">{routine.name || `جلسه تمرینی ${toPersianDigits(rIdx + 1)}`}</span>
                </span>
                <span className="text-[11px] text-slate-600 font-semibold flex items-center gap-2 shrink-0 tabular-nums">
                  <span>{toPersianDigits(exercises.length)} حرکت · {toPersianDigits(totalSets)} ست</span>
                  {weeklyEnergySummary?.perRoutine?.[rIdx] && (
                    <span className="text-orange-700 font-bold">
                      · ~{toPersianDigits(fmtNum(weeklyEnergySummary.perRoutine[rIdx].grossKcal))} kcal ({toPersianDigits(weeklyEnergySummary.perRoutine[rIdx].avgMet)} MET)
                    </span>
                  )}
                </span>
              </div>

              <div className="overflow-x-auto print:overflow-visible">
                <table className="w-full text-right border-collapse plan-export-table plan-export-workouts">
                  <colgroup>
                    <col className="w-9" />
                    <col className="w-[34%]" />
                    <col className="w-14" />
                    <col className="w-16" />
                    <col className="w-16" />
                    <col className="w-16" />
                    <col className="w-16" />
                    <col />
                  </colgroup>
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 text-[10.5px]">
                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>#</th>
                      <th className={`${densityStyles.tableCellPadding} font-bold`}>نام حرکت تمرینی</th>
                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>ست</th>
                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>تکرار</th>
                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>RPE / شدت</th>
                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>استراحت</th>
                      <th className={`${densityStyles.tableCellPadding} font-bold text-center`}>سوپرست</th>
                      <th className={`${densityStyles.tableCellPadding} font-bold`}>نکات اجرای تکنیک و تمپو</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200/80">
                    {exercises.map((ex, eIdx) => {
                      const superset = ex.supersetGroup || ex.sg
                      const notes = ex.notes || ex.note || ex.cue
                      const media = includeExerciseGifs ? resolveExerciseMedia(ex) : null
                      return (
                        <tr key={eIdx} className="plan-export-workout-row">
                          <td className={`${densityStyles.tableCellPadding} text-center text-slate-500 tabular-nums`}>
                            <span className="size-5 inline-flex items-center justify-center rounded-full bg-slate-100 text-[10px] font-bold">
                              {toPersianDigits(eIdx + 1)}
                            </span>
                          </td>
                          <td className={`${densityStyles.tableCellPadding} font-bold text-slate-900`}>
                            <div className="flex items-center gap-2.5">
                              {includeExerciseGifs && (
                                <div className="plan-export-exercise-media size-10 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0 flex items-center justify-center">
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
                                        {media.img ? (
                                          <img
                                            src={media.img}
                                            alt={ex.name}
                                            className="w-full h-full object-cover hidden print:block"
                                            loading="lazy"
                                          />
                                        ) : (
                                          <Icon name="dumbbell" size={16} className="text-slate-400 hidden print:block" />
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
                                    <Icon name="dumbbell" size={16} className="text-slate-400" />
                                  )}
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="font-extrabold text-[11.5px] text-slate-900 leading-snug plan-export-exercise-name">
                                  {ex.name}
                                </div>
                                {ex.secondaryMuscle && (
                                  <div className="text-[10px] text-slate-500 font-medium">
                                    عضله هدف: {ex.secondaryMuscle}
                                  </div>
                                )}
                              </div>
                            </div>
                          </td>
                          <td data-mobile-label="ست" className={`${densityStyles.tableCellPadding} text-center tabular-nums`}>
                            <span className="plan-export-stat-pill font-black text-slate-900">
                              {toPersianDigits(ex.sets || 3)}
                            </span>
                          </td>
                          <td data-mobile-label="تکرار" className={`${densityStyles.tableCellPadding} text-center tabular-nums`}>
                            <span className="plan-export-stat-pill font-bold text-slate-900">
                              {toPersianDigits(ex.reps || 10)}
                            </span>
                          </td>
                          <td data-mobile-label="RPE" className={`${densityStyles.tableCellPadding} text-center tabular-nums`}>
                            <span className="inline-block px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 font-bold text-[10.5px]">
                              {toPersianDigits(ex.rpe || 8)}
                            </span>
                          </td>
                          <td data-mobile-label="استراحت" className={`${densityStyles.tableCellPadding} text-center tabular-nums`}>
                            <span className="inline-block px-1.5 py-0.5 rounded-md bg-blue-50 text-blue-800 border border-blue-200/70 font-semibold text-[10.5px]">
                              {toPersianDigits(ex.restSec || 60)} ثانیه
                            </span>
                          </td>
                          <td data-mobile-label="سوپرست" className={`${densityStyles.tableCellPadding} text-center`}>
                            {superset ? (
                              <span className="inline-block px-2 py-0.5 rounded-md bg-purple-50 text-purple-900 font-bold text-[10px] border border-purple-200">
                                {superset}
                              </span>
                            ) : (
                              <span className="text-slate-300">–</span>
                            )}
                          </td>
                          <td data-has-notes={Boolean(notes)} className={`${densityStyles.tableCellPadding} text-[10.5px] text-slate-600`}>
                            <span className="plan-export-table-note">{notes || '—'}</span>
                            {notes && (
                              <details className="plan-export-mobile-note">
                                <summary>یادداشت تکنیک</summary>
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
        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/80 print-break-inside-avoid space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-bold text-slate-700">
            <span className="flex items-center gap-1.5">
              <Icon name="chart-bar" size={13} />
              <span>توزیع حجم هفتگی ست‌ها در عضلات</span>
            </span>
            <span className="text-slate-800 font-extrabold tabular-nums">
              مجموع: {toPersianDigits(muscleVolumeSummary.reduce((acc, [, s]) => acc + s, 0))} ست
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {muscleVolumeSummary.map(([mName, sets]) => (
              <span
                key={mName}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-[10.5px] font-bold text-slate-800 tabular-nums"
              >
                <span>{mName.replace(/_/g, ' ')}:</span>
                <span className="font-black" style={{ color: theme.primaryColor }}>
                  {toPersianDigits(sets)} ست
                </span>
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Weekly METs Energy Expenditure & Diet-Load Alignment */}
      {includeVolumeStats && weeklyEnergySummary && (
        <div className="p-3 rounded-xl border border-orange-200 bg-orange-50/50 print-break-inside-avoid space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px] font-bold text-orange-950">
            <span className="flex items-center gap-1.5">
              <Icon name="flame" size={13} className="text-orange-600" />
              <span>برآورد انرژی مصرفی هفتگی و فشار متابولیک</span>
            </span>
            <span className="text-orange-800 font-bold tabular-nums">
              میانگین {toPersianDigits(weeklyEnergySummary.avgMet)} MET · حدود {toPersianDigits(weeklyEnergySummary.totalMinutes)} دقیقه در هفته
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-center">
            <div className="rounded-lg bg-white border border-orange-200/80 px-2.5 py-1.5">
              <span className="block text-[10px] text-slate-600">کالری خالص فعال هفتگی</span>
              <strong className="text-xs font-black text-orange-700 tabular-nums">
                {toPersianDigits(fmtNum(weeklyEnergySummary.weeklyNetActiveKcal))} kcal
              </strong>
            </div>
            <div className="rounded-lg bg-white border border-orange-200/80 px-2.5 py-1.5">
              <span className="block text-[10px] text-slate-600">مجموع کالری کل جلسات</span>
              <strong className="text-xs font-black text-slate-900 tabular-nums">
                {toPersianDigits(fmtNum(weeklyEnergySummary.weeklyGrossKcal))} kcal
              </strong>
            </div>
            <div className="col-span-2 sm:col-span-1 rounded-lg bg-white border border-orange-200/80 px-2.5 py-1.5">
              <span className="block text-[10px] text-slate-600">
                {weeklyEnergySummary.dietTargetKcal ? 'هم‌خوانی رژیم با تمرین' : 'میانگین تمرین فعال روزانه'}
              </span>
              <strong className="text-xs font-black text-emerald-700 tabular-nums">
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
        <div className="p-3 rounded-xl border border-slate-200 bg-slate-50/80 text-[10.5px] text-slate-700 flex items-center justify-between flex-wrap gap-2 print-break-inside-avoid">
          <div className="flex items-center gap-1.5 font-extrabold text-slate-900">
            <Icon name="bolt" size={14} className="text-amber-600" />
            <span>راهنمای شاخص RPE (شدت تمرین):</span>
          </div>
          <div className="flex items-center gap-3 flex-wrap tabular-nums">
            <span><strong className="text-slate-900">RPE ۸:</strong> ۲ تکرار ذخیره</span>
            <span><strong className="text-slate-900">RPE ۸.۵:</strong> ۱ تا ۲ تکرار ذخیره</span>
            <span><strong className="text-slate-900">RPE ۹:</strong> ۱ تکرار ذخیره قطعی</span>
            <span><strong className="text-slate-900">RPE ۱۰:</strong> نهایت توان</span>
          </div>
        </div>
      )}
    </div>
  )
}
