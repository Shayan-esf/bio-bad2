/**
 * PeriodCardBackground
 * 1:1 port of Delband's `lib/widgets/period_card_background.dart`.
 * Clean white card surface with a soft warm pink radial bloom concentrated
 * behind the top-right lotus icon (and harmonious dark-mode adaptation).
 */
export default function PeriodCardBackground({
  children,
  className = '',
  onClick,
  dataTone = 'pink'
}) {
  return (
    <div
      onClick={onClick}
      data-tone={dataTone}
      className={`card pink relative overflow-hidden rounded-[24px] bg-white dark:bg-slate-900 border border-black/[0.04] dark:border-white/10 shadow-[0_2px_12px_rgba(0,0,0,0.03)] p-4 text-start transition-transform active:scale-[0.99] ${onClick ? 'cursor-pointer' : ''} ${className}`}
    >
      {/* Delband radial pink bloom & halo behind top-right lotus icon */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 dark:opacity-30"
        style={{
          background: [
            'radial-gradient(circle at 93% 9%, rgba(255, 183, 201, 0.52) 0%, rgba(255, 212, 223, 0.33) 13%, rgba(255, 238, 242, 0.10) 28%, rgba(255, 255, 255, 0) 39%)',
            'radial-gradient(circle at 84% -2%, rgba(255, 127, 168, 0.18) 0%, rgba(255, 191, 208, 0) 22%)'
          ].join(', ')
        }}
      />
      <div className="relative z-10">{children}</div>
    </div>
  )
}
