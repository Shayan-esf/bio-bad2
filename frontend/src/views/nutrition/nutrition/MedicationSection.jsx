import { t } from '@shared/lib/i18n/i18n.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { useStore } from '@store/core/useStore.js'
import MedicationPushSetup from './MedicationPushSetup.jsx'
import MedicationSearchCard from './MedicationSearchCard.jsx'
import MedicationOfflinePackCard from './MedicationOfflinePackCard.jsx'
import MedicationRoutineList from './MedicationRoutineList.jsx'
import MedicationDoseFields from './MedicationDoseFields.jsx'
import MedicationReminderFields from './MedicationReminderFields.jsx'
import MedicationMessageAlert from './MedicationMessageAlert.jsx'
import { hasName, validReminderTime } from './medication-section-helpers.js'
import { useMedicationRoutine } from './useMedicationRoutine.js'

function MedicationCards({ account, isFa, preferences, jump, isGhost, weekStart, initialKind }) {
  const m = useMedicationRoutine({ account, isFa, jump, isGhost, weekStart, initialKind })

  const searchField = (
    <MedicationSearchCard isFa={isFa} kind={m.form.kind} value={m.form.name} search={m.suggestions} inputRef={m.nameInput} disabled={m.busy}
      onChange={name => {
        m.setForm(current => ({ ...current, name }))
        m.setSuggestions(true)
        m.setMessage(null)
      }}
      onSelect={m.editable ? name => {
        m.setForm(current => ({ ...current, name }))
        m.setSuggestions(false)
        m.setMessage(null)
        m.saveButton.current?.focus({ preventScroll: true })
      } : undefined} />
  )

  return (
    <section ref={m.top} className="card mb-4 scroll-mt-4 overflow-hidden rounded-2xl !p-0 before:hidden"
      aria-labelledby="medication-routine-title">
      <header className="flex items-center gap-2.5 bg-gradient-to-b from-blue-500/10 to-transparent px-3.5 pb-3 pt-3.5 sm:px-4">
        <CardIcon name="pill" tone="blue" size="md" aria-hidden="true" />
        <div className="min-w-0">
          <h2 id="medication-routine-title" className="m-0 text-[18px] font-extrabold leading-tight">
            {m.editable ? t('Medication and supplement routine') : t('Find a medication')}
          </h2>
        </div>
      </header>

      <div className="px-3.5 pb-3.5 sm:px-4">
        {m.editable ? <>
          <MedicationOfflinePackCard isFa={isFa} />
          <form onSubmit={m.save} className="space-y-2.5">
            <fieldset disabled={m.busy} className="m-0 min-w-0 space-y-2.5 border-0 p-0">
              <fieldset className="m-0 grid grid-cols-2 gap-2 border-0 p-0">
                <legend className="mb-1.5 text-xs font-bold">{t('Item type')}</legend>
                {[['medication', t('Medication'), 'pill'], ['supplement', t('Vitamin or supplement'), 'bolt']].map(([kind, label, iconName]) => (
                  <label key={kind} className="flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border border-[var(--sep)] px-2.5 text-xs font-bold has-checked:border-blue-500/40 has-checked:bg-blue-500/10">
                    <input type="radio" name="routine-kind" checked={m.form.kind === kind} className="accent-blue-600"
                      onChange={() => { m.setForm(current => ({ ...current, kind })); m.setMessage(null) }} />
                    <IllustratedIcon name={iconName} size={20} className="shrink-0" />
                    <span className="min-w-0 truncate">{label}</span>
                  </label>
                ))}
              </fieldset>
              {searchField}
              <MedicationDoseFields
                showDose={m.showDose}
                setShowDose={m.setShowDose}
                form={m.form}
                setForm={m.setForm}
                isFa={isFa}
                tr={m.tr}
                doseSummary={m.doseSummary}
                doseNutrientSummary={m.doseNutrientSummary}
                doseUnit={m.doseUnit}
                validDose={m.validDose}
                selectDoseUnit={m.selectDoseUnit}
                stepDoseAmount={m.stepDoseAmount}
                showNutrientFields={m.showNutrientFields}
                detectedNutrients={m.detectedNutrients}
                formInventoryUnit={m.formInventoryUnit}
                resolvedFormNutrients={m.resolvedFormNutrients}
                validInventory={m.validInventory}
                formInventoryPreview={m.formInventoryPreview}
              />

              <MedicationReminderFields
                showReminder={m.showReminder}
                setShowReminder={m.setShowReminder}
                form={m.form}
                setForm={m.setForm}
                isFa={isFa}
                tr={m.tr}
                lang={m.lang}
                dayOrder={m.dayOrder}
                days={m.days}
                everyDay={m.everyDay}
                formTimes={m.formTimes}
                timeLabel={m.timeLabel}
                dayText={m.dayText}
                openReminderTime={m.openReminderTime}
                addIntervalPreset={m.addIntervalPreset}
                removeFormTime={m.removeFormTime}
                toggleDay={m.toggleDay}
                canManage={m.canManage}
                canUseLocally={m.canUseLocally}
                account={account}
                preferences={preferences}
              />

              <div className="flex gap-2">
                <button ref={m.saveButton} type="submit" className="min-h-11 flex-1 rounded-xl bg-blue-600 px-3 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
                  disabled={!hasName(m.form.name) || !validReminderTime(m.form.time) || !m.validDose || !m.validInventory}>
                  {m.busy ? t('Saving…') : m.form.id ? t('Save changes') : t('Add to routine')}
                </button>
                {m.form.id && <button type="button" className="btn min-h-11" onClick={() => { m.resetForm(); m.setMessage(null) }}>
                  {t('Cancel')}
                </button>}
              </div>
            </fieldset>
            <MedicationMessageAlert message={m.message} formName={m.form.name} severityLabels={m.severityLabels} />
          </form>

          <div className="mt-4 border-t border-[var(--sep)] pt-3">
            <h3 className="m-0 mb-2 text-xs font-bold">{t('Medications and supplements in your routine')}</h3>
            {m.loadError && <div className="flex flex-wrap items-center justify-between gap-1 rounded-xl bg-[var(--surface-2)] px-2.5 py-1">
              <p role="status" className="m-0 text-xs leading-relaxed text-[var(--label-2)]">{m.errors[m.loadError]}</p>
              <button type="button" disabled={m.busy} className="min-h-11 px-1 text-xs font-bold text-blue-700 dark:text-blue-300" onClick={m.reload}>
                {t('Retry')}
              </button>
            </div>}
            {!m.loadError && !m.shownItems && <p role="status" className="m-0 text-xs text-[var(--label-2)]">{t('Loading your routine…')}</p>}
            {m.shownItems?.length === 0 && <p className="m-0 rounded-xl border border-dashed border-[var(--sep)] px-3 py-3 text-xs text-[var(--label-2)]">
              {t('Your routine is empty. Add your first medication or supplement above.')}
            </p>}
            {m.canManage && m.interactionAlerts.length > 0 && (
              <div role="status" className="mb-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-2.5 py-2 text-xs leading-relaxed">
                <p className="m-0 font-bold">{t('Interaction in the saved routine')}</p>
                <ul className="m-0 mt-1 list-disc ps-4">
                  {m.interactionAlerts.map(({ name, withMedication, medication, interactingDrug, severity }) => (
                    <li key={JSON.stringify([name, withMedication, medication, interactingDrug])}>
                      <bdi>{name}</bdi>
                      {name !== withMedication && <> · <bdi>{withMedication}</bdi></>}
                      {' · '}{m.severityLabels[severity] || severity}
                    </li>
                  ))}
                </ul>
                <p className="m-0 mt-1">{t('Ask a clinician or pharmacist to review it.')}</p>
              </div>
            )}
            {m.shownItems?.length > 0 && (
              <MedicationRoutineList
                shownItems={m.shownItems}
                form={m.form}
                isFa={isFa}
                busy={m.busy}
                canManage={m.canManage}
                timeLabel={m.timeLabel}
                dayText={m.dayText}
                refillRow={m.refillRow}
                edit={m.edit}
                remove={m.remove}
              />
            )}
            {m.canManage && m.shownItems?.some(row => row.active && row.push) && !m.form.push && <div className="mt-2">
              <MedicationPushSetup account={account} preferences={preferences} isFa={isFa} />
            </div>}
          </div>
        </> : <>
          {searchField}
          <p className="m-0 mt-3 rounded-xl bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--label-2)]">
            {t('Return to your own account to view and log medications.')}
          </p>
        </>}
      </div>
    </section>
  )
}

export default function MedicationSection({ isFa, jump, initialKind = 'medication' }) {
  const account = useStore(state => state.user?.id)
  const isGhost = useStore(state => state.isGhost)
  const weekStart = useStore(state => state.S?.weekStart)
  const preferences = useStore(state => state.S?.androidPush)
  return <MedicationCards key={account + ':' + isGhost + ':' + initialKind} account={account} isGhost={isGhost} isFa={isFa} preferences={preferences} weekStart={weekStart} jump={jump} initialKind={initialKind} />
}
