import { useState } from 'react'
import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'

const SOURCE_BADGE_STYLES = {
  supplement: 'bg-sky-500/12 text-sky-700 dark:text-sky-300 border-sky-500/20',
  caffeine: 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/20',
  hydration: 'bg-cyan-500/12 text-cyan-700 dark:text-cyan-300 border-cyan-500/20',
}

export default function CalorieCrossSyncPanel({
  syncedInputs = [],
  activeRestrictions = [],
  medicationHints = [],
  glp1Guardrails = null,
  fastingStatus = null,
  hydrationSync = null,
  onToggleExcludeSyncedItem,
  nav,
}) {
  const [expanded, setExpanded] = useState(false)

  const activeSynced = syncedInputs.filter(i => !i.excluded)
  const syncedKcal = Math.round(activeSynced.reduce((s, i) => s + (i.kcal || 0), 0))
  const syncedProtein = Math.round(activeSynced.reduce((s, i) => s + (i.protein || 0), 0))

  const hasAnySignal =
    syncedInputs.length > 0 ||
    activeRestrictions.length > 0 ||
    medicationHints.length > 0 ||
    Boolean(glp1Guardrails?.active) ||
    Boolean(fastingStatus?.enabled) ||
    (hydrationSync?.extraWaterMl || 0) > 0

  if (!hasAnySignal) return null

  const formatProtocol = (p) => {
    if (!p) return 'روزه‌داری متناوب'
    return toFaNum(String(p).replace('_', ':'))
  }

  const formatDuration = (ms) => {
    const totalMins = Math.max(0, Math.floor((Number(ms) || 0) / 60000))
    const h = Math.floor(totalMins / 60)
    const m = totalMins % 60
    return `${toFaNum(h)}:${toFaNum(String(m).padStart(2, '0'))}`
  }

  return (
    <div className="flex flex-col gap-3.5">
      {/* 1. Fasting Window Status Card */}
      {fastingStatus?.enabled && (() => {
        const isFasting = Boolean(fastingStatus.isFasting)
        const elapsedMs = Math.max(0, Number(fastingStatus.elapsedMs) || 0)
        const remainingMs = Math.max(0, Number(fastingStatus.remainingMs) || 0)
        const totalMs = elapsedMs + remainingMs
        const progressPct = isFasting && totalMs > 0 ? Math.min(100, Math.round((elapsedMs / totalMs) * 100)) : 0
        const isCompleted = isFasting && remainingMs <= 0 && elapsedMs > 0
        return (
          <section
            className={`card flex flex-col gap-3 select-none border ${
              isFasting
                ? 'purple border-purple-500/25'
                : 'emerald border-emerald-500/25'
            }`}
            data-tone={isFasting ? 'purple' : 'emerald'}
            aria-label="وضعیت فستینگ"
          >
            <CardHeader
              title={isFasting ? 'در حال فستینگ' : 'پنجره غذاخوری'}
              icon="clock"
              tone={isFasting ? 'purple' : 'emerald'}
              openLabel="فستینگ"
              onOpen={() => nav?.('/fasting')}
              className="!mb-0"
            />

            <div className="flex flex-col gap-2.5">
              <div className="flex items-center justify-between gap-2 text-[11.5px]">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-(--surface-2) px-2.5 py-0.5 font-bold text-(--label)">
                  پروتکل {formatProtocol(fastingStatus.protocol)}
                </span>
                {isFasting ? (
                  <span className={`font-extrabold tabular-nums ${isCompleted ? 'text-emerald-600 dark:text-emerald-400' : 'text-purple-700 dark:text-purple-300'}`}>
                    {isCompleted ? 'هدف تکمیل شد' : `${toFaNum(progressPct)}٪ پیشرفت`}
                  </span>
                ) : (
                  <span className="font-bold text-emerald-700 dark:text-emerald-300">
                    وقت تغذیه
                  </span>
                )}
              </div>

              {isFasting && (
                <>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full bg-black/[0.06] dark:bg-white/[0.1]"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={progressPct}
                    aria-label="پیشرفت فستینگ"
                  >
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        isCompleted ? 'bg-emerald-500' : 'bg-purple-600 dark:bg-purple-400'
                      }`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>

                  <dl className="m-0 grid grid-cols-2 gap-2">
                    <div className="rounded-xl bg-(--surface-2) px-3 py-2">
                      <dt className="text-[10.5px] font-medium text-(--label-2)">زمان سپری‌شده</dt>
                      <dd className="m-0 mt-0.5 text-[14px] font-black tabular-nums text-(--label)" dir="ltr">
                        {formatDuration(elapsedMs)}
                      </dd>
                    </div>
                    <div className="rounded-xl bg-(--surface-2) px-3 py-2">
                      <dt className="text-[10.5px] font-medium text-(--label-2)">باقیمانده تا پایان</dt>
                      <dd className="m-0 mt-0.5 text-[14px] font-black tabular-nums text-(--label)" dir={isCompleted ? 'rtl' : 'ltr'}>
                        {isCompleted ? 'تکمیل شده' : formatDuration(remainingMs)}
                      </dd>
                    </div>
                  </dl>
                </>
              )}
            </div>
          </section>
        )
      })()}

      {/* 2. Active Dietary Restrictions Chips */}
      {activeRestrictions.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-amber-500/25 bg-amber-500/[0.07] px-3 py-2">
          <span className="text-[11px] font-black text-amber-800 dark:text-amber-300">محدودیت‌های فعال:</span>
          {activeRestrictions.map(r => (
            <span
              key={r.id}
              className="inline-flex items-center gap-1 rounded-lg border border-amber-500/25 bg-(--surface)/85 px-2 py-0.5 text-[10.5px] font-bold text-(--label)"
            >
              <span>{r.icon}</span>
              <span>{r.label}</span>
            </span>
          ))}
        </div>
      )}

      {/* 3. GLP-1 Guardrails & Medication Meal Hints */}
      {glp1Guardrails?.active && (glp1Guardrails.isUnderEating || glp1Guardrails.proteinGapG > 0) && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-500/25 bg-rose-500/[0.08] px-3.5 py-2.5 text-[11.5px] text-rose-800 dark:text-rose-200">
          <Icon name="shield" size={16} className="mt-0.5 shrink-0 text-rose-600 dark:text-rose-400" />
          <div className="space-y-0.5 font-medium leading-relaxed">
            {glp1Guardrails.isUnderEating && (
              <p className="m-0 font-bold">
                هشدار GLP-1: کالری امروز کمتر از حداقل ایمن ({toFaNum(glp1Guardrails.minSafeKcal)} کالری) است.
              </p>
            )}
            {glp1Guardrails.proteinGapG > 0 && (
              <p className="m-0">
                برای حفظ عضله در پروتکل GLP-1 حداقل <strong className="font-black">{toFaNum(glp1Guardrails.proteinGapG)} گرم پروتئین</strong> دیگر امروز نیاز دارید (کف: {toFaNum(glp1Guardrails.proteinFloorG)} گرم).
              </p>
            )}
          </div>
        </div>
      )}

      {medicationHints.length > 0 && (
        <div className="flex items-start gap-2 rounded-2xl border border-sky-500/20 bg-sky-500/[0.07] px-3 py-2 text-[11px] text-sky-900 dark:text-sky-200">
          <Icon name="info" size={14} className="mt-0.5 shrink-0 text-sky-600 dark:text-sky-400" />
          <div className="space-y-0.5 font-medium">
            {medicationHints.map(hint => (
              <p key={hint.id} className="m-0">{hint.textFa}</p>
            ))}
          </div>
        </div>
      )}

      {/* 4. Reverse Hydration Feedback */}
      {(hydrationSync?.extraWaterMl || 0) > 0 && (
        <div className="flex items-center justify-between gap-2 rounded-2xl border border-cyan-500/25 bg-cyan-500/[0.08] px-3.5 py-2 text-[11px] text-cyan-900 dark:text-cyan-200">
          <div className="flex min-w-0 items-center gap-2">
            <Icon name="drop" size={14} className="shrink-0 text-cyan-600 dark:text-cyan-400" />
            <span className="font-bold">
              به‌دلیل {hydrationSync.reasons.join(' و ')}، <strong className="font-black">+{toFaNum(hydrationSync.extraWaterMl)} میلی‌لیتر</strong> آب اضافه امروز پیشنهاد می‌شود.
            </span>
          </div>
          <button
            type="button"
            onClick={() => nav?.('/hydration')}
            className="shrink-0 cursor-pointer font-black text-cyan-700 hover:underline dark:text-cyan-300"
          >
            آبرسانی
          </button>
        </div>
      )}

      {/* 5. Synced Auto-Inputs Card (Supplements / Caffeine / Hydration) */}
      {syncedInputs.length > 0 && (
        <section className="card emerald flex flex-col gap-2.5 p-3.5 sm:p-4" data-tone="emerald" aria-label="ورودی‌های همگام‌شده امروز">
          <div
            role="button"
            tabIndex={0}
            onClick={() => setExpanded(v => !v)}
            onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setExpanded(v => !v) } }}
            className="w-full cursor-pointer"
          >
            <CardHeader
              title={`ورودی‌های خودکار (${toFaNum(activeSynced.length)})`}
              subtitle={`+${toFaNum(syncedKcal)} کالری · +${toFaNum(syncedProtein)}g پروتئین`}
              icon="sparkles"
              tone="emerald"
              size="sm"
              showOpen={false}
              className="!mb-0"
              actions={
                <Icon
                  name={expanded ? 'chevronUp' : 'chevronDown'}
                  size={16}
                  className="shrink-0 text-(--label-2)"
                />
              }
            />
          </div>

          {expanded && (
            <ul className="m-0 list-none space-y-1.5 border-t border-(--sep) pt-2.5 p-0">
              {syncedInputs.map(item => (
                <li
                  key={item.syncId}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-2.5 py-2 text-xs transition-opacity ${
                    item.excluded
                      ? 'border-(--sep) bg-(--surface-2)/40 opacity-55'
                      : 'border-emerald-500/20 bg-emerald-500/[0.05]'
                  }`}
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-black ${
                          SOURCE_BADGE_STYLES[item.source] || SOURCE_BADGE_STYLES.supplement
                        }`}
                      >
                        {item.sourceLabelFa}
                      </span>
                      <span className="truncate font-bold text-(--label)">{item.nameFa}</span>
                      {item.isDuplicate && (
                        <span className="rounded-md bg-amber-500/15 px-1.5 py-0.5 text-[9.5px] font-bold text-amber-700 dark:text-amber-300">
                          ثبت‌شده در وعده
                        </span>
                      )}
                    </div>
                    <div className="mt-1 text-[10.5px] text-(--label-2) tabular-nums">
                      {toFaNum(item.kcal)} کالری
                      {item.protein > 0 ? ` · پ ${toFaNum(item.protein)}g` : ''}
                      {item.carbs > 0 ? ` · ک ${toFaNum(item.carbs)}g` : ''}
                      {item.fat > 0 ? ` · چ ${toFaNum(item.fat)}g` : ''}
                    </div>
                  </div>

                  {!item.isDuplicate && (
                    <button
                      type="button"
                      onClick={() => onToggleExcludeSyncedItem?.(item.syncId)}
                      className={`shrink-0 cursor-pointer rounded-lg px-2 py-1 text-[10.5px] font-bold ${
                        item.excluded
                          ? 'bg-emerald-600 text-white'
                          : 'bg-(--surface-2) text-(--label-2) hover:text-(--label)'
                      }`}
                    >
                      {item.excluded ? 'محاسبه شود' : 'حذف از جمع'}
                    </button>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}
