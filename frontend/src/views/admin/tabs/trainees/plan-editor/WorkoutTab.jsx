import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import WorkoutDayCard from './WorkoutDayCard.jsx'

export default function WorkoutTab({
  workoutDays,
  onAddDay,
  onRemoveDay,
  onUpdateDayTitle,
  onAddExercise,
  onUpdateExercise,
  onRemoveExercise,
}) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontSize: 13, fontWeight: 800, color: 'var(--label)' }}>
          روزهای تمرینی ({toPersianDigits(workoutDays.length)} جلسه در هفته)
        </span>
        <button
          type="button"
          onClick={onAddDay}
          className="btn"
          style={{ fontSize: 11, padding: '5px 12px', display: 'flex', alignItems: 'center', gap: 5 }}
        >
          <Icon name="plus" size={13} />
          <span>افزودن روز تمرینی جدید</span>
        </button>
      </div>

      {workoutDays.map((day, dayIdx) => (
        <WorkoutDayCard
          key={day.dayId || dayIdx}
          day={day}
          dayIdx={dayIdx}
          onRemoveDay={onRemoveDay}
          onUpdateDayTitle={onUpdateDayTitle}
          onAddExercise={onAddExercise}
          onUpdateExercise={onUpdateExercise}
          onRemoveExercise={onRemoveExercise}
        />
      ))}
    </div>
  )
}
