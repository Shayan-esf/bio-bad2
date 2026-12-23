import { t } from '@shared/lib/i18n/i18n.js'
import { useState } from 'react'
import CardHeader from '@shared/ui/CardHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WeeklyIntelligenceCard({
  plan,
  isFa,
  syncStatus,
  weeklyStats,
  autoSync,
  onOpenPresets,
  onLoadCoachTemplate,
  onDeletePlan,
  onToggleAutoSync,
}) {
  const [showManage, setShowManage] = useState(false)
  const statusInfo =
    syncStatus === 'saving'
      ? { text: t("Saving"), cls: 'bg-sky-500/10 text-sky-700 dark:text-sky-300' }
      : syncStatus === 'synced'
        ? { text: t("Saved on server"), cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' }
        : syncStatus === 'error'
          ? { text: t("Server save failed"), cls: 'bg-rose-500/12 text-rose-700 dark:text-rose-300' }
          : null

  const metrics = [
    { label: t("Avg calories"), value: weeklyStats.avgKcal, unit: t("kcal"), icon: 'flame', accent: 'text-emerald-700 dark:text-emerald-300' },
    { label: t("Avg protein"), value: weeklyStats.avgProtein, unit: t("g"), icon: 'utensils', accent: 'text-[var(--label)]' },
    { label: t("Training days"), value: weeklyStats.workoutDays, unit: t("days"), icon: 'dumbbell', accent: 'text-[var(--label)]' },
    { label: t("Rest days"), value: weeklyStats.restDays, unit: t("days"), icon: 'moon', accent: 'text-[var(--label)]' },
  ]

  return (
    <section
      className="card emerald mb-4 rounded-3xl border border-emerald-500/20 bg-gradient-to-br from-emerald-500/[0.08] via-[var(--surface-1)] to-emerald-500/[0.02] p-4 shadow-sm"
      data-tone="emerald"
      aria-label={t("Weekly plan summary")}
    >
      <CardHeader
        title={isFa ? 'برنامه هفتگی' : 'Weekly Plan'}
        icon="dietPlan"
        tone="emerald"
        size="sm"
        className="!mb-3"
        actions={(
          <button
            type="button"
            onClick={() => setShowManage(v => !v)}
            aria-expanded={showManage}
            aria-controls="diet-plan-manage"
            className={`inline-flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl px-3 text-xs font-black transition-colors ${
              showManage
                ? 'bg-emerald-600 text-white'
                : 'bg-emerald-500/12 text-emerald-800 hover:bg-emerald-500/18 dark:text-emerald-200'
            }`}
          >
            <Icon name={showManage ? 'xmark' : 'pencil'} size={13} />
            <span>{showManage ? (isFa ? 'بستن' : 'Close') : t("Manage")}</span>
          </button>
        )}
      />

      {/* 2×2 KPI Grid with Illustrated Icons */}
      <div className="grid grid-cols-2 gap-2.5">
        {metrics.map(({ label, value, unit, icon, accent }) => (
          <div
            key={label}
            className="flex items-center gap-2.5 rounded-2xl border border-emerald-500/12 bg-[var(--surface-1)]/90 p-3 shadow-2xs"
          >
            <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/[0.08]">
              <IllustratedIcon name={icon} size={24} className="block" />
            </span>
            <div className="min-w-0">
              <span className="block truncate text-[10.5px] font-bold text-[var(--label-2)]">
                {label}
              </span>
              <div className="mt-0.5 flex items-baseline gap-1">
                <strong className={`text-[18px] font-black leading-none tabular-nums ${accent}`}>
                  {isFa ? toPersianDigits(value ?? 0) : (value ?? 0)}
                </strong>
                <span className="text-[10.5px] font-semibold text-[var(--label-3)]">{unit}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Sync status bar (only when meaningful) */}
      {statusInfo && (
        <div className={`mt-2.5 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10.5px] font-bold ${statusInfo.cls}`}>
          <span className="size-1.5 rounded-full bg-current" />
          <span>{statusInfo.text}</span>
        </div>
      )}

      {/* Expandable Management Panel */}
      {showManage && (
        <div id="diet-plan-manage" className="mt-3.5 space-y-2.5 border-t border-[var(--sep)] pt-3.5">
          <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 rounded-xl bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)]">
            <span>{t("Sync today’s targets with calories")}</span>
            <input type="checkbox" checked={autoSync} onChange={onToggleAutoSync} className="size-5 shrink-0 accent-emerald-600" />
          </label>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onOpenPresets}
              className="min-h-11 cursor-pointer rounded-xl bg-emerald-600 px-3 text-xs font-black text-white transition-colors hover:bg-emerald-700"
            >
              {t("Change preset")}
            </button>
            <button
              type="button"
              onClick={onLoadCoachTemplate}
              className="min-h-11 cursor-pointer rounded-xl bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)]"
            >
              {t("Coach template")}
            </button>
          </div>
          <button
            type="button"
            onClick={onDeletePlan}
            className="flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-500/15 dark:text-rose-300"
          >
            <Icon name="trash" size={15} />
            {t("Delete diet plan")}
          </button>
        </div>
      )}
    </section>
  )
}
