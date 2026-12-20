import { t } from '@shared/lib/i18n/i18n.js'
import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export function WeeklyIntelligenceCard({ plan, isFa, syncStatus, weeklyStats, autoSync, onOpenPresets, onLoadCoachTemplate, onDeletePlan, onToggleAutoSync }) {
  const [showManage, setShowManage] = useState(false)
  const status = syncStatus === 'saving' ? (t("Saving")) : syncStatus === 'synced' ? (t("Saved on server")) : syncStatus === 'error' ? (t("Server save failed")) : (t("Server status unknown"))
  return (
    <section className="card emerald mb-4 rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4" data-tone="emerald" aria-label={t("Weekly plan summary")}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="m-0 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">{t("This week")}</p>
          <h2 className="!mb-0 !mt-1 truncate !text-base !font-black leading-tight text-[var(--label)]">{plan.title || (t("My diet plan"))}</h2>
          <p className="mb-0 mt-1 text-[11px] text-[var(--label-2)]">{plan.author ? `${plan.author} · ` : ''}{status}</p>
        </div>
        <button type="button" onClick={() => setShowManage(v => !v)} aria-expanded={showManage} aria-controls="diet-plan-manage" className="flex min-h-10 shrink-0 items-center gap-1 rounded-xl bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)]"><Icon name="pencil" size={15} />{t("Manage")}</button>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-emerald-500/5 p-2.5 sm:grid-cols-4">
        {[
          [t("Avg calories"), weeklyStats.avgKcal, t("kcal")],
          [t("Avg protein"), weeklyStats.avgProtein, t("g")],
          [t("Training days"), weeklyStats.workoutDays, t("days")],
          [t("Rest days"), weeklyStats.restDays, t("days")],
        ].map(([label, value, unit]) => <div key={label} className="rounded-xl bg-[var(--surface-1)] p-2.5"><span className="block text-[10px] text-[var(--label-2)]">{label}</span><strong className="mt-1 block text-sm text-[var(--label)]">{toPersianDigits(value ?? 0)} <small className="text-[10px] font-normal">{unit}</small></strong></div>)}
      </div>
      {showManage && <div id="diet-plan-manage" className="mt-4 space-y-3 border-t border-[var(--sep)] pt-4">
        <label className="flex min-h-11 cursor-pointer items-center justify-between gap-3 text-xs font-semibold text-[var(--label)]"><span>{t("Sync today’s targets with calories")}</span><input type="checkbox" checked={autoSync} onChange={onToggleAutoSync} className="size-5 shrink-0 accent-emerald-600" /></label>
        <div className="grid grid-cols-2 gap-2">
          <button type="button" onClick={onOpenPresets} className="min-h-11 rounded-xl bg-emerald-500/10 px-2 text-xs font-bold text-emerald-700 dark:text-emerald-300">{t("Change preset")}</button>
          <button type="button" onClick={onLoadCoachTemplate} className="min-h-11 rounded-xl bg-[var(--surface-2)] px-2 text-xs font-bold text-[var(--label)]">{t("Coach template")}</button>
        </div>
        <button type="button" onClick={onDeletePlan} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-xl border border-rose-500/20 bg-rose-500/10 px-4 text-xs font-bold text-rose-700 transition-colors hover:bg-rose-500/15 dark:text-rose-300"><Icon name="trash" size={15} />{t("Delete diet plan")}</button>
      </div>}
    </section>
  )
}
