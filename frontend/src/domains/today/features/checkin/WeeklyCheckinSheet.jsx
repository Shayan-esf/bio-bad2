import { useWeeklyCheckinForm } from './useWeeklyCheckinForm.js'
import CheckinOverviewPanel from './CheckinOverviewPanel.jsx'
import CheckinQuickActionPanel from './CheckinQuickActionPanel.jsx'

export default function WeeklyCheckinSheet({
  S,
  user,
  close,
  onCheckinSuccess,
  coachName = 'استاد امینی',
  coachId = '',
  existingCheckin = null,
}) {
  const {
    currentCheckin, directive, isSubmitting, successMessage,
    activeTab, setActiveTab,
    weight, setWeight,
    energyLevel, setEnergyLevel,
    hasJointPain, setHasJointPain,
    selectedJoints, jointNote, setJointNote,
    traineeNote, setTraineeNote,
    photos,
    handlePhotoUpload, removePhoto, toggleJoint, addQuickTag, handleSubmit,
  } = useWeeklyCheckinForm({ S, user, coachName, coachId, existingCheckin, onCheckinSuccess })

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col text-start select-none font-sans" dir="rtl">
      {/* 1. Header */}
      <div className="pb-3 border-b border-[var(--sep)] flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center font-bold text-base border border-emerald-500/20 shrink-0">
            📋
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-black text-[var(--label)] m-0">
                ارزیابی هفتگی هوشمند
              </h2>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                مربی: {coachName}
              </span>
            </div>
            <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
              اطلاع‌رسانی وضعیت، ابلاغیه مربی و اقدامات سریع
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={close}
          className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] hover:text-[var(--label)] flex items-center justify-center cursor-pointer transition-colors shrink-0"
        >
          ✕
        </button>
      </div>

      {/* 2. Top Segmented Switcher (اطلاع‌رسانی vs اقدامات سریع) */}
      <div className="pt-3 pb-2">
        <div className="grid grid-cols-2 p-1 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold">
          <button
            type="button"
            onClick={() => setActiveTab('overview')}
            className={`py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'overview'
                ? 'bg-[var(--surface)] text-[var(--label)] shadow-xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <span>📢</span>
            <span>اطلاع‌رسانی و وضعیت</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('quick_action')}
            className={`py-1.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
              activeTab === 'quick_action'
                ? 'bg-emerald-600 text-white shadow-xs font-black'
                : 'text-[var(--label-2)] hover:text-[var(--label)]'
            }`}
          >
            <span>⚡</span>
            <span>اقدامات سریع</span>
          </button>
        </div>
      </div>

      {/* 3. Tab Contents */}
      {activeTab === 'overview' ? (
        /* SECTION: اطلاع‌رسانی وضعیت و ابلاغیه مربی */
        <CheckinOverviewPanel
          currentCheckin={currentCheckin}
          directive={directive}
          coachName={coachName}
          setActiveTab={setActiveTab}
        />
      ) : (
        /* SECTION: اقدامات کوتاه (Zero Clutter Fast Action Form) */
        <CheckinQuickActionPanel
          successMessage={successMessage}
          weight={weight}
          setWeight={setWeight}
          photos={photos}
          handlePhotoUpload={handlePhotoUpload}
          removePhoto={removePhoto}
          energyLevel={energyLevel}
          setEnergyLevel={setEnergyLevel}
          hasJointPain={hasJointPain}
          setHasJointPain={setHasJointPain}
          selectedJoints={selectedJoints}
          toggleJoint={toggleJoint}
          jointNote={jointNote}
          setJointNote={setJointNote}
          traineeNote={traineeNote}
          setTraineeNote={setTraineeNote}
          addQuickTag={addQuickTag}
          handleSubmit={handleSubmit}
          isSubmitting={isSubmitting}
          coachName={coachName}
        />
      )}
    </div>
  )
}