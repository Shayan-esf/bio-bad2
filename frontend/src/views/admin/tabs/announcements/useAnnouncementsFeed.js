import { useState, useEffect } from 'react'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'

export function useAnnouncementsFeed() {
  const toast = useUI(s => s.toast)
  const [announcements, setAnnouncements] = useState([])
  const [loading, setLoading] = useState(true)

  const loadAnnouncements = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/announcements')
      if (res?.announcements) setAnnouncements(res.announcements)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری اعلانات')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnnouncements()
  }, [])

  const handleDelete = async (id) => {
    if (!confirm('آیا از حذف این اعلان عمومی اطمینان دارید؟')) return
    try {
      await api('/api/admin/announcements/delete', {
        method: 'POST',
        body: JSON.stringify({ id }),
      })
      toast('اعلان با موفقیت حذف شد.')
      await loadAnnouncements()
    } catch (err) {
      toast(err.message || 'خطا در حذف اعلان')
    }
  }

  return {
    toast,
    announcements,
    loading,
    loadAnnouncements,
    handleDelete,
  }
}