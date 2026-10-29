import React, { useState, useEffect, useMemo } from 'react'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { fmtDate } from '../../../../lib/i18n/format.js'
import { api } from '../../../../lib/api/api.js'
import Icon from '../../../../components/ui/Icon.jsx'
import { EXIDX } from '../../../../lib/exercise/exercises.js'
import { exerciseNameFor } from '../../../../lib/i18n/i18n.js'

const FAULT_LABELS = {
  kneeValgus: { title: 'انحراف زانو به داخل (Knee Valgus)', tone: 'red', desc: 'نیاز به تقویت عضلات سرینی میانی و باز نگه داشتن زانوها' },
  excessiveForwardLean: { title: 'خم شدن بیش از حد بالاتنه', tone: 'amber', desc: 'تاکید بر حفظ سینه به سمت بالا و صاف نگه داشتن ستون فقرات' },
  elbowFlaring: { title: 'بیرون زدن آرنج‌ها (Elbow Flare)', tone: 'orange', desc: 'حفظ زاویه ۴۵ تا ۶۰ درجه‌ای بازوها نسبت به بالاتنه' },
  incompleteRom: { title: 'دامنه ناقص حرکت', tone: 'blue', desc: 'رسیدن به انقباض و کشش استاندارد در هر تکرار' },
}

export default function TraineeVisionAnalyticsSection({ selectedTrainee }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [exerciseFilter, setExerciseFilter] = useState('all')

  const traineeId = selectedTrainee?.userId || selectedTrainee?.id || 'guest'

  const fetchAnalytics = async () => {
    setLoading(true)
    try {
      const res = await api(`/api/vision/analytics?userId=${encodeURIComponent(traineeId)}`)
      if (res?.ok) {
        setData(res)
      } else {
        setData(null)
      }
    } catch (err) {
      console.warn('[TraineeVisionAnalyticsSection] Error loading telemetry:', err)
      setData(null)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchAnalytics()
  }, [traineeId])

  const summary = data?.summary || {}
  const logs = data?.logs || []

  // Unique exercises in logs
  const exerciseOptions = useMemo(() => {
    const map = new Map()
    logs.forEach(l => {
      if (l.exerciseId && !map.has(l.exerciseId)) {
        const ex = EXIDX[l.exerciseId]
        map.set(l.exerciseId, ex ? exerciseNameFor(ex) : l.exerciseId)
      }
    })
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }))
  }, [logs])

  const filteredLogs = useMemo(() => {
    if (exerciseFilter === 'all') return logs
    return logs.filter(l => l.exerciseId === exerciseFilter)
  }, [logs, exerciseFilter])

  const avgFormScore = summary.averageFormScore ?? (logs.length ? Math.round(logs.reduce((sum, l) => sum + (l.formScore || 85), 0) / logs.length) : null)
  const avgRomPct = summary.averageRomPct ?? (logs.length ? Math.round(logs.reduce((sum, l) => sum + (l.averageRomPct || 90), 0) / logs.length) : null)
  const totalReps = summary.totalReps ?? logs.reduce((sum, l) => sum + (l.completedReps || 0), 0)

  // Fault occurrences
  const faultCounts = useMemo(() => {
    const counts = {}
    logs.forEach(l => {
      if (Array.isArray(l.faults)) {
        l.faults.forEach(f => {
          counts[f] = (counts[f] || 0) + 1
        })
      }
      if (Array.isArray(l.reps)) {
        l.reps.forEach(r => {
          if (Array.isArray(r.faults)) {
            r.faults.forEach(f => {
              counts[f] = (counts[f] || 0) + 1
            })
          }
        })
      }
    })
    return counts
  }, [logs])

  const scoreColor = avgFormScore == null ? 'var(--label-3)' : avgFormScore >= 85 ? '#10b981' : avgFormScore >= 70 ? '#f59e0b' : '#ef4444'

  return (
    <div className="space-y-4 font-sans text-start">
      {/* Header Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-teal-500/15 border border-teal-500/30 text-teal-600 dark:text-teal-400 flex items-center justify-center shrink-0 shadow-xs">
            <Icon name="camera" size={24} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-base sm:text-lg font-black text-[var(--label)] m-0">
                آنالیز بینایی ماشین و بیومکانیک حرکت
              </h3>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-teal-500 text-white shadow-xs">
                AI Vision Coach
              </span>
            </div>
            <p className="text-xs text-[var(--label-2)] mt-0.5 m-0 font-medium">
              پرونده تله‌متری زوایای مفاصل، دامنه نوسان (ROM) و خطاهای تکنیکی «{selectedTrainee?.name}»
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchAnalytics}
          disabled={loading}
          className="self-end sm:self-center px-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs font-bold text-[var(--label)] hover:bg-[var(--surface-3)] transition-all flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Icon name="refresh" size={13} className={loading ? 'animate-spin' : ''} />
          <span>{loading ? 'در حال بارگذاری...' : 'بروزرسانی'}</span>
        </button>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center">
          <div className="text-[11px] text-[var(--label-3)] font-bold">نمره میانگین بیومکانیک</div>
          <div className="text-xl sm:text-2xl font-black mt-1" style={{ color: scoreColor }}>
            {avgFormScore != null ? `${toPersianDigits(avgFormScore)}٪` : '—'}
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-0.5">کیفیت اجرای تکنیک</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center">
          <div className="text-[11px] text-[var(--label-3)] font-bold">میانگین دامنه حرکت (ROM)</div>
          <div className="text-xl sm:text-2xl font-black text-teal-600 dark:text-teal-400 mt-1">
            {avgRomPct != null ? `${toPersianDigits(avgRomPct)}٪` : '—'}
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-0.5">درصد تکمیل دامنه</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center">
          <div className="text-[11px] text-[var(--label-3)] font-bold">ست‌های مانیتورشده</div>
          <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
            {toPersianDigits(logs.length)}
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-0.5">ثبت دقیق با دوربین</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center">
          <div className="text-[11px] text-[var(--label-3)] font-bold">تکرارهای آنالیزشده</div>
          <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
            {toPersianDigits(totalReps)}
          </div>
          <div className="text-[10px] text-[var(--label-3)] mt-0.5">تکرار استاندارد</div>
        </div>
      </div>

      {/* AI Coaching Feedback Banner */}
      {data?.coachingFeedback && (
        <div className="p-4 rounded-2xl bg-teal-500/10 border border-teal-500/25 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-teal-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center shrink-0 mt-0.5">
            <Icon name="sparkles" size={16} />
          </div>
          <div className="text-xs sm:text-sm text-[var(--label)] leading-relaxed">
            <strong className="block text-teal-700 dark:text-teal-300 font-black mb-1">
              تحلیل هوشمند وضعیت تکنیکی مربی بیوپاد:
            </strong>
            {data.coachingFeedback}
          </div>
        </div>
      )}

      {/* Faults Summary */}
      {Object.keys(faultCounts).length > 0 && (
        <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
          <h4 className="text-xs font-black text-[var(--label-3)] uppercase tracking-wider m-0">
            خطاهای بیومکانیک پرتکرار شناسایی‌شده توسط هوش مصنوعی
          </h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {Object.entries(faultCounts).map(([faultKey, count]) => {
              const meta = FAULT_LABELS[faultKey] || { title: faultKey, tone: 'amber', desc: 'نیاز به بررسی دقیق‌تر فرم' }
              return (
                <div
                  key={faultKey}
                  className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--sep)] flex items-start justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-black text-[var(--label)] flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                      <span>{meta.title}</span>
                    </div>
                    <div className="text-[11px] text-[var(--label-2)] mt-1 font-medium leading-relaxed">
                      {meta.desc}
                    </div>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-lg bg-red-500/15 text-red-600 dark:text-red-400 font-black text-xs">
                    {toPersianDigits(count)} بار
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Filter and Table of Sets */}
      <div className="p-4 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="text-xs font-black text-[var(--label)] m-0 flex items-center gap-1.5">
            <Icon name="history" size={14} className="text-teal-600 dark:text-teal-400" />
            <span>تاریخچه ست‌های مانیتورشده با دوربین</span>
          </h4>

          {exerciseOptions.length > 0 && (
            <select
              value={exerciseFilter}
              onChange={e => setExerciseFilter(e.target.value)}
              className="py-1 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold cursor-pointer"
            >
              <option value="all">تمام حرکات ({toPersianDigits(logs.length)})</option>
              {exerciseOptions.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          )}
        </div>

        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center rounded-xl bg-[var(--surface)] border border-dashed border-[var(--sep)] space-y-2">
            <Icon name="camera" size={32} className="mx-auto text-[var(--label-3)] opacity-40" />
            <div className="text-xs sm:text-sm font-bold text-[var(--label-2)]">
              هنوز ست مانیتورشده‌ای با دوربین برای این شاگرد ثبت نشده است
            </div>
            <p className="text-[11px] text-[var(--label-3)] max-w-md mx-auto leading-relaxed m-0">
              شاگرد می‌تواند در هنگام اجرای ست‌ها با زدن آیکون دوربین در نمای فوکوس یا برنامه تمرین، زاویه مفاصل و تکرارها را به صورت خودکار ثبت کند.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-start border-collapse">
              <thead>
                <tr className="border-b border-[var(--sep)] text-[var(--label-3)] font-black text-[11px]">
                  <th className="py-2.5 px-3 text-start">حرکت</th>
                  <th className="py-2.5 px-3 text-center">ست</th>
                  <th className="py-2.5 px-3 text-center">تکرار</th>
                  <th className="py-2.5 px-3 text-center">دامنه (ROM)</th>
                  <th className="py-2.5 px-3 text-center">نمره فرم</th>
                  <th className="py-2.5 px-3 text-center">تمپو</th>
                  <th className="py-2.5 px-3 text-end">زمان</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sep)]">
                {filteredLogs.map((log, idx) => {
                  const ex = EXIDX[log.exerciseId]
                  const exName = ex ? exerciseNameFor(ex) : log.exerciseId
                  const formScore = log.formScore ?? Math.round(log.averageRomPct || 85)
                  const scorePillColor = formScore >= 85 ? 'text-emerald-600 bg-emerald-500/10' : formScore >= 70 ? 'text-amber-600 bg-amber-500/10' : 'text-red-600 bg-red-500/10'

                  return (
                    <tr key={log.id || idx} className="hover:bg-[var(--surface)]/50 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-[var(--label)] whitespace-nowrap">
                        {exName}
                      </td>
                      <td className="py-2.5 px-3 text-center text-[var(--label-2)] tabular-nums">
                        ست {toPersianDigits((log.setIndex || 0) + 1)}
                      </td>
                      <td className="py-2.5 px-3 text-center font-black text-[var(--label)] tabular-nums">
                        {toPersianDigits(log.completedReps || 0)} / {toPersianDigits(log.targetReps || 10)}
                      </td>
                      <td className="py-2.5 px-3 text-center text-teal-600 dark:text-teal-400 font-bold tabular-nums">
                        {log.averageRomPct ? `${toPersianDigits(Math.round(log.averageRomPct))}٪` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-md font-black tabular-nums ${scorePillColor}`}>
                          {toPersianDigits(formScore)}٪
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center text-[var(--label-2)] tabular-nums">
                        {log.tempo ? `${log.tempo.eccentric || 2}s / ${log.tempo.concentric || 1}s` : '—'}
                      </td>
                      <td className="py-2.5 px-3 text-end text-[var(--label-3)] text-[10.5px] tabular-nums whitespace-nowrap">
                        {log.createdAt ? fmtDate(log.createdAt.slice(0, 10)) : 'امروز'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
