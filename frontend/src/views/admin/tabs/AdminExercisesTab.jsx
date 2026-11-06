import { useAdminExercises } from './exercises/useAdminExercises.js'
import { AdminExercisesHeader } from './exercises/AdminExercisesHeader.jsx'
import { AdminExercisesFilters } from './exercises/AdminExercisesFilters.jsx'
import ExerciseCatalogList from './ExerciseCatalogList.jsx'

export default function AdminExercisesTab() {
  const vm = useAdminExercises({})
  const {
    adminExercises, loading, search, setSearch, sourceFilter, setSourceFilter, bodyPartFilter, setBodyPartFilter,
    equipmentFilter, setEquipmentFilter, categoryFilter, setCategoryFilter,
    fetchExercises, combinedList, adminIds, filteredList, visibleList, visibleCount, setVisibleCount,
    handleOpenCreate, handleOpenEdit, handleDelete, handleExportJson, handleExportCsv, handleImportFile
  } = vm

  return (
    <div className="adm-exercises-tab" style={{ direction: 'rtl', paddingBottom: 60 }}>
      <AdminExercisesHeader
        combinedList={combinedList}
        adminExercises={adminExercises}
        handleImportFile={handleImportFile}
        handleExportCsv={handleExportCsv}
        handleExportJson={handleExportJson}
        handleOpenCreate={handleOpenCreate}
        fetchExercises={fetchExercises}
        loading={loading}
      />

      <AdminExercisesFilters
        search={search}
        setSearch={setSearch}
        sourceFilter={sourceFilter}
        setSourceFilter={setSourceFilter}
        bodyPartFilter={bodyPartFilter}
        setBodyPartFilter={setBodyPartFilter}
        equipmentFilter={equipmentFilter}
        setEquipmentFilter={setEquipmentFilter}
        categoryFilter={categoryFilter}
        setCategoryFilter={setCategoryFilter}
        combinedList={combinedList}
        adminExercises={adminExercises}
        visibleList={visibleList}
        filteredList={filteredList}
      />

      {/* 3. Exercises Listing */}
      <ExerciseCatalogList
        filteredList={filteredList}
        visibleList={visibleList}
        adminIds={adminIds}
        handleOpenCreate={handleOpenCreate}
        handleOpenEdit={handleOpenEdit}
        handleDelete={handleDelete}
        visibleCount={visibleCount}
        setVisibleCount={setVisibleCount}
      />
    </div>
  )
}