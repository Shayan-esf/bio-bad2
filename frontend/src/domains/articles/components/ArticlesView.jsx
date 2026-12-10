import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import { useArticlesAccess } from '../hooks/useArticlesAccess.js'
import ArticlesPaywallCard from './ArticlesPaywallCard.jsx'

const CATEGORIES = {
  all: { fa: 'همه', en: 'All' },
  article: { fa: 'مقاله', en: 'Articles', icon: 'note' },
  podcast: { fa: 'پادکست', en: 'Podcasts', icon: 'play' },
  workout_guide: { fa: 'راهنمای تمرین', en: 'Training guides', icon: 'dumbbell' },
  nutrition: { fa: 'تغذیه', en: 'Nutrition', icon: 'tag' },
}

function ArticleCard({ article, featured = false, isFa }) {
  const category = CATEGORIES[article.category] || CATEGORIES.article
  const cover = publicMediaUrl(article.coverImage)
  const duration = (article.category === 'podcast' && article.duration) ||
    (article.readTime > 0 && (isFa ? `${toPersianDigits(article.readTime)} دقیقه` : `${article.readTime} min`))

  return (
    <Link
      to={`/articles/${article.id}`}
      className={`flex min-w-0 items-center gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-2.5 text-start no-underline transition-colors hover:border-blue-500/45 focus-visible:outline-2 focus-visible:outline-blue-500 ${featured ? 'mb-1' : ''}`}
    >
      <div className={`grid shrink-0 place-items-center overflow-hidden rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 ${featured ? 'size-20 sm:size-24' : 'size-14 sm:size-16'}`}>
        {cover ? (
          <img src={cover} alt="" loading={featured ? 'eager' : 'lazy'} className="size-full object-cover" />
        ) : (
          <Icon name={category.icon} size={20} aria-hidden="true" />
        )}
      </div>
      <div className="min-w-0 flex-1">
        {featured && (
          <div className="mb-1 text-[11px] font-semibold text-blue-700 dark:text-blue-300">
            {isFa ? 'پیشنهاد ویژه' : 'Featured'}
          </div>
        )}
        <h2 className={`m-0 line-clamp-2 font-semibold leading-snug text-[var(--label)] ${featured ? 'text-base' : 'text-sm'}`}>
          {article.title}
        </h2>
        <div className="mt-1 flex flex-wrap items-center gap-x-1.5 text-xs text-[var(--label-2)]">
          <span>{(isFa && article.categoryTitleFa) || category[isFa ? 'fa' : 'en']}</span>
          {duration && <>
            <span aria-hidden="true">·</span>
            <span>{isFa ? toPersianDigits(duration) : duration}</span>
          </>}
        </div>
      </div>
    </Link>
  )
}

export default function ArticlesView() {
  const isFa = baseLang(getLang()) === 'fa'
  const canViewArticles = useArticlesAccess()
  const [results, setResults] = useState(null)
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [query, setQuery] = useState('')
  const requestUrl = `/api/articles${category === 'all' && !query ? '' : `?${new URLSearchParams([
    ...(category !== 'all' ? [['category', category]] : []),
    ...(query ? [['q', query]] : []),
  ])}`}`

  useEffect(() => {
    if (!canViewArticles) return
    let active = true
    api(requestUrl)
      .then(res => {
        if (active) setResults({ url: requestUrl, articles: res?.articles || [] })
      })
      .catch(error => {
        console.error('Failed to load articles:', error)
        if (active) setResults({ url: requestUrl, articles: [], error: true })
      })
    return () => { active = false }
  }, [canViewArticles, requestUrl])

  if (!canViewArticles) return <ArticlesPaywallCard />

  const loading = results?.url !== requestUrl
  const articles = loading ? [] : results.articles
  const featured = !query && category === 'all' && (articles.find(article => article.featured) || articles[0])

  return (
    <div className="narrow pb-24" dir={isFa ? 'rtl' : 'ltr'}>
      <header className="mb-5">
        <PageHeader
          title={isFa ? 'مرکز دانش' : 'Knowledge Hub'}
          icon="note"
          iconSize="sm"
          iconColor="blue"
          sticky={false}
          backAriaLabel={isFa ? 'بازگشت' : 'Back'}
        />

        <form
          role="search"
          onSubmit={event => {
            event.preventDefault()
            setQuery(search.trim())
          }}
          className="flex min-h-11 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-1 focus-within:border-blue-500"
        >
          <button type="submit" className="grid size-10 shrink-0 place-items-center rounded-lg border-0 bg-transparent text-[var(--label-2)]" aria-label={isFa ? 'جست‌وجو' : 'Search'}>
            <Icon name="magnifier" size={17} />
          </button>
          <input
            type="text"
            inputMode="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            aria-label={isFa ? 'جست‌وجوی مرکز دانش' : 'Search the Knowledge Hub'}
            placeholder={isFa ? 'جست‌وجو در مرکز دانش' : 'Search the Knowledge Hub'}
            className="min-w-0 flex-1 border-0 bg-transparent p-0 text-sm text-[var(--label)] outline-none"
          />
          {(search || query) && (
            <button
              type="button"
              onClick={() => {
                setSearch('')
                setQuery('')
              }}
              className="grid size-10 shrink-0 place-items-center rounded-lg border-0 bg-transparent text-[var(--label-2)]"
              aria-label={isFa ? 'پاک کردن جست‌وجو' : 'Clear search'}
            >
              <Icon name="xmark" size={16} />
            </button>
          )}
        </form>

        <div role="group" aria-label={isFa ? 'نوع محتوا' : 'Content type'} className="mt-2 flex flex-wrap gap-x-1 gap-y-0.5">
          {Object.entries(CATEGORIES).map(([key, label]) => (
            <button
              key={key}
              type="button"
              aria-pressed={category === key}
              onClick={() => {
                setCategory(key)
                setQuery(search.trim())
              }}
              className={`min-h-10 rounded-lg border-0 px-2.5 text-xs font-medium transition-colors ${category === key ? 'bg-blue-500/12 text-blue-700 dark:text-blue-300' : 'bg-transparent text-[var(--label-2)] hover:bg-[var(--surface-2)]'}`}
            >
              {label[isFa ? 'fa' : 'en']}
            </button>
          ))}
        </div>
      </header>

      {loading || articles.length === 0 ? (
        <div role="status" className="py-12 text-center text-sm text-[var(--label-2)]">
          {loading
            ? (isFa ? 'در حال بارگذاری…' : 'Loading…')
            : results.error
              ? (isFa ? 'بارگذاری محتوا انجام نشد.' : 'Could not load content.')
              : (isFa ? 'محتوایی پیدا نشد.' : 'No content found.')}
        </div>
      ) : (
        <div className="grid gap-2">
          {featured && <ArticleCard article={featured} featured isFa={isFa} />}
          {articles.filter(article => article.id !== featured?.id).map(article => (
            <ArticleCard key={article.id} article={article} isFa={isFa} />
          ))}
        </div>
      )}
    </div>
  )
}
