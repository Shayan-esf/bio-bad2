import { useMemo } from 'react'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'

const isoOf = date => {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

export default function DailyNoteInsightsSection({ selectedIso, historyEntries = [] }) {
  const isFa = baseLang(getLang()) === 'fa'
  const days = useMemo(() => {
    const notes = new Map(historyEntries.map(entry => [entry.iso, entry.note]))
    const end = new Date(`${selectedIso}T12:00:00`)
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(end)
      date.setDate(end.getDate() - (6 - index))
      const iso = isoOf(date)
      return { iso, dayNum: date.getDate(), note: notes.get(iso) || null }
    })
  }, [selectedIso, historyEntries])

  const loggedDays = days.filter(day => day.note)
  const energyDays = loggedDays.filter(day => Number.isFinite(day.note.energy))
  const averageEnergy = energyDays.length
    ? energyDays.reduce((sum, day) => sum + day.note.energy, 0) / energyDays.length
    : null
  const sorenessDays = loggedDays.filter(day => day.note.soreness?.some(area => area !== 'none')).length
  const number = value => isFa ? toPersianDigits(value) : value

  return (
    <section className="card blue mb-4 p-4 rounded-2xl flex flex-col gap-3" dir={isFa ? 'rtl' : 'ltr'}>
      <header className="flex items-center gap-2.5">
        <CardIcon name="chart" tone="blue" size="md" />
        <div className="min-w-0">
          <h2 className="m-0 text-sm font-black text-[var(--label)]">
            {isFa ? '\u0646\u06af\u0627\u0647 \u0647\u0641\u062a\u06af\u06cc' : t('7-day check-in')}
          </h2>
          <p className="m-0 mt-0.5 text-xs text-[var(--label-2)]">
            {isFa ? '\u0631\u0648\u0646\u062f \u0627\u0646\u0631\u0698\u06cc \u0648 \u0628\u0627\u0632\u06cc\u0627\u0628\u06cc \u062f\u0631 \u0647\u0641\u062a \u0631\u0648\u0632 \u06af\u0630\u0634\u062a\u0647' : t('Energy and recovery across the previous seven days')}
          </p>
        </div>
      </header>

      <div className="grid grid-cols-3 gap-2">
        <div className="rounded-xl bg-blue-500/[0.07] p-2.5 text-center">
          <div className="text-lg font-black text-blue-700 dark:text-blue-300">{number(loggedDays.length)}<span className="text-xs font-bold">/{number(7)}</span></div>
          <div className="text-[10px] font-semibold text-[var(--label-2)]">{isFa ? '\u0631\u0648\u0632 \u062b\u0628\u062a' : t('Logged days')}</div>
        </div>
        <div className="rounded-xl bg-blue-500/[0.07] p-2.5 text-center">
          <div className="text-lg font-black text-blue-700 dark:text-blue-300">{averageEnergy == null ? '—' : number(averageEnergy.toFixed(1))}<span className="text-xs font-bold">/{number(5)}</span></div>
          <div className="text-[10px] font-semibold text-[var(--label-2)]">{isFa ? '\u0645\u06cc\u0627\u0646\u06af\u06cc\u0646 \u0627\u0646\u0631\u0698\u06cc' : t('Average energy')}</div>
        </div>
        <div className="rounded-xl bg-blue-500/[0.07] p-2.5 text-center">
          <div className="text-lg font-black text-blue-700 dark:text-blue-300">{number(sorenessDays)}</div>
          <div className="text-[10px] font-semibold text-[var(--label-2)]">{isFa ? '\u0631\u0648\u0632 \u062f\u0631\u062f \u0639\u0636\u0644\u0627\u0646\u06cc' : t('Sore days')}</div>
        </div>
      </div>

      <div className="flex items-end justify-between gap-2" role="img" aria-label={isFa ? '\u0646\u0645\u0648\u062f\u0627\u0631 \u0627\u0646\u0631\u0698\u06cc \u0647\u0641\u062a \u0631\u0648\u0632 \u0627\u062e\u06cc\u0631' : t('Energy scores for the previous seven days')}>
        {days.map((day, index) => {
          const value = day.note?.energy || 0
          const height = value ? `${Math.max(14, value * 20)}%` : '6px'
          return (
            <div key={day.iso} className="flex min-w-0 flex-1 flex-col items-center gap-1" title={`${day.iso}: ${value || t('No entry')}`}>
              <div className="flex h-12 w-full items-end justify-center rounded-lg bg-blue-500/[0.05]">
                <span className={`w-2/3 rounded-t-md ${value ? 'bg-blue-500' : 'bg-blue-500/15'}`} style={{ height }} />
              </div>
              <span className="text-[9px] font-semibold text-[var(--label-3)]">{number(day.dayNum)}</span>
            </div>
          )
        })}
      </div>
      {!loggedDays.length && (
        <p className="m-0 flex items-center gap-1.5 text-[11px] text-[var(--label-2)]">
          <Icon name="info" style={{ fontSize: 12 }} />
          {isFa ? '\u0628\u0627 \u062b\u0628\u062a \u0686\u0646\u062f \u0631\u0648\u0632\u060c \u0631\u0648\u0646\u062f \u0627\u0646\u0631\u0698\u06cc \u0648 \u0631\u06cc\u06a9\u0627\u0648\u0631\u06cc \u0627\u06cc\u0646\u062c\u0627 \u0646\u0645\u0627\u06cc\u0634 \u062f\u0627\u062f\u0647 \u0645\u06cc\u200c\u0634\u0648\u062f.' : t('Log a few days to see your energy and recovery trend.')}
        </p>
      )}
    </section>
  )
}
