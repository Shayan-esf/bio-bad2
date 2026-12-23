import { t } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { DOSE_UNITS, formatDoseAmount, getDoseUnit } from '@domains/nutrition/lib/medication/dose.js'
import { doseStepSize } from '@domains/nutrition/lib/medication/inventory.js'
import { inventoryPresets } from './medication-section-helpers.js'

export default function MedicationDoseFields({
  showDose,
  setShowDose,
  form,
  setForm,
  isFa,
  tr,
  doseSummary,
  doseNutrientSummary,
  doseUnit,
  validDose,
  selectDoseUnit,
  stepDoseAmount,
  showNutrientFields,
  detectedNutrients,
  formInventoryUnit,
  resolvedFormNutrients,
  validInventory,
  formInventoryPreview,
}) {
  return (
    <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)]">
      <button type="button" aria-expanded={showDose} aria-controls="medication-dose-fields"
        onClick={() => setShowDose(value => !value)}
        className="flex min-h-11 w-full items-center gap-2 px-3 text-start text-xs font-bold">
        <IllustratedIcon name="pill" size={20} className="shrink-0" />
        <span className="flex-1">{t("Dosage")}</span>
        <span className="text-[var(--label-2)]">
          {[doseSummary, doseNutrientSummary].filter(Boolean).join(' · ') || t("Optional")}
        </span>
        <Icon name="chevronDown" size={14} className={showDose ? 'rotate-180' : ''} />
      </button>
      <div id="medication-dose-fields" hidden={!showDose} className="space-y-2.5 border-t border-[var(--sep)] px-3 pb-3 pt-2.5">
        <div>
          <div className="mb-1.5 flex items-center justify-between gap-2">
            <span className="text-xs font-bold">{t("Form and unit")}</span>
            {form.dose && <button type="button"
              className="min-h-8 px-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300"
              onClick={() => setForm(current => ({ ...current, dose: null }))}>
              {t("Clear")}
            </button>}
          </div>
          <select aria-label={t("Form and unit")}
            value={form.dose?.unit || ''}
            onChange={event => {
              const unit = getDoseUnit(event.target.value)
              if (unit) selectDoseUnit(unit)
              else setForm(current => ({ ...current, dose: null }))
            }}
            className="min-h-11 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-sm font-bold text-[var(--label)] focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20 [color-scheme:light] dark:[color-scheme:dark]">
            <option value="">{t("Select dosage form")}</option>
            {DOSE_UNITS.map(unit => <option key={unit.id} value={unit.id}>{isFa ? unit.fa : unit.en}</option>)}
          </select>
        </div>

        {doseUnit?.countable && <div className="border-t border-[var(--sep)] pt-2.5">
          <label htmlFor="medication-dose-amount" className="mb-1 block text-xs font-bold">
            {t("Amount per dose")}
          </label>
          <div className="flex items-center gap-1.5">
            <button type="button" aria-label={t("Decrease amount")}
              onClick={() => stepDoseAmount(-1)}
              className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2 text-base font-bold leading-none text-[var(--label)] hover:bg-[var(--surface-2)]">
              −
            </button>
            <input id="medication-dose-amount" type="number" inputMode="decimal" dir="ltr" min="0.25" max="10000" step="any"
              aria-invalid={!validDose}
              value={form.dose?.amount ?? ''}
              onChange={event => {
                const raw = event.target.value
                setForm(current => ({
                  ...current,
                  dose: current.dose ? { ...current.dose, amount: raw === '' ? '' : Number(raw) } : null,
                }))
              }}
              className="min-h-11 min-w-0 flex-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-3 text-center text-base font-bold tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20" />
            <button type="button" aria-label={t("Increase amount")}
              onClick={() => stepDoseAmount(1)}
              className="grid size-11 shrink-0 place-items-center rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-2 text-base font-bold leading-none text-[var(--label)] hover:bg-[var(--surface-2)]">
              +
            </button>
            <span className="shrink-0 px-1 text-xs font-bold text-[var(--label-2)]">
              {isFa ? doseUnit.fa : doseUnit.enPlural}
            </span>
          </div>
          {doseUnit.presets.length > 0 && <details className="mt-2 text-xs text-[var(--label-2)]">
            <summary className="w-fit cursor-pointer py-1 font-bold text-blue-700 dark:text-blue-300">{t("Quick amounts")}</summary>
            <div className="mt-1 flex flex-wrap gap-1.5">
            {doseUnit.presets.map(preset => {
              const activePreset = Number(form.dose?.amount) === preset
              return (
                <button key={preset} type="button" aria-pressed={activePreset}
                  onClick={() => setForm(current => ({ ...current, dose: { unit: doseUnit.id, amount: preset } }))}
                  className={'min-h-9 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ' +
                    (activePreset
                      ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                  <bdi>{formatDoseAmount(preset, isFa)}</bdi>
                </button>
              )
            })}
            </div>
          </details>}
        </div>}

        {doseUnit && !doseUnit.countable && <p className="m-0 rounded-lg bg-[var(--surface)] px-2.5 py-2 text-[11px] leading-relaxed text-[var(--label-2)]">
          {t("Topical application (ointment, cream, or gel) — no numeric count needed.")}
        </p>}

        {showNutrientFields && <div className="space-y-2 border-t border-[var(--sep)] pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold">{t("Nutrient value per unit")}</span>
            {doseNutrientSummary && <span className="rounded-md bg-blue-500/10 px-2 py-0.5 text-[11px] font-bold text-blue-700 dark:text-blue-300">
              <bdi>{doseNutrientSummary}</bdi>
            </span>}
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(detectedNutrients?.isWhey || form.nutrients?.proteinPerUnit > 0) && (
              <label className="block text-[11px] font-bold text-[var(--label-2)]">
                {tr(`پروتئین در هر ${formInventoryUnit} (گرم)`, `Protein per ${formInventoryUnit} (g)`)}
                <input
                  type="number" inputMode="decimal" dir="ltr" min="0" max="500" step="0.5"
                  aria-label={t("Protein per unit")}
                  value={form.nutrients?.proteinPerUnit ?? detectedNutrients?.proteinPerUnit ?? ''}
                  onChange={event => {
                    const raw = event.target.value
                    setForm(current => ({
                      ...current,
                      nutrients: {
                        ...(current.nutrients || {
                          proteinPerUnit: detectedNutrients?.proteinPerUnit || 0,
                          creatinePerUnit: detectedNutrients?.creatinePerUnit || 0,
                        }),
                        proteinPerUnit: raw === '' ? '' : Number(raw),
                      },
                    }))
                  }}
                  className="mt-1 min-h-10 w-full rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-center text-sm font-bold text-[var(--label)] tabular-nums focus:border-blue-500 focus:outline-none"
                />
              </label>
            )}
            {(detectedNutrients?.isCreatine || detectedNutrients?.isWhey || form.nutrients?.creatinePerUnit > 0) && (
              <label className="block text-[11px] font-bold text-[var(--label-2)]">
                {tr(`کراتین در هر ${formInventoryUnit} (گرم)`, `Creatine per ${formInventoryUnit} (g)`)}
                <input
                  type="number" inputMode="decimal" dir="ltr" min="0" max="500" step="0.5"
                  placeholder="0"
                  aria-label={t("Creatine per unit")}
                  value={form.nutrients?.creatinePerUnit ?? (detectedNutrients?.creatinePerUnit || '')}
                  onChange={event => {
                    const raw = event.target.value
                    setForm(current => ({
                      ...current,
                      nutrients: {
                        ...(current.nutrients || {
                          proteinPerUnit: detectedNutrients?.proteinPerUnit || 0,
                          creatinePerUnit: detectedNutrients?.creatinePerUnit || 0,
                        }),
                        creatinePerUnit: raw === '' ? '' : Number(raw),
                      },
                    }))
                  }}
                  className="mt-1 min-h-10 w-full rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2.5 text-center text-sm font-bold text-[var(--label)] tabular-nums focus:border-blue-500 focus:outline-none"
                />
              </label>
            )}
          </div>
          {resolvedFormNutrients && <p className="m-0 text-[11px] leading-relaxed text-[var(--label-2)]">
            {tr(
              `با هر بار تیک زدن در ثبت روزانه، ${doseNutrientSummary} خودکار به سهمیهٔ روزانه اضافه می‌شود.`,
              `Checking this off in your daily log automatically adds ${doseNutrientSummary} to your daily intake.`,
            )}
          </p>}
        </div>}

        <div className="space-y-2 border-t border-[var(--sep)] pt-2.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="medication-inventory-total" className="text-xs font-bold">
              {t("Container inventory (optional)")}
            </label>
            {form.inventory && <button type="button"
              className="min-h-8 px-1.5 text-[11px] font-bold text-blue-700 dark:text-blue-300"
              onClick={() => setForm(current => ({ ...current, inventory: null }))}>
              {t("Clear")}
            </button>}
          </div>
          <div className="flex items-center gap-2">
            <input
              id="medication-inventory-total"
              type="number" inputMode="decimal" dir="ltr" min="1" max="10000" step="any"
              placeholder={t("e.g. 60")}
              aria-invalid={!validInventory}
              value={form.inventory?.total ?? ''}
              onChange={event => {
                const raw = event.target.value
                if (raw === '') {
                  setForm(current => ({ ...current, inventory: null }))
                  return
                }
                const nextTotal = Number(raw)
                setForm(current => ({
                  ...current,
                  inventory: {
                    total: nextTotal,
                    remaining: current.id && current.inventory?.remaining != null
                      ? Math.min(nextTotal, current.inventory.remaining)
                      : nextTotal,
                  },
                }))
              }}
              className="min-h-10 min-w-0 flex-1 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-3 text-center text-sm font-bold tabular-nums focus:border-blue-500 focus:outline-none"
            />
            <span className="shrink-0 text-xs font-bold text-[var(--label-2)]">{formInventoryUnit}</span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {inventoryPresets.map(count => {
              const activeCount = Number(form.inventory?.total) === count
              return (
                <button key={count} type="button" aria-pressed={activeCount}
                  onClick={() => setForm(current => ({
                    ...current,
                    inventory: {
                      total: count,
                      remaining: current.id && current.inventory?.remaining != null
                        ? Math.min(count, current.inventory.remaining)
                        : count,
                    },
                  }))}
                  className={'min-h-8 rounded-lg border px-2.5 text-xs font-bold tabular-nums transition-colors ' +
                    (activeCount
                      ? 'border-blue-500 bg-blue-500/10 text-blue-700 dark:text-blue-300'
                      : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)] hover:bg-[var(--surface-2)]')}>
                  <bdi>{formatDoseAmount(count, isFa)}</bdi>
                </button>
              )
            })}
          </div>
          {form.id && form.inventory && (
            <div className="flex items-center gap-2">
              <label htmlFor="medication-inventory-remaining" className="text-[11px] font-bold text-[var(--label-2)]">
                {t("Remaining")}
              </label>
              <input
                id="medication-inventory-remaining"
                type="number" inputMode="decimal" dir="ltr" min="0" max={form.inventory.total || 10000} step="any"
                value={form.inventory.remaining ?? ''}
                onChange={event => {
                  const raw = event.target.value
                  setForm(current => ({
                    ...current,
                    inventory: current.inventory ? { ...current.inventory, remaining: raw === '' ? '' : Number(raw) } : null,
                  }))
                }}
                className="min-h-9 w-24 rounded-lg border border-[var(--sep)] bg-[var(--surface)] px-2 text-center text-xs font-bold tabular-nums"
              />
              <button type="button"
                onClick={() => setForm(current => ({
                  ...current,
                  inventory: current.inventory ? { ...current.inventory, remaining: current.inventory.total } : null,
                }))}
                className="min-h-9 rounded-lg bg-blue-500/10 px-2.5 text-[11px] font-bold text-blue-700 hover:bg-blue-500/15 dark:text-blue-300">
                {t("Refill")}
              </button>
            </div>
          )}
          {formInventoryPreview && <p className="m-0 text-[11px] leading-relaxed text-[var(--label-2)]">
            {tr(
              `با هر بار ثبت روزانه ${formatDoseAmount(doseStepSize(form.dose), isFa)} ${formInventoryUnit} کسر می‌شود · حدود ${toPersianDigits(formInventoryPreview.daysRemaining)} روز دوام دارد (هشدار در ۲۰٪).`,
              `Deducts ${formatDoseAmount(doseStepSize(form.dose), false)} ${formInventoryUnit} per log · lasts ~${formInventoryPreview.daysRemaining} days (alerts at 20%).`,
            )}
          </p>}
        </div>
      </div>
    </div>
  )
}
