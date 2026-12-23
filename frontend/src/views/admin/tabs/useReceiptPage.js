import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'

const endpoint = '/api/admin/subscription-receipts'

export function useReceiptPage(active) {
  const [filter, selectFilter] = useState('pending')
  const [search, setQuery] = useState('')
  const [history, setHistory] = useState([])
  const [page, setPage] = useState(null)
  const [error, setError] = useState(false)
  const [loading, setLoading] = useState(true)
  const [revision, setRevision] = useState(0)
  const after = history.at(-1)

  useEffect(() => {
    let alive = true
    setLoading(true)
    setError(false)
    const params = new URLSearchParams({ view: active ? 'list' : 'counts', limit: '15' })
    if (filter !== 'all') params.set('status', filter)
    if (search.trim()) params.set('q', search.trim())
    if (after) params.set('after', after)
    const timer = setTimeout(async () => {
      try {
        const result = await api(endpoint + '?' + params)
        if (!alive) return
        if (active && after && !result.receipts.length) setHistory(items => items.slice(0, -1))
        setPage(result)
      } catch {
        if (alive) setError(true)
      } finally {
        if (alive) setLoading(false)
      }
    }, search ? 250 : 0)
    return () => { alive = false; clearTimeout(timer) }
  }, [active, filter, search, after, revision])

  return {
    receipts: page?.receipts || [],
    counts: page?.counts || {},
    filter, search, loading, error,
    setFilter(value) { setHistory([]); selectFilter(value) },
    setSearch(value) { setHistory([]); setQuery(value) },
    onRefresh() { setHistory([]); setRevision(v => v + 1) },
    previous: after ? () => setHistory(items => items.slice(0, -1)) : null,
    next: page?.hasMore ? () => setHistory(items => [...items, page.receipts.at(-1).id]) : null,
    pageNumber: history.length + 1,
  }
}
