import { useEffect, useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { Icon, PageHeader } from '@shared/ui'
import { toFaNum as fa } from '@domains/nutrition/features/calories/calorie-data.js'
import RecipeBuilderSheet from './recipes/RecipeBuilderSheet.jsx'
import RecipeFilters, { activeFilters, defaultFilters } from './recipes/RecipeFilters.jsx'
import { categories, CategoryIcon, RecipeImage, RecipeStatus, SaveButton, useRecipeFavorites } from './recipes/RecipeUI.jsx'

const initial = { q: '', category: 'all', sortBy: '', collection: '', filters: defaultFilters }
const sorts = { '': 'پیشنهادی', time_asc: 'سریع‌ترین', protein_desc: 'بیشترین پروتئین', kcal_asc: 'کمترین کالری' }
// A single history entry is enough to restore the previous search after reading a recipe.
let lastBrowse

const pageSize = 60
function queryString({ q, category, sortBy, collection, filters }, localIds) {
  const params = new URLSearchParams({ limit: String(pageSize), view: 'cards' })
  if (q.trim()) params.set('q', q.trim())
  if (category !== 'all') params.set('category', category)
  if (collection === 'mine') params.set('scope', 'mine')
  if (collection === 'saved') {
    params.set('favoritesOnly', 'true')
    if (localIds) params.set('localFavorites', localIds)
  }
  if (sortBy) params.set('sortBy', sortBy)
  for (const [key, value] of Object.entries(filters)) {
    if (value && String(value)) params.set(key, String(value))
  }
  return params.toString()
}

function useRecipes(query, retry, visible) {
  const [result, setResult] = useState(null)
  const current = result?.query === query && result.retry === retry ? result : null
  const offset = current?.recipes?.length || 0
  const needsPage = !current || (!current.error && offset < current.total && offset <= visible)
  useEffect(() => {
    if (!needsPage) return
    let active = true
    const timer = setTimeout(async () => {
      try {
        const page = await api('/api/recipes?' + query + '&offset=' + offset)
        if (!active) return
        setResult(prev => ({
          recipes: offset ? [...prev.recipes, ...page.recipes] : page.recipes,
          total: page.recipes.length ? page.total ?? page.recipes.length : offset,
          query, retry,
        }))
      } catch {
        if (active) setResult(prev => ({ ...(offset ? prev : {}), error: 'دریافت دستورها ممکن نشد.', query, retry }))
      }
    }, !offset && new URLSearchParams(query).has('q') ? 220 : 0)
    return () => { active = false; clearTimeout(timer) }
  }, [query, retry, needsPage, offset])
  return current && { ...current, loadingMore: needsPage, retryPage: () => setResult({ ...current, error: null }) }
}

// Interleave categories so the first screen gives a taste of the whole cookbook.
function mixCategories(recipes) {
  const seen = new Map()
  const rows = []
  for (const recipe of recipes) {
    const n = seen.get(recipe.category) || 0
    if (!rows[n]) rows[n] = []
    rows[n].push(recipe)
    seen.set(recipe.category, n + 1)
  }
  return rows.flat()
}

const PACKS = [
  { id: 'protein', title: 'پرپروتئین', sub: 'عضله‌سازی و سیری', icon: 'flame', tone: 'pack-emerald', patch: { filters: { ...defaultFilters, dietTag: 'high_protein' } } },
  { id: 'fast', title: 'زیر ۲۰ دقیقه', sub: 'سریع و بی‌دردسر', icon: 'clock', tone: 'pack-amber', patch: { filters: { ...defaultFilters, maxMinutes: '20' } } },
  { id: 'light', title: 'کم‌کالری', sub: 'مناسب کاهش وزن', icon: 'scale', tone: 'pack-sky', patch: { sortBy: 'kcal_asc' } },
  { id: 'veg', title: 'گیاهی و سبک', sub: 'بدون گوشت و تازه', icon: 'sparkles', tone: 'pack-sage', patch: { filters: { ...defaultFilters, dietTag: 'vegetarian' } } },
]

function RecipeCard({ recipe, featured, favorites, onOpen, badge }) {
  const { titleFa, totalMinutes, perServing } = recipe
  const pill = badge ?? (totalMinutes > 0 ? { icon: 'clock', text: fa(totalMinutes) + ' دقیقه' } : null)
  return (
    <article className={featured ? 'rc-feature' : recipe.hasSteps ? 'rc-card' : 'rc-card rc-compact'}>
      <Link to={'/recipes/' + encodeURIComponent(recipe.id)} state={{ fromRecipes: true }} onClick={onOpen}>
        <div className="rc-media">
          <RecipeImage recipe={recipe} eager={featured} />
          {featured && <span className="rc-pick"><Icon name="sparkles" size={17} />پیشنهاد امروز</span>}
        </div>
        <div className="rc-card-copy">
          <h3>{titleFa}</h3>
          {!featured && recipe.hasSteps && pill && <span className="rc-card-sub">{pill.text}</span>}
          {!recipe.hasSteps && <small>مواد و ارزش غذایی{totalMinutes > 0 && ' · ' + fa(totalMinutes) + ' دقیقه'}</small>}
          {featured && (
            <div className="rc-meta">
              {totalMinutes > 0 && <span><Icon name="clock" size={17} />{fa(totalMinutes)} دقیقه</span>}
              <span><Icon name="flame" size={17} />{fa(perServing.kcal)} کالری</span>
              <span>{fa(Math.round(perServing.protein))} گرم پروتئین</span>
            </div>
          )}
          {featured && <span className="rc-go"><Icon name="arrowLeft" size={21} /></span>}
        </div>
      </Link>
      <SaveButton recipe={recipe} favorites={favorites} />
    </article>
  )
}

function RecipeShelf({ title, items, onAll, cardProps, badgeOf }) {
  if (!items.length) return null
  return (
    <section className="rc-shelf" aria-label={title}>
      <div className="rc-between rc-shelf-head">
        <h2>{title}</h2>
        {onAll && (
          <button type="button" className="rc-all-btn" onClick={onAll}>
            همه<Icon name="chevronLeft" size={15} />
          </button>
        )}
      </div>
      <div className="rc-rail">
        {items.map(recipe => (
          <RecipeCard key={recipe.id} recipe={recipe} {...cardProps} badge={badgeOf?.(recipe)} />
        ))}
      </div>
    </section>
  )
}

export default function RecipesView() {
  const nav = useNavigate()
  const { key } = useLocation()
  const toast = useUI(s => s.toast)
  const restore = useRef(lastBrowse?.key === key ? lastBrowse : null)
  const [browse, setBrowse] = useState(restore.current?.browse || initial)
  const [dialog, setDialog] = useState('')
  const [retry, setRetry] = useState(0)
  const [visible, setVisible] = useState(restore.current?.visible || 16)
  const search = useRef(null)
  const strip = useRef(null)
  const favorites = useRecipeFavorites()
  const { q, category, sortBy, collection, filters } = browse
  const result = useRecipes(queryString(browse, favorites.localIds), retry, visible)
  const chips = activeFilters(filters)
  const saved = collection === 'saved'
  const mine = collection === 'mine'
  const discover = !collection && !q.trim() && !sortBy && !chips.length && category === 'all'

  useEffect(() => {
    if (!restore.current || !result?.recipes || result.loadingMore) return
    const { y, x } = restore.current
    restore.current = null
    strip.current.scrollLeft = x
    window.scrollTo(0, y)
  }, [result])

  function change(patch) {
    setBrowse(prev => ({ ...prev, ...patch }))
    setVisible(16)
    restore.current = null
    if (patch.category === 'all') strip.current.scrollLeft = 0
  }

  function open() {
    lastBrowse = { key, browse, visible, y: window.scrollY, x: strip.current.scrollLeft }
  }

  const recipes = result?.recipes || []
  const list = saved ? recipes.filter(favorites.isSaved) : recipes
  const pool = list.filter(r => r.owner !== 'user' && r.hasSteps)
  const day = Number(todayISO().replaceAll('-', ''))
  const pick = !mine && !saved && pool.length && (discover || list.length > 1)
    ? (sortBy ? pool[0] : pool[day % pool.length])
    : null
  const cards = discover
    ? [...mixCategories(list.filter(r => r !== pick && r.hasSteps)), ...list.filter(r => !r.hasSteps)]
    : list.filter(r => r !== pick)
  const shelves = discover && pool.length > 3 ? [
    {
      id: 'featured_mix',
      title: 'برگزیدهٔ امروز',
      items: mixCategories(pool.filter(r => r !== pick)).slice(0, 10),
      onAll: () => document.getElementById('rc-all-grid')?.scrollIntoView({ behavior: 'smooth' }),
    },
    {
      id: 'high_protein',
      title: 'پرپروتئین‌ترین‌ها',
      items: [...pool].sort((a, b) => (b.perServing?.protein || 0) - (a.perServing?.protein || 0)).slice(0, 10),
      onAll: () => change({ sortBy: 'protein_desc' }),
      badgeOf: r => r.perServing?.protein > 0 ? { icon: 'flame', text: fa(Math.round(r.perServing.protein)) + ' گرم پروتئین' } : null,
    },
    {
      id: 'fastest',
      title: 'سریع‌ترین‌ها',
      items: pool.filter(r => r.totalMinutes > 0).sort((a, b) => a.totalMinutes - b.totalMinutes).slice(0, 10),
      onAll: () => change({ sortBy: 'time_asc' }),
    },
    {
      id: 'light',
      title: 'کم‌کالری‌ها',
      items: pool.filter(r => r.perServing?.kcal > 0).sort((a, b) => a.perServing.kcal - b.perServing.kcal).slice(0, 10),
      onAll: () => change({ sortBy: 'kcal_asc' }),
      badgeOf: r => ({ icon: 'scale', text: fa(Math.round(r.perServing.kcal)) + ' کالری' }),
    },
  ] : []
  const title = saved ? 'علاقه‌مندی‌ها' : mine ? 'دستورهای من' : q.trim() || chips.length ? 'نتیجهٔ جست‌وجو' : category === 'all' ? 'همهٔ دستورها' : categories[category]
  const cardProps = { favorites, onOpen: open }

  return (
    <div className="rc rc-browse" dir="rtl">
      <PageHeader title="دستور پخت" icon="utensils" iconColor="mint" sticky={false}
        onBack={() => window.history.state?.idx > 0 ? nav(-1) : nav('/nutrition-care', { replace: true })}
        actions={
          <button type="button" aria-label="علاقه‌مندی‌ها" title="علاقه‌مندی‌ها" aria-pressed={saved}
            className="iconbtn page-header-btn rc-fav-btn" onClick={() => change({ collection: saved ? '' : 'saved' })}>
            <Icon name={saved ? 'heartFill' : 'heart'} style={{ fontSize: 16 }} />
          </button>
        }
      />
      <div className="rc-tools">
        <div className="rc-search">
          <Icon name="magnifier" size={21} />
          <input ref={search} type="search" placeholder="جست‌وجوی غذا یا مواد اولیه" aria-label="جست‌وجوی غذا یا مواد اولیه"
            value={q} onChange={e => change({ q: e.target.value })} enterKeyHint="search"
            onKeyDown={e => { if (e.key === 'Enter') e.currentTarget.blur() }} />
          {q && <button aria-label="پاک کردن جست‌وجو" onClick={() => { change({ q: '' }); search.current.focus() }}><Icon name="x" size={19} /></button>}
        </div>
        <button className="rc-filter" aria-label="فیلتر دستورها" aria-haspopup="dialog" onClick={() => setDialog('filter')}>
          <Icon name="filter" size={22} />{chips.length > 0 && <span>{fa(chips.length)}</span>}
        </button>
      </div>
      <div ref={strip} className="rc-strip" role="group" aria-label="دسته‌بندی غذا">
        {Object.entries(categories).map(([id, label]) => (
          <button type="button" key={id} aria-pressed={id === category} onClick={event => {
            change({ category: id })
            event.currentTarget.scrollIntoView({ block: 'nearest', inline: 'nearest' })
          }}>
            <CategoryIcon id={id} />
            <span>{label}</span>
          </button>
        ))}
      </div>
      {chips.length > 0 && (
        <div className="rc-options rc-applied">
          {chips.map(({ label, change: patch }, index) => (
            <button key={index} onClick={() => change({ filters: { ...filters, ...patch } })}>{label}<Icon name="x" size={15} /></button>
          ))}
          <button onClick={() => change({ filters: defaultFilters })}>حذف فیلترها</button>
        </div>
      )}
      {!result?.recipes ? <RecipeStatus error={result?.error} onRetry={() => setRetry(t => t + 1)} /> : (
        <>
          {pick && <RecipeCard recipe={pick} featured {...cardProps} />}
          {discover && pool.length > 0 && (
            <section className="rc-packs-sec" aria-label="پکیج‌های پیشنهادی">
              <div className="rc-packs">
                {PACKS.map(pack => (
                  <button key={pack.id} type="button" className={'rc-pack ' + pack.tone} onClick={() => change(pack.patch)}>
                    <span className="rc-pack-ic"><Icon name={pack.icon} size={18} /></span>
                    <strong>{pack.title}</strong>
                    <span>{pack.sub}</span>
                  </button>
                ))}
              </div>
            </section>
          )}
          {shelves.map(shelf => (
            <RecipeShelf key={shelf.id} title={shelf.title} items={shelf.items} onAll={shelf.onAll}
              badgeOf={shelf.badgeOf} cardProps={cardProps} />
          ))}
          <div id="rc-all-grid" className="rc-between rc-list-heading">
            <h2 aria-live="polite">{title} <small>{fa(result.total - recipes.length + list.length)}</small></h2>
            <label className="rc-sort">
              <Icon name="chevronsUpDown" size={17} />
              {sorts[sortBy]}
              <select aria-label="مرتب‌سازی" value={sortBy} onChange={e => change({ sortBy: e.target.value })}>
                {Object.entries(sorts).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
          </div>
          <div className="rc-between rc-subhead">
            <span>ارزش غذایی هر پرس</span>
            <button onClick={() => change({ collection: mine ? '' : 'mine' })}>
              <Icon name="book" size={17} />{mine ? 'همهٔ دستورها' : 'دستورهای من'}
            </button>
          </div>
          {!list.length && (
            <div className="rc-status">
              <Icon name={saved ? 'heart' : 'magnifier'} size={34} />
              <strong>{saved && !q && !chips.length && category === 'all' ? 'هنوز غذایی را نشان نکرده‌اید' : 'دستوری پیدا نشد'}</strong>
              <p>{saved ? 'با لمس نشان روی هر غذا، آن را اینجا نگه دارید.' : mine ? 'دستور شخصی خودتان را بسازید.' : 'نام دیگری را امتحان کنید یا فیلترها را بردارید.'}</p>
              {mine && <button className="rc-primary" onClick={() => setDialog('build')}>ساخت دستور پخت</button>}
              <button className="rc-secondary" onClick={() => change(initial)}>نمایش همهٔ دستورها</button>
            </div>
          )}
          <div className="rc-grid">
            {cards.slice(0, visible).map(recipe => <RecipeCard key={recipe.id} recipe={recipe} {...cardProps} />)}
          </div>
          {result.error ? <RecipeStatus error={result.error} onRetry={result.retryPage} /> : result.loadingMore ? (
            <p className="rc-more" role="status">در حال دریافت دستورها…</p>
          ) : visible < cards.length && (
            <button className="rc-more rc-secondary" onClick={() => setVisible(n => n + 16)}>دستورهای بیشتر<Icon name="chevronDown" size={18} /></button>
          )}
        </>
      )}
      {dialog === 'filter' && <RecipeFilters filters={filters} onClose={() => setDialog('')}
        onApply={next => { change({ filters: next }); setDialog('') }} />}
      {dialog === 'build' && <RecipeBuilderSheet onClose={() => setDialog('')} onCreated={created => {
        toast?.('«' + created.titleFa + '» ذخیره شد')
        change({ ...initial, collection: 'mine' })
        setRetry(t => t + 1)
      }} />}
    </div>
  )
}
