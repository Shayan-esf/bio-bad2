import { motion } from 'framer-motion'
import { toPersianDigits } from '../../../../lib/i18n/persian-date.js'
import Icon from '../../../../components/ui/Icon.jsx'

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
  onReEngageTrainee,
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
            <div className="w-8 h-8 rounded-xl bg-amber-500/15 text-amber-600 dark:text-amber-400 flex items-center justify-center">
              <Icon name="users" size={17} />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-extrabold text-[var(--label)] m-0">
                فهرست و دایرکتوری شاگردان
              </h2>
              <p className="text-xs text-[var(--label-3)] m-0 mt-0.5">
                مجموع {toPersianDigits(traineesCount)} پرونده ثبت‌شده
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenIntakeModal}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold bg-amber-600 hover:bg-amber-500 text-white shadow-xs cursor-pointer transition-colors"
          >
            <Icon name="plus" size={14} />
            <span>ثبت شاگرد جدید</span>
          </button>
        </div>

        {/* Filters Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 pt-2 border-t border-[var(--sep)]">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="جستجو نام، هدف، شماره..."
              className="w-full ps-8 pe-3 py-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs font-medium text-[var(--label)] focus:outline-none focus:border-amber-500 transition-colors"
            />
            <div className="absolute inset-y-0 start-2.5 flex items-center pointer-events-none text-[var(--label-3)]">
              <Icon name="search" size={14} />
            </div>
          </div>

          {/* Membership Tier Filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs">
            {[
              { id: 'all', label: 'همه' },
              { id: 'private', label: 'خصوصی' },
              { id: 'semi_private', label: 'نیمه‌خصوصی' },
            ].map(t => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTierFilter(t.id)}
                className={`flex-1 py-1 px-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                  tierFilter === t.id
                    ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Churn Risk Filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs">
            {[
              { id: 'all', label: 'همه' },
              { id: 'critical', label: ' خطر ریزش' },
              { id: 'moderate', label: 'متوسط' },
              { id: 'low', label: 'پایدار' },
            ].map(r => (
              <button
                key={r.id}
                type="button"
                onClick={() => setChurnRiskFilter(r.id)}
                className={`flex-1 py-1 px-1 rounded-lg font-bold text-[10.5px] transition-all cursor-pointer ${
                  churnRiskFilter === r.id
                    ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                {r.label}
              </button>
            ))}
          </div>

          {/* Plan Status Filter */}
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs">
            {[
              { id: 'all', label: 'همه' },
              { id: 'pending_checkin', label: 'ارزیابی هفتگی' },
              { id: 'needs_renewal', label: 'تمدید' },
              { id: 'active', label: 'فعال' },
              { id: 'expired', label: 'منقضی' },
            ].map(f => (
              <button
                key={f.id}
                type="button"
                onClick={() => setTraineeFilter(f.id)}
                className={`flex-1 py-1 px-1 rounded-lg font-bold text-[11px] transition-all cursor-pointer ${
                  traineeFilter === f.id
                    ? 'bg-[var(--surface)] text-[var(--label)] shadow-2xs'
                    : 'text-[var(--label-3)] hover:text-[var(--label)]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Trainees Cards List */}
      <div className="space-y-3">
        {filteredTrainees.map(trainee => {
          const quota = trainee.sessionQuota || {
            totalPackageSessions: 12,
            completedSessions: 0,
            remainingSessions: 12,
          }
          const isQuotaExpiring = (quota.remainingSessions ?? 12) <= 2
          const isAtRisk = trainee.churnRiskLevel === 'critical' || (trainee.daysSinceLastSession || 0) > 7

          return (
            <motion.div
              key={trainee.id}
              whileHover={{ y: -2 }}
              transition={{ duration: 0.15 }}
              className="p-4 sm:p-5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3.5">
                {/* Avatar with Initials */}
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500/20 to-orange-500/20 text-amber-700 dark:text-amber-400 border border-amber-500/30 flex items-center justify-center font-black text-sm shrink-0">
                  {trainee.initials}
                </div>

                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                      {trainee.name}
                    </h3>
                    <span className="text-[11px] text-[var(--label-3)]">
                      ({toPersianDigits(trainee.age)} سال • {toPersianDigits(trainee.biometrics?.weightKg || 75)} کیلوگرم)
                    </span>

                    {/* Membership Tier Chip */}
                    <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/5 text-[var(--label-2)] border border-[var(--sep)]">
                      {trainee.membershipTier === 'private' ? 'VIP خصوصی' : 'نیمه‌خصوصی'}
                    </span>

                    {/* Plan Renewal Chip */}
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                        trainee.planStatus === 'needs_renewal'
                          ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                          : trainee.planStatus === 'expired'
                            ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      }`}
                    >
                      {trainee.planStatus === 'needs_renewal' && `نیاز به تمدید (${toPersianDigits(trainee.planExpiryDays)} روز مانده)`}
                      {trainee.planStatus === 'expired' && 'منقضی شده'}
                      {trainee.planStatus === 'active' && `فعال (${toPersianDigits(trainee.planExpiryDays)} روز)`}
                    </span>

                    {/* Churn Risk Pill */}
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full inline-flex items-center gap-1 ${
                        trainee.churnRiskLevel === 'critical'
                          ? 'bg-rose-500/15 text-rose-600 dark:text-rose-400 border border-rose-500/20'
                          : trainee.churnRiskLevel === 'moderate'
                            ? 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                            : 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                      }`}
                    >
                      <span>ریزش: {trainee.churnRiskLevel === 'critical' ? '⚠️ بحرانی' : trainee.churnRiskLevel === 'moderate' ? 'متوسط' : 'پایدار'}</span>
                      <span>({toPersianDigits(trainee.daysSinceLastSession ?? 0)} روز غیبت)</span>
                    </span>

                    {/* Pending Weekly Check-in Alert Badge */}
                    {trainee.hasPendingCheckin && (
                      <span
                        onClick={(e) => {
                          e.stopPropagation()
                          onOpenTraineeDossier(trainee.id, 'weekly_checkins')
                        }}
                        className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-amber-500/20 text-amber-800 dark:text-amber-300 border border-amber-500/40 inline-flex items-center gap-1 cursor-pointer animate-pulse hover:bg-amber-500/30 transition-colors"
                        title="ارزیابی هفتگی هوشمند جدید ارسال شده و نیازمند بررسی مربی است"
                      >
                        <Icon name="clipboard" size={10} className="text-amber-600 dark:text-amber-400" />
                        <span>ارزیابی جدید شاگرد</span>
                      </span>
                    )}
                  </div>

                  <p className="text-xs text-[var(--label-2)] m-0">
                    هدف: <span className="font-bold text-[var(--label)]">{trainee.goal}</span> • اسپلیت: {trainee.split}
                  </p>

                  {/* Sessions & BioPad Telemetry Strip */}
                  <div className="flex items-center gap-3 pt-1 text-[11px] flex-wrap">
                    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
                      <Icon name="checkCircle" size={13} className="text-amber-600 dark:text-amber-400" />
                      <span className="text-[var(--label-3)]">سهمیه دوره:</span>
                      <span className={`font-mono font-black ${isQuotaExpiring ? 'text-amber-600 dark:text-amber-400' : 'text-[var(--label)]'}`}>
                        {toPersianDigits(quota.completedSessions)} / {toPersianDigits(quota.totalPackageSessions)} جلسه
                      </span>
                      {isQuotaExpiring && (
                        <span className="text-[10px] font-black text-rose-600">
                          (فقط {toPersianDigits(quota.remainingSessions)} مانده)
                        </span>
                      )}
                    </div>

                    {trainee.biopadSync && (
                      <div className="inline-flex items-center gap-2 text-[11px] text-[var(--label-3)]">
                        <span className="inline-flex items-center gap-1">
                          <Icon name="droplet" size={12} className="text-blue-500" />
                          {toPersianDigits(trainee.biopadSync.waterAvgLiters)}L آب
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Icon name="moon" size={12} className="text-purple-500" />
                          {toPersianDigits(trainee.biopadSync.sleepAvgHours)}h خواب
                        </span>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1">
                          <Icon name="batteryCharging" size={12} className="text-emerald-500" />
                          ٪{toPersianDigits(trainee.biopadSync.recoveryBattery)} ریکاوری
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2 self-end md:self-center shrink-0 flex-wrap">
                {trainee.hasPendingCheckin && (
                  <button
                    type="button"
                    onClick={() => onOpenTraineeDossier(trainee.id, 'weekly_checkins')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black text-amber-900 dark:text-amber-200 bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 cursor-pointer transition-colors shadow-2xs"
                    title="مشاهده عکس‌های فیگور ۴ جهت و شاخص‌های ریکاوری"
                  >
                    <Icon name="clipboard" size={13} className="text-amber-600 dark:text-amber-400" />
                    <span>بررسی ارزیابی ({toPersianDigits(trainee.pendingCheckinCount || 1)})</span>
                  </button>
                )}

                {isAtRisk && (
                  <button
                    type="button"
                    onClick={e => onReEngageTrainee(trainee, e)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black text-rose-600 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 cursor-pointer transition-colors"
                  >
                    <Icon name="phone" size={13} />
                    <span>پیگیری غیبت</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onOpenFollowUp?.(trainee, isAtRisk ? 'at_risk' : trainee.hasPendingCheckin ? 'pending_checkin' : isQuotaExpiring ? 'expiring' : 'plan_ready')}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-emerald-700 dark:text-emerald-300 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 cursor-pointer transition-colors"
                  title="ارسال پیام اختصاصی در واتساپ"
                >
                  <Icon name="messageSquare" size={13} />
                  <span>پیام واتساپ</span>
                </button>

                <button
                  type="button"
                  onClick={e => onPunchTraineeSession(trainee.id, e)}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-black text-[var(--label)] bg-[var(--surface-2)] hover:bg-black/10 dark:hover:bg-white/10 border border-[var(--sep)] cursor-pointer transition-colors"
                  title="کسر ۱ جلسه از پکیج تمرینی شاگرد به ازای حضور در باشگاه"
                >
                  <Icon name="check" size={14} className="text-emerald-600" />
                  <span>پانچ جلسه ({toPersianDigits(quota.remainingSessions)})</span>
                </button>

                <button
                  type="button"
                  onClick={() => onOpenTraineeDossier(trainee.id, 'workout_builder')}
                  className="inline-flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs font-black text-white bg-amber-600 hover:bg-amber-500 shadow-xs cursor-pointer transition-colors"
                >
                  <Icon name="edit" size={13} />
                  <span>طراحی برنامه</span>
                </button>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
