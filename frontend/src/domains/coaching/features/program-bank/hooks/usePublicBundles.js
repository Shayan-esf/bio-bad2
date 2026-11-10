import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'

/* The admin's published 360° bundles, for the coach bank. The server already filters drafts;
 * the second filter is for an older server that answered before the flag existed. */
export function usePublicBundles() {
  const [state, setState] = useState({ bundles: [], loading: true, offline: false })

  useEffect(() => {
    let alive = true
    api('/api/program-bundles')
      .then(res => {
        if (!alive) return
        setState({
          bundles: (res?.bundles || []).filter(bundle => bundle?.published !== false),
          loading: false,
          offline: false,
        })
      })
      .catch(() => {
        if (!alive) return
        setState({ bundles: [], loading: false, offline: true })
      })
    return () => { alive = false }
  }, [])

  return state
}
