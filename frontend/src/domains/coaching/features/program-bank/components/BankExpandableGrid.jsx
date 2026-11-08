import { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

const fa = toPersianDigits

/**
 * Responsive limits:
 * - Mobile (< 640px): 2 cards
 * - Tablet/Desktop (>= 640px): 2 rows
 *   - 3 columns: 6 cards on >= 1280px (xl), 4 cards on 640-1279px (sm)
 *   - 2 columns: 4 cards on >= 1024px (lg), 2 cards on < 1024px
 */
function useGridLimit(desktopColumns = 3) {
  const [limit, setLimit] = useState(() => {
    if (typeof window === 'undefined') return 2
    const w = window.innerWidth
    if (w < 640) return 2
    if (desktopColumns === 3) {
      return w >= 1280 ? 6 : 4
    }
    return w >= 1024 ? 4 : 2
  })

  useEffect(() => {
    const updateLimit = () => {
      const w = window.innerWidth
      if (w < 640) {
        setLimit(2)
      } else if (desktopColumns === 3) {
        setLimit(w >= 1280 ? 6 : 4)
      } else {
        setLimit(w >= 1024 ? 4 : 2)
      }
    }
    window.addEventListener('resize', updateLimit)
    return () => window.removeEventListener('resize', updateLimit)
  }, [desktopColumns])

  return limit
}

export default function BankExpandableGrid({
  items = [],
  renderItem,
  gridClassName = 'grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3',
  desktopColumns = 3,
  typeLabel = 'مورد',
  emptyState = null,
  accent = 'amber',
}) {
  const [expanded, setExpanded] = useState(false)
  const limit = useGridLimit(desktopColumns)

  if (items.length === 0) {
    return emptyState
  }

  const hasMore = items.length > limit
  const visibleItems = expanded || !hasMore ? items : items.slice(0, limit)
  const remainingCount = items.length - limit

  const accentBtnClasses = {
    amber: 'hover:border-amber-500/40 hover:text-amber-600 dark:hover:text-amber-400',
    emerald: 'hover:border-emerald-500/40 hover:text-emerald-600 dark:hover:text-emerald-400',
    violet: 'hover:border-violet-500/40 hover:text-violet-600 dark:hover:text-violet-400',
    sky: 'hover:border-sky-500/40 hover:text-sky-600 dark:hover:text-sky-400',
    purple: 'hover:border-purple-500/40 hover:text-purple-600 dark:hover:text-purple-400',
  }[accent] || 'hover:border-amber-500/40 hover:text-amber-600'

  return (
    <div className="space-y-3">
      <div className={`bank-stagger ${gridClassName}`}>
        {visibleItems.map((item, idx) => renderItem(item, idx))}
      </div>

      {hasMore && (
        <div className="flex justify-center pt-1 pb-1">
          <button
            type="button"
            onClick={() => setExpanded(prev => !prev)}
            aria-expanded={expanded}
            className={`bank-lift group inline-flex h-10 items-center gap-2 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-5 text-xs font-black text-[var(--label)] shadow-sm transition-all active:scale-[0.98] ${accentBtnClasses}`}
          >
            <span>
              {expanded
                ? 'نمایش کمتر'
                : `مشاهده بیشتر (${fa(remainingCount)} ${typeLabel} دیگر)`}
            </span>
            <span className="grid h-5 w-5 place-items-center rounded-full bg-[var(--surface-2)] text-[var(--label-2)] transition-transform duration-200 group-hover:bg-current/10">
              <Icon
                name={expanded ? 'chevron-up' : 'chevron-down'}
                size={13}
              />
            </span>
          </button>
        </div>
      )}
    </div>
  )
}
