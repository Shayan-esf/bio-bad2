import { toFaNum } from '@domains/nutrition/features/calories/calorie-data.js'

function GaugeRow({ label, text, value, percent, bands, scaleMin, scaleMax }) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-xs font-black">
        <span className="text-[var(--label)]">{label}</span>
        <div className="text-[var(--label-2)] flex items-center gap-1">
          <span>{text}</span>
          <span className="font-mono font-bold text-[11px]">({toFaNum(value)})</span>
        </div>
      </div>

      <div dir="ltr" className="relative pt-3 pb-0.5">
        <div
          className="absolute top-0 -translate-x-1/2 text-[10px] text-[var(--label)] transition-all duration-300 pointer-events-none"
          style={{ left: `${percent}%` }}
        >
          ▼
        </div>
        <div className="h-2 w-full rounded-full overflow-hidden flex gap-0.5 bg-black/5 dark:bg-white/5 p-0.5">
          {bands.map((b, i) => (
            <div
              key={b.title}
              className={`h-full flex-1 ${b.color} ${i === 0 ? 'rounded-l-full' : ''} ${i === bands.length - 1 ? 'rounded-r-full' : ''}`}
              title={b.title}
            />
          ))}
        </div>
        {(scaleMin != null || scaleMax != null) && (
          <div className="flex justify-between text-[9px] font-mono text-[var(--label-2)] mt-1">
            <span>{toFaNum(scaleMin)}</span>
            <span>{toFaNum(scaleMax)}</span>
          </div>
        )}
      </div>
    </div>
  )
}

const GI_BANDS = [
  { color: 'bg-emerald-600', title: 'خیلی کم (< 35)' },
  { color: 'bg-emerald-400', title: 'کم (35-55)' },
  { color: 'bg-amber-400', title: 'متوسط (55-70)' },
  { color: 'bg-orange-500', title: 'بالا (70-85)' },
  { color: 'bg-rose-700', title: 'خیلی بالا (> 85)' },
]

const GL_BANDS = [
  { color: 'bg-emerald-600', title: 'خیلی کم (< 5)' },
  { color: 'bg-emerald-400', title: 'کم (5-10)' },
  { color: 'bg-amber-400', title: 'متوسط (10-15)' },
  { color: 'bg-orange-500', title: 'زیاد (15-20)' },
  { color: 'bg-rose-700', title: 'خیلی زیاد (> 20)' },
]

export default function PortionSheetGlycemicGauges({
  giText,
  giValue,
  giPercent,
  glText,
  glValue,
  glPercent,
}) {
  if (giValue == null && glValue == null) return null

  return (
    <div className="rounded-2xl bg-gradient-to-br from-emerald-500/[0.07] via-[var(--surface-2)]/40 to-sky-500/[0.07] dark:from-emerald-950/40 dark:via-white/[0.02] dark:to-sky-950/40 backdrop-blur-md border border-black/5 dark:border-white/10 shadow-sm p-3 space-y-3">
      {giValue != null && (
        <GaugeRow label="شاخص گلایسمی (GI)" text={giText} value={giValue} percent={giPercent} bands={GI_BANDS} scaleMin={0} scaleMax={100} />
      )}
      {glValue != null && (
        <GaugeRow label="بار گلایسمی (GL)" text={glText} value={glValue} percent={glPercent} bands={GL_BANDS} scaleMin={0} scaleMax={25} />
      )}
    </div>
  )
}
