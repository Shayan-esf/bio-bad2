import { useState } from 'react'
import { api } from '@shared/api/api.js'
import { filterCoaches } from './coach-admin-filters.js'
import { COACH_FEATURES } from '@domains/coaching/lib/coach-access.js'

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

  // Toggle the admin-gated solar service for a coach
  const toggleSolar = async (coach) => {
    const nextVal = coach.solarEnabled === true ? false : true
    try {
      await api('/api/admin/coaches/toggle-solar', {
        method: 'POST',
        body: JSON.stringify({ id: coach.id, solarEnabled: nextVal }),
      })
      toast(nextVal ? `سرویس سولار برای «${coach.name}» فعال شد.` : `سرویس سولار «${coach.name}» غیرفعال شد.`)
      await loadCoaches()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت سرویس سولار')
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

  // Feature access (personal + group): one endpoint covers both — a single id for a personal
  // change, or a group of ids for a bulk apply.
  const setCoachFeatures = async (ids, features) => {
    try {
      const res = await api('/api/admin/coaches/features', {
        method: 'POST',
        body: JSON.stringify({ ids, features }),
      })
      if (res && res.ok === false) throw new Error(res.error || 'خطا در به‌روزرسانی دسترسی')
      await loadCoaches()
      return true
    } catch (err) {
      toast(err.message || 'خطا در به‌روزرسانی دسترسی فیچرها')
      return false
    }
  }

  const setCoachFeature = async (coach, featureId, value) => {
    const label = COACH_FEATURES.find(f => f.id === featureId)?.label || featureId
    const ok = await setCoachFeatures([coach.id], { [featureId]: value })
    if (ok) toast(`«${label}» برای «${coach.name}» ${value ? 'فعال' : 'غیرفعال'} شد.`)
    return ok
  }

  const applyFeaturesToCoaches = async (ids, features) => {
    const count = Object.keys(features).filter(k => features[k] === true).length
    const ok = await setCoachFeatures(ids, features)
    if (ok) toast(`دسترسی ${count} فیچر روی ${ids.length} مربی اعمال شد.`)
    return ok
  }

  const filteredCoaches = filterCoaches(coaches, search, statusFilter)

  return {
    coaches, coachUsers, loading, search, setSearch, statusFilter, setStatusFilter,
    loadCoaches, filteredCoaches, toggleDedicatedSheet, toggleSolar, toggleVerifyCoach, deleteCoach,
    setCoachFeature, applyFeaturesToCoaches,
  }
}
