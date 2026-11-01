import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-2xl p-4 sm:p-5 w-full max-w-xl max-h-[90vh] overflow-y-auto space-y-4 text-start"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-xl bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Icon name="dumbbell" size={16} />
            </div>
            <div className="min-w-0">
              <h3 className="text-xs sm:text-sm font-black text-[var(--label)] m-0 truncate">
                {classDetails.title}
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5 truncate">
                مربی دوره: {classDetails.coachName || 'مربی ارشد'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClose()}
            className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
          >
            <Icon name="xmark" size={17} />
          </button>
        </div>

        {/* 4-Stat Metric Cards Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
            <div className="text-[10px] text-[var(--label-3)]">اشغال سالن</div>
            <div className="text-xs sm:text-sm font-black font-mono text-[var(--label)] mt-0.5">
              {toPersianDigits(classDetails.booked || 0)} / {toPersianDigits(classDetails.capacity || 0)}
            </div>
          </div>

          <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
            <div className="text-[10px] text-[var(--label-3)]">جلسات ترم</div>
            <div className="text-xs sm:text-sm font-black font-mono text-blue-600 dark:text-blue-400 mt-0.5">
              {toPersianDigits(classDetails.completedSessions || 0)} از {toPersianDigits(classDetails.totalPlannedSessions || 12)}
            </div>
          </div>

          <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
            <div className="text-[10px] text-[var(--label-3)]">جلسات باقیمانده</div>
            <div className="text-xs sm:text-sm font-black font-mono text-emerald-600 dark:text-emerald-400 mt-0.5">
              {toPersianDigits(
                Math.max(
                  0,
                  (classDetails.totalPlannedSessions || 12) -
                    (classDetails.completedSessions || 0)
                )
              )}{' '}
              جلسه
            </div>
          </div>

          <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
            <div className="text-[10px] text-[var(--label-3)]">لیست انتظار</div>
            <div className="text-xs sm:text-sm font-black font-mono text-amber-600 dark:text-amber-400 mt-0.5">
              {toPersianDigits(classDetails.waitlistCount || 0)} نفر
            </div>
          </div>
        </div>

        {/* Schedule & Venue Card */}
        <div className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 text-xs">
          <div className="flex items-center gap-2 text-[var(--label-2)]">
            <Icon name="clock" size={14} className="text-blue-500 shrink-0" />
            <span className="font-bold">برنامه هفتگی:</span>
            <span className="text-[var(--label)] font-medium">{classDetails.schedule}</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--label-2)]">
            <Icon name="mapPin" size={14} className="text-amber-500 shrink-0" />
            <span className="font-bold">مکان برگزاری:</span>
            <span className="text-[var(--label)] font-medium">{classDetails.location}</span>
          </div>
        </div>

        {/* Enrolled Trainees Management Section */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <Icon name="users" size={14} className="text-blue-500" />
              <h4 className="text-xs font-black text-[var(--label)] m-0">
                ورزشکاران و شاگردان ثبت‌نام‌شده ({toPersianDigits(classDetails.enrolledTrainees?.length || 0)} نفر)
              </h4>
            </div>
            <span className="text-[10px] text-[var(--label-3)]">
              ظرفیت باقیمانده: {toPersianDigits(Math.max(0, (classDetails.capacity || 0) - (classDetails.enrolledTrainees?.length || 0)))} نفر
            </span>
          </div>

          {/* Quick Add Trainee Input */}
          <div className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2">
            <div className="text-[10.5px] font-bold text-[var(--label-3)]">
              ثبت‌نام شاگرد جدید در این سانس:
            </div>
            <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
              {traineesList.length > 0 ? (
                <select
                  value={selectedTraineeToEnroll}
                  onChange={e => {
                    setSelectedTraineeToEnroll(e.target.value)
                    setCustomStudentName('')
                  }}
                  className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] font-bold cursor-pointer"
                >
                  <option value="">-- انتخاب از شاگردان پنل --</option>
                  {traineesList.map(t => (
                    <option key={t.id} value={t.name}>
                      {t.name} ({t.membershipTier === 'private' ? 'VIP' : 'نیمه‌خصوصی'})
                    </option>
                  ))}
                </select>
              ) : null}

              <input
                type="text"
                placeholder="یا نوشتن نام شاگرد جدید..."
                value={customStudentName}
                onChange={e => {
                  setCustomStudentName(e.target.value)
                  setSelectedTraineeToEnroll('')
                }}
                className="flex-1 px-2.5 py-1.5 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)]"
              />

              <button
                type="button"
                onClick={handleEnrollTrainee}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shrink-0 cursor-pointer shadow-2xs"
              >
                + ثبت‌نام
              </button>
            </div>
          </div>

          {/* Enrolled Trainees List */}
          {(!classDetails.enrolledTrainees || classDetails.enrolledTrainees.length === 0) ? (
            <div className="py-5 text-center text-xs text-[var(--label-3)]">
              هنوز شاگردی برای این سانس ثبت‌نام نشده است.
            </div>
          ) : (
            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
              {classDetails.enrolledTrainees.map((name, idx) => (
                <div
                  key={idx}
                  className="p-2 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-black text-[10px] flex items-center justify-center shrink-0">
                      {name.charAt(0)}
                    </div>
                    <span className="font-bold text-[var(--label)]">{name}</span>
                    <span className="text-[9.5px] px-1.5 py-0.2 rounded bg-blue-500/10 text-blue-600 dark:text-blue-400 font-bold">
                      عضو رسمی
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRemoveTrainee(name)}
                    className="p-1 text-[var(--label-3)] hover:text-rose-500 cursor-pointer transition-colors"
                    title="حذف از این کلاس"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Action Buttons Footer */}
        <div className="flex items-center justify-between flex-wrap gap-2 pt-3 border-t border-[var(--sep)]">
          <button
            type="button"
            onClick={() => handleDeleteClass(classDetails.id)}
            className="px-3 py-1.5 rounded-xl border border-rose-500/30 text-rose-600 dark:text-rose-400 hover:bg-rose-500/10 text-xs font-bold cursor-pointer transition-colors"
          >
            حذف این سانس
          </button>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                const target = classDetails
                onClose()
                handleOpenAttendance(target)
              }}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Icon name="checkCircle" size={13} />
              <span>حضور و غیاب سانس</span>
            </button>

            <button
              type="button"
              onClick={() => handleCompleteSession(classDetails.id)}
              className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
            >
              <Icon name="plus" size={13} />
              <span>برگزاری یک جلسه</span>
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}
