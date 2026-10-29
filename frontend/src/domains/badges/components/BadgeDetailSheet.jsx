import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { MedallionDisc } from './MedallionDisc.jsx'

export default function BadgeDetailSheet({ badge, close, onShare }) {
  const {
    title = '',
    requirement = '',
    detail = '',
    color = '#3B82F6',
    progress = 0,
    earned = false,
    earnedAt = null,
  } = badge

  const pct = Math.round(progress * 100)

  return (
    <div className="p-5 select-none text-start text-[var(--label)]" dir="rtl">
      {/* Handle bar */}
      <div className="w-11 h-1 bg-[var(--sep-op,rgba(0,0,0,0.12))] dark:bg-white/15 rounded-full mx-auto mb-5" />

      {/* Large 3D Disc Centerpiece */}
      <div className="flex flex-col items-center justify-center my-3">
        <MedallionDisc badge={badge} diameter={92} sheen={earned} />
        <h3 className="text-[18px] font-black mt-4 mb-1 text-[var(--label)] text-center tracking-tight">
          {title}
        </h3>
        <p
          className="text-[12px] font-extrabold m-0 text-center"
          style={{ color }}
        >
          {earned
            ? `به‌دست آمد — ${earnedAt || 'کسب‌شده'}`
            : `${toPersianDigits(pct)}٪ تا رسیدن به نشان`}
        </p>
      </div>

      {/* Detail Cards */}
      <div className="space-y-2.5 mt-5">
        <div className="p-3.5 rounded-2xl bg-[var(--surface-2,#F9FAFB)] border border-[var(--sep,rgba(0,0,0,0.04))] flex items-start gap-3">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{
              backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`,
              color,
            }}
          >
            <Icon name="check" style={{ fontSize: 16 }} />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[var(--label-3,#9CA3AF)] block mb-0.5">
              شرط کسب نشان
            </span>
            <span className="text-[13px] font-bold text-[var(--label)] leading-relaxed block">
              {requirement}
            </span>
          </div>
        </div>

        <div className="p-3.5 rounded-2xl bg-[var(--surface-2,#F9FAFB)] border border-[var(--sep,rgba(0,0,0,0.04))] flex items-start gap-3">
          <div
            className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 mt-0.5"
            style={{
              backgroundColor: `color-mix(in srgb, ${color} 15%, transparent)`,
              color,
            }}
          >
            <Icon name="lightbulb" style={{ fontSize: 16 }} />
          </div>
          <div className="min-w-0">
            <span className="text-[11px] font-semibold text-[var(--label-3,#9CA3AF)] block mb-0.5">
              چرا مهم است (دیدگاه علمی)
            </span>
            <span className="text-[12.5px] font-medium text-[var(--label-2,#6B7280)] leading-relaxed block">
              {detail}
            </span>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-3 mt-6">
        {earned && onShare && (
          <button
            type="button"
            onClick={() => {
              close?.()
              onShare(badge)
            }}
            className="flex-1 h-12 rounded-2xl text-white font-extrabold text-[13px] flex items-center justify-center gap-2 shadow-sm active:scale-[0.98] transition-transform cursor-pointer"
            style={{ backgroundColor: color }}
          >
            <Icon name="share" style={{ fontSize: 18 }} />
            <span>اشتراک‌گذاری افتخار</span>
          </button>
        )}

        <button
          type="button"
          onClick={close}
          className={`${earned && onShare ? 'w-24' : 'flex-1'} h-12 rounded-2xl border border-[var(--sep-op,rgba(0,0,0,0.1))] text-[var(--label-2)] font-extrabold text-[13px] active:scale-[0.98] transition-transform cursor-pointer`}
          style={{ background: 'var(--surface-1)' }}
        >
          بستن
        </button>
      </div>
    </div>
  )
}
