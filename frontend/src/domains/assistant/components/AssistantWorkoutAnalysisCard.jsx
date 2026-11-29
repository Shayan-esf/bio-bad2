import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

function formatPrescription(exercise, isFa) {
  const parts = []
  if (exercise.sets) parts.push(`${exercise.sets} ${isFa ? 'ست' : 'sets'}`)
  if (exercise.reps) parts.push(`${exercise.reps} ${isFa ? 'تکرار' : 'reps'}`)
  else if (exercise.min) parts.push(`${exercise.min} ${isFa ? 'دقیقه' : 'min'}`)
  else if (exercise.sec) parts.push(`${exercise.sec} ${isFa ? 'ثانیه' : 'sec'}`)
  if (exercise.weight) parts.push(`${exercise.weight} ${exercise.weightUnit || (isFa ? 'وزن' : 'weight')}`)
  return parts.join(' · ')
}

export function AssistantWorkoutAnalysisCard({ analysis, isFa }) {
  if (!analysis || typeof analysis !== 'object') return null
  const score = Math.max(0, Math.min(100, Number(analysis.score) || 0))
  const stats = Array.isArray(analysis.stats) ? analysis.stats : []
  const findings = Array.isArray(analysis.findings) ? analysis.findings : []
  const sessions = Array.isArray(analysis.sessions) ? analysis.sessions : []
  const coverage = Array.isArray(analysis.coverage) ? analysis.coverage : []

  return (
    <section dir={isFa ? 'rtl' : 'ltr'} className="overflow-hidden rounded-2xl border border-blue-500/15 bg-gradient-to-b from-blue-500/[0.06] to-transparent dark:border-blue-400/15">
      <header className="flex items-center justify-between gap-3 border-b border-black/[0.05] p-4 dark:border-white/[0.07]">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-300">
            <Icon name="chartLine" style={{ fontSize: 17 }} />
          </span>
          <div className="min-w-0">
            <h3 className="text-sm font-black">{analysis.title || (isFa ? 'تحلیل برنامه' : 'Workout analysis')}</h3>
            <p className="mt-0.5 text-[11px] text-[var(--label-2)]">{analysis.scoreLabel || (isFa ? 'امتیاز پوشش داده‌ها' : 'Data coverage score')}</p>
          </div>
        </div>
        <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-full border-[3px] border-blue-500/20 bg-white/80 dark:bg-white/[0.04]" aria-label={`${score} / 100`}>
          <span className="text-lg font-black leading-none text-blue-700 dark:text-blue-300">{score}</span>
          <span className="mt-0.5 text-[9px] font-bold text-[var(--label-2)]">/ 100</span>
        </div>
      </header>

      {stats.length > 0 && (
        <dl className="grid grid-cols-2 gap-2 p-3 sm:grid-cols-4">
          {stats.map((item, index) => (
            <div key={`${item.label}-${index}`} className="min-w-0 rounded-xl bg-white/75 px-3 py-2.5 dark:bg-white/[0.04]">
              <dt className="truncate text-[10px] text-[var(--label-2)]">{item.label}</dt>
              <dd className="mt-1 truncate text-sm font-extrabold" dir="auto">{item.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {coverage.length > 0 && (
        <div className="space-y-3 px-4 pb-4">
          {coverage.map((item, index) => {
            const value = Math.max(0, Math.min(100, Number(item.value) || 0))
            return (
              <div key={`${item.label}-${index}`}>
                <div className="mb-1 flex items-center justify-between gap-3 text-[11px]">
                  <span className="text-[var(--label-2)]">{item.label}</span>
                  <span className="font-bold tabular-nums">{value}٪</span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-black/[0.07] dark:bg-white/[0.08]">
                  <div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-indigo-500" style={{ width: `${value}%` }} />
                </div>
              </div>
            )
          })}
        </div>
      )}

      {findings.length > 0 && (
        <div className="border-t border-black/[0.05] px-4 py-3 dark:border-white/[0.07]">
          <h4 className="mb-2 flex items-center gap-1.5 text-xs font-extrabold">
            <Icon name="sparkles" style={{ fontSize: 13 }} />
            {isFa ? 'جمع‌بندی و نکته‌ها' : 'Summary and insights'}
          </h4>
          <ul className="space-y-2">
            {findings.map((finding, index) => (
              <li key={index} className="flex gap-2 text-xs leading-6 text-[var(--label-2)]">
                <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                <span dir="auto">{String(finding).replace(/^\s*[•▪]\s*/, '')}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {sessions.length > 0 && (
        <details className="group border-t border-black/[0.05] dark:border-white/[0.07]">
          <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-2 px-4 text-xs font-bold marker:hidden">
            <span>{isFa ? `جزئیات حرکات (${sessions.reduce((sum, session) => sum + (session.exercises?.length || 0), 0)})` : `Exercise details (${sessions.reduce((sum, session) => sum + (session.exercises?.length || 0), 0)})`}</span>
            <span className="text-blue-600 group-open:rotate-180 dark:text-blue-300">⌄</span>
          </summary>
          <div className="space-y-3 px-3 pb-3">
            {sessions.map((session, sessionIndex) => (
              <section key={`${session.name}-${sessionIndex}`} className="rounded-xl bg-white/75 p-3 dark:bg-white/[0.04]">
                <h5 className="mb-2 text-xs font-extrabold" dir="auto">{session.name}</h5>
                <ul className="space-y-2">
                  {(session.exercises || []).map((exercise, exerciseIndex) => {
                    const prescription = formatPrescription(exercise, isFa)
                    const comparison = exercise.comparison
                    return (
                      <li key={`${exercise.name}-${exerciseIndex}`} className="flex items-start justify-between gap-3 border-t border-black/[0.04] pt-2 first:border-0 first:pt-0 dark:border-white/[0.06]">
                        <div className="min-w-0">
                          <p className="text-xs font-semibold" dir="auto">{exercise.name}</p>
                          {prescription && <p className="mt-0.5 text-[10px] text-[var(--label-2)]">{prescription}</p>}
                          {comparison && <p className="mt-0.5 text-[10px] text-emerald-700/80 dark:text-emerald-300/80" dir="auto">
                            {isFa ? `سابقه: ${comparison.met} از ${comparison.sets} ست${comparison.target ? ` · هدف ${comparison.target} تکرار` : ''}${comparison.date ? ` · ${comparison.date}` : ''}` : `History: ${comparison.met} of ${comparison.sets} sets${comparison.target ? ` · target ${comparison.target} reps` : ''}${comparison.date ? ` · ${comparison.date}` : ''}`}
                          </p>}
                        </div>
                      </li>
                    )
                  })}
                </ul>
              </section>
            ))}
          </div>
        </details>
      )}

      {analysis.scoreBasis && <p className="border-t border-black/[0.05] px-4 py-2 text-[10px] leading-relaxed text-[var(--label-3)] dark:border-white/[0.07]">{analysis.scoreBasis}</p>}
    </section>
  )
}
