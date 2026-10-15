import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { t, baseLang, getLang } from '../../../../lib/i18n/i18n.js'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import { useStore } from '../../../../store/core/useStore.js'
import Icon from '../../../../components/ui/Icon.jsx'
import CardIcon from '../../../../components/ui/CardIcon.jsx'
import {
  dayNoteOf,
  withDayNote,
  ENERGY_LEVELS,
} from '../../../../lib/workout/day-notes.js'

export default function DailyNoteCard({ S, todayISO: iso }) {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const update = useStore(s => s.update)

  const note = dayNoteOf(S, iso)
  const [energy, setEnergy] = useState(note?.energy || null)

  useEffect(() => {
    setEnergy(note?.energy || null)
  }, [note?.energy])

  const handleSelectEnergy = val => {
    const nextVal = energy === val ? null : val
    setEnergy(nextVal)
    const current = note || {}
    const nextData = {
      ...current,
      energy: nextVal,
    }
    const hasAny =
      nextData.energy ||
      nextData.quality ||
      (nextData.soreness && nextData.soreness.length > 0) ||
      (nextData.contextTags && nextData.contextTags.length > 0) ||
      (nextData.text && nextData.text.trim())

    update(s => {
      s.dayNotes = withDayNote(s.dayNotes, iso, hasAny ? nextData : null)
    })
  }

  const selectedEnergyObj = energy ? ENERGY_LEVELS.find(e => e.val === energy) : null

  return (
    <section
      data-tone="purple"
      className="card purple mb-4 p-4 rounded-2xl bg-[var(--surface)] border border-purple-500/20 dark:border-purple-400/20 shadow-xs relative overflow-hidden backdrop-blur-xs transition-all flex flex-col gap-3.5"
    >
      {/* 1. Header with direct link to full page and reversed detail icon */}
      <div className="card-header m-0 flex items-center justify-between gap-2.5">
        <div
          onClick={() => nav('/daily-note')}
          className="card-title-wrap flex items-center gap-2.5 min-w-0 cursor-pointer group"
          title={isFa ? 'مشاهده صفحه اختصاصی یادداشت و تاریخچه' : t('View details')}
        >
          <CardIcon name="note" tone="purple" size="md" className="group-hover:scale-105 transition-transform" />
          <div className="card-title-text min-w-0">
            <b className="group-hover:text-purple-600 dark:group-hover:text-purple-400 transition-colors">
              {isFa ? 'یادداشت و حس‌وحال روز' : t('Daily Mood & Notes')}
            </b>
            <span>
              {selectedEnergyObj
                ? (isFa ? `امتیاز انرژی امروز: ${selectedEnergyObj.label}` : selectedEnergyObj.enLabel)
                : (isFa ? 'ثبت امتیاز انرژی بدنی و وضعیت روز' : t('Rate daily energy and readiness'))}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => nav('/daily-note')}
          className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
          title={isFa ? 'مشاهده صفحه اختصاصی یادداشت و تاریخچه' : t('View full page')}
          aria-label={t('View details')}
        >
          <Icon name="chevronRight" style={{ fontSize: 13 }} />
        </button>
      </div>

      {/* 2. Direct 1-5 Score Picker */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold text-[var(--label-2)]">
            {isFa ? 'امتیاز انرژی و نشاط بدنی امروز' : t('Energy Score')}
          </span>
          {selectedEnergyObj && (
            <span className="text-[11px] font-black text-purple-600 dark:text-purple-400">
              {isFa ? selectedEnergyObj.label : selectedEnergyObj.enLabel}
            </span>
          )}
        </div>

        <div className="grid grid-cols-5 gap-1.5">
          {ENERGY_LEVELS.map(item => {
            const isSelected = energy === item.val
            return (
              <button
                key={item.val}
                type="button"
                onClick={() => handleSelectEnergy(item.val)}
                className={`py-2.5 px-1 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer active:scale-95 select-none ${
                  isSelected
                    ? 'bg-purple-600 text-white border-purple-600 shadow-xs shadow-purple-600/30'
                    : 'bg-[var(--surface-2)]/70 hover:bg-[var(--surface-3)] text-[var(--label)] border-black/5 dark:border-white/5'
                }`}
                title={isFa ? item.label : item.enLabel}
              >
                <Icon
                  name={item.icon}
                  style={{ fontSize: 13 }}
                  className={isSelected ? 'text-white' : 'text-[var(--label-3)]'}
                />
                <span className={`text-[12px] font-black tabular-nums leading-none ${isSelected ? 'text-white' : 'text-[var(--label)]'}`}>
                  {isFa ? toPersianDigits(item.val) : item.val}
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
