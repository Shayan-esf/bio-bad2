import { CaloriesDateStrip } from '@domains/nutrition/index.js'

export default function CalorieDateStrip({ selectedDate, setSelectedDate, S }) {
  return (
    <CaloriesDateStrip
      selectedDate={selectedDate}
      onSelectDate={setSelectedDate}
      S={S}
    />
  )
}