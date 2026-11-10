import { useCallback, useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { courseErrorMessage } from '../lib/errors.js'

export function useVideoCourse(id) {
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    if (!id) return
    try {
      const data = await api(`/api/video-courses/${encodeURIComponent(id)}`)
      setCourse(data?.course || null)
      setError('')
    } catch (err) {
      setCourse(null)
      setError(courseErrorMessage(err, 'دریافت دوره ناموفق بود؛ لطفاً دوباره تلاش کنید.'))
    } finally {
      setLoading(false)
    }
  }, [id])

  useEffect(() => {
    setLoading(true)
    refresh().catch(() => {})
  }, [refresh])

  return { course, loading, error, refresh, setCourse }
}
