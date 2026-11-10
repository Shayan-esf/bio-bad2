import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { courseErrorMessage } from '../lib/errors.js'

/* The catalog as the server sees it for this caller. There is no shipped fallback list: a course
   is admin or coach content that only exists on the server, so an empty answer is the honest
   empty state. */
export function useVideoCourses({ coachId = '' } = {}) {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let alive = true
    setLoading(true)
    const query = coachId ? `?coachId=${encodeURIComponent(coachId)}` : ''
    api(`/api/video-courses${query}`)
      .then(data => {
        if (!alive) return
        setCourses(Array.isArray(data?.courses) ? data.courses : [])
        setError('')
      })
      .catch(err => {
        if (!alive) return
        setCourses([])
        setError(courseErrorMessage(err))
      })
      .finally(() => { if (alive) setLoading(false) })
    return () => { alive = false }
  }, [coachId])

  return { courses, loading, error }
}
