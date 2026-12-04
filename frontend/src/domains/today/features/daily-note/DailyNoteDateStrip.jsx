import DateStrip from '@shared/ui/DateStrip.jsx'

export default function DailyNoteDateStrip({ S, selectedIso, onSelectIso }) {
  return (
    <div className="mb-4">
      <DateStrip
        selectedIso={selectedIso}
        onSelectIso={onSelectIso}
        S={S}
        tone="blue"
        icon="calendar"
        disableFutureDates
      />
    </div>
  )
}
