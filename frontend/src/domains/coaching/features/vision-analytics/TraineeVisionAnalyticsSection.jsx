import { useState, useEffect, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { fmtDate } from '@shared/lib/i18n/format.js'
import { api } from '@shared/api/api.js'
import Icon from '@shared/ui/Icon.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierEmptyState from '@domains/coaching/components/ui/DossierEmptyState.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { EXIDX } from '../../../exercises/lib/exercises.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'

const EASE = [0.22, 1, 0.36, 1]

const FAULT_LABELS = {
  kneeValgus: { title: 'انحراف زانو به داخل (Knee Valgus)', tone: 'red', desc: 'نیاز به تقویت عضلات سرینی میانی و باز نگه داشتن زانوها' },
  excessiveForwardLean: { title: 'خم شدن بیش از حد بالاتنه', tone: 'amber', desc: 'تاکید بر حفظ سینه به سمت بالا و صاف نگه داشتن ستون فقرات' },
  elbowFlaring: { title: 'بیرون زدن آرنج‌ها (Elbow Flare)', tone: 'orange', desc: 'حفظ زاویه ۴۵ تا ۶۰ درجه‌ای بازوها نسبت به بالاتنه' },
  incompleteRom: { title: 'دامنه ناقص حرکت', tone: 'blue', desc: 'رسیدن به انقباض و کشش استاندارد در هر تکرار' },
}

const focusRing =
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--amber)]'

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

function scoreTone(score) {
  if (score == null) return 'neutral'
  if (score >= 85) return 'ok'
  if (score >= 70) return 'amber'
  return 'danger'
}

export default function TraineeVisionAnalyticsSection({ selectedTrainee }) {
  const reduce = useReducedMotion()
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

  return (
    <div className="dossier-section-wrap flex min-w-0 flex-col gap-3 font-sans text-start">
      <DossierCard
        icon="camera"
        tone="amber"
        title="آنالیز بینایی ماشین و بیومکانیک حرکت"
        subtitle={`پرونده تله‌متری زوایای مفاصل، دامنه نوسان (ROM) و خطاهای تکنیکی «${selectedTrainee?.name || 'این شاگرد'}»`}
        status={<StatusPill tone="accent">AI Vision Coach</StatusPill>}
        actions={
          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            aria-label={loading ? 'در حال بارگذاری تحلیل بینایی' : 'به‌روزرسانی تحلیل بینایی'}
            className={`inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3.5 text-[12px] font-bold text-[var(--label)] transition-colors active:bg-[var(--surface-3)] disabled:opacity-60 ${focusRing}`}
          >
            <Icon name="rotateCcw" size={14} className={loading ? 'animate-spin' : ''} />
            <span>{loading ? 'در حال بارگذاری...' : 'بروزرسانی'}</span>
          </button>
        }
      >
        <div className="grid min-w-0 grid-cols-2 gap-2 min-[720px]:grid-cols-4">
          <MetricTile
            icon="activity"
            label="نمره میانگین بیومکانیک"
            value={avgFormScore != null ? `${toPersianDigits(avgFormScore)}٪` : '—'}
            hint="کیفیت اجرای تکنیک"
            tone={scoreTone(avgFormScore)}
          />
          <MetricTile
            icon="ruler"
            label="میانگین دامنه حرکت (ROM)"
            value={avgRomPct != null ? `${toPersianDigits(avgRomPct)}٪` : '—'}
            hint="درصد تکمیل دامنه"
            tone="amber"
          />
          <MetricTile
            icon="camera"
            label="ست‌های مانیتورشده"
            value={toPersianDigits(logs.length)}
            hint="ثبت دقیق با دوربین"
          />
          <MetricTile
            icon="dumbbell"
            label="تکرارهای آنالیزشده"
            value={toPersianDigits(totalReps)}
            hint="تکرار استاندارد"
          />
        </div>

        {data?.coachingFeedback ? (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.24, ease: EASE }}
            className="flex items-start gap-3 rounded-2xl border border-[var(--amber)]/25 bg-[var(--amber)]/[0.08] p-3"
          >
            <span
              className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-xl bg-[var(--amber)]/20 text-[var(--amber)]"
              aria-hidden="true"
            >
              <Icon name="sparkles" size={16} />
            </span>
            <div className="min-w-0 text-[12px] font-medium leading-7 text-[var(--label)]">
              <strong className="mb-1 block text-[11.5px] font-black text-[var(--amber)]">
                تحلیل هوشمند وضعیت تکنیکی مربی بیوپاد:
              </strong>
              {data.coachingFeedback}
            </div>
          </motion.div>
        ) : null}
      </DossierCard>

      {/* Faults Summary */}
      {Object.keys(faultCounts).length > 0 && (
        <DossierCard
          icon="alertTriangle"
          tone="amber"
          delay={0.04}
          title="خطاهای بیومکانیک پرتکرار شناسایی‌شده توسط هوش مصنوعی"
          status={<StatusPill tone="amber">{toPersianDigits(Object.keys(faultCounts).length)} الگو</StatusPill>}
        >
          <div className="grid grid-cols-1 gap-2 min-[620px]:grid-cols-2">
            {Object.entries(faultCounts).map(([faultKey, count]) => {
              const meta = FAULT_LABELS[faultKey] || { title: faultKey, tone: 'amber', desc: 'نیاز به بررسی دقیق‌تر فرم' }
              return (
                <motion.div
                  key={faultKey}
                  initial={reduce ? false : { opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: reduce ? 0 : 0.22, ease: EASE }}
                  className="flex items-start justify-between gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[12px] font-black text-[var(--label)]">
                      <span className="h-2 w-2 shrink-0 rounded-full bg-[var(--amber)]" aria-hidden="true" />
                      <span className="min-w-0 break-words">{meta.title}</span>
                    </div>
                    <div className="mt-1 text-[11px] font-medium leading-6 text-[var(--label-2)]">
                      {meta.desc}
                    </div>
                  </div>
                  <span className="shrink-0 whitespace-nowrap rounded-lg bg-[var(--amber)]/15 px-2 py-0.5 text-[11px] font-black text-[var(--amber)]">
                    {toPersianDigits(count)} بار
                  </span>
                </motion.div>
              )
            })}
          </div>
        </DossierCard>
      )}

      {/* Filter and Table of Sets */}
      <DossierCard
        icon="history"
        delay={0.08}
        title="تاریخچه ست‌های مانیتورشده با دوربین"
        subtitle="هر ردیف از داده‌های دوربین شاگرد خوانده شده و تنها مقادیر ثبت‌شده نمایش داده می‌شود."
        status={
          filteredLogs.length > 0 ? (
            <StatusPill>{toPersianDigits(filteredLogs.length)} ست</StatusPill>
          ) : null
        }
        actions={
          exerciseOptions.length > 0 ? (
            <label className="flex w-full flex-col gap-1 sm:w-auto sm:flex-row sm:items-center sm:gap-2">
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">فیلتر حرکت</span>
              <select
                value={exerciseFilter}
                onChange={e => setExerciseFilter(e.target.value)}
                className="min-h-11 w-full cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[16px] font-bold text-[var(--label)] focus:border-[var(--amber)] focus:outline-none sm:w-auto sm:text-[12.5px]"
              >
                <option value="all">تمام حرکات ({toPersianDigits(logs.length)})</option>
                {exerciseOptions.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </select>
            </label>
          ) : null
        }
      >
        {loading ? (
          <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 px-4 py-7 text-center">
            <Icon name="cloud" size={28} className="text-[var(--label-3)] opacity-40" aria-hidden="true" />
            <div className="text-[12px] font-bold text-[var(--label-2)]">
              در حال دریافت داده‌های تحلیل بینایی از سرور...
            </div>
          </div>
        ) : filteredLogs.length === 0 ? (
          <DossierEmptyState
            icon="camera"
            title="هنوز ست مانیتورشده‌ای با دوربین برای این شاگرد ثبت نشده است"
            hint="شاگرد می‌تواند در هنگام اجرای ست‌ها با زدن آیکون دوربین در نمای فوکوس یا برنامه تمرین، زاویه مفاصل و تکرارها را به صورت خودکار ثبت کند."
          />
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

        {filteredLogs.length > 0 && <SetLogCards logs={filteredLogs} reduce={reduce} />}
      </DossierCard>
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

function SetLogCards({ logs, reduce }) {
  return (
    <div className="flex flex-col gap-2 md:hidden">
      {logs.map((log, idx) => {
        const ex = EXIDX[log.exerciseId]
        const exName = ex ? exerciseNameFor(ex) : log.exerciseId
        const formScore = measurement(log.formScore)

        return (
          <motion.div
            key={log.id || idx}
            initial={reduce ? false : { opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.22, delay: reduce ? 0 : Math.min(idx, 5) * 0.03, ease: EASE }}
            className="flex flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-3"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="min-w-0 break-words text-[12px] font-black leading-6 text-[var(--label)]">{exName}</span>
              <span className="shrink-0 whitespace-nowrap text-[10.5px] tabular-nums text-[var(--label-3)]">
                {Number.isFinite(log.setIndex) ? `ست ${toPersianDigits(log.setIndex + 1)}` : 'ست —'} ·{' '}
                {log.createdAt ? fmtDate(log.createdAt.slice(0, 10)) : 'بدون تاریخ'}
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[11px] tabular-nums">
              <span className="whitespace-nowrap rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[var(--label)]">
                {toPersianDigits(measurement(log.completedReps) ?? '—')} / {toPersianDigits(measurement(log.targetReps) ?? '—')} تکرار
              </span>
              <span className="whitespace-nowrap rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[var(--label-2)]">
                ROM {measurement(log.averageRomPct) == null ? '—' : `${toPersianDigits(Math.round(log.averageRomPct))}٪`}
              </span>
              <span className="whitespace-nowrap rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-0.5 text-[var(--label-2)]">
                {tempoLabel(log.tempo)}
              </span>
              <span className={`whitespace-nowrap rounded-lg px-2 py-0.5 font-black ${formScoreTone(formScore)}`}>
                {formScore == null ? '—' : `${toPersianDigits(formScore)}٪`}
              </span>
            </div>
          </motion.div>
        )
      })}
    </div>
  )
}
