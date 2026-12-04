import { useState } from 'react'
import { FASTING_PROTOCOLS } from '@domains/nutrition/lib/fasting/fasting.js'
import PersianDateField from '@shared/ui/pickers/PersianDateField.jsx'

export default function FastingLogForm({ isFa, protocolId, onSave }) {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [protocol, setProtocol] = useState(protocolId)
  const [error, setError] = useState(null)
  const fieldClass = 'min-h-11 rounded-lg bg-blue-500/10 px-2 text-xs'

  function submit(event) {
    event.preventDefault()
    const result = onSave({ startMs: new Date(start).getTime(), endMs: new Date(end).getTime(), protocol })
    setError(result)
    if (!result) {
      setStart('')
      setEnd('')
      event.currentTarget.closest('details').open = false
    }
  }

  return (
    <details className="mt-3 rounded-xl bg-blue-500/5 px-3">
      <summary className="cursor-pointer py-3 text-xs font-bold text-blue-700 dark:text-blue-300">
        {isFa ? 'ثبت ناشتایی گذشته' : 'Log a past fast'}
      </summary>
      <form className="grid gap-3 pb-3" onSubmit={submit} onChange={() => setError(null)}>
        {[
          [isFa ? 'تاریخ و ساعت شروع' : 'Start date and time', start, setStart],
          [isFa ? 'تاریخ و ساعت پایان' : 'End date and time', end, setEnd],
        ].map(([label, value, setValue]) => (
          <fieldset key={label} className="m-0 min-w-0 border-0 p-0">
            <legend className="mb-1 text-xs font-bold">{label}</legend>
            <PersianDateField withTime required value={value} aria-label={label} className={fieldClass}
              onChange={event => { setValue(event.target.value); setError(null) }} />
          </fieldset>
        ))}
        <label className="grid gap-1 text-xs font-bold">
          {isFa ? 'پروتکل همان جلسه' : 'Protocol for this fast'}
          <select value={protocol} onChange={event => setProtocol(event.target.value)} className="min-h-11 rounded-lg bg-[var(--surface-1)] px-2">
            {FASTING_PROTOCOLS.map(item => <option key={item.id} value={item.id}>{isFa ? item.labelFa : item.id.replace('_', ':')}</option>)}
          </select>
        </label>
        {error && <p role="alert" className="m-0 text-xs text-rose-700 dark:text-rose-300">
          {error === 'outside'
            ? (isFa ? 'این جلسه از قدیمی‌ترین سابقهٔ قابل نگهداری عقب‌تر است.' : 'This fast is older than the retained history.')
            : error === 'overlap'
            ? (isFa ? 'این بازه با یک ناشتایی ثبت‌شده یا تایمر فعال هم‌پوشانی دارد.' : 'This overlaps a logged or active fast.')
            : (isFa ? 'زمان پایان باید بعد از شروع و حداکثر تا همین لحظه باشد.' : 'End time must be after the start and at or before now.')}
        </p>}
        <button type="submit" className="min-h-11 rounded-lg bg-blue-700 text-xs font-black text-white">{isFa ? 'ثبت در سابقه' : 'Save to history'}</button>
      </form>
    </details>
  )
}
