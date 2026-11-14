import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const TONE = {
  amber: { color: '#F59E0B', tint: 'rgba(245,158,11,0.12)' },
  mint: { color: '#10B981', tint: 'rgba(16,185,129,0.12)' },
  blue: { color: '#155DFC', tint: 'rgba(21,93,252,0.10)' },
}

const int = v => Math.round(Number(v) || 0)
const oneDecimal = v => Math.round((Number(v) || 0) * 10) / 10

/**
 * The three headline numbers plus the goal forecast, as one divided list.
 * Kept out of the report card so that card reads as a single column of rows
 * instead of a grid of bordered tiles inside a bordered card.
 */
export default function BodyAnalysisMetricStrip({
  energy,
  comp,
  water,
  forecast,
  goalLabel,
  isFa = true,
}) {
  const num = v => {
    const grouped = int(v).toLocaleString('en-US')
    return isFa ? toPersianDigits(grouped).replace(/,/g, '٬') : grouped
  }
  const dec = v => {
    const grouped = oneDecimal(v).toLocaleString('en-US')
    return isFa ? toPersianDigits(grouped).replace(/,/g, '٬') : grouped
  }

  const rows = [
    {
      id: 'tci',
      icon: 'flame',
      tone: TONE.amber,
      label: isFa ? 'کالری هدف روزانه' : 'Target calories',
      sub: isFa ? energy.goalTextFa : 'Daily intake for your goal',
      value: num(energy.tci),
      unit: isFa ? 'کالری/روز' : 'kcal/d',
    },
    {
      id: 'lbm',
      icon: 'person',
      tone: TONE.mint,
      label: isFa ? 'جرم بدون چربی (LBM)' : 'Lean body mass',
      sub: isFa ? 'عضلات، استخوان و اندام‌ها' : 'Muscles, bones & organs',
      value: dec(comp.lbmKg),
      unit: isFa ? 'کیلوگرم' : 'kg',
    },
    {
      id: 'water',
      icon: 'drop',
      tone: TONE.blue,
      label: isFa ? 'آب مورد نیاز روزانه' : 'Daily water',
      sub: isFa ? `حدود ${num(water.glasses)} لیوان در روز` : `~${num(water.glasses)} glasses a day`,
      value: num(water.ml),
      unit: isFa ? 'میلی‌لیتر' : 'ml',
    },
  ]

  const goalText = forecast.reached
    ? (isFa ? 'به هدف رسیدید' : 'Goal met')
    : (isFa ? toPersianDigits(forecast.labelFa) : `${forecast.deltaKg} kg to goal`)
  const goalSub = forecast.reached
    ? (isFa ? 'در محدوده وزن هدف خود هستید' : 'You are inside your target range')
    : (isFa ? `${dec(forecast.deltaKg)} کیلوگرم تا هدف (${goalLabel})` : goalLabel)

  return (
    <div className="mt-3 border-t border-[var(--sep)]">
      {rows.map(row => (
        <div key={row.id} className="flex items-center justify-between gap-3 border-b border-[var(--sep)] py-2.5">
          <div className="flex min-w-0 items-center gap-2">
            <span
              className="flex h-7 w-7 flex-none items-center justify-center rounded-lg"
              style={{ backgroundColor: row.tone.tint, color: row.tone.color }}
            >
              <Icon name={row.icon} size={14} />
            </span>
            <div className="min-w-0">
              <div className="truncate text-[11.5px] font-bold leading-tight text-[var(--label)]">{row.label}</div>
              <div className="mt-0.5 truncate text-[10px] font-medium text-[var(--label-3)]">{row.sub}</div>
            </div>
          </div>
          <div className="flex flex-none items-baseline gap-1">
            <span className="text-[16px] font-black leading-none tabular-nums text-[var(--label)]">{row.value}</span>
            <span className="text-[9.5px] font-bold whitespace-nowrap text-[var(--label-3)]">{row.unit}</span>
          </div>
        </div>
      ))}

      <div className="flex items-center justify-between gap-3 py-2.5">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="flex h-7 w-7 flex-none items-center justify-center rounded-lg"
            style={{ backgroundColor: TONE.blue.tint, color: TONE.blue.color }}
          >
            <Icon name="target" size={14} />
          </span>
          <div className="min-w-0">
            <div className="truncate text-[11.5px] font-bold leading-tight text-[var(--label)]">
              {isFa ? 'پیش‌بینی زمان رسیدن به هدف' : 'Goal timeline'}
            </div>
            <div className="mt-0.5 truncate text-[10px] font-medium text-[var(--label-3)]">{goalSub}</div>
          </div>
        </div>
        <span
          className={`flex-none rounded-lg px-2 py-1 text-[11px] font-black whitespace-nowrap tabular-nums ${
            forecast.reached
              ? 'bg-[var(--status-good-bg)] text-[var(--status-good-text)]'
              : 'bg-[var(--surface-2)] text-[var(--label)]'
          }`}
        >
          {goalText}
        </span>
      </div>
    </div>
  )
}
