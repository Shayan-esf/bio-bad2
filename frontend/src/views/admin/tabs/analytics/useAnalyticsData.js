import { useState, useEffect } from 'react'
import { api } from '@shared/api/api.js'
import { ANALYTICS_FALLBACK } from './analytics-fallback-data.js'

export function useAnalyticsData({ toast }) {
  // Sub-tabs: 'sales' | 'renewals' | 'churn' | 'feedbacks' | 'system'
  const [subTab, setSubTab] = useState('sales')

  // Analytics Data from API
  const [analyticsData, setAnalyticsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [remindingId, setRemindingId] = useState(null)
  const [remindedIds, setRemindedIds] = useState(new Set())

  // Search in renewals / churn / feedbacks
  const [searchQuery, setSearchQuery] = useState('')

  const loadAnalytics = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/sales-analytics')
      if (res?.salesSummary) {
        setAnalyticsData(res)
      }
    } catch {
      // Fallback local defaults if API fails
      setAnalyticsData(ANALYTICS_FALLBACK)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAnalytics()
  }, [])

  // Send Renewal Reminder SMS action
  const handleSendReminder = async (trainee) => {
    try {
      setRemindingId(trainee.id)
      await api('/api/admin/trainees/remind', {
        method: 'POST',
        body: JSON.stringify({
          traineeId: trainee.id,
          phone: trainee.phone,
          traineeName: trainee.name,
        }),
      })
      setRemindedIds(prev => new Set([...prev, trainee.id]))
      toast(`پیامک یادآوری تمدید و کد تخفیف برای «${trainee.name}» ارسال شد.`)
    } catch {
      toast('خطا در ارسال یادآوری تمدید.')
    } finally {
      setRemindingId(null)
    }
  }

  const sales = analyticsData?.salesSummary || {}
  const topRenewed = analyticsData?.topRenewedTrainees || []
  const nonRenewed = analyticsData?.nonRenewedTrainees || []
  const feedbacks = analyticsData?.feedbacks || []

  // Filter lists by search query
  const filteredRenewed = topRenewed.filter(t => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return t.name?.toLowerCase().includes(q) || t.phone?.includes(q) || t.coachName?.toLowerCase().includes(q)
  })

  const filteredNonRenewed = nonRenewed.filter(t => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return t.name?.toLowerCase().includes(q) || t.phone?.includes(q) || t.coachName?.toLowerCase().includes(q)
  })

  const filteredFeedbacks = feedbacks.filter(f => {
    if (!searchQuery.trim()) return true
    const q = searchQuery.toLowerCase()
    return f.traineeName?.toLowerCase().includes(q) || f.coachName?.toLowerCase().includes(q) || f.comment?.toLowerCase().includes(q)
  })

  return {
    subTab, setSubTab,
    loading, searchQuery, setSearchQuery,
    sales, topRenewed, nonRenewed, feedbacks,
    filteredRenewed, filteredNonRenewed, filteredFeedbacks,
    remindingId, remindedIds, handleSendReminder,
  }
}
