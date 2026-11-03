import Icon from '@shared/ui/Icon.jsx'
import {
  SUPPLEMENT_CATEGORIES,
} from '../../../../nutrition/lib/supplements/supplement-catalog.js'

export default function SupplementPickerSearch({
  searchQuery,
  setSearchQuery,
  selectedCategory,
  setSelectedCategory,
}) {
  return (
    <>
      {/* Search Input: "مکمل مد نظر خود را جست و جو نمایید!"
          .picker-search is what index.css keys the keyboard-aware sheet layout on: the sheet
          lifts above the keys and the search stays put while the list scrolls under it. */}
      <div className="picker-search relative">
        <input
          type="text"
          value={searchQuery}
          onChange={e => setSearchQuery(e.target.value)}
          placeholder="مکمل مد نظر خود را جست و جو نمایید!"
          className="w-full ps-9 pe-3 py-2.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] font-bold focus:outline-none focus:border-purple-500 transition-colors placeholder:text-[var(--label-3)]"
        />
        <Icon
          name="search"
          size={14}
          className="absolute start-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute end-3 top-1/2 -translate-y-1/2 text-xs text-[var(--label-3)] hover:text-[var(--label)]"
          >
            ✕
          </button>
        )}
      </div>

      {/* Categories */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none snap-x">
        {SUPPLEMENT_CATEGORIES.map(cat => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setSelectedCategory(cat.id)}
            className={`shrink-0 snap-start px-2.5 py-1 rounded-xl text-[11px] font-bold border transition-all cursor-pointer ${
              selectedCategory === cat.id
                ? 'bg-purple-600 text-white border-purple-600 shadow-2xs'
                : 'bg-[var(--surface-2)] text-[var(--label-2)] border-[var(--sep)] hover:text-[var(--label)]'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </>
  )
}