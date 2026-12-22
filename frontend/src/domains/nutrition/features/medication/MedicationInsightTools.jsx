import { useId, useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { useUI } from '@store/ui/useUI.js'
import { PRN_PRESETS, getPrn24hCount, loadPrnEntries, logPrnIntake, removePrnEntry } from '../../lib/medication/prn-log.js'

function InsightDisclosure({ icon, title, badge, topPadding = 'pt-2', children }) {
  const [expanded, setExpanded] = useState(false)
  const panelId = useId()

  return (
    <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]">
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={() => setExpanded(value => !value)}
        className={`flex min-h-12 w-full cursor-pointer items-center gap-2.5 rounded-2xl px-3 pb-2 ${topPadding} text-start text-xs font-bold text-[var(--label)] hover:bg-sky-500/5`}
      >
        <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-sky-500/10 text-sky-700 dark:text-sky-300">
          <Icon name={icon} size={16} />
        </span>
        <span className="min-w-0 flex-1 leading-relaxed">{title}</span>
        {badge && (
          <span className="shrink-0 rounded-full bg-[var(--surface)] px-2 py-1 text-[11px] text-[var(--label-2)]">
            {badge}
          </span>
        )}
        <Icon name="chevronDown" size={16} className={expanded ? 'shrink-0 rotate-180' : 'shrink-0'} />
      </button>
      <div id={panelId} hidden={!expanded}>
        {expanded && <div className="mx-3 border-t border-[var(--sep)] pb-3 pt-2">{children}</div>}
      </div>
    </div>
  )
}

function AsNeededLog() {
  const toast = useUI(s => s.toast)
  const [entries, setEntries] = useState(() => loadPrnEntries())
  const [warning, setWarning] = useState('')
  const recentEntries = entries.slice(0, 3)

  const handleLog = preset => {
    const result = logPrnIntake(preset)
    setEntries(result.entries)
    if (result.overLimit) {
      setWarning(`هشدار سقف مجاز ۲۴ ساعته: مصرف «${preset.nameFa}» از سقف روزانه (${toPersianDigits(preset.maxPer24h)} عدد) فراتر رفت!`)
    } else if (result.atLimit) {
      setWarning(`به سقف مجاز ۲۴ ساعته «${preset.nameFa}» (${toPersianDigits(preset.maxPer24h)} عدد) رسیدید.`)
    } else {
      setWarning('')
      toast(`مصرف «${preset.nameFa}» ثبت شد`)
    }
  }

  return (
    <InsightDisclosure icon="pill" title="ثبت سریع داروی در صورت نیاز" topPadding="pt-3">
      <div className="grid grid-cols-2 gap-2">
        {PRN_PRESETS.map(preset => {
          const used = getPrn24hCount(entries, preset.id)
          const atCap = used >= preset.maxPer24h
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => handleLog(preset)}
              className={`min-w-0 cursor-pointer rounded-xl border p-2.5 text-start transition-colors ${
                atCap
                  ? 'border-rose-500/35 bg-rose-500/10 text-rose-800 dark:text-rose-200'
                  : 'border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] hover:border-sky-500/40'
              }`}
            >
              <span className="block text-xs font-bold leading-relaxed">{preset.nameFa}</span>
              <span className="mt-1 block text-[11px] tabular-nums text-[var(--label-2)]">
                ۲۴ ساعت: {toPersianDigits(used)} از {toPersianDigits(preset.maxPer24h)}
              </span>
            </button>
          )
        })}
      </div>
      {warning && (
        <div role="alert" className="mt-2 rounded-xl border border-rose-500/35 bg-rose-500/10 p-2.5 text-xs font-bold leading-relaxed text-rose-800 dark:text-rose-200">
          {warning}
        </div>
      )}
      {recentEntries.length > 0 && (
        <ul className="m-0 mt-2 list-none divide-y divide-[var(--sep)] p-0">
          {recentEntries.map(entry => (
            <li key={entry.id} className="flex items-center justify-between gap-2 px-1 text-xs">
              <span className="font-bold text-[var(--label)]">{entry.nameFa}</span>
              <button
                type="button"
                onClick={() => setEntries(removePrnEntry(entry.id))}
                className="min-h-11 cursor-pointer rounded-lg px-2 font-bold text-rose-700 dark:text-rose-300"
                aria-label={`حذف ${entry.nameFa}`}
              >
                حذف
              </button>
            </li>
          ))}
        </ul>
      )}
    </InsightDisclosure>
  )
}

export default function MedicationInsightTools({ scheduleHints }) {
  return (
    <div className="space-y-2">
      {scheduleHints.length > 0 && (
        <InsightDisclosure
          icon="clock"
          title="چیدمان هوشمند ساعت مصرف"
          badge={`${toPersianDigits(scheduleHints.length)} دارو`}
        >
          <ul className="m-0 list-none divide-y divide-[var(--sep)] p-0">
            {scheduleHints.map(hint => (
              <li key={hint.id} className="flex items-center justify-between gap-2 py-2 text-xs">
                <div className="min-w-0 leading-relaxed">
                  <span className="font-bold text-[var(--label)]">{hint.medication}</span>
                  <span className="block text-[11px] text-[var(--label-2)]">{hint.labelFa}</span>
                </div>
                <bdi dir="ltr" className="shrink-0 rounded-lg bg-sky-500/10 px-2 py-1 font-bold tabular-nums text-sky-800 dark:text-sky-200">
                  {toPersianDigits(hint.suggestedTime)}
                </bdi>
              </li>
            ))}
          </ul>
        </InsightDisclosure>
      )}
      <AsNeededLog />
    </div>
  )
}
