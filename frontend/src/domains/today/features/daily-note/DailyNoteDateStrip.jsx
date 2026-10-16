import DateStrip from '../../../../components/ui/DateStrip.jsx'

export default function DailyNoteDateStrip({ S, selectedIso, onSelectIso }) {
  return (
    <div className="mb-4">
      <DateStrip
        selectedIso={selectedIso}
        onSelectIso={onSelectIso}
        S={S}
        tone="purple"
        icon="calendar"
      />
    </div>
  )
}
