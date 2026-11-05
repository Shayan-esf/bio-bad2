import React from 'react'
import GymClassesSection from '@domains/coaching/features/gym-classes/GymClassesSection.jsx'

export default function CoachClassesPage({ ct }) {
  const {
    gymClasses,
    traineesList,
    handleAddGymClass,
    handleUpdateGymClass,
    handleDeleteGymClass,
    handleClassSessionComplete,
    handleSaveClassAttendance,
  } = ct

  return (
    <GymClassesSection
      gymClasses={gymClasses}
      traineesList={traineesList}
      onAddClass={handleAddGymClass}
      onUpdateClass={handleUpdateGymClass}
      onDeleteClass={handleDeleteGymClass}
      onClassSessionComplete={handleClassSessionComplete}
      onSaveAttendance={handleSaveClassAttendance}
    />
  )
}
