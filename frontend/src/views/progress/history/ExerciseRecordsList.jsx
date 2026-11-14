import { t, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { EXIDX, exOr } from '@domains/exercises/lib/exercises.js'
import { MUSCLE_NAME } from '@domains/exercises/lib/muscles.js'
import { exerciseHistorySheet } from '@app/sheets.jsx'
import { Thumb } from '@domains/media/index.js'
import Icon from '@shared/ui/Icon.jsx'

export default function ExerciseRecordsList({
  filteredExercises,
  isFa,
  currentChartExId,
  setSelectedExId,
  weight,
  displayUnit,
  num,
  unit,
  nav,
}) {
  return (
    <>
              {filteredExercises.length > 0 ? (
                <div className="rec-list">
                  {filteredExercises.map(rec => {
                    const isBw = EXIDX[rec.id]?.eq === 'bodyweight' || EXIDX[rec.id]?.eq === 'assisted'
                    const gained = rec.diffWeight > 0 || rec.diffSets > 0 || (rec.diffWeight === 0 && rec.diffReps > 0)
                    const isChartSelected = rec.id === currentChartExId

                    return (
                      <div
                        key={rec.id}
                        className={`rec-row transition-all ${gained ? 'progressed' : ''} ${
                          isChartSelected ? 'ring-2 ring-blue-500/40 bg-blue-500/[0.03]' : ''
                        }`}
                        onClick={() => setSelectedExId(rec.id)}
                        title={isFa ? 'انتخاب برای مشاهده نمودار' : 'Select to view chart'}
                      >
                        {/* Name, tags & best record */}
                        <div className="rec-row-top">
                          <div className="rec-row-id">
                            <Thumb ex={exOr(rec.id)} className="rec-row-thumb" />
                            <div style={{ minWidth: 0 }}>
                              <div className={`rec-row-name ${exerciseNameClass(exOr(rec.id))}`}>{rec.name}</div>
                              <div className="rec-row-tags">
                                {rec.targetMuscle && (
                                  <span className="rec-tag muscle">{t(MUSCLE_NAME[rec.targetMuscle] || rec.targetMuscle)}</span>
                                )}
                                {rec.eq && <span className="rec-tag eq">{t(rec.eq)}</span>}
                              </div>
                            </div>
                          </div>

                          <div className="rec-row-pr">
                            {rec.bestWeight > 0 ? (
                              <>
                                <span className="rec-row-pr-val">
                                  <span className="rec-row-pr-num">{weight(rec.bestWeight)}</span>
                                  <span className="rec-row-pr-unit">{displayUnit}</span>
                                </span>
                                <span className="rec-row-pr-cap">
                                  {rec.bestReps > 1 ? (isFa ? `در ${num(rec.bestReps)} تکرار` : `${rec.bestReps} reps`) : ''}
                                </span>
                              </>
                            ) : isBw ? (
                              <span className="rec-row-bw">{isFa ? 'وزن بدن' : t('Bodyweight')}</span>
                            ) : rec.bestReps > 0 ? (
                              <>
                                <span className="rec-row-pr-val">
                                  <span className="rec-row-pr-num">{num(rec.bestReps)}</span>
                                  <span className="rec-row-pr-unit">{isFa ? 'تکرار' : t('reps')}</span>
                                </span>
                              </>
                            ) : (
                              <span className="rec-row-pr-num" style={{ color: 'var(--label-3)' }}>—</span>
                            )}
                          </div>
                        </div>

                        {/* Session-over-session explicit delta strip */}
                        <div className="rec-delta">
                          <div className="rec-delta-main flex flex-wrap items-center gap-1.5">
                            {rec.diffWeight > 0 ? (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 inline-flex items-center gap-1">
                                <Icon name="arrowUp" style={{ fontSize: 10 }} />
                                {isFa ? `افزایش وزنه: ${weight(rec.diffWeight)}+ ${displayUnit}` : `Weight: +${fmtNum(rec.diffWeight)} ${unit}`}
                              </span>
                            ) : rec.diffWeight < 0 ? (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-bold bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20 inline-flex items-center gap-1">
                                <Icon name="arrowDown" style={{ fontSize: 10 }} />
                                {isFa ? `کاهش وزنه: ${weight(Math.abs(rec.diffWeight))}− ${displayUnit}` : `Weight: ${fmtNum(rec.diffWeight)} ${unit}`}
                              </span>
                            ) : null}

                            {rec.diffSets > 0 && (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 inline-flex items-center gap-1">
                                <Icon name="arrowUp" style={{ fontSize: 10 }} />
                                {isFa ? `افزایش حجم: ${num(rec.diffSets)}+ ست` : `Sets: +${rec.diffSets} sets`}
                              </span>
                            )}

                            {rec.diffWeight === 0 && rec.diffSets === 0 && rec.diffReps > 0 && (
                              <span className="px-2 py-0.5 rounded-md text-[11px] font-extrabold bg-blue-500/15 text-blue-600 dark:text-blue-400 border border-blue-500/25 inline-flex items-center gap-1">
                                <Icon name="arrowUp" style={{ fontSize: 10 }} />
                                {isFa ? `افزایش تکرار: ${num(rec.diffReps)}+ تکرار` : `Reps: +${rec.diffReps} reps`}
                              </span>
                            )}

                            {rec.sessionHistory.length >= 2 && rec.diffWeight === 0 && rec.diffSets === 0 && rec.diffReps === 0 && (
                              <span className="rec-delta-note text-xs text-[var(--label-3)] font-medium">
                                {isFa ? 'تثبیت رکورد وزنه و تکرار در جلسه اخیر' : t('Maintained in last workout')}
                              </span>
                            )}

                            {rec.sessionHistory.length === 1 && (
                              <span className="rec-delta-note text-xs text-[var(--label-3)] font-medium">
                                {isFa ? 'جلسه اول · مبنای شروع ثبت شد' : t('Baseline session recorded')}
                              </span>
                            )}
                          </div>

                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation()
                              exerciseHistorySheet(rec.id)
                            }}
                            className="rec-delta-link bg-transparent border-0 cursor-pointer"
                            title={isFa ? 'مشاهده تاریخچه کامل و جزئیات ست‌ها' : 'View full history sheet'}
                          >
                            <span>{isFa ? 'جزئیات' : t('Details')}</span>
                            <Icon name={isFa ? 'chevronLeft' : 'chevronRight'} />
                          </button>
                        </div>

                        {/* Timeline of recent sessions */}
                        {rec.sessionHistory.length > 1 && (
                          <div className="rec-timeline">
                            <span className="rec-timeline-lbl">{isFa ? 'روند جلسات:' : 'Timeline:'}</span>
                            {rec.sessionHistory.slice(-4).map((sh, idx, arr) => (
                              <span key={idx} className="rec-tl-node">
                                <span className={'rec-tl-val' + (sh.maxW > 0 ? '' : ' muted')}>
                                  {isFa ? formatPersianDateShort(sh.date) : sh.date.slice(5)}
                                  {' · '}
                                  {sh.maxW > 0
                                    ? (isFa ? `${weight(sh.maxW)} ${displayUnit}` : `${fmtNum(sh.maxW)} ${unit}`)
                                    : (isFa ? `${num(sh.maxR)} تکرار` : `${sh.maxR} reps`)}
                                </span>
                                {idx < arr.length - 1 && <span className="rec-tl-sep">←</span>}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              ) : (
                <div className="card card-spec rec-empty">
                  <div className="card-spec-empty">
                    <div className="card-spec-empty-icon">
                      <Icon name="magnifier" />
                    </div>
                    <div className="card-spec-empty-title">
                      {isFa ? 'حرکتی با این مشخصات یافت نشد' : t('No matching exercises')}
                    </div>
                    <div className="card-spec-empty-sub">
                      {isFa ? 'فیلتر ابعاد پیشرفت، عضلات یا عبارت جستجو را تغییر دهید.' : t('Try another search or filter.')}
                    </div>
                  </div>
                </div>
              )}
    </>
  )
}