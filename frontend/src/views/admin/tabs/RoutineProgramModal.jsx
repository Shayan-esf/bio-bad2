import { useRoutineProgramModal } from './routine-program/useRoutineProgramModal.js'
import RoutineProgramHeader from './routine-program/RoutineProgramHeader.jsx'
import RoutineProgramMetaFields from './routine-program/RoutineProgramMetaFields.jsx'
import RoutineProgramDaysBuilder from './routine-program/RoutineProgramDaysBuilder.jsx'
import RoutineProgramFooter from './routine-program/RoutineProgramFooter.jsx'

export function RoutineProgramModal({ program, onClose, onSaved }) {
  const {
    name,
    setName,
    nameFa,
    setNameFa,
    description,
    setDescription,
    difficulty,
    setDifficulty,
    daysPerWeek,
    setDaysPerWeek,
    routines,
    saving,
    exSearch,
    setExSearch,
    activeDayIdx,
    setActiveDayIdx,
    filteredExercises,
    handleAddDay,
    handleRemoveDay,
    handleDayNameChange,
    handleAddExerciseToDay,
    handleRemoveExercise,
    handleExerciseParamChange,
    handleApplySetScheme,
    handleSubmit,
  } = useRoutineProgramModal({ program, onClose, onSaved })

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 9999,
        background: 'rgba(0, 0, 0, 0.65)',
        backdropFilter: 'blur(5px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
      onClick={onClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 680,
          background: 'var(--surface)',
          borderRadius: 20,
          border: '1px solid var(--sep)',
          boxShadow: '0 20px 50px rgba(0,0,0,0.3)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          maxHeight: '92vh',
        }}
        onClick={e => e.stopPropagation()}
      >
        <RoutineProgramHeader program={program} onClose={onClose} />

        {/* Modal Form */}
        <form onSubmit={handleSubmit} style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <RoutineProgramMetaFields
            name={name}
            setName={setName}
            nameFa={nameFa}
            setNameFa={setNameFa}
            description={description}
            setDescription={setDescription}
            difficulty={difficulty}
            setDifficulty={setDifficulty}
            daysPerWeek={daysPerWeek}
            setDaysPerWeek={setDaysPerWeek}
          />

          <RoutineProgramDaysBuilder
            routines={routines}
            activeDayIdx={activeDayIdx}
            setActiveDayIdx={setActiveDayIdx}
            exSearch={exSearch}
            setExSearch={setExSearch}
            filteredExercises={filteredExercises}
            handleAddDay={handleAddDay}
            handleRemoveDay={handleRemoveDay}
            handleDayNameChange={handleDayNameChange}
            handleAddExerciseToDay={handleAddExerciseToDay}
            handleRemoveExercise={handleRemoveExercise}
            handleExerciseParamChange={handleExerciseParamChange}
            handleApplySetScheme={handleApplySetScheme}
          />

          <RoutineProgramFooter program={program} saving={saving} onClose={onClose} />
        </form>
      </div>
    </div>
  )
}