import { api } from '@shared/api/api.js'
import { useStore } from '@store/core/useStore.js'

export function useUserBadgeActions({ u, currentAdminUser, toast, onChanged, reloadUser }) {
  const handleSaveBadge = async badge => {
    try {
      const res = await api('/api/admin/user/badge', {
        method: 'POST',
        body: JSON.stringify({ id: u.id, badge }),
      })
      if (res?.ok) {
        toast('نشان اختصاصی با موفقیت اعطا شد ✅')
        const isSelf = currentAdminUser?.id === u.id ||
          currentAdminUser?.name === u.name ||
          (currentAdminUser?.email && currentAdminUser.email === u.email) ||
          (currentAdminUser?.isLocalAdmin && u.admin)
        if (isSelf) {
          const nextUser = { ...currentAdminUser, badge: res.badge }
          useStore.getState().setUser(nextUser)
        }
        onChanged()
        reloadUser()
      }
    } catch (e) {
      toast(e.message || 'خطا در ثبت نشان اختصاصی')
    }
  }

  const handleRemoveBadge = async () => {
    try {
      const res = await api('/api/admin/user/badge', {
        method: 'POST',
        body: JSON.stringify({ id: u.id, badge: null }),
      })
      if (res?.ok) {
        toast('نشان اختصاصی با موفقیت حذف شد')
        const isSelf = currentAdminUser?.id === u.id ||
          currentAdminUser?.name === u.name ||
          (currentAdminUser?.email && currentAdminUser.email === u.email) ||
          (currentAdminUser?.isLocalAdmin && u.admin)
        if (isSelf) {
          const nextUser = { ...currentAdminUser, badge: null }
          useStore.getState().setUser(nextUser)
        }
        onChanged()
        reloadUser()
      }
    } catch (e) {
      toast(e.message || 'خطا در حذف نشان اختصاصی')
    }
  }

  return { handleSaveBadge, handleRemoveBadge }
}