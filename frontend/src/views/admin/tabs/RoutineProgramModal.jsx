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
    published,
    setPublished,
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
      className="adm-modal"
      style={{
        width: 'min(94vw, 680px)',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: 'min(92vh, calc(100dvh - 24px))',
        overflow: 'hidden',
        direction: 'rtl',
      }}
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
          published={published}
          setPublished={setPublished}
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
  )
}