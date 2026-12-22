import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CardHeader } from '@shared/ui'
import Icon from '@shared/ui/Icon.jsx'

export default function RecordsOverviewCard({
  isFa,
  totalSetsSum,
  progressionType,
  setProgressionType,
  weightGainsCount,
  volumeGainsCount,
  top1RM,
  topLiftRecord,
  displayUnit,
  num,
  weight,
}) {
  const isWeightActive = progressionType === 'weight'
  const isVolumeActive = progressionType === 'volume'
  const totalGains = weightGainsCount + volumeGainsCount
  const weightPct = totalGains > 0 ? Math.round((weightGainsCount / totalGains) * 100) : 0
  const volumePct = totalGains > 0 ? 100 - weightPct : 0

  return (
    <section className="card mint card-spec mb-4" data-tone="mint">
      <CardHeader
        title={t("Records overview")}
        icon="trophy"
        tone="mint"
        size="sm"
        showOpen={false}
        actions={
          <span className="px-2.5 py-1 rounded-full bg-[var(--surface-2)] text-[11px] font-bold text-[var(--label-2)] tabular-nums whitespace-nowrap shrink-0">
            {isFa ? `${toPersianDigits(totalSetsSum)} ست` : `${totalSetsSum} sets`}
          </span>
        }
      />

      {/* Hero metric: Top estimated 1RM */}
      <div className="flex items-center justify-between gap-3 px-1 pt-1">
        <div className="min-w-0">
          <div className="text-[11px] font-semibold text-[var(--label-3)] mb-1">
            {t("Top estimated 1RM")}
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="text-3xl sm:text-4xl font-black tracking-tight text-[var(--label-1)] tabular-nums leading-none">
              {top1RM > 0 ? weight(top1RM) : '—'}
            </span>
            {top1RM > 0 && (
              <span className="text-xs font-bold text-[var(--label-2)]">
                {displayUnit}
              </span>
            )}
          </div>
        </div>

        {topLiftRecord?.name && (
          <span className="px-3 py-1.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold text-[var(--label-1)] truncate max-w-[46%]">
            {topLiftRecord.name}
          </span>
        )}
      </div>

      {/* Proportion bar: weight vs volume gains */}
      {totalGains > 0 && (
        <div
          className="flex h-2 w-full rounded-full overflow-hidden bg-[var(--surface-2)] gap-0.5 mt-3"
          aria-hidden="true"
        >
          {weightGainsCount > 0 && (
            <span
              className={`h-full rounded-full bg-emerald-500 transition-opacity ${
                isVolumeActive ? 'opacity-30' : 'opacity-100'
              }`}
              style={{ width: `${Math.max(weightPct, 6)}%` }}
            />
          )}
          {volumeGainsCount > 0 && (
            <span
              className={`h-full rounded-full bg-blue-500 transition-opacity ${
                isWeightActive ? 'opacity-30' : 'opacity-100'
              }`}
              style={{ width: `${Math.max(volumePct, 6)}%` }}
            />
          )}
        </div>
      )}

      {/* Interactive filter tiles */}
      <div className="grid grid-cols-2 gap-2.5 mt-2.5">
        <button
          type="button"
          aria-pressed={isWeightActive}
          title={t("Filter by weight gains")}
          onClick={() => setProgressionType(p => (p === 'weight' ? 'all' : 'weight'))}
          className={`flex flex-col gap-1.5 p-3 rounded-2xl border text-start transition-all cursor-pointer active:scale-[0.98] ${
            isWeightActive
              ? 'bg-emerald-500/10 border-emerald-500/40 ring-1 ring-emerald-500/20'
              : 'bg-[var(--surface-2)]/70 border-[var(--sep)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <span className="flex items-center justify-between gap-2 w-full">
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--label-2)] min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Weight up")}</span>
            </span>
            {isWeightActive && (
              <Icon name="check" size={12} className="text-emerald-600 dark:text-emerald-400 shrink-0" />
            )}
          </span>
          <span className="flex items-baseline gap-1">
            <span
              className={`text-xl font-black tabular-nums leading-none ${
                isWeightActive ? 'text-emerald-600 dark:text-emerald-400' : 'text-[var(--label-1)]'
              }`}
            >
              {num(weightGainsCount)}
            </span>
            <span className="text-[11px] font-medium text-[var(--label-3)]">{t("lifts")}</span>
          </span>
        </button>

        <button
          type="button"
          aria-pressed={isVolumeActive}
          title={t("Filter by volume gains")}
          onClick={() => setProgressionType(p => (p === 'volume' ? 'all' : 'volume'))}
          className={`flex flex-col gap-1.5 p-3 rounded-2xl border text-start transition-all cursor-pointer active:scale-[0.98] ${
            isVolumeActive
              ? 'bg-blue-500/10 border-blue-500/40 ring-1 ring-blue-500/20'
              : 'bg-[var(--surface-2)]/70 border-[var(--sep)] hover:bg-[var(--surface-2)]'
          }`}
        >
          <span className="flex items-center justify-between gap-2 w-full">
            <span className="flex items-center gap-1.5 text-[11px] font-bold text-[var(--label-2)] min-w-0">
              <span className="w-2 h-2 rounded-full bg-blue-500 shrink-0" aria-hidden="true" />
              <span className="truncate">{t("Volume/Sets up")}</span>
            </span>
            {isVolumeActive && (
              <Icon name="check" size={12} className="text-blue-600 dark:text-blue-400 shrink-0" />
            )}
          </span>
          <span className="flex items-baseline gap-1">
            <span
              className={`text-xl font-black tabular-nums leading-none ${
                isVolumeActive ? 'text-blue-600 dark:text-blue-400' : 'text-[var(--label-1)]'
              }`}
            >
              {num(volumeGainsCount)}
            </span>
            <span className="text-[11px] font-medium text-[var(--label-3)]">{t("lifts")}</span>
          </span>
        </button>
      </div>

      {totalGains === 0 && (
        <p className="mt-2.5 mb-0 px-1 text-[11.5px] text-[var(--label-3)] leading-relaxed">
          {isFa
            ? 'در جلسه بعدی یک تکرار یا کمی وزنه اضافه کنید تا روند اضافه‌بار شروع شود.'
            : t('Add a rep or a small weight step next session to start the overload curve.')}
        </p>
      )}
    </section>
  )
}
