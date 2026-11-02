/**
 * ChartLegend - Standardized accessible legend row for biometric and trend charts
 * Renders line, dashed, or dot symbols with Persian RTL layout support.
 */
export default function ChartLegend({
  items = [],
  className = ''
}) {
  if (!items || items.length === 0) return null

  return (
    <div
      className={`flex items-center justify-between px-1 py-1.5 text-[10px] text-[#777677] dark:text-slate-400 border-b border-slate-100 dark:border-white/5 select-none ${className}`}
    >
      {items.map((item, idx) => (
        <div key={idx} className="flex items-center gap-1.5">
          {item.type === 'dashed' ? (
            <span
              className="w-3 h-0.5 rounded-full border-b border-dashed"
              style={{ borderColor: item.color || '#9E9E9E' }}
            />
          ) : item.type === 'dot' ? (
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: item.color || '#41B0F1' }}
            />
          ) : (
            <span
              className="w-3 h-1 rounded-full shrink-0"
              style={{ backgroundColor: item.color || '#41B0F1' }}
            />
          )}
          <span className="font-medium text-[#0A090A] dark:text-slate-300">
            {item.label}
          </span>
        </div>
      ))}
    </div>
  )
}
