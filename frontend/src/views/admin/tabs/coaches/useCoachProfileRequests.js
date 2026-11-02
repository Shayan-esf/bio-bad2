import { useState } from 'react'
import { api } from '@shared/api/api.js'
import { filterByStatus, pendingCount } from './coach-admin-filters.js'

export function useCoachProfileRequests({ toast, loadCoaches }) {
  // Profile update requests state (Coach edit & tuition review workflow)
  const [profileRequests, setProfileRequests] = useState([])
  const [loadingProfileRequests, setLoadingProfileRequests] = useState(false)
  const [profileRequestFilter, setProfileRequestFilter] = useState('pending') // 'all' | 'pending' | 'approved' | 'rejected'
  const [processingProfileReqId, setProcessingProfileReqId] = useState(null)
  const [rejectProfileModalReq, setRejectProfileModalReq] = useState(null)
  const [profileRejectNote, setProfileRejectNote] = useState('نیاز به اصلاح مدارک، تصاویر یا اطلاعات ارسالی')

  const loadProfileRequests = async () => {
    try {
      setLoadingProfileRequests(true)
      const res = await api('/api/admin/coach-profile-requests')
      if (res?.requests) setProfileRequests(res.requests)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری درخواست‌های ویرایش مربیان')
    } finally {
      setLoadingProfileRequests(false)
    }
  }

  // Handle Profile Update Request Action (Approve / Reject)
  const handleProfileRequestAction = async (requestId, action, customNote = null) => {
    try {
      setProcessingProfileReqId(requestId)
      const res = await api('/api/admin/coach-profile-requests/action', {
        method: 'POST',
        body: JSON.stringify({
          requestId,
          action,
          note: customNote || (action === 'approve' ? 'تغییرات با موفقیت بررسی و در پروفایل عمومی منتشر شد.' : 'درخواست ویرایش تایید نشد.'),
        }),
      })
      if (res?.ok) {
        toast(action === 'approve' ? 'تغییرات پروفایل مربی تایید و منتشر شد.' : 'درخواست ویرایش مربی رد شد.')
        setRejectProfileModalReq(null)
        await loadProfileRequests()
        await loadCoaches()
      }
    } catch (err) {
      toast(err.message || 'خطا در بررسی درخواست ویرایش مربی')
    } finally {
      setProcessingProfileReqId(null)
    }
  }

  const filteredProfileRequests = filterByStatus(profileRequests, profileRequestFilter)
  const pendingProfileRequestsCount = pendingCount(profileRequests)

  return {
    profileRequests, loadingProfileRequests, profileRequestFilter, setProfileRequestFilter,
    processingProfileReqId, rejectProfileModalReq, setRejectProfileModalReq, profileRejectNote, setProfileRejectNote,
    loadProfileRequests, handleProfileRequestAction, filteredProfileRequests, pendingProfileRequestsCount,
  }
}
