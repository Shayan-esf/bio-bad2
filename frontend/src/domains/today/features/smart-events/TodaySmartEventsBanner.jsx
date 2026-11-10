import { useEffect } from 'react'
import { useSmartEvents } from './useSmartEvents.jsx'
import SmartEventBannerView from './SmartEventBannerView.jsx'

export function TodaySmartEventsBanner({
  S,
  todayRoutines = [],
  doneToday = null,
  todayName = '',
  onToday = () => {},
  onEventsCountChange,
}) {
  const {
    isFa,
    activeEvents,
    safeIndex,
    currentEvent,
    handleDismiss,
    handleAction,
    handleNext,
    handlePrev,
  } = useSmartEvents({
    S,
    todayRoutines,
    doneToday,
    todayName,
    onToday,
  })

  useEffect(() => {
    onEventsCountChange?.(activeEvents.length)
  }, [activeEvents.length, onEventsCountChange])

  if (!currentEvent) return null

  return (
    <SmartEventBannerView
      isFa={isFa}
      currentEvent={currentEvent}
      activeEvents={activeEvents}
      safeIndex={safeIndex}
      handleDismiss={handleDismiss}
      handleAction={handleAction}
      handleNext={handleNext}
      handlePrev={handlePrev}
    />
  )
}

export default TodaySmartEventsBanner