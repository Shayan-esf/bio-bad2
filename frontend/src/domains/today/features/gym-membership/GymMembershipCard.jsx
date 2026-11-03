import { useGymMembershipCard } from './useGymMembershipCard.jsx'
import GymMembershipEmptyCard from './GymMembershipEmptyCard.jsx'
import GymMembershipActiveCard from './GymMembershipActiveCard.jsx'

export default function GymMembershipCard({ S }) {
  const {
    nav,
    isFa,
    showQuickQr,
    setShowQuickQr,
    stats,
    openRenewModal,
    openAttendanceModal,
  } = useGymMembershipCard({ S })

  if (!stats.hasMembership) {
    return <GymMembershipEmptyCard isFa={isFa} nav={nav} />
  }

  return (
    <GymMembershipActiveCard
      isFa={isFa}
      nav={nav}
      stats={stats}
      showQuickQr={showQuickQr}
      setShowQuickQr={setShowQuickQr}
      openAttendanceModal={openAttendanceModal}
      openRenewModal={openRenewModal}
    />
  )
}