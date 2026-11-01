import { motion } from 'framer-motion'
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs select-text">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 10 }}
        className="bg-[var(--surface)] border border-[var(--sep)] shadow-2xl rounded-2xl p-4 sm:p-5 w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-4 text-start"
      >
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
              <Icon name="checkCircle" size={16} />
            </div>
            <div>
              <h3 className="text-sm font-black text-[var(--label)] m-0">
                ثبت حضور و غیاب: {attendanceClass.title}
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0">
                جلسه {toPersianDigits((attendanceClass.completedSessions || 0) + 1)} از {toPersianDigits(attendanceClass.totalPlannedSessions || 12)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClose()}
            className="p-1 rounded-xl text-[var(--label-3)] hover:text-[var(--label)] hover:bg-[var(--surface-2)] cursor-pointer"
          >
            <Icon name="xmark" size={17} />
          </button>
        </div>

        <div className="flex items-center justify-between">
          <span className="text-[11px] font-bold text-[var(--label-3)]">
            لیست اعضای حاضر در جلسه:
          </span>
          <button
            type="button"
            onClick={handleMarkAllPresent}
            className="text-[11px] font-black text-emerald-600 dark:text-emerald-400 hover:underline cursor-pointer"
          >
            علامت‌گذاری همه به عنوان حاضر
          </button>
        </div>

        {/* Trainees Checklist */}
        {(!attendanceClass.enrolledTrainees || attendanceClass.enrolledTrainees.length === 0) ? (
          <div className="p-4 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-center text-xs text-[var(--label-3)]">
            هنوز شاگردی برای این کلاس ثبت‌نام نشده است. ابتدا از بخش «جزئیات»، شاگردان را اضافه کنید.
          </div>
        ) : (
          <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
            {attendanceClass.enrolledTrainees.map((name, idx) => {
              const currentStatus = attendanceRecords[name] || 'present'
              return (
                <div
                  key={idx}
                  className="p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex items-center justify-between text-xs"
                >
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-lg bg-blue-500/15 text-blue-600 font-bold text-[10.5px] flex items-center justify-center">
                      {name.charAt(0)}
                    </div>
                    <span className="font-bold text-[var(--label)]">{name}</span>
                  </div>

                  {/* Status Radio Pills */}
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setAttendanceRecords(prev => ({ ...prev, [name]: 'present' }))
                      }
                      className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                        currentStatus === 'present'
                          ? 'bg-emerald-600 text-white shadow-2xs'
                          : 'bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] border border-[var(--sep)]'
                      }`}
                    >
                      حاضر
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAttendanceRecords(prev => ({ ...prev, [name]: 'late' }))
                      }
                      className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                        currentStatus === 'late'
                          ? 'bg-amber-600 text-white shadow-2xs'
                          : 'bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] border border-[var(--sep)]'
                      }`}
                    >
                      تأخیر
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setAttendanceRecords(prev => ({ ...prev, [name]: 'absent' }))
                      }
                      className={`px-2 py-0.5 rounded-lg text-[10.5px] font-bold cursor-pointer transition-colors ${
                        currentStatus === 'absent'
                          ? 'bg-rose-600 text-white shadow-2xs'
                          : 'bg-[var(--surface)] text-[var(--label-3)] hover:text-[var(--label)] border border-[var(--sep)]'
                      }`}
                    >
                      غایب
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* Submit Attendance */}
        <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--sep)]">
          <button
            type="button"
            onClick={() => onClose()}
            className="px-3.5 py-1.5 rounded-xl border border-[var(--sep)] text-[var(--label-2)] hover:bg-[var(--surface-2)] text-xs font-bold cursor-pointer"
          >
            انصراف
          </button>

          <button
            type="button"
            onClick={handleSubmitAttendance}
            className="px-4 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black shadow-xs cursor-pointer inline-flex items-center gap-1.5"
          >
            <Icon name="check" size={13} />
            <span>ثبت قطعی حضور و کسر جلسه</span>
          </button>
        </div>
      </motion.div>
    </div>
  )
}
