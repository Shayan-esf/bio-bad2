import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { calculateMembershipStats } from '../../../membership/lib/membership-model.js'
import { useUI } from '@store/ui/useUI.js'
import { MembershipRenewSheet } from '../../../membership/index.js'
import { MembershipAttendanceSheet } from '../../../membership/index.js'

export function useGymMembershipCard({ S }) {
  const nav = useNavigate()
  const openSheet = useUI(s => s.openSheet)
  const isFa = baseLang(getLang()) === 'fa'
  const [showQuickQr, setShowQuickQr] = useState(false)

  const stats = useMemo(() => calculateMembershipStats(S, null, todayISO(), false), [S])

  const openRenewModal = () => {
    openSheet(close => <MembershipRenewSheet close={close} mode="renew" />)
  }

  const openAttendanceModal = e => {
    e?.stopPropagation?.()
    openSheet(close => <MembershipAttendanceSheet close={close} />)
  }

  return {
    nav,
    isFa,
    showQuickQr,
    setShowQuickQr,
    stats,
    openRenewModal,
    openAttendanceModal,
  }
}