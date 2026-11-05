import { useCallback } from 'react'
import { useSearchParams } from 'react-router-dom'
import { normalizePage } from './coach-nav.js'

function writeParam(params, key, value) {
  if (value === undefined) return
  if (value === null || value === '') params.delete(key)
  else params.set(key, String(value))
}

export function useCoachPanelNav() {
  const [params, setParams] = useSearchParams()
  const page = normalizePage(params.get('tab'))
  const traineeId = params.get('trainee') || ''
  const sub = params.get('sub') || ''

  const navigate = useCallback(
    (nextPage, opts = {}) => {
      setParams(
        prev => {
          const next = new URLSearchParams(prev)
          writeParam(next, 'tab', normalizePage(nextPage || page))
          writeParam(next, 'trainee', opts.trainee)
          writeParam(next, 'sub', opts.sub)
          return next
        },
        { replace: opts.replace }
      )
    },
    [page, setParams]
  )

  return { page, traineeId, sub, navigate }
}
