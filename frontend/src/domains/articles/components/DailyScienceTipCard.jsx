import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { fetchSportsScienceKB, pickDailyScienceTip } from '../lib/sports-science-client.js'
import ScienceNoteCard from './ScienceNoteCard.jsx'

export default function DailyScienceTipCard({
  entryId = null,
  category = null,
  dateIso = '',
  label = 'نکتهٔ علمی مرتبط',
  compact = true,
  className = '',
}) {
  const nav = useNavigate()
  const [entry, setEntry] = useState(null)

  useEffect(() => {
    let active = true
    const req = entryId
      ? fetchSportsScienceKB({ id: entryId })
      : fetchSportsScienceKB({ category, limit: 14 })
    req.then(items => {
      if (!active) return
      setEntry(entryId ? (items[0] || null) : pickDailyScienceTip(items, dateIso))
    })
    return () => { active = false }
  }, [entryId, category, dateIso])

  if (!entry) return null

  return (
    <div className={className} dir="rtl">
      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[var(--label-3)]">
        <span>{label}</span>
      </div>
      <ScienceNoteCard
        entry={entry}
        compact={compact}
        onAskAssistant={item => nav('/assistant', { state: { prefill: `درباره «${item.titleFa}» برای شرایط من بیشتر توضیح بده.` } })}
      />
    </div>
  )
}
