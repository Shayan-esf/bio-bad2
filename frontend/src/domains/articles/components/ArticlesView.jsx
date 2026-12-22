import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { articleCoverUrl } from '../lib/article-cover.js'
import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import PageHeader from '@shared/ui/PageHeader.jsx'
import PageInfoDialog from '@shared/ui/PageInfoDialog.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { api } from '@shared/api/api.js'
import { useArticlesAccess } from '../hooks/useArticlesAccess.js'
import ArticlesPaywallCard from './ArticlesPaywallCard.jsx'
import ScienceNoteCard from './ScienceNoteCard.jsx'
import { fetchSportsScienceKB } from '../lib/sports-science-client.js'

const CATEGORIES = {
  all: { fa: 'همه', en: 'All' },
  article: { fa: 'مقاله', en: 'Articles', icon: 'note' },
  podcast: { fa: 'پادکست', en: 'Podcasts', icon: 'play' },
  workout_guide: { fa: 'راهنمای تمرین', en: 'Training guides', icon: 'dumbbell' },
  nutrition: { fa: 'تغذیه', en: 'Nutrition', icon: 'tag' },
}

function ArticleCard({ article, featured = false, isFa }) {
  const category = CATEGORIES[article.category] || CATEGORIES.article
  const cover = publicMediaUrl(articleCoverUrl(article))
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
            {t("Featured")}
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
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const [scienceNotes, setScienceNotes] = useState([])
  const requestUrl = `/api/articles${category === 'all' && !query ? '' : `?${new URLSearchParams([
    ...(category !== 'all' ? [['category', category]] : []),
    ...(query ? [['q', query]] : []),
  ])}`}`

  useEffect(() => {
    if (!canViewArticles) return
    let active = true
    const kbCategory = category === 'nutrition' ? 'nutrition' : (category === 'workout_guide' ? 'training' : null)
    fetchSportsScienceKB({ query, category: kbCategory, limit: 6 }).then(items => {
      if (active) setScienceNotes(items)
    })
    return () => { active = false }
  }, [canViewArticles, category, query])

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
      <PageHeader
        title={t("Knowledge Hub")}
        icon="note"
        iconSize="sm"
        iconColor="blue"
        backAriaLabel={t("Back")}
        onInfo={() => setShowInfoDialog(true)}
        infoTitle={t("Knowledge Hub guide")}
      />

      <div className="mb-5">

        <form
          role="search"
          onSubmit={event => {
            event.preventDefault()
            setQuery(search.trim())
          }}
          className="flex min-h-11 items-center gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface)] px-1 focus-within:border-blue-500"
        >
          <button type="submit" className="grid size-10 shrink-0 place-items-center rounded-lg border-0 bg-transparent text-[var(--label-2)]" aria-label={t("Search")}>
            <Icon name="magnifier" size={17} />
          </button>
          <input
            type="text"
            inputMode="search"
            value={search}
            onChange={event => setSearch(event.target.value)}
            aria-label={t("Search the Knowledge Hub")}
            placeholder={t("Search the Knowledge Hub")}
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
              aria-label={t("Clear search")}
            >
              <Icon name="xmark" size={16} />
            </button>
          )}
        </form>

        <div role="group" aria-label={t("Content type")} className="mt-2 flex flex-wrap gap-x-1 gap-y-0.5">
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
      </div>

      {loading || articles.length === 0 ? (
        <div role="status" className="py-12 text-center text-sm text-[var(--label-2)]">
          {loading
            ? (t("Loading…"))
            : results.error
              ? (t("Could not load content."))
              : (t("No content found."))}
        </div>
      ) : (
        <div className="grid gap-2">
          {featured && <ArticleCard article={featured} featured isFa={isFa} />}
          {articles.filter(article => article.id !== featured?.id).map(article => (
            <ArticleCard key={article.id} article={article} isFa={isFa} />
          ))}
        </div>
      )}

      {scienceNotes.length > 0 && (
        <section className="mt-6 mb-4" aria-label={isFa ? 'بانک شواهد علمی تمرین' : 'Sports science evidence notes'}>
          <h2 className="mb-2.5 text-sm font-black text-[var(--label)]">
            {isFa ? 'خلاصه‌های علمی مستند' : 'Evidence-Based Science Notes'}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {scienceNotes.map(entry => (
              <ScienceNoteCard key={entry.id} entry={entry} compact />
            ))}
          </div>
        </section>
      )}

      <PageInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
        isFa={isFa}
        icon="note"
        tone="blue"
        category={t("Articles, podcasts, and guides")}
        title={t("About the Knowledge Hub")}
        bannerText={isFa
          ? 'اینجا محتوای آموزشی و کاربردی مرتبط با تمرین و سلامت را پیدا می‌کنی. دسته‌بندی یا جست‌وجو را انتخاب کن و برای خواندن یا شنیدن، یک مورد را باز کن.'
          : 'Find practical learning content about training and health. Choose a category or search, then open an item to read or listen.'}
        pillars={[
          {
            tone: 'blue',
            icon: 'magnifier',
            tag: t("Find content"),
            title: t("Search and browse"),
            desc: t("Use search and the filters at the top to narrow the list."),
          },
          {
            tone: 'purple',
            icon: 'note',
            tag: t("Learn"),
            title: t("Articles and training guides"),
            desc: t("Open an item to read its full details and practical guidance."),
          },
          {
            tone: 'cyan',
            icon: 'play',
            tag: t("Listen"),
            title: t("Podcasts"),
            desc: t("Choose podcasts from this list and check their duration before opening."),
          },
        ]}
      />
    </div>
  )
}
