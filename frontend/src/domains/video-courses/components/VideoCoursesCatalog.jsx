import { useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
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
  `shrink-0 whitespace-nowrap rounded-full border px-3.5 py-2 text-[11px] font-bold transition-all ${
    active
      ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
      : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
  }`

function matchesQuery(course, query) {
  if (!query) return true
  const haystack = [course.title, course.subtitle, course.coachName, ...(course.tags || [])]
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
  const [filtersOpen, setFiltersOpen] = useState(false)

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
  }, [courses, query, category, price, level, sort])

  const activeFilters = [category !== 'all', price !== 'all', level !== 'all', sort !== 'newest', !!query.trim()].filter(Boolean).length
  const reset = () => { setCategory('all'); setPrice('all'); setLevel('all'); setSort('newest'); setQuery('') }

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2.5">
        <label className="relative block">
          <Icon
            name="magnifier"
            size={15}
            className="pointer-events-none absolute end-3 top-1/2 -translate-y-1/2 text-[var(--label-3)]"
          />
          <input
            type="search"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="جستجوی دوره، مربی یا موضوع…"
            className="h-11 w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] pe-9 ps-3 text-[11.5px] font-bold text-[var(--label)] outline-hidden transition-colors placeholder:text-[var(--label-3)] focus:border-[var(--purple)]/60"
          />
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setFiltersOpen(open => !open)}
            aria-expanded={filtersOpen}
            className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-extrabold transition-all active:scale-95 ${
              filtersOpen
                ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label)]'
            }`}
          >
            <Icon name="filter" size={14} />
            <span>فیلترها</span>
            {activeFilters > 0 && (
              <span className={`flex h-[17px] min-w-[17px] items-center justify-center rounded-full px-1 text-[10px] font-black ${
                filtersOpen ? 'bg-[var(--surface)] text-[var(--label)]' : 'bg-[var(--label)] text-[var(--surface)]'
              }`}>
                {toPersianDigits(activeFilters)}
              </span>
            )}
            <Icon name="chevronDown" size={11} className={`transition-transform duration-200 ${filtersOpen ? 'rotate-180' : ''}`} />
          </button>

          {activeFilters > 0 && (
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-10 items-center gap-1 rounded-xl px-2 text-[11px] font-bold text-[var(--label-2)]"
            >
              <Icon name="xmark" size={11} />
              <span>پاک کردن</span>
            </button>
          )}

          <span className="ms-auto whitespace-nowrap text-[11px] font-bold text-[var(--label-3)]">
            {loading ? 'در حال دریافت…' : `${toPersianDigits(visible.length)} دوره`}
          </span>
        </div>

        {filtersOpen && (
          <div className="space-y-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
            {categories.length > 1 && (
              <div>
                <span className="mb-2 block text-[11px] font-extrabold text-[var(--label-3)]">دسته‌بندی</span>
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
              <span className="mb-2 block text-[11px] font-extrabold text-[var(--label-3)]">نوع دسترسی</span>
              <div className="grid grid-cols-3 gap-2">
                {PRICE_FILTERS.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setPrice(option.id)}
                    className={`h-10 rounded-xl border text-[11px] font-bold transition-all ${
                      price === option.id
                        ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
                    }`}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>

            {levels.length > 1 && (
              <div>
                <span className="mb-2 block text-[11px] font-extrabold text-[var(--label-3)]">سطح</span>
                <div className="flex flex-wrap gap-2">
                  <button type="button" onClick={() => setLevel('all')} className={chip(level === 'all')}>همه</button>
                  {levels.map(item => (
                    <button key={item} type="button" onClick={() => setLevel(item)} className={chip(level === item)}>{item}</button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <span className="mb-2 block text-[11px] font-extrabold text-[var(--label-3)]">ترتیب نمایش</span>
              <div className="grid grid-cols-3 gap-2">
                {SORTS.map(option => (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSort(option.id)}
                    className={`h-10 rounded-xl border text-[11px] font-bold transition-all ${
                      sort === option.id
                        ? 'border-[var(--label)] bg-[var(--label)] text-[var(--surface)]'
                        : 'border-[var(--border)] bg-[var(--surface)] text-[var(--label-2)]'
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
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2, 3].map(index => (
            <div key={index} className="h-60 animate-pulse rounded-2xl border border-[var(--border)] bg-[var(--surface-2)]" />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-12 text-center">
          <Icon name="cloudSlash" size={24} className="mx-auto mb-2 text-[var(--label-3)]" />
          <p className="m-0 text-xs font-bold text-[var(--label-2)]">{error}</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface-2)] px-4 py-12 text-center">
          <Icon name="video" size={26} className="mx-auto mb-2 text-[var(--label-3)]" />
          <p className="m-0 text-xs font-bold text-[var(--label-2)]">
            {emptyHint || (courses.length ? 'دوره‌ای با این فیلترها پیدا نشد.' : 'هنوز دوره‌ای منتشر نشده است.')}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map(course => (
            <VideoCourseCard key={course.id} course={course} />
          ))}
        </div>
      )}
    </div>
  )
}
