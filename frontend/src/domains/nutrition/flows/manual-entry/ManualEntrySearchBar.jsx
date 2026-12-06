import Icon from '@shared/ui/Icon.jsx'

export default function ManualEntrySearchBar({ searchQuery, setSearchQuery, isLoading, onFocus }) {
  return (
    <div className="p-3 sm:p-4 pb-1.5 sm:pb-2">
      <div className="relative">
        <div className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--label-2)]">
          {isLoading ? (
            <div className="w-4 h-4 border-2 border-emerald-500/30 border-t-emerald-600 rounded-full animate-spin" />
          ) : (
            <Icon name="search" size={16} />
          )}
        </div>
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          onFocus={onFocus}
          placeholder="جستجوی نام غذا (مثلاً قورمه‌سبزی، فیله مرغ...)"
          className="w-full rounded-2xl border border-[var(--sep)] bg-[var(--surface-input)] py-2.5 pl-9 pr-9 text-xs font-bold text-[var(--label)] outline-none transition-all focus:border-emerald-500"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--label-2)] hover:text-[var(--label)] cursor-pointer p-0.5"
            aria-label="پاک کردن متن جستجو"
          >
            <Icon name="xmark" size={14} />
          </button>
        )}
      </div>
    </div>
  )
}