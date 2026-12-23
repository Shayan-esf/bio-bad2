import IllustratedIcon from '@shared/ui/IllustratedIcon.jsx'
import { t } from '@shared/lib/i18n/i18n.js'

export default function MedicationMessageAlert({ message, formName, severityLabels }) {
  if (!message) return null
  return (
    <div
      role={message.error ? 'alert' : 'status'}
      className={
        'mt-2 rounded-xl px-3 py-2.5 text-xs leading-relaxed ring-1 ' +
        (message.error ? 'ring-rose-500/15 ' : 'ring-blue-500/15 ') +
        (message.type === 'interaction' ? 'pt-3 ' : '') +
        (message.error ? 'bg-rose-500/10 text-rose-800 dark:text-rose-300' : 'bg-blue-500/10 text-blue-800 dark:text-blue-300')
      }
    >
      <p className={message.error ? 'm-0 flex items-center gap-1.5 font-bold' : 'm-0 flex items-center gap-1.5 font-semibold'}>
        <IllustratedIcon name={message.error ? 'warning' : 'checkCircle'} size={18} className="shrink-0" />
        {message.text}
      </p>
      {message.interactions?.length > 0 && (
        <ul className="m-0 mt-1 list-disc ps-4">
          {message.interactions.map(({ medication, interactingDrug, withMedication, severity }) => (
            <li key={JSON.stringify([medication, interactingDrug, withMedication, severity])}>
              <bdi>{formName}</bdi>
              {withMedication !== formName.trim() && <> · <bdi>{withMedication}</bdi></>}
              {' · '}{severityLabels[severity] || severity}
              <span className="block"><bdi>{medication}</bdi> / <bdi>{interactingDrug}</bdi></span>
            </li>
          ))}
        </ul>
      )}
      {message.allergyConflicts?.length > 0 && (
        <ul className="m-0 mt-1 list-disc ps-4">
          {message.allergyConflicts.map((c, idx) => (
            <li key={`${c.allergyId}_${idx}`}>{c.reasonFa}</li>
          ))}
        </ul>
      )}
      {message.type === 'interaction' && (
        <p className="m-0 mt-2 leading-relaxed">
          {t("The routine change wasn’t saved. Ask your clinician or pharmacist to review this combination.")}
        </p>
      )}
      {message.coverage === 'partial' && <p className="m-0 mt-1">{t("The dataset does not fully cover this routine.")}</p>}
      {message.coverage === 'unavailable' && <p className="m-0 mt-1">{t("No interaction dataset is installed on this server.")}</p>}
    </div>
  )
}
