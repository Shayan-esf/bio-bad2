import { useState } from 'react'
import { exerciseDetailSheet } from '@app/sheets.jsx'
import { allExercises, normalizeStr, searchExercises } from '@domains/exercises/lib/exercises.js'
import { DAYN, todayISO, trRoutineName } from '@shared/lib/i18n/format.js'
import { exerciseNameFor, t } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { dayRow } from './day-row.jsx'

const PAGE_SIZE = 5
const normalize = value => normalizeStr(value).replace(/ي/g, 'ی').replace(/ك/g, 'ک').replace(/‌/g, ' ')
const pill = 'min-h-11 rounded-xl border border-[var(--sep)] px-3 text-xs font-bold cursor-pointer'

export default function FixedWeekSearch({ order, dayRoutines, scope }) {
  const { S, isFa } = scope
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const keyword = normalize(query).trim()
  const tokens = keyword.split(/\s+/)
  const today = new Date(todayISO() + 'T12:00:00').getDay()
  const shortcuts = [
    { id: 'all', label: isFa ? 'کل هفته' : 'Full week' },
    { id: 'today', label: isFa ? 'امروز' : 'Today' },
    { id: 'planned', label: isFa ? 'روزهای تمرین' : 'Training days' },
  ]
  const days = order.map(day => ({ day, routines: dayRoutines(day) }))
  const catalogue = keyword
    ? [...new Map(allExercises(S).reverse().map(exercise => [exercise.id, exercise])).values()].reverse()
    : []
  const results = keyword ? searchExercises(catalogue, keyword) : []
  const exerciseIds = new Set(results.map(exercise => exercise.id))
  const visibleDays = days.filter(({ day, routines }) => {
    if (filter === 'today' && day !== today) return false
    if (filter === 'planned' && !routines.length) return false
    if (!keyword) return true
    const names = normalize([DAYN[day], t(DAYN[day]), ...routines.flatMap(routine => [
      routine.name, trRoutineName(routine.name),
    ])].join(' '))
    return tokens.every(token => names.includes(token))
      || routines.some(routine => routine.ex?.some(item => exerciseIds.has(item.id)))
  })

  const changeQuery = value => {
    setQuery(value)
    setLimit(PAGE_SIZE)
  }
  const searchLabel = isFa ? 'جست‌وجوی روز، روتین یا حرکت' : 'Search days, routines or exercises'

  return (
    <>
      <div role="group" aria-label={isFa ? 'میانبرهای هفته' : 'Week shortcuts'} className="flex flex-wrap gap-1.5">
        {shortcuts.map(({ id, label }) => (
          <button
            key={id}
            type="button"
            aria-pressed={filter === id}
            className={`${pill} ${filter === id ? 'bg-[var(--primary-action)] text-[var(--on-primary)]' : 'bg-[var(--surface)] text-[var(--label-1)]'}`}
            onClick={() => setFilter(id)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex min-h-11 items-center gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 focus-within:ring-2 focus-within:ring-[var(--primary-action)]">
        <Icon name="search" size={16} aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={event => changeQuery(event.target.value)}
          aria-label={searchLabel}
          placeholder={searchLabel}
          className="min-w-0 flex-1 self-stretch bg-transparent text-sm text-[var(--label-1)] outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button type="button" className="min-h-11 px-1 text-xs font-bold" onClick={() => changeQuery('')}>
            {isFa ? 'پاک کردن' : 'Clear'}
          </button>
        )}
      </div>
      <div className="flex flex-col gap-2">
        {visibleDays.map(({ day, routines }) => dayRow(day, routines, scope))}
        {!visibleDays.length && (
          <p role="status" className="m-0 rounded-xl bg-[var(--surface-2)] p-3 text-sm text-[var(--label-2)]">
            {keyword
              ? (isFa ? 'در برنامهٔ هفته نتیجه‌ای پیدا نشد.' : 'No matches in the weekly schedule.')
              : (isFa ? 'روز تمرینی در برنامهٔ هفته ثبت نشده است.' : 'No training days are scheduled this week.')}
          </p>
        )}
      </div>
      {keyword && (
        <section className="flex flex-col gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface)] p-3">
          <h5 className="m-0 text-xs font-extrabold text-[var(--label-1)]">
            {isFa ? 'بانک حرکات' : 'Exercise catalogue'}
          </h5>
          {results.slice(0, limit).map(exercise => (
            <button
              key={exercise.id}
              type="button"
              onClick={() => exerciseDetailSheet(exercise)}
              className="min-h-11 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-start text-sm font-semibold text-[var(--label-1)]"
            >
              {exerciseNameFor(exercise)}
            </button>
          ))}
          {!results.length && (
            <p role="status" className="m-0 text-sm text-[var(--label-2)]">
              {isFa ? 'حرکتی با این عبارت پیدا نشد.' : 'No exercises match your search.'}
            </p>
          )}
          {limit < results.length && (
            <button type="button" className={`${pill} self-start`} onClick={() => setLimit(count => count + PAGE_SIZE)}>
              {isFa ? 'حرکت‌های بیشتر' : 'More exercises'}
            </button>
          )}
        </section>
      )}
    </>
  )
}
