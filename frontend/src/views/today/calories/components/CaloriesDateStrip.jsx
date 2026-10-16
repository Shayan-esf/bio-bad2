import DateStrip from '../../../../components/ui/DateStrip.jsx'

export default function CaloriesDateStrip({ selectedDate, onSelectDate, S }) {
  return (
    <DateStrip
      selectedIso={selectedDate}
      onSelectIso={onSelectDate}
      S={S}
      tone="mint"
      icon="flame"
      title="تقویم کالری و تغذیه"
    />
  )
}
