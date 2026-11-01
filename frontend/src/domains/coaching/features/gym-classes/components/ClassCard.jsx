import { motion } from 'framer-motion'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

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
    <motion.div
      key={cls.id}
      whileHover={{ y: -3, scale: 1.008 }}
      transition={{ type: 'spring', stiffness: 350, damping: 25 }}
      onClick={() => onOpenDetails()}
      className="p-3.5 sm:p-4.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs hover:border-blue-500/50 hover:shadow-md transition-all cursor-pointer flex flex-col justify-between space-y-3.5 relative overflow-hidden bg-gradient-to-br from-blue-500/5 via-[var(--surface)] to-transparent group"
    >
      {/* Top Row: Coach Tag & Status Pill */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <div className="flex items-center gap-1.5 min-w-0">
            <div className="w-6 h-6 rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[11px] font-black shrink-0">
              <Icon name="users" size={12} />
            </div>
            <span className="text-[11px] font-extrabold text-[var(--label-2)] truncate">
              {cls.coachName || 'مربی ارشد'}
            </span>
          </div>

          <span
            className={`text-[10px] font-black px-2 py-0.5 rounded-full border shrink-0 ${
              isFull
                ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/25'
                : capacityPct >= 80
                ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/25'
                : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/25'
            }`}
          >
            {isFull ? 'تکمیل ظرفیت' : `${toPersianDigits(capacity - booked)} جای خالی`}
          </span>
        </div>

        {/* Class Title */}
        <h3 className="text-xs sm:text-sm font-black text-[var(--label)] leading-snug m-0 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
          {cls.title}
        </h3>

        {/* Schedule & Location metadata */}
        <div className="mt-2.5 space-y-1.5 text-xs text-[var(--label-2)]">
          <div className="flex items-center gap-2 bg-[var(--surface-2)]/70 px-2.5 py-1.5 rounded-xl border border-[var(--sep)]">
            <Icon name="clock" size={12} className="text-blue-500 shrink-0" />
            <span className="font-medium text-[11px] truncate">{cls.schedule}</span>
          </div>

          <div className="flex items-center gap-2 bg-[var(--surface-2)]/70 px-2.5 py-1.5 rounded-xl border border-[var(--sep)]">
            <Icon name="mapPin" size={12} className="text-amber-500 shrink-0" />
            <span className="truncate font-medium text-[11px]">{cls.location}</span>
          </div>
        </div>

        {/* Enrolled Trainees Avatar Preview */}
        {enrolled.length > 0 && (
          <div className="mt-2 flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
            <span>شاگردان عضو ({toPersianDigits(enrolled.length)} نفر):</span>
            <div className="flex items-center -space-x-1.5 rtl:space-x-reverse">
              {enrolled.slice(0, 3).map((name, i) => (
                <div
                  key={i}
                  title={name}
                  className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-white text-[9px] font-black flex items-center justify-center border border-[var(--surface)] shadow-2xs"
                >
                  {name.charAt(0)}
                </div>
              ))}
              {enrolled.length > 3 && (
                <div className="w-5 h-5 rounded-full bg-[var(--surface-2)] text-[var(--label-3)] text-[9px] font-bold flex items-center justify-center border border-[var(--sep)]">
                  +{toPersianDigits(enrolled.length - 3)}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Capacity Progress Bar & Term Telemetry */}
      <div className="space-y-2.5 pt-2.5 border-t border-[var(--sep)]">
        {/* Meter */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold mb-1">
            <span className="text-[var(--label-3)] text-[10.5px]">اشغال ظرفیت سالن:</span>
            <span className="font-mono text-[var(--label)] text-[11px]">
              {toPersianDigits(booked)} از {toPersianDigits(capacity)} نفر (٪{toPersianDigits(capacityPct)})
            </span>
          </div>

          <div className="h-2 w-full bg-black/10 dark:bg-white/10 rounded-full overflow-hidden p-0.5 border border-[var(--sep)]">
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                capacityPct >= 95
                  ? 'bg-gradient-to-r from-rose-500 to-red-600'
                  : capacityPct >= 80
                  ? 'bg-gradient-to-r from-amber-500 to-orange-500'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500'
              }`}
              style={{ width: `${Math.min(100, capacityPct)}%` }}
            />
          </div>
        </div>

        {/* Term status */}
        <div className="flex items-center justify-between text-[10.5px] text-[var(--label-3)]">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span>پیشرفت ترم:</span>
            <span className="font-bold text-[var(--label-2)] font-mono">
              {toPersianDigits(completed)} از {toPersianDigits(planned)} جلسه
            </span>
            {isExpiringTerm && (
              <span className="text-[9px] font-black px-1.5 py-0.2 rounded bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20">
                {toPersianDigits(remainingSessions)} جلسه مانده
              </span>
            )}
          </div>

          {cls.waitlistCount > 0 && (
            <span className="text-[9.5px] font-extrabold px-1.5 py-0.2 rounded-full bg-amber-500/15 text-amber-600 dark:text-amber-400">
              {toPersianDigits(cls.waitlistCount)} رزرو
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              onOpenDetails()
            }}
            className="flex-1 py-1.5 px-2.5 rounded-xl text-[11px] font-black bg-[var(--surface-2)] hover:bg-black/10 dark:hover:bg-white/10 text-[var(--label)] border border-[var(--sep)] cursor-pointer transition-colors text-center inline-flex items-center justify-center gap-1"
          >
            <Icon name="users" size={12} className="text-blue-500" />
            <span>جزئیات و اعضا</span>
          </button>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              onOpenAttendance()
            }}
            className="py-1.5 px-2.5 rounded-xl text-[11px] font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400 border border-emerald-500/25 cursor-pointer transition-colors inline-flex items-center gap-1"
          >
            <Icon name="checkCircle" size={12} />
            <span>حضور و غیاب</span>
          </button>

          <button
            type="button"
            onClick={e => {
              e.stopPropagation()
              onCompleteSession()
            }}
            className="py-1.5 px-2.5 rounded-xl text-[11px] font-black bg-blue-600 hover:bg-blue-500 text-white shadow-xs cursor-pointer transition-all inline-flex items-center gap-1 active:scale-95"
            title="برگزاری و کسر یک جلسه امروز"
          >
            <Icon name="plus" size={12} />
            <span className="hidden sm:inline">برگزاری</span>
          </button>
        </div>
      </div>
    </motion.div>
  )
}
