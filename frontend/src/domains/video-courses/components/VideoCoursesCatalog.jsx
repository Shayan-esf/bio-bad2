import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useCourseBookmarks } from '../hooks/useCourseProgress.js'
import VideoCourseCard from './VideoCourseCard.jsx'

const SORTS = [
  { id: 'newest', label: 'جدیدترین' },
  { id: 'popular', label: 'محبوب‌ترین' },
  { id: 'shortest', label: 'کوتاه‌ترین' },
]

const PRICE_FILTERS = [
  { id: 'all', label: 'همه' },
  { id: 'free', label: 'رایگان' },
  { id: 'paid', label: 'پولی' },
]

const chip = active =>
  `shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[11.5px] font-extrabold transition-all active:scale-95 ${
    active
      ? 'border-[#0a090a] bg-[#0a090a] text-white dark:border-white dark:bg-white dark:text-[#0a090a]'
      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)] hover:text-[var(--label)]'
  }`

function matchesQuery(course, query) {
  if (!query) return true
  const haystack = [course.title, course.subtitle, course.coachName, course.categoryLabel, ...(course.tags || [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase()
  return haystack.includes(query)
}

export default function VideoCoursesCatalog({ courses = [], loading = false, error = '', emptyHint }) {
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('all')
  const [price, setPrice] = useState('all')
  const [level, setLevel] = useState('all')
  const [sort, setSort] = useState('newest')
  const [savedOnly, setSavedOnly] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const { bookmarkedIds } = useCourseBookmarks()
  const savedSet = useMemo(() => new Set(bookmarkedIds), [bookmarkedIds])
  const savedCount = useMemo(() => courses.filter(c => savedSet.has(c.id)).length, [courses, savedSet])

  const categories = useMemo(() => {
    const map = new Map()
    for (const course of courses) {
      if (!course.category) continue
      const entry = map.get(course.category) || { id: course.category, label: course.categoryLabel || course.category, count: 0 }
      entry.count += 1
      map.set(course.category, entry)
    }
    return [...map.values()]
  }, [courses])

  const levels = useMemo(() => {
    const set = new Set()
    for (const course of courses) if (course.level) set.add(course.level)
    return [...set]
  }, [courses])

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase()
    const list = courses.filter(course => {
      if (savedOnly && !savedSet.has(course.id)) return false
      if (!matchesQuery(course, q)) return false
      if (category !== 'all' && course.category !== category) return false
      if (level !== 'all' && course.level !== level) return false
      if (price === 'free' && Number(course.price) > 0) return false
      if (price === 'paid' && !(Number(course.price) > 0)) return false
      return true
    })
    if (sort === 'popular') return [...list].sort((a, b) => (Number(b.buyersCount) || 0) - (Number(a.buyersCount) || 0))
    if (sort === 'shortest') return [...list].sort((a, b) => (Number(a.totalDurationSec) || 0) - (Number(b.totalDurationSec) || 0))
    return [...list].sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
  }, [courses, query, category, price, level, sort, savedOnly, savedSet])

  const activeFilters = [category !== 'all', price !== 'all', level !== 'all', sort !== 'newest', savedOnly, !!query.trim()].filter(Boolean).length
  const reset = () => {
    setCategory('all')
    setPrice('all')
    setLevel('all')
    setSort('newest')
    setSavedOnly(false)
    setQuery('')
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        {/* Search Input */}
        <label className="relative block">
          <Icon
            name="magnifier"
            size={16}
            className="pointer-events-none absolute end-3.5 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
          />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="جستجوی دوره، مربی یا موضوع…"
            className="h-12 w-full rounded-2xl border border-[var(--border)] bg-[var(--surface)] pe-10 ps-4 text-[13px] font-bold text-[var(--label)] shadow-[0_2px_10px_-2px_rgba(0,0,0,0.03)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--brand-blue)]"
          />
        </label>

        {/* Filter Bar + Quick Saved Pill */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(open => !open)}
            aria-expanded={filtersOpen}
            className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border px-3.5 text-[12px] font-extrabold transition-all active:scale-95 ${
              filtersOpen
                ? 'border-[#0a090a] bg-[#0a090a] text-white dark:border-white dark:bg-white dark:text-[#0a090a]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label)]'
            }`}
          >
            <Icon name="filter" size={14} />
            <span>فیلترها</span>
            {activeFilters > 0 && (
              <span
                className={`flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[10px] font-black ${
                  filtersOpen ? 'bg-white text-[#0a090a] dark:bg-[#0a090a] dark:text-white' : 'bg-[#0a090a] text-white dark:bg-white dark:text-[#0a090a]'
                }`}
              >
                {toPersianDigits(activeFilters)}
              </span>
            )}
            <Icon name="chevronDown" size={12} className={`transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`} />
          </button>

          {savedCount > 0 && (
            <button
              type="button"
              onClick={() => setSavedOnly(v => !v)}
              aria-pressed={savedOnly}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-2xl border px-3.5 text-[12px] font-extrabold transition-all active:scale-95 ${
                savedOnly
                  ? 'border-[var(--brand-blue)] bg-[var(--brand-blue)] text-white'
                  : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
              }`}
            >
              <Icon name={savedOnly ? 'bookmarkFill' : 'bookmark'} size={13} />
              <span>نشان‌شده‌ها ({toPersianDigits(savedCount)})</span>
            </button>
          )}

          {activeFilters > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-2xl px-2.5 text-[11.5px] font-bold text-[var(--label-2)] hover:text-[var(--label)]"
            >
              <Icon name="xmark" size={12} />
              <span>پاک کردن</span>
            </button>
          )}

          <span className="ms-auto whitespace-nowrap text-[11.5px] font-bold text-[var(--label-3)]">
            {loading ? 'در حال دریافت…' : `${toPersianDigits(visible.length)} دوره`}
          </span>
        </div>

        {/* Collapsible Filter Panel */}
        {filtersOpen && (
          <div className="space-y-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.04)]">
            {categories.length > 1 && (
              <div>
                <span className="mb-2 block text-[11.5px] font-extrabold text-[var(--label-3)]">دسته‌بندی</span>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setCategory('all')} className={chip(category === 'all')}>
                    همه ({toPersianDigits(courses.length)})
                  </button>
                  {categories.map(cat => (
                    <button key={cat.id} type="button" onClick={() => setCategory(cat.id)} className={chip(category === cat.id)}>
                      {cat.label} ({toPersianDigits(cat.count)})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <span className="mb-2 block text-[11.5px] font-extrabold text-[var(--label-3)]">نوع دسترسی</span>
              <div className="grid grid-cols-3 gap-2">
                {PRICE_FILTERS.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPrice(option.id)}
                    className={`min-h-[42px] rounded-2xl border text-[12px] font-extrabold transition-all ${
                      price === option.id
                        ? 'border-[#0a090a] bg-[#0a090a] text-white dark:border-white dark:bg-white dark:text-[#0a090a]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {levels.length > 1 && (
              <div>
                <span className="mb-2 block text-[11.5px] font-extrabold text-[var(--label-3)]">سطح</span>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setLevel('all')} className={chip(level === 'all')}>همه</button>
                  {levels.map(item => (
                    <button key={item} type="button" onClick={() => setLevel(item)} className={chip(level === item)}>{item}</button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <span className="mb-2 block text-[11.5px] font-extrabold text-[var(--label-3)]">ترتیب نمایش</span>
              <div className="grid grid-cols-3 gap-2">
                {SORTS.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSort(option.id)}
                    className={`min-h-[42px] rounded-2xl border text-[12px] font-extrabold transition-all ${
                      sort === option.id
                        ? 'border-[#0a090a] bg-[#0a090a] text-white dark:border-white dark:bg-white dark:text-[#0a090a]'
                        : 'border-[var(--border)] bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {loading ? (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {[0, 1, 2, 3].map(index => (
            <div key={index} className="h-[212px] animate-pulse rounded-3xl border border-[var(--border)] bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-12 text-center shadow-xs">
          <Icon name="cloudSlash" size={26} className="mx-auto mb-2.5 text-[var(--label-3)]" />
          <p className="m-0 text-[13px] font-bold text-[var(--label-2)]">{error}</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-[var(--border)] bg-[var(--surface)] px-4 py-12 text-center shadow-xs">
          <Icon name="video" size={28} className="mx-auto mb-2.5 text-[var(--label-3)]" />
          <p className="m-0 text-[13px] font-bold text-[var(--label-2)]">
            {emptyHint || (courses.length ? 'دوره‌ای با این فیلترها پیدا نشد.' : 'هنوز دوره‌ای منتشر نشده است.')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
          {visible.map(course => (
            <VideoCourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  )
}
