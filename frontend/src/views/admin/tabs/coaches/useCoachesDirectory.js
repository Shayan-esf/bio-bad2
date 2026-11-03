import { useState } from 'react'
import { api } from '@shared/api/api.js'
import { filterCoaches } from './coach-admin-filters.js'

export function useCoachesDirectory({ toast }) {
  // Coaches state
  const [coaches, setCoaches] = useState([])
  const [coachUsers, setCoachUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')

  const loadCoaches = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/coaches')
      if (res?.coaches) setCoaches(res.coaches)
      if (res?.coachUsers) setCoachUsers(res.coachUsers)
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری لیست مربیان')
    } finally {
      setLoading(false)
    }
  }

  // Toggle Dedicated Sheet display
  const toggleDedicatedSheet = async (coach) => {
    const nextVal = coach.showInDedicatedSheet === false ? true : false
    try {
      await api('/api/admin/coaches/toggle-sheet', {
        method: 'POST',
        body: JSON.stringify({ id: coach.id, showInDedicatedSheet: nextVal }),
      })
      toast(nextVal ? `«${coach.name}» در صفحه مربیان اختصاصی قرار گرفت.` : `«${coach.name}» از صفحه مربیان اختصاصی مخفی شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت نمایش')
    }
  }

  // Toggle Coach Status
  const toggleVerifyCoach = async (id) => {
    const coach = coaches.find(c => c.id === id)
    if (!coach) return
    const nextStatus = coach.status === 'verified' ? 'suspended' : 'verified'
    try {
      await api('/api/admin/coaches/status', {
        method: 'POST',
        body: JSON.stringify({ id, status: nextStatus }),
      })
      toast(nextStatus === 'verified' ? `مربی «${coach.name}» تایید و فعال شد.` : `دسترسی مربی «${coach.name}» معلق شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت مربی')
    }
  }

  // Delete Coach
  const deleteCoach = async (id, name) => {
    if (!confirm(`آیا از حذف مربی «${name}» اطمینان دارید؟`)) return
    try {
      await api('/api/admin/coaches/delete', {
        method: 'POST',
        body: JSON.stringify({ id }),
      })
      toast(`مربی «${name}» با موفقیت حذف شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در حذف مربی')
    }
  }

  const filteredCoaches = filterCoaches(coaches, search, statusFilter)

  return {
    coaches, coachUsers, loading, search, setSearch, statusFilter, setStatusFilter,
    loadCoaches, filteredCoaches, toggleDedicatedSheet, toggleVerifyCoach, deleteCoach,
  }
}
