import { useCallback, useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'

// The shared coach-module pack library, read and written through the admin packs routes. Applying
// a pack is not this hook's job — the panel hands a pack's `features` map to setCoachFeatures.
export function useCoachFeaturePacks({ toast }) {
  const [packs, setPacks] = useState([])
  const [loading, setLoading] = useState(true)

  const loadPacks = useCallback(async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/coaches/feature-packs')
      setPacks(Array.isArray(res?.packs) ? res.packs : [])
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری پکهای ماژول')
    } finally {
      setLoading(false)
    }
  }, [toast])

  useEffect(() => { loadPacks() }, [loadPacks])

  const savePack = useCallback(async ({ id, name, description, features }) => {
    try {
      const res = await api('/api/admin/coaches/feature-packs/save', {
        method: 'POST',
        body: JSON.stringify({ id, name, description, features }),
      })
      if (res && res.ok === false) throw new Error(res.error || 'خطا در ذخیره پک')
      await loadPacks()
      toast(`پک «${name}» ذخیره شد.`)
      return true
    } catch (err) {
      toast(err.message || 'خطا در ذخیره پک')
      return false
    }
  }, [loadPacks, toast])

  const deletePack = useCallback(async pack => {
    try {
      const res = await api('/api/admin/coaches/feature-packs/delete', {
        method: 'POST',
        body: JSON.stringify({ id: pack.id }),
      })
      if (res && res.ok === false) throw new Error(res.error || 'خطا در حذف پک')
      setPacks(prev => prev.filter(p => p.id !== pack.id))
      toast(`پک «${pack.name}» حذف شد.`)
      return true
    } catch (err) {
      toast(err.message || 'خطا در حذف پک')
      return false
    }
  }, [toast])

  return { packs, loading, loadPacks, savePack, deletePack }
}
