import { motion } from 'framer-motion'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'

const SEGMENT_BTN = 'shrink-0 whitespace-nowrap px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer'

export default function TraineesDirectorySection({
  filteredTrainees,
  traineesCount,
  searchQuery,
  setSearchQuery,
  tierFilter,
  setTierFilter,
  churnRiskFilter,
  setChurnRiskFilter,
  traineeFilter,
  setTraineeFilter,
  onOpenIntakeModal,
  onPunchTraineeSession,
  onOpenTraineeDossier,
  onOpenFollowUp,
}) {
  return (
    <div className="space-y-4 mb-6">
      {/* Top Filter Bar Card */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3.5">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)] flex items-center justify-center">
              <Icon name="users" size={17} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
                فهرست شاگردان
              </h2>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                {toPersianDigits(traineesCount)} شاگرد
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenIntakeModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-[var(--label)] text-[var(--surface)] shadow-xs cursor-pointer transition-opacity hover:opacity-90"
          >
            <Icon name="plus" size={14} />
            <span>شاگرد جدید</span>
          </button>
        </div>

        {/* Filters Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--sep)]">
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو نام، هدف، شماره..."
              className="w-full ps-8 pe-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-medium text-[var(--label)] focus:outline-none focus:border-[var(--label-3)] transition-colors"
            />
            <div className="absolute inset-y-0 start-2.5 flex items-center pointer-events-none text-[var(--label-3)]">
              <Icon name="search" size={14} />
            </div>
          </div>

          {[
            {
              value: tierFilter,
              onChange: setTierFilter,
              options: [
                { id: 'all', label: 'همه' },
                { id: 'private', label: 'خصوصی' },
                { id: 'semi_private', label: 'نیمه‌خصوصی' },
              ],
            },
            {
              value: churnRiskFilter,
              onChange: setChurnRiskFilter,
              options: [
                { id: 'all', label: 'ریسک: همه' },
                { id: 'critical', label: 'بحرانی' },
                { id: 'moderate', label: 'متوسط' },
                { id: 'low', label: 'پایدار' },
              ],
            },
            {
              value: traineeFilter,
              onChange: setTraineeFilter,
              options: [
                { id: 'all', label: 'وضعیت: همه' },
                { id: 'pending_checkin', label: 'ارزیابی' },
                { id: 'needs_renewal', label: 'تمدید' },
                { id: 'active', label: 'فعال' },
                { id: 'expired', label: 'منقضی' },
              ],
            },
          ].map((group, idx) => (
            <div
              key={idx}
              className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-[11px] overflow-x-auto"
            >
              {group.options.map(option => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => group.onChange(option.id)}
                  className={`${SEGMENT_BTN} ${
                    group.value === option.id
                      ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs'
                      : 'text-[var(--label-3)] hover:text-[var(--label)]'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Trainees Cards List */}
      <div className="space-y-3">
        {filteredTrainees.map(trainee => {
          const quota = trainee.sessionQuota
          const hasQuota = !!quota
          const totalSessions = quota?.totalPackageSessions || 0
          const doneSessions = quota?.completedSessions || 0
          const remainingSessions = hasQuota
            ? quota.remainingSessions ?? Math.max(totalSessions - doneSessions, 0)
            : 0
          const isQuotaExpiring = hasQuota && remainingSessions <= 2
          const quotaPct = totalSessions > 0 ? Math.min(100, Math.round((doneSessions / totalSessions) * 100)) : 0

          const absenceDays = trainee.daysSinceLastSession ?? 0
          const isCritical = trainee.churnRiskLevel === 'critical'
          const isAtRisk = isCritical || absenceDays > 7

          const planStatus = trainee.planStatus || 'active'
          const planLabel =
            planStatus === 'expired'
              ? 'منقضی شده'
              : planStatus === 'needs_renewal'
                ? `تمدید • ${toPersianDigits(trainee.planExpiryDays)} روز`
                : `فعال • ${toPersianDigits(trainee.planExpiryDays)} روز`
          const planTone =
            planStatus === 'expired'
              ? 'text-rose-600 dark:text-rose-400'
              : planStatus === 'needs_renewal'
                ? 'text-amber-600 dark:text-amber-400'
                : 'text-[var(--label-3)]'

          const tierLabel = trainee.membershipTier === 'private' ? 'خصوصی' : 'نیمه‌خصوصی'
          const followUpContext = isAtRisk
            ? 'at_risk'
            : trainee.hasPendingCheckin
              ? 'pending_checkin'
              : isQuotaExpiring
                ? 'expiring'
                : 'plan_ready'

          return (
            <motion.div
              key={trainee.id}
              whileHover={{ y: -1 }}
              transition={{ duration: 0.15 }}
              className="rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs overflow-hidden"
            >
              <div className="p-4 space-y-2.5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)] flex items-center justify-center font-extrabold text-xs shrink-0">
                    {trainee.initials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-extrabold text-[var(--label)] m-0 truncate">
                        {trainee.name}
                      </h3>
                      <span className={`text-[11px] font-bold shrink-0 ${planTone}`}>
                        {planLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5 truncate">
                      {[
                        trainee.age ? `${toPersianDigits(trainee.age)} سال` : null,
                        trainee.biometrics?.weightKg
                          ? `${toPersianDigits(trainee.biometrics.weightKg)} کیلوگرم`
                          : 'وزن ثبت نشده',
                        tierLabel,
                      ]
                        .filter(Boolean)
                        .join(' • ')}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-[var(--label-2)] m-0 truncate">
                  <span className="text-[var(--label-3)]">هدف: </span>
                  <span className="font-semibold text-[var(--label)]">{trainee.goal}</span>
                  <span className="text-[var(--label-3)]"> • {trainee.split}</span>
                </p>

                {hasQuota && (
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="text-[var(--label-3)]">سهمیه جلسات</span>
                      <span className="font-bold text-[var(--label-2)]">
                        {toPersianDigits(doneSessions)} از {toPersianDigits(totalSessions)}
                        {isQuotaExpiring && (
                          <span className="text-amber-600 dark:text-amber-400">
                            {' '}• {toPersianDigits(remainingSessions)} مانده
                          </span>
                        )}
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[var(--surface-3)] overflow-hidden">
                      <div
                        className={`h-full rounded-full ${isQuotaExpiring ? 'bg-amber-500' : 'bg-[var(--label-3)]'}`}
                        style={{ width: `${quotaPct}%` }}
                      />
                    </div>
                  </div>
                )}

                {isAtRisk && (
                  <div className={`flex items-center gap-1.5 text-[11px] font-bold ${isCritical ? 'text-rose-600 dark:text-rose-400' : 'text-[var(--label-2)]'}`}>
                    <Icon name="phone" size={12} />
                    <span>
                      {isCritical
                        ? 'ریسک ریزش بحرانی'
                        : `${toPersianDigits(absenceDays)} روز از آخرین تمرین`}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col gap-2 p-3 border-t border-[var(--sep)] bg-[var(--surface-2)]">
                {trainee.hasPendingCheckin && (
                  <button
                    type="button"
                    onClick={() => onOpenTraineeDossier(trainee.id, 'weekly_checkins')}
                    className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-extrabold text-white bg-amber-600 hover:bg-amber-500 cursor-pointer transition-colors"
                  >
                    <Icon name="clipboard" size={13} />
                    <span>بررسی ارزیابی هفتگی ({toPersianDigits(trainee.pendingCheckinCount || 1)})</span>
                  </button>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenTraineeDossier(trainee.id, 'workout_builder')}
                    className={`inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-2 py-2 rounded-xl text-[11px] font-bold cursor-pointer transition-colors ${
                      trainee.hasPendingCheckin
                        ? 'text-[var(--label)] bg-[var(--surface)] border border-[var(--sep)] hover:bg-[var(--surface-2)]'
                        : 'text-amber-700 dark:text-amber-400 bg-amber-500/10 border border-amber-500/25 hover:bg-amber-500/15'
                    }`}
                  >
                    <Icon name="edit" size={14} />
                    <span>طراحی برنامه</span>
                  </button>

                  <button
                    type="button"
                    onClick={e => onPunchTraineeSession(trainee.id, e)}
                    title="کسر ۱ جلسه از پکیج تمرینی شاگرد"
                    className="inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-2 py-2 rounded-xl text-[11px] font-bold text-[var(--label)] bg-[var(--surface)] border border-[var(--sep)] hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
                  >
                    <Icon name="check" size={14} />
                    <span>
                      پانچ جلسه
                      {hasQuota ? ` (${toPersianDigits(remainingSessions)})` : ''}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onOpenFollowUp?.(trainee, followUpContext)}
                    title={isAtRisk ? 'پیگیری شاگرد در واتساپ' : 'ارسال پیام در واتساپ'}
                    className="inline-flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 px-2 py-2 rounded-xl text-[11px] font-bold text-[var(--label)] bg-[var(--surface)] border border-[var(--sep)] hover:bg-[var(--surface-2)] cursor-pointer transition-colors"
                  >
                    <Icon name={isAtRisk ? 'phone' : 'chat'} size={14} />
                    <span>{isAtRisk ? 'پیگیری' : 'پیام'}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
