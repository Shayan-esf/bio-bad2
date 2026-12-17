import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import CardHeader from '@shared/ui/CardHeader.jsx'
import WomensIllustratedIcon from './WomensIllustratedIcon.jsx'
import {
  calculateCyclePhase,
  CYCLE_PHASES,
  SYMPTOM_GROUPS
} from '../../lib/womens/womens-model.js'

/**
 * Look up the localized label for a saved symptom answer id,
 * matching Delband `CycleLogCard.labelFor(groupId, id)`.
 */
export function labelForSymptom(groupId, id, isFa = true) {
  const group = SYMPTOM_GROUPS.find((g) => g.id === groupId)
  if (group) {
    const opt = group.options.find((o) => o.id === id)
    if (opt) return isFa ? (opt.labelFa || opt.label || id) : (opt.labelEn || opt.label || id)
  }
  return id
}

function extractChips(log, isFa) {
  if (!log) return []
  const chips = []
  if (log.answers && typeof log.answers === 'object') {
    for (const [groupId, values] of Object.entries(log.answers)) {
      if (!Array.isArray(values)) continue
      for (const id of values) {
        chips.push(labelForSymptom(groupId, id, isFa))
      }
    }
  } else if (Array.isArray(log.symptoms)) {
    for (const id of log.symptoms) {
      chips.push(labelForSymptom('physical', id, isFa))
    }
  }
  return chips
}

function LogTile({ log, isToday, cycleLength, isFa, onEdit, onDelete }) {
  const phaseKey = calculateCyclePhase(log.day || 1, cycleLength)
  const phase = CYCLE_PHASES[phaseKey] || CYCLE_PHASES.period
  const chips = extractChips(log, isFa)

  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => onEdit(log)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onEdit(log)
        }
      }}
      className={`rounded-[18px] p-3 transition-colors cursor-pointer text-start border ${
        isToday
          ? 'bg-[#F7F7F7] dark:bg-slate-800/70 border-transparent'
          : 'bg-white dark:bg-slate-900 border-[#F0F0F0] dark:border-white/10 hover:bg-slate-50/70 dark:hover:bg-slate-800/50'
      }`}
    >
      {/* Header row */}
      <div className="flex items-center gap-[9px]">
        <div className="w-9 h-9 rounded-[12px] bg-white dark:bg-slate-800 border border-black/[0.05] dark:border-white/10 shadow-[0_2px_6px_rgba(15,23,42,0.05)] flex items-center justify-center shrink-0">
          <WomensIllustratedIcon name={phaseKey} size={20} />
        </div>

        <div className="flex-1 min-w-0">
          <span className="text-[11.5px] font-extrabold text-[#0A090A] dark:text-white block truncate">
            {isFa
              ? `${log.date || ''} • روز ${toPersianDigits(log.day || 1)}`
              : `${log.date || ''} • Day ${log.day || 1}`}
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation()
            onDelete(log.id)
          }}
          aria-label={isFa ? 'حذف ثبت' : 'Delete log'}
          className="w-6 h-6 rounded-full flex items-center justify-center text-[#777677] dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 hover:text-[#FF4D6D] transition-colors cursor-pointer shrink-0"
        >
          <Icon name="x" size={14} />
        </button>
      </div>

      {/* Symptom answer chips */}
      {chips.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mt-2.5">
          {chips.map((chip, idx) => (
            <span
              key={`${chip}-${idx}`}
              className="px-2 py-1 rounded-[8px] bg-white dark:bg-slate-900 border border-[#EDEDED] dark:border-white/10 text-[9.5px] font-bold text-[#777677] dark:text-slate-300"
            >
              {chip}
            </span>
          ))}
        </div>
      )}

      {/* Optional personal note */}
      {Boolean(log.note || log.notes) && (
        <p className="text-[10.5px] leading-[1.7] text-[#777677] dark:text-slate-400 m-0 mt-2">
          {log.note || log.notes}
        </p>
      )}
    </div>
  )
}

/**
 * CycleLogCard («خوداظهاری»)
 * 1:1 port of Delband `CycleLogCard`, `_LogPrompt`, and `_LogTile` from `cycle_log_card.dart`.
 */
export default function CycleLogCard({
  logs = [],
  day = 14,
  cycleLength = 28,
  onOpenLogFlow = () => {},
  onDeleteLog = () => {}
}) {
  const isFa = baseLang(getLang()) === 'fa'
  const todayLog = logs.find((log) => log.day === day) || null
  const pastLogs = logs.filter((log) => log.day !== day)

  return (
    <div className="rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start mb-4">
      {/* Header */}
      <CardHeader
        title={isFa ? 'خوداظهاری' : 'Self-Report'}
        iconNode={<WomensIllustratedIcon name="note" size={23} />}
        tone="pink"
        showOpen={false}
        className="mb-3!"
        actions={
          <span className="text-[10px] font-medium text-[#777677] dark:text-slate-400">
            {isFa ? `${toPersianDigits(logs.length)} ثبت` : `${logs.length} logs`}
          </span>
        }
      />

      {/* Today: Pink CTA prompt if unlogged, else today's tile */}
      {!todayLog ? (
        <div className="p-3.5 rounded-[18px] bg-[#FFE4E8]/50 dark:bg-rose-950/25">
          <div className="text-[12px] font-extrabold text-[#0A090A] dark:text-white mb-1">
            {isFa ? 'امروز چیزی ثبت نکرده‌ای' : 'Nothing logged today'}
          </div>
          <p className="text-[10.5px] leading-[1.8] text-[#777677] dark:text-slate-300 m-0 mb-3">
            {isFa
              ? 'درد، خلق و ترشحات چیزهایی هستند که پایشگر اندازه نمی‌گیرد؛ ثبتشان تحلیل را کامل می‌کند.'
              : 'Pain, mood, and discharge cannot be measured by wearables; logging them completes the picture.'}
          </p>
          <button
            type="button"
            onClick={() => onOpenLogFlow(null)}
            className="w-full h-[44px] rounded-[14px] bg-[#FF4D6D] hover:bg-[#f23f60] text-white text-[12.5px] font-extrabold flex items-center justify-center gap-1.5 transition-all cursor-pointer active:scale-[0.99] shadow-xs"
          >
            <Icon name="plus" size={17} />
            <span>{isFa ? 'ثبت علائم امروز' : "Log Today's Symptoms"}</span>
          </button>
        </div>
      ) : (
        <LogTile
          log={todayLog}
          isToday
          cycleLength={cycleLength}
          isFa={isFa}
          onEdit={onOpenLogFlow}
          onDelete={onDeleteLog}
        />
      )}

      {/* Past logs */}
      {pastLogs.length > 0 && (
        <div className="mt-3.5">
          <div className="text-[11px] font-extrabold text-[#777677] dark:text-slate-400 mb-2">
            {isFa ? 'ثبت‌های پیشین' : 'Previous Logs'}
          </div>
          <div className="space-y-2">
            {pastLogs.map((log) => (
              <LogTile
                key={log.id}
                log={log}
                isToday={false}
                cycleLength={cycleLength}
                isFa={isFa}
                onEdit={onOpenLogFlow}
                onDelete={onDeleteLog}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
