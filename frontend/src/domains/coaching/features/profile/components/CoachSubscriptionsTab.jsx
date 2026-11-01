import Icon from '@shared/ui/Icon.jsx'
import { formatToman } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function CoachSubscriptionsTab({
  filteredSubscriptions,
  historyFilter,
  historySearch,
  loadSubscriptions,
  loadingHistory,
  setHistoryFilter,
  setHistorySearch,
}) {
  return (
<div className="space-y-3.5">
  {/* Filter and Search Bar */}
  <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2.5">
    <div className="flex items-center justify-between gap-2 flex-wrap">
      <div className="text-xs font-black text-[var(--label)]">
        تاریخچه اشتراک‌ها و تراکنش‌های پکیج‌ها
      </div>
      <button
        type="button"
        onClick={loadSubscriptions}
        className="text-[11px] font-bold text-amber-500 hover:text-amber-400 flex items-center gap-1 cursor-pointer"
      >
        <Icon name="arrowClockwise" size={12} />
        <span>بروزرسانی</span>
      </button>
    </div>

    {/* Status Filter Buttons */}
    <div className="flex items-center gap-1.5 flex-wrap">
      {[
        { id: 'all', label: 'همه اشتراک‌ها' },
        { id: 'active', label: 'فعال' },
        { id: 'pending', label: 'در انتظار تایید' },
        { id: 'expired', label: 'منقضی شده' },
      ].map(f => (
        <button
          key={f.id}
          type="button"
          onClick={() => setHistoryFilter(f.id)}
          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all cursor-pointer ${
            historyFilter === f.id
              ? 'bg-amber-500 text-stone-950 shadow-xs'
              : 'bg-[var(--surface-card)] text-[var(--label-2)] hover:text-[var(--label)]'
          }`}
        >
          {f.label}
        </button>
      ))}
    </div>

    {/* Search Box */}
    <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)]">
      <Icon name="magnifier" size={13} className="text-[var(--label-3)]" />
      <input
        type="text"
        value={historySearch}
        onChange={e => setHistorySearch(e.target.value)}
        placeholder="جستجوی شاگرد یا پکیج..."
        className="w-full bg-transparent border-none text-xs text-[var(--label)] focus:outline-none"
      />
    </div>
  </div>

  {/* Subscriptions List */}
  {loadingHistory ? (
    <div className="text-center py-10 text-xs text-[var(--label-3)]">
      درحال دریافت تاریخچه اشتراک‌ها...
    </div>
  ) : filteredSubscriptions.length === 0 ? (
    <div className="text-center py-10 text-xs text-[var(--label-3)] bg-[var(--surface-2)] rounded-2xl border border-[var(--sep)]">
      هیچ اشتراکی با فیلتر انتخابی یافت نشد.
    </div>
  ) : (
    <div className="space-y-2.5">
      {filteredSubscriptions.map((sub, idx) => {
        const isActive = sub.status === 'active' || sub.status === 'approved'
        const isPending = sub.status === 'pending'

        return (
          <div
            key={sub.id || idx}
            className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 shadow-xs"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-[var(--label)]">
                    {sub.traineeName || 'ورزشکار بیوپاد'}
                  </span>
                  <span
                    className={`text-[9.5px] font-black px-2 py-0.5 rounded-full ${
                      isActive
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : isPending
                        ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400'
                        : 'bg-stone-500/15 text-[var(--label-3)]'
                    }`}
                  >
                    {isActive ? '✓ اشتراک فعال' : isPending ? '⏳ در انتظار تایید' : 'منقضی شده'}
                  </span>
                </div>

                <div className="text-[11px] text-[var(--label-2)] mt-0.5">
                  پکیج: <strong className="text-[var(--label)]">{sub.packageName}</strong>
                </div>
              </div>

              {/* Final Paid Price */}
              <div className="text-start font-mono">
                <div className="text-xs font-black text-emerald-600 dark:text-emerald-400">
                  {formatToman(sub.finalPrice || sub.originalPrice)} تومان
                </div>
                {sub.discount > 0 && (
                  <div className="text-[10px] text-[var(--label-3)] line-through">
                    {formatToman(sub.originalPrice)}
                  </div>
                )}
              </div>
            </div>

            {/* Details Strip */}
            <div className="flex items-center justify-between text-[10.5px] text-[var(--label-3)] pt-2 border-t border-[var(--sep)] flex-wrap gap-2">
              <div>
                <span>شماره تماس: </span>
                <span dir="ltr" className="font-mono text-[var(--label)]">
                  {sub.traineePhone || '—'}
                </span>
              </div>
              <div>
                <span>تاریخ دوره: </span>
                <span className="text-[var(--label)]">
                  {toPersianDigits(sub.startDate)} تا {toPersianDigits(sub.endDate)}
                </span>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )}
</div>
  )
}
