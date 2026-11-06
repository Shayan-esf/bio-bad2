import { useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'

export function useChangelogDirectory({ toast }) {
  const [changelogs, setChangelogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

  const loadChangelogs = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/changelogs')
      if (res?.changelogs) {
        setChangelogs(res.changelogs)
      }
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری نسخه‌ها')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadChangelogs()
  }, [])

  const handleDelete = (id, ver) => {
    confirmSheet({
      title: 'حذف اطلاعات نسخه',
      message: `آیا از حذف اطلاعات نسخه ${ver} اطمینان دارید؟`,
      confirmText: 'حذف',
      danger: true,
      onConfirm: async () => {
        try {
          await api('/api/admin/changelog/delete', {
            method: 'POST',
            body: JSON.stringify({ id }),
          })
          toast(`نسخه ${ver} حذف شد.`)
          loadChangelogs()
        } catch (err) {
          toast(err.message || 'خطا در حذف نسخه')
        }
      },
    })
  }

  const handleToggleActive = async (item) => {
    try {
      await api('/api/admin/changelog', {
        method: 'POST',
        body: JSON.stringify({
          ...item,
          active: !item.active,
        }),
      })
      toast(item.active ? 'نسخه غیرفعال شد.' : 'نسخه برای کاربران فعال شد.')
      loadChangelogs()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت')
    }
  }

  const filtered = changelogs.filter(c => {
    if (!search) return true
    return (
      (c.version || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.title || '').toLowerCase().includes(search.toLowerCase())
    )
  })

  // KPIs
  const totalReleases = changelogs.length
  const activeRelease = changelogs.find(c => c.active !== false)
  const totalAddedFeatures = changelogs.reduce((acc, c) => acc + (c.added?.length || 0), 0)
  const totalComingFeatures = changelogs.reduce((acc, c) => acc + (c.comingSoon?.length || 0), 0)

  return {
    changelogs, loading, search, setSearch,
    loadChangelogs, handleDelete, handleToggleActive,
    filtered, totalReleases, activeRelease, totalAddedFeatures, totalComingFeatures,
  }
}
