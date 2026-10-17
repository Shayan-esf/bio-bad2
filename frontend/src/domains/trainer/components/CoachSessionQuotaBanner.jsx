import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import Icon from '../../../components/ui/Icon.jsx'

export default function CoachSessionQuotaBanner({
  selectedTrainee,
  onPunchSession,
  onRenewPackage,
}) {
  const quota = selectedTrainee?.sessionQuota || {
    totalPackageSessions: 12,
    completedSessions: 0,
    remainingSessions: 12,
    attendedInGymCount: 0,
    onlineCheckinCount: 0,
  }

  const isCritical = (quota.remainingSessions ?? 0) <= 2

  return (
    <div
      className={`p-3 sm:p-4 rounded-2xl border shadow-xs space-y-2.5 sm:space-y-3 transition-all ${
        isCritical
          ? 'bg-amber-500/10 border-amber-500/30 dark:bg-amber-950/20'
          : 'bg-[var(--surface)] border-[var(--sep)]'
      }`}
    >
      <div className="flex items-center justify-between border-b border-[var(--sep)] pb-2.5 flex-wrap gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Icon name="checkCircle2" size={15} />
          </div>
          <div className="min-w-0">
            <h3 className="text-xs sm:text-sm font-extrabold text-[var(--label)] m-0 truncate">
              سهمیه جلسات و کارت پانچ
            </h3>
            {isCritical && (
              <span className="text-[10px] sm:text-[11px] font-bold text-amber-600 dark:text-amber-400 block truncate">
                ⚠️ هشدار: سهمیه دوره رو به اتمام است.
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onPunchSession}
            className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-black bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer transition-colors"
          >
            <Icon name="check" size={13} />
            <span>پانچ حضور</span>
          </button>

          <button
            type="button"
            onClick={onRenewPackage}
            className="inline-flex items-center gap-1 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-xl text-[11px] sm:text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-black/5 dark:hover:bg-white/5 cursor-pointer transition-colors"
          >
            <Icon name="refreshCw" size={12} />
            <span>تمدید</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 sm:gap-2.5 text-center text-xs">
        <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">کل پکیج</div>
          <div className="text-xs sm:text-base font-black font-mono text-[var(--label)] mt-0.5">
            {toPersianDigits(quota.totalPackageSessions)} <span className="text-[10px] font-normal text-[var(--label-3)]">جلسه</span>
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">استفاده‌شده</div>
          <div className="text-xs sm:text-base font-black font-mono text-[var(--label)] mt-0.5">
            {toPersianDigits(quota.completedSessions)} <span className="text-[10px] font-normal text-[var(--label-3)]">جلسه</span>
          </div>
        </div>

        <div className={`p-2 sm:p-2.5 rounded-xl border flex flex-col justify-center ${isCritical ? 'bg-amber-500/15 border-amber-500/40' : 'bg-[var(--surface-2)] border-[var(--sep)]'}`}>
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">باقیمانده</div>
          <div className={`text-xs sm:text-base font-black font-mono mt-0.5 ${isCritical ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
            {toPersianDigits(quota.remainingSessions)} <span className="text-[10px] font-normal">جلسه</span>
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">باشگاه</div>
          <div className="text-xs sm:text-base font-black font-mono text-[var(--label)] mt-0.5">
            {toPersianDigits(quota.attendedInGymCount || 0)} <span className="text-[10px] font-normal text-[var(--label-3)]">بار</span>
          </div>
        </div>

        <div className="p-2 sm:p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-col justify-center">
          <div className="text-[9.5px] sm:text-[10.5px] text-[var(--label-3)] truncate">آنلاین</div>
          <div className="text-xs sm:text-base font-black font-mono text-[var(--label)] mt-0.5">
            {toPersianDigits(quota.onlineCheckinCount || 0)} <span className="text-[10px] font-normal text-[var(--label-3)]">بار</span>
          </div>
        </div>
      </div>
    </div>
  )
}
