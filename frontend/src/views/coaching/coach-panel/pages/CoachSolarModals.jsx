import {
  SolarBookAppointmentModal,
  SolarCheckinModal,
  SolarDirectPunchModal,
  SolarBlockModal,
  SolarSettingsSheet,
} from '@domains/solar/index.js'
import SolarProgramSheet from '../dossier/SolarProgramSheet.jsx'

export default function CoachSolarModals({
  coachId,
  rows,
  timesheetDate,
  schedule,
  sheetTrainee,
  setSheetTrainee,
  bookModalConfig,
  setBookModalConfig,
  checkinApt,
  setCheckinApt,
  directPunchOpen,
  setDirectPunchOpen,
  blockConfig,
  setBlockConfig,
  settingsOpen,
  setSettingsOpen,
  load,
  loadTimesheet,
  loadSchedule,
  toast,
}) {
  return (
    <>
      {sheetTrainee && (
        <SolarProgramSheet
          trainee={sheetTrainee}
          close={() => {
            setSheetTrainee(null)
            load()
          }}
        />
      )}

      {bookModalConfig?.open && (
        <SolarBookAppointmentModal
          coachId={coachId}
          trainees={rows}
          initialDate={bookModalConfig.date || timesheetDate}
          initialTime={bookModalConfig.time || '12:00'}
          initialDeviceId={bookModalConfig.deviceId || 'device_stand_1'}
          initialTraineeId={bookModalConfig.traineeId || ''}
          onBooked={() => {
            loadTimesheet()
            loadSchedule()
            load()
          }}
          onClose={() => setBookModalConfig(null)}
          toast={toast}
        />
      )}

      {checkinApt && (
        <SolarCheckinModal
          appointment={checkinApt}
          onCompleted={() => {
            loadTimesheet()
            loadSchedule()
            load()
          }}
          onClose={() => setCheckinApt(null)}
          toast={toast}
        />
      )}

      {directPunchOpen && (
        <SolarDirectPunchModal
          coachId={coachId}
          trainees={rows}
          onPunched={() => {
            loadTimesheet()
            loadSchedule()
            load()
          }}
          onClose={() => setDirectPunchOpen(false)}
          toast={toast}
        />
      )}

      {blockConfig && (
        <SolarBlockModal
          coachId={coachId}
          initialDate={blockConfig.date || timesheetDate}
          initialDeviceId={blockConfig.deviceId || 'device_stand_1'}
          initialTime={blockConfig.time || '12:00'}
          onBlocked={() => {
            loadSchedule()
            loadTimesheet()
          }}
          onClose={() => setBlockConfig(null)}
          toast={toast}
        />
      )}

      {settingsOpen && (
        <SolarSettingsSheet
          coachId={coachId}
          settings={schedule?.settings}
          onSaved={() => {
            loadSchedule()
            loadTimesheet()
          }}
          onClose={() => setSettingsOpen(false)}
          toast={toast}
        />
      )}
    </>
  )
}
