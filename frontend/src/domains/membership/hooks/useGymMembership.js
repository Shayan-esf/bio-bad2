import React, { useState, useMemo, useEffect, useSyncExternalStore, createElement } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import {
  calculateMembershipStats,
  calculateAllTimeMembershipStats,
  calculateMembershipBadges,
  demoMembership,
  generateWeeklyAttendance,
} from '../lib/membership-model.js'
import { getSampleGym, subscribeSampleGym, loadSampleGym } from '../lib/sample-gym.js'
import {
  fetchMembership,
  saveMembership,
  deleteMembership,
} from '../lib/membership-api.js'
import MembershipRenewSheet from '../components/MembershipRenewSheet.jsx'
import MembershipAttendanceSheet from '../components/MembershipAttendanceSheet.jsx'

export function useGymMembership() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const update = useStore(s => s.update)
  const openSheet = useUI(s => s.openSheet)
  const toast = useUI(s => s.toast)
  const sampleGym = useSyncExternalStore(subscribeSampleGym, getSampleGym)

  const [cardFlipped, setCardFlipped] = useState(false)
  const [showQrModal, setShowQrModal] = useState(false)
  const [loadingServer, setLoadingServer] = useState(false)

  // Fetch from server on mount
  useEffect(() => {
    let active = true
    setLoadingServer(true)
    loadSampleGym()
    fetchMembership()
      .then(res => {
        if (!active) return
        if (res?.ok && res.membership) {
          update(s => {
            s.gymMembership = res.membership
          })
        }
      })
      .catch(err => console.warn('[GymMembershipView] fetchMembership failed:', err))
      .finally(() => {
        if (active) setLoadingServer(false)
      })
    return () => {
      active = false
    }
  }, [update])

  // fallback = false to detect empty state when user hasn't registered a membership
  const stats = useMemo(() => calculateMembershipStats(S, null, todayISO(), false), [S])
  const allTimeStats = useMemo(
    () => calculateAllTimeMembershipStats(S),
    [S, sampleGym]
  )
  const badgesResult = useMemo(
    () => calculateMembershipBadges(S, stats, allTimeStats),
    [S, stats, allTimeStats]
  )
  const weeklyAttendance = useMemo(
    () => stats.membership ? generateWeeklyAttendance(S, stats.membership.startDate, stats.membership.endDate) : [],
    [S, stats.membership]
  )

  const membership = stats.membership
  const athleteName = user?.name || membership?.memberName || (isFa ? 'ورزشکار بیوپاد' : 'BioPad Athlete')

  const openRenewModal = (mode = 'renew') => {
    openSheet(close => createElement(MembershipRenewSheet, { close, mode }))
  }

  const openAttendanceModal = () => {
    openSheet(close => createElement(MembershipAttendanceSheet, { close }))
  }

  const handleLoadDemo = async () => {
    const demo = { ...demoMembership(), issuedBy: 'self', isActive: true, isDefaultDemo: false }
    update(s => {
      s.gymMembership = demo
    })
    try {
      await saveMembership(demo)
      toast(isFa ? 'نمونه کارت اشتراک با موفقیت بارگذاری و ذخیره شد' : 'Demo gym pass loaded and saved')
    } catch {
      toast(isFa ? 'نمونه کارت بارگذاری شد' : 'Demo pass loaded')
    }
  }

  const handleDeleteMembership = async () => {
    if (!window.confirm(isFa ? 'آیا از حذف و غیرفعال‌سازی این کارت باشگاه اطمینان دارید؟' : 'Are you sure you want to deactivate this gym pass?')) {
      return
    }
    update(s => {
      s.gymMembership = null
    })
    try {
      await deleteMembership()
      toast(isFa ? 'کارت باشگاه با موفقیت حذف شد' : 'Gym pass removed')
    } catch {
      toast(isFa ? 'کارت به صورت محلی پاک شد' : 'Gym pass cleared locally')
    }
  }

  return {
    isFa,
    nav,
    stats,
    allTimeStats,
    badgesResult,
    weeklyAttendance,
    membership,
    athleteName,
    sampleGym,
    cardFlipped,
    setCardFlipped,
    showQrModal,
    setShowQrModal,
    loadingServer,
    openRenewModal,
    openAttendanceModal,
    handleLoadDemo,
    handleDeleteMembership,
  }
}
