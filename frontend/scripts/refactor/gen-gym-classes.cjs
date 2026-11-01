const fs = require('fs')
const path = require('path')

const BASE = 'src/domains/coaching/features/gym-classes'
const SRC = path.join(BASE, 'GymClassesSection.jsx')
const COMP = path.join(BASE, 'components')
const CONST = path.join(BASE, 'constants')
fs.mkdirSync(COMP, { recursive: true })
fs.mkdirSync(CONST, { recursive: true })

const lines = fs.readFileSync(SRC, 'utf8').split('\n')
const at = n => lines[n - 1]
const slice = (a, b, dedent = 0) =>
  lines.slice(a - 1, b).map(l => {
    let i = 0
    while (i < dedent && l[i] === ' ') i++
    return l.slice(i)
  }).join('\n')
const sub = (s, from, to, all = true) => (all ? s.split(from).join(to) : s.replace(from, to))

const HEADER = `import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
`

// 1. constants
fs.writeFileSync(
  path.join(CONST, 'class-presets.js'),
  sub(slice(15, 44), 'const CLASS_PRESETS =', 'export const CLASS_PRESETS =') + '\n'
)

// 2. ClassCard (motion.div body, lines 448..608, dedent 10)
let card = slice(448, 608, 10)
card = sub(card, 'setSelectedClassForDetails(cls)', 'onOpenDetails()')
card = sub(card, 'handleOpenAttendance(cls)', 'onOpenAttendance()')
card = sub(card, 'handleCompleteSession(cls.id)', 'onCompleteSession()')
fs.writeFileSync(
  path.join(COMP, 'ClassCard.jsx'),
  HEADER + `
export default function ClassCard({ cls, onOpenDetails, onOpenAttendance, onCompleteSession }) {
  const capacity = Number(cls.capacity) || 1
  const booked = Number(cls.booked) || 0
  const capacityPct = Math.round((booked / capacity) * 100)
  const isFull = booked >= capacity
  const planned = Number(cls.totalPlannedSessions) || 12
  const completed = Number(cls.completedSessions) || 0
  const remainingSessions = Math.max(0, planned - completed)
  const isExpiringTerm = remainingSessions <= 2
  const enrolled = cls.enrolledTrainees || []

  return (
` + card + `
  )
}
`
)

// 3. ClassDetailsModal (overlay div lines 617..831, dedent 6)
let details = slice(617, 831, 6)
details = sub(details, 'selectedClassForDetails', 'classDetails')
details = sub(details, 'setSelectedClassForDetails(null)', 'onClose()')
fs.writeFileSync(
  path.join(COMP, 'ClassDetailsModal.jsx'),
  HEADER + `
export default function ClassDetailsModal({
  classDetails,
  onClose,
  traineesList,
  selectedTraineeToEnroll,
  setSelectedTraineeToEnroll,
  customStudentName,
  setCustomStudentName,
  handleEnrollTrainee,
  handleRemoveTrainee,
  handleDeleteClass,
  handleOpenAttendance,
  handleCompleteSession,
}) {
  return (
` + details + `
  )
}
`
)

// 4. AddClassModal (overlay div lines 838..993, dedent 6)
let add = slice(838, 993, 6)
add = sub(add, 'setIsAddModalOpen(false)', 'onClose()')
fs.writeFileSync(
  path.join(COMP, 'AddClassModal.jsx'),
  `import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { CLASS_PRESETS } from '../constants/class-presets.js'

export default function AddClassModal({
  onClose,
  handleCreateClass,
  handleSelectPreset,
  newTitle,
  setNewTitle,
  newCoachName,
  setNewCoachName,
  newSchedule,
  setNewSchedule,
  newLocation,
  setNewLocation,
  newCapacity,
  setNewCapacity,
  newPlannedSessions,
  setNewPlannedSessions,
}) {
  return (
` + add + `
  )
}
`
)

// 5. AttendanceModal (overlay div lines 1000..1135, dedent 6)
let att = slice(1000, 1135, 6)
att = sub(att, 'selectedClassForAttendance', 'attendanceClass')
att = sub(att, 'setSelectedClassForAttendance(null)', 'onClose()')
fs.writeFileSync(
  path.join(COMP, 'AttendanceModal.jsx'),
  `import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function AttendanceModal({
  attendanceClass,
  attendanceRecords,
  setAttendanceRecords,
  handleMarkAllPresent,
  handleSubmitAttendance,
  onClose,
}) {
  return (
` + att + `
  )
}
`
)

// ---- rewrite parent bottom-up ----
const out = lines.slice()

const replaceRange = (a, b, text) => {
  out.splice(a - 1, b - a + 1, ...text.split('\n'))
}

// attendance modal 997..1137
replaceRange(
  997,
  1137,
  `      {/* 5. Class Attendance Checklist Modal */}
      <AnimatePresence>
        {selectedClassForAttendance && (
          <AttendanceModal
            attendanceClass={selectedClassForAttendance}
            attendanceRecords={attendanceRecords}
            setAttendanceRecords={setAttendanceRecords}
            handleMarkAllPresent={handleMarkAllPresent}
            handleSubmitAttendance={handleSubmitAttendance}
            onClose={() => setSelectedClassForAttendance(null)}
          />
        )}
      </AnimatePresence>`
)

// add modal 835..995
replaceRange(
  835,
  995,
  `      {/* 4. Add Class Modal (فرم تعریف کلاس جدید) */}
      <AnimatePresence>
        {isAddModalOpen && (
          <AddClassModal
            onClose={() => setIsAddModalOpen(false)}
            handleCreateClass={handleCreateClass}
            handleSelectPreset={handleSelectPreset}
            newTitle={newTitle}
            setNewTitle={setNewTitle}
            newCoachName={newCoachName}
            setNewCoachName={setNewCoachName}
            newSchedule={newSchedule}
            setNewSchedule={setNewSchedule}
            newLocation={newLocation}
            setNewLocation={setNewLocation}
            newCapacity={newCapacity}
            setNewCapacity={setNewCapacity}
            newPlannedSessions={newPlannedSessions}
            setNewPlannedSessions={setNewPlannedSessions}
          />
        )}
      </AnimatePresence>`
)

// details modal 614..833
replaceRange(
  614,
  833,
  `      {/* 3. Class Details Modal (صفحه جزئیات و مدیریت کلاس) */}
      <AnimatePresence>
        {selectedClassForDetails && (
          <ClassDetailsModal
            classDetails={selectedClassForDetails}
            onClose={() => setSelectedClassForDetails(null)}
            traineesList={traineesList}
            selectedTraineeToEnroll={selectedTraineeToEnroll}
            setSelectedTraineeToEnroll={setSelectedTraineeToEnroll}
            customStudentName={customStudentName}
            setCustomStudentName={setCustomStudentName}
            handleEnrollTrainee={handleEnrollTrainee}
            handleRemoveTrainee={handleRemoveTrainee}
            handleDeleteClass={handleDeleteClass}
            handleOpenAttendance={handleOpenAttendance}
            handleCompleteSession={handleCompleteSession}
          />
        )}
      </AnimatePresence>`
)

// grid map 436..610
replaceRange(
  436,
  610,
  `        {filteredClasses.map(cls => (
          <ClassCard
            key={cls.id}
            cls={cls}
            onOpenDetails={() => setSelectedClassForDetails(cls)}
            onOpenAttendance={() => handleOpenAttendance(cls)}
            onCompleteSession={() => handleCompleteSession(cls.id)}
          />
        ))}`
)

// constants block 15..44
replaceRange(15, 44, '')

// imports: line 2 framer, insert new imports after trainer import (line 13)
out[1] = `import { AnimatePresence } from 'framer-motion'`
out.splice(
  13,
  0,
  `import ClassCard from './components/ClassCard.jsx'
import ClassDetailsModal from './components/ClassDetailsModal.jsx'
import AddClassModal from './components/AddClassModal.jsx'
import AttendanceModal from './components/AttendanceModal.jsx'`
)

fs.writeFileSync(SRC, out.join('\n'))
console.log('done', out.length, 'lines')
