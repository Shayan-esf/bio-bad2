import { t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'

export function getSmoothPath(pts) {
  if (!pts || pts.length === 0) return ''
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`
  let d = `M ${pts[0].x} ${pts[0].y}`
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i === 0 ? 0 : i - 1]
    const p1 = pts[i]
    const p2 = pts[i + 1]
    const p3 = pts[i + 2 < pts.length ? i + 2 : i + 1]

    const cp1x = p1.x + (p2.x - p0.x) / 6
    const cp1y = p1.y + (p2.y - p0.y) / 6
    const cp2x = p2.x - (p3.x - p1.x) / 6
    const cp2y = p2.y - (p3.y - p1.y) / 6

    d += ` C ${cp1x.toFixed(1)} ${cp1y.toFixed(1)}, ${cp2x.toFixed(1)} ${cp2y.toFixed(1)}, ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`
  }
  return d
}

export function NightSignalsLegendAndInsight({ activeTab, insightText }) {
  return (
    <>
      {activeTab === 'hrv' && (
        <div className="flex items-center justify-end gap-6 mt-2 px-1 select-none" dir="rtl">
          <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
            <span className="w-3.5 h-1 rounded-full bg-[#FF3B30]" />
            <span>{t("Day average")}</span>
          </div>

          <div className="flex items-center gap-1.5 text-[10.5px] font-medium text-slate-500 dark:text-slate-400">
            <span className="w-4 border-b border-dashed border-slate-400 dark:border-slate-500" />
            <span>{t("Mean line")}</span>
          </div>
        </div>
      )}

      <div
        className="mt-2 p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.04] border border-slate-200/50 dark:border-white/5 flex items-center justify-between gap-3 animate-in fade-in duration-150"
        dir="rtl"
      >
        <div className="relative shrink-0 w-6 h-6 flex items-center justify-center" aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z"
              fill="url(#sparkle-grad)"
            />
            <defs>
              <linearGradient id="sparkle-grad" x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
                <stop stopColor="#F43F5E" />
                <stop offset="1" stopColor="#F59E0B" />
              </linearGradient>
            </defs>
          </svg>
        </div>

        <p className="m-0 flex-1 text-[11.5px] leading-relaxed font-medium text-slate-800 dark:text-slate-200 text-right">
          {insightText}
        </p>

        <button
          type="button"
          className="w-8 h-8 rounded-full bg-white dark:bg-slate-800 shadow-[0px_0px_2px_rgba(0,0,0,0.08)] flex items-center justify-center text-slate-800 dark:text-slate-100 hover:scale-105 active:scale-95 transition-transform shrink-0 cursor-pointer"
          aria-label={t("Chat with Coach")}
        >
          <Icon name="chat" style={{ fontSize: 15 }} />
        </button>
      </div>
    </>
  )
}
