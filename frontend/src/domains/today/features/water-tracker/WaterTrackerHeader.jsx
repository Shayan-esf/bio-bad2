import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

export default function WaterTrackerHeader({
  isFa,
  hyd,
  avgLiters,
  nav,
}) {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 10,
        marginBottom: 14,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
        <CardIcon name="drop" tone="blue" size="md" />
        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <h3
              style={{
                margin: 0,
                fontSize: 15,
                fontWeight: 800,
                color: 'var(--label)',
                letterSpacing: '-0.02em',
              }}
            >
              {isFa ? 'مصرف آب و هیدراتاسیون' : 'Water & Hydration'}
            </h3>
          </div>
          <div className="muted small" style={{ fontSize: 11.5, marginTop: 2 }}>
            {isFa
              ? `${toPersianDigits(hyd.total)} از ${toPersianDigits(hyd.target)} میلی‌لیتر هدف روزانه`
              : `${hyd.total} / ${hyd.target} ml daily goal`}
            {avgLiters != null && (
              <span style={{ opacity: 0.85, marginInlineStart: 6 }}>
                {isFa ? `• میانگین دوره: ${toPersianDigits(avgLiters)}L` : `• Period avg: ${avgLiters}L`}
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Standard Icon Details Button */}
      <button
        type="button"
        onClick={e => {
          e.stopPropagation()
          nav('/hydration')
        }}
        className="w-8 h-8 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label-2)] hover:text-[var(--label)] border border-black/5 dark:border-white/5 flex items-center justify-center transition-colors cursor-pointer shrink-0"
        title={isFa ? 'مشاهده جزئیات هیدراتاسیون' : 'View hydration details'}
        aria-label="View hydration details"
      >
        <Icon name={isFa ? 'chevronRight' : 'chevronRight'} style={{ fontSize: 13 }} />
      </button>
    </div>
  )
}