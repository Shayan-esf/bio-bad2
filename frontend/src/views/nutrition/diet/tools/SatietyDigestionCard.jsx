import { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import {
  SATIETY_CONTEXTS,
  createSatietyLog,
  computeSatietySummary,
} from '@domains/nutrition/lib/diet/diet-tools-model.js'

const METRICS = [
  {
    key: 'hunger',
    labelFa: 'سطح گرسنگی',
    labelEn: 'Hunger',
    lowFa: 'کاملاً سیر',
    highFa: 'بسیار گرسنه',
    lowEn: 'Full',
    highEn: 'Starving',
  },
  {
    key: 'energy',
    labelFa: 'سطح انرژی',
    labelEn: 'Energy',
    lowFa: 'بی‌حال',
    highFa: 'پرانرژی',
    lowEn: 'Low',
    highEn: 'High',
  },
  {
    key: 'digestion',
    labelFa: 'راحتی هضم (بدون نفخ)',
    labelEn: 'Digestion comfort',
    lowFa: 'نفخ / سنگینی',
    highFa: 'هضم عالی',
    lowEn: 'Bloated',
    highEn: 'Great',
  },
]

const STATUS_BADGE = {
  great: { fa: 'رژیم پایدار', en: 'Sustainable', cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' },
  watch: { fa: 'نیاز به پایش', en: 'Watch closely', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  adjust: { fa: 'نیاز به تعدیل', en: 'Needs tuning', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
  empty: { fa: 'ثبت سریع ۱ تا ۵', en: 'Quick 1–5 log', cls: 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-300' },
}

export default function SatietyDigestionCard({
  logs = [],
  isFa = true,
  onAddLog = () => {},
  onDeleteLog = () => {},
}) {
  const [expanded, setExpanded] = useState(false)
  const [scores, setScores] = useState({ hunger: 3, energy: 4, digestion: 4 })
  const [context, setContext] = useState('overall')
  const [note, setNote] = useState('')

  const summary = useMemo(() => computeSatietySummary(logs, 7), [logs])
  const badge = STATUS_BADGE[summary.status] || STATUS_BADGE.empty
  const fmt = n => (isFa ? toPersianDigits(n) : String(n))

  const handleSave = e => {
    e.preventDefault()
    const entry = createSatietyLog({
      date: todayISO(),
      hunger: scores.hunger,
      energy: scores.energy,
      digestion: scores.digestion,
      context,
      note,
    })
    onAddLog(entry)
    setNote('')
  }

  return (
    <div
      className="card emerald rounded-3xl border border-emerald-500/15 bg-[var(--surface-1)] p-4 text-start shadow-sm transition-all"
      data-tone="emerald"
    >
      {/* Header */}
      <button
        type="button"
        onClick={() => setExpanded(v => !v)}
        aria-expanded={expanded}
        className="w-full cursor-pointer text-start"
      >
        <div className="flex w-full items-center justify-between gap-3">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/12 text-emerald-600 ring-1 ring-emerald-500/20 dark:text-emerald-400">
              <Icon name="heart" size={20} />
            </span>
            <div className="flex min-w-0 flex-col items-start gap-1">
              <strong className="text-sm font-black leading-snug text-[var(--label)]">
                {isFa ? 'ثبت گرسنگی، سیری و هضم' : 'Satiety & digestion log'}
              </strong>
              <span className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-extrabold ${badge.cls}`}>
                {isFa ? badge.fa : badge.en}
              </span>
            </div>
          </div>
          <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
            <Icon name={expanded ? 'chevronUp' : 'chevronDown'} size={16} />
          </span>
        </div>
        <p className="mb-0 mt-2.5 text-xs leading-6 text-[var(--label-2)]">
          {isFa
            ? 'ارزیابی سریع گرسنگی، انرژی و نفخ برای سنجش پایداری رژیم'
            : 'Quick 1–5 hunger, energy, and digestion check-in'}
        </p>
      </button>

      {expanded && (
        <div className="mt-4 space-y-3.5 border-t border-emerald-500/12 pt-3.5">
          {/* 7-Day Sustainability Summary */}
          <div className="rounded-2xl bg-emerald-500/[0.06] p-3">
            {summary.count > 0 && (
              <div className="mb-2 grid grid-cols-3 gap-1.5 text-center">
                <div className="rounded-xl bg-[var(--surface-1)] py-1.5">
                  <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'میانگین گرسنگی' : 'Avg hunger'}</div>
                  <div className="text-xs font-black tabular-nums text-[var(--label)]">{fmt(summary.avgHunger)} / {fmt(5)}</div>
                </div>
                <div className="rounded-xl bg-[var(--surface-1)] py-1.5">
                  <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'میانگین انرژی' : 'Avg energy'}</div>
                  <div className="text-xs font-black tabular-nums text-[var(--label)]">{fmt(summary.avgEnergy)} / {fmt(5)}</div>
                </div>
                <div className="rounded-xl bg-[var(--surface-1)] py-1.5">
                  <div className="text-[10px] font-bold text-[var(--label-2)]">{isFa ? 'میانگین هضم' : 'Avg digestion'}</div>
                  <div className="text-xs font-black tabular-nums text-[var(--label)]">{fmt(summary.avgDigestion)} / {fmt(5)}</div>
                </div>
              </div>
            )}
            <p className="m-0 text-[11.5px] font-bold leading-relaxed text-[var(--label-2)]">
              {isFa ? summary.insightFa : summary.insightEn}
            </p>
          </div>

          {/* Quick 1-5 Log Form */}
          <form onSubmit={handleSave} className="space-y-3">
            {/* Time Context */}
            <div className="flex flex-wrap gap-1.5">
              {SATIETY_CONTEXTS.map(c => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setContext(c.id)}
                  className={`cursor-pointer rounded-xl border px-2.5 py-1 text-[11px] font-bold transition-colors ${
                    context === c.id
                      ? 'border-emerald-500 bg-emerald-500/12 text-emerald-800 dark:text-emerald-200'
                      : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)]'
                  }`}
                >
                  {isFa ? c.labelFa : c.labelEn}
                </button>
              ))}
            </div>

            {/* 1-5 Scales */}
            {METRICS.map(m => (
              <div key={m.key} className="space-y-1.5">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-extrabold text-[var(--label)]">
                    {isFa ? m.labelFa : m.labelEn}
                  </span>
                  <span className="text-[10.5px] font-bold text-[var(--label-2)]">
                    {isFa ? `${m.lowFa} ← ${m.highFa}` : `${m.lowEn} → ${m.highEn}`}
                  </span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {[1, 2, 3, 4, 5].map(val => {
                    const active = scores[m.key] === val
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setScores(prev => ({ ...prev, [m.key]: val }))}
                        className={`min-h-10 cursor-pointer rounded-xl border text-xs font-black tabular-nums transition-all ${
                          active
                            ? 'border-emerald-600 bg-emerald-600 text-white shadow-2xs'
                            : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:border-emerald-500/35'
                        }`}
                      >
                        {fmt(val)}
                      </button>
                    )
                  })}
                </div>
              </div>
            ))}

            {/* Optional Note + Submit */}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={note}
                onChange={e => setNote(e.target.value)}
                placeholder={isFa ? 'یادداشت کوتاه (اختیاری؛ مثلاً بعد از ناهار نفخ داشتم)' : 'Short note (optional)'}
                className="min-h-10 flex-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                className="flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-extrabold text-white transition-colors hover:bg-emerald-700"
              >
                <Icon name="check" size={14} />
                <span>{isFa ? 'ثبت' : 'Log'}</span>
              </button>
            </div>
          </form>

          {/* Recent Logs */}
          {logs.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-extrabold text-[var(--label-2)]">
                {isFa ? 'آخرین ثبت‌ها' : 'Recent entries'}
              </div>
              {logs.slice(0, 4).map(item => {
                const ctx = SATIETY_CONTEXTS.find(c => c.id === item.context)
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 py-2"
                  >
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-[11px] font-extrabold tabular-nums text-[var(--label)]">
                        <span>{isFa ? (ctx?.labelFa || 'کل روز') : (ctx?.labelEn || 'All day')}</span>
                        <span className="text-[var(--label-2)]">•</span>
                        <span>{isFa ? `گرسنگی ${fmt(item.hunger)}` : `H ${item.hunger}`}</span>
                        <span>{isFa ? `انرژی ${fmt(item.energy)}` : `E ${item.energy}`}</span>
                        <span>{isFa ? `هضم ${fmt(item.digestion)}` : `D ${item.digestion}`}</span>
                      </div>
                      {item.note && (
                        <p className="m-0 mt-0.5 truncate text-[11px] text-[var(--label-2)]">{item.note}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onDeleteLog(item.id)}
                      aria-label={isFa ? 'حذف ثبت' : 'Delete entry'}
                      className="flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-lg text-[var(--label-2)] hover:bg-rose-500/10 hover:text-rose-500"
                    >
                      <Icon name="trash" size={13} />
                    </button>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
