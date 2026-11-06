import React, { useState, useEffect, useMemo } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { api } from '@shared/api/api.js'
import Icon from '@shared/ui/Icon.jsx'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'

const FAULT_LABELS = {
  kneeValgus: { title: 'انحراف زانو به داخل (Knee Valgus)', tone: 'red', desc: 'نیاز به تقویت عضلات سرینی میانی و باز نگه داشتن زانوها' },
  excessiveForwardLean: { title: 'خم شدن بیش از حد بالاتنه', tone: 'amber', desc: 'تاکید بر حفظ سینه به سمت بالا و صاف نگه داشتن ستون فقرات' },
  elbowFlaring: { title: 'بیرون زدن آرنج‌ها (Elbow Flare)', tone: 'orange', desc: 'حفظ زاویه ۴۵ تا ۶۰ درجه‌ای بازوها نسبت به بالاتنه' },
  incompleteRom: { title: 'دامنه ناقص حرکت', tone: 'blue', desc: 'رسیدن به انقباض و کشش استاندارد در هر تکرار' },
}

function measurement(value) {
  const n = Number(value)
  return Number.isFinite(n) && n >= 0 ? n : null
}

// Average only over the logs that actually carry the metric — a missing reading is never
// padded with a plausible-looking number.
function averageOf(logs, key) {
  const values = logs.map(l => measurement(l?.[key])).filter(v => v != null)
  if (values.length === 0) return null
  return Math.round(values.reduce((sum, v) => sum + v, 0) / values.length)
}

export default function TraineeVisionAnalyticsSection({ selectedTrainee }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [exerciseFilter, setExerciseFilter] = useState('all')

  const traineeId = selectedTrainee?.userId || selectedTrainee?.id

  const fetchAnalytics = async () => {
    if (!traineeId) {
      setData(null)
      setLoading(false)
      return
    }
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

  const avgFormScore = summary.averageFormScore ?? averageOf(logs, 'formScore')
  const avgRomPct = summary.averageRomPct ?? averageOf(logs, 'averageRomPct')
  const totalReps = summary.totalReps ?? logs.reduce((sum, l) => sum + (measurement(l.completedReps) || 0), 0)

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
    <div className="dossier-section-wrap font-sans text-start">
      {/* Header Card */}
      <div className="coach-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[var(--amber)]/15 border border-[var(--amber)]/30 text-[var(--amber)] flex items-center justify-center shrink-0">
            <Icon name="camera" size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                آنالیز بینایی ماشین و بیومکانیک حرکت
              </h3>
              <span className="text-[10.5px] font-black px-2 py-0.5 rounded-full bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)]">
                AI Vision Coach
              </span>
            </div>
            <p className="text-[11px] text-[var(--label-2)] mt-0.5 m-0 font-medium">
              پرونده تله‌متری زوایای مفاصل، دامنه نوسان (ROM) و خطاهای تکنیکی «{selectedTrainee?.name || 'این شاگرد'}»
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchAnalytics}
          disabled={loading}
          aria-label={loading ? 'در حال بارگذاری تحلیل بینایی' : 'به‌روزرسانی تحلیل بینایی'}
          className="self-stretch sm:self-center min-h-11 px-3.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-bold text-[var(--label)] hover:bg-[var(--surface-3)] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
        >
          <Icon name="rotateCcw" size={14} className={loading ? 'animate-spin' : ''} />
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
          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">کیفیت اجرای تکنیک</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center">
          <div className="text-[11px] text-[var(--label-3)] font-bold">میانگین دامنه حرکت (ROM)</div>
          <div className="text-xl sm:text-2xl font-black text-[var(--amber)] mt-1">
            {avgRomPct != null ? `${toPersianDigits(avgRomPct)}٪` : '—'}
          </div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">درصد تکمیل دامنه</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center">
          <div className="text-[11px] text-[var(--label-3)] font-bold">ست‌های مانیتورشده</div>
          <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
            {toPersianDigits(logs.length)}
          </div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">ثبت دقیق با دوربین</div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-center">
          <div className="text-[11px] text-[var(--label-3)] font-bold">تکرارهای آنالیزشده</div>
          <div className="text-xl sm:text-2xl font-black text-[var(--label)] mt-1">
            {toPersianDigits(totalReps)}
          </div>
          <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">تکرار استاندارد</div>
        </div>
      </div>

      {/* AI Coaching Feedback Banner */}
      {data?.coachingFeedback && (
        <div className="p-4 rounded-2xl bg-[var(--amber)]/[0.08] border border-[var(--amber)]/25 flex items-start gap-3">
          <div className="w-8 h-8 rounded-xl bg-[var(--amber)]/20 text-[var(--amber)] flex items-center justify-center shrink-0 mt-0.5">
            <Icon name="sparkles" size={16} />
          </div>
          <div className="text-xs sm:text-sm text-[var(--label)] leading-relaxed">
            <strong className="block text-[var(--amber)] font-black mb-1">
              تحلیل هوشمند وضعیت تکنیکی مربی بیوپاد:
            </strong>
            {data.coachingFeedback}
          </div>
        </div>
      )}

      {/* Faults Summary */}
      {Object.keys(faultCounts).length > 0 && (
        <div className="coach-card space-y-2.5">
          <h4 className="text-[11px] font-black text-[var(--label-3)] uppercase tracking-wider m-0">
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
                      <span className="w-2 h-2 rounded-full bg-[var(--amber)] shrink-0" />
                      <span>{meta.title}</span>
                    </div>
                    <div className="text-[11px] text-[var(--label-2)] mt-1 font-medium leading-relaxed">
                      {meta.desc}
                    </div>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-lg bg-[color-mix(in_srgb,var(--amber)_16%,transparent)] text-[var(--amber)] font-black text-xs">
                    {toPersianDigits(count)} بار
                  </span>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Filter and Table of Sets */}
      <div className="coach-card space-y-3">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h4 className="text-xs font-black text-[var(--label)] m-0 flex items-center gap-1.5">
            <Icon name="history" size={14} className="text-[var(--amber)]" />
            <span>تاریخچه ست‌های مانیتورشده با دوربین</span>
          </h4>

          {exerciseOptions.length > 0 && (
            <select
              value={exerciseFilter}
              onChange={e => setExerciseFilter(e.target.value)}
              className="min-h-11 py-1 px-2.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-base sm:text-xs text-[var(--label)] font-bold cursor-pointer focus:outline-none focus:border-[var(--amber)]"
            >
              <option value="all">تمام حرکات ({toPersianDigits(logs.length)})</option>
              {exerciseOptions.map(opt => (
                <option key={opt.id} value={opt.id}>{opt.label}</option>
              ))}
            </select>
          )}
        </div>

        {loading ? (
          <div className="p-8 text-center rounded-xl bg-[var(--surface-2)] border border-dashed border-[var(--sep)] space-y-2">
            <Icon name="cloud" size={30} className="mx-auto text-[var(--label-3)] opacity-40" />
            <div className="text-xs sm:text-sm font-bold text-[var(--label-2)]">
              در حال دریافت داده‌های تحلیل بینایی از سرور...
            </div>
          </div>
        ) : filteredLogs.length === 0 ? (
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
          <div className="hidden md:block overflow-x-auto">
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
                  const formScore = measurement(log.formScore)
                  const scorePillColor = formScoreTone(formScore)

                  return (
                    <tr key={log.id || idx} className="hover:bg-[var(--surface)]/50 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-[var(--label)] whitespace-nowrap">
                        {exName}
                      </td>
                      <td className="py-2.5 px-3 text-center text-[var(--label-2)] tabular-nums">
                        {Number.isFinite(log.setIndex) ? `ست ${toPersianDigits(log.setIndex + 1)}` : 'ست —'}
                      </td>
                      <td className="py-2.5 px-3 text-center font-black text-[var(--label)] tabular-nums">
                        {toPersianDigits(measurement(log.completedReps) ?? '—')} / {toPersianDigits(measurement(log.targetReps) ?? '—')}
                      </td>
                      <td className="py-2.5 px-3 text-center text-[var(--amber)] font-bold tabular-nums">
                        {measurement(log.averageRomPct) == null ? '—' : `${toPersianDigits(Math.round(log.averageRomPct))}٪`}
                      </td>
                      <td className="py-2.5 px-3 text-center">
                        <span className={`inline-block px-2 py-0.5 rounded-md font-black tabular-nums ${scorePillColor}`}>
                          {formScore == null ? '—' : `${toPersianDigits(formScore)}٪`}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-center text-[var(--label-2)] tabular-nums">
                        {tempoLabel(log.tempo)}
                      </td>
                      <td className="py-2.5 px-3 text-end text-[var(--label-3)] text-[10.5px] tabular-nums whitespace-nowrap">
                        {log.createdAt ? fmtDate(log.createdAt.slice(0, 10)) : 'بدون تاریخ'}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}

        {filteredLogs.length > 0 && <SetLogCards logs={filteredLogs} />}
      </div>
    </div>
  )
}

function formScoreTone(score) {
  if (score == null) return 'text-[var(--label-3)] bg-[var(--surface-3)]'
  if (score >= 85) return 'text-emerald-600 bg-emerald-500/10'
  if (score >= 70) return 'text-amber-600 bg-amber-500/10'
  return 'text-red-600 bg-red-500/10'
}

function tempoLabel(tempo) {
  if (!tempo) return 'تمپو —'
  const e = measurement(tempo.eccentric)
  const c = measurement(tempo.concentric)
  if (e == null && c == null) return 'تمپو —'
  return `${e == null ? '—' : `${toPersianDigits(e)}s`} / ${c == null ? '—' : `${toPersianDigits(c)}s`}`
}

function SetLogCards({ logs }) {
  return (
    <div className="space-y-2 md:hidden">
      {logs.map((log, idx) => {
        const ex = EXIDX[log.exerciseId]
        const exName = ex ? exerciseNameFor(ex) : log.exerciseId
        const formScore = measurement(log.formScore)

        return (
          <div
            key={log.id || idx}
            className="p-3 rounded-xl bg-[var(--surface)] border border-[var(--sep)] space-y-2"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-black text-[var(--label)] leading-relaxed">{exName}</span>
              <span className="shrink-0 text-[10.5px] text-[var(--label-3)] tabular-nums">
                {Number.isFinite(log.setIndex) ? `ست ${toPersianDigits(log.setIndex + 1)}` : 'ست —'} ·{' '}
                {log.createdAt ? fmtDate(log.createdAt.slice(0, 10)) : 'بدون تاریخ'}
              </span>
            </div>

            <div className="flex items-center flex-wrap gap-1.5 text-[11px] font-mono">
              <span className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label)]">
                {toPersianDigits(measurement(log.completedReps) ?? '—')} / {toPersianDigits(measurement(log.targetReps) ?? '—')} تکرار
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)]">
                ROM {measurement(log.averageRomPct) == null ? '—' : `${toPersianDigits(Math.round(log.averageRomPct))}٪`}
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)]">
                {tempoLabel(log.tempo)}
              </span>
              <span className={`px-2 py-0.5 rounded-lg font-black ${formScoreTone(formScore)}`}>
                {formScore == null ? '—' : `${toPersianDigits(formScore)}٪`}
              </span>
            </div>
          </div>
        )
      })}
    </div>
  )
}
