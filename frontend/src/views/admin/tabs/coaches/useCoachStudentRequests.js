import { useState } from 'react'
import { api } from '@shared/api/api.js'
import { filterByStatus, pendingCount } from './coach-admin-filters.js'

export function useCoachStudentRequests({ toast, loadCoaches }) {
  // Student requests state
  const [requests, setRequests] = useState([])
  const [loadingRequests, setLoadingRequests] = useState(false)
  const [requestFilter, setRequestFilter] = useState('pending') // 'all' | 'pending' | 'approved' | 'rejected'
  const [processingRequestId, setProcessingRequestId] = useState(null)
  const [rejectModalReq, setRejectModalReq] = useState(null)
  const [rejectReason, setRejectReason] = useState('تکمیل ظرفیت فعلی مربی')

  const loadRequests = async () => {
    try {
      setLoadingRequests(true)
      const res = await api('/api/admin/coach-requests')
      if (res?.requests) setRequests(res.requests)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری درخواست‌های مربیگری')
    } finally {
      setLoadingRequests(false)
    }
  }

  // Handle Request Action (Approve / Reject)
  const handleRequestAction = async (requestId, action, customNote = null) => {
    try {
      setProcessingRequestId(requestId)
      const res = await api('/api/admin/coach-requests/action', {
        method: 'POST',
        body: JSON.stringify({
          requestId,
          action,
          note: customNote || (action === 'approve' ? 'درخواست مربیگری تایید شد و دوره فعال گردید.' : 'درخواست به دلیل تکمیل ظرفیت تایید نشد.'),
        }),
      })
      if (res?.ok) {
        toast(action === 'approve' ? 'شاگرد با موفقیت تایید و به مربی متصل شد.' : 'درخواست شاگرد رد شد و علت ارسال گردید.')
        setRejectModalReq(null)
        await loadRequests()
        await loadCoaches()
      }
    } catch (err) {
      toast(err.message || 'خطا در پردازش درخواست')
    } finally {
      setProcessingRequestId(null)
    }
  }

  const filteredRequests = filterByStatus(requests, requestFilter)
  const pendingRequestsCount = pendingCount(requests)

  return {
    requests, loadingRequests, requestFilter, setRequestFilter, processingRequestId,
    rejectModalReq, setRejectModalReq, rejectReason, setRejectReason,
    loadRequests, handleRequestAction, filteredRequests, pendingRequestsCount,
  }
}
