import { CaloriesDateStrip } from '@domains/nutrition/index.js'

export default function CalorieDateStrip({ selectedDate, setSelectedDate, S }) {
  return (
    <>
    {/* 1. Date Selector Week Strip */}
    <div className="mb-4">
      <CaloriesDateStrip
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
        S={S}
      />
    </div>
    </>
  )
}