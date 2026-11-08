import { useState, useMemo } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import { todayISO, uid } from '@shared/lib/i18n/format.js'
import {
  calculateMembershipStats,
  membershipOf,
  DEFAULT_MEMBERSHIP,
} from '../../../membership/lib/membership-model.js'
import { saveMembership } from '../../../membership/lib/membership-api.js'
import Icon from '@shared/ui/Icon.jsx'
import { TextField, TextArea } from '@shared/ui/controls.jsx'
import DossierCard from '@domains/coaching/components/ui/DossierCard.jsx'
import DossierChipRail from '@domains/coaching/components/ui/DossierChipRail.jsx'
import MetricTile from '@domains/coaching/components/ui/MetricTile.jsx'
import StatusPill from '@domains/coaching/components/ui/StatusPill.jsx'
import { GymCoachNoteCard } from '../../../today/index.js'

const EASE = [0.22, 1, 0.36, 1]

const compactBtn =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl border px-3 text-[12px] font-extrabold transition-colors active:scale-[0.98]'
const amberBtn =
  'inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[var(--amber)] px-3.5 text-[12px] font-black text-[#20160a] transition-[filter] hover:brightness-105 active:scale-[0.98]'

const NOTE_TEMPLATES = [
  {
    title: 'گرم‌کردن و ایمنی سالن',
    tag: 'نکته تمرینی سالن',
    text: 'ورزشکار عزیز، پیش از شروع تمرین با وزنه حداقل ۱۰ دقیقه گرم‌کردن روی تردمیل یا الپتیکال الزامی است. حتماً در حرکات اسکوات و پرس سنگین از کمربند استفاده کنید.',
  },
  {
    title: 'تذکر گیت و کمد رختکن',
    tag: 'انضباط باشگاه و کمد',
    text: 'لطفاً هنگام ورود و خروج بارکد گیت را اسکن کرده و کلید کمد رختکن را پس از اتمام تمرین روی درب کمد قرار دهید.',
  },
  {
    title: 'رعایت نظم و وزنه‌ها',
    tag: 'نکته تمرینی سالن',
    text: 'پس از پایان هر ست، دمبل‌ها و صفحه‌های هالتر را به محل استقرار بازگردانید و از حوله شخصی روی تشک و صندلی دستگاه‌ها استفاده نمایید.',
  },
  {
    title: 'هشدار اتمام دوره اشتراک',
    tag: 'اطلاعیه تمدید دوره',
    text: 'اعتبار جلسات دوره جاری شما رو به اتمام است. جهت تمدید اشتراک ماهانه و حفظ ساعت سانس، به پذیرش یا مربی مراجعه فرمایید.',
  },
]

export default function CoachGymMembershipSection({
  selectedTrainee,
  gymClasses = [],
  onOpenClassAttendance,
  onClassSessionComplete,
}) {
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const reduce = useReducedMotion()

  const membership = useMemo(() => membershipOf(S), [S])
  const stats = useMemo(() => calculateMembershipStats(S), [S])

  const [coachNoteText, setCoachNoteText] = useState(membership.coachNote || '')
  const [coachNoteTag, setCoachNoteTag] = useState(membership.coachNoteTag || 'نکته تمرینی سالن')
  const [coachName, setCoachName] = useState(membership.coachName || 'مربی ارشد شایان')
  const [isEditingCard, setIsEditingCard] = useState(false)

  const [editGymName, setEditGymName] = useState(membership.gymName || DEFAULT_MEMBERSHIP.gymName)
  const [editPlanName, setEditPlanName] = useState(membership.planName || DEFAULT_MEMBERSHIP.planName)
  const [editTier, setEditTier] = useState(membership.tier || 'gold')
  const [editTotalSessions, setEditTotalSessions] = useState(membership.totalSessions || 12)
  const [editLockerNumber, setEditLockerNumber] = useState(membership.lockerNumber || '۴۲')
  const [editFeeAmount, setEditFeeAmount] = useState(membership.feeAmount || 1800000)
  const [editFeePaid, setEditFeePaid] = useState(membership.feePaid !== false)
  const [editCardCode, setEditCardCode] = useState(membership.cardCode || DEFAULT_MEMBERSHIP.cardCode)

  const handleSaveCoachNote = () => {
    const today = '۱۴۰۵/۰۱/۲۵'
    let updated = null
    update(draft => {
      if (!draft.gymMembership) draft.gymMembership = { ...DEFAULT_MEMBERSHIP }
      draft.gymMembership.coachNote = coachNoteText.trim()
      draft.gymMembership.coachNoteTag = coachNoteTag
      draft.gymMembership.coachName = coachName.trim()
      draft.gymMembership.coachNoteDate = today
      draft.gymMembership.issuedBy = 'coach'
      updated = { ...draft.gymMembership }
    })
    if (updated) {
      saveMembership(updated).catch(err => {
        console.warn('[CoachGymMembershipSection] saveMembership error:', err)
      })
    }
    toast('یادداشت اختصاصی مربی با موفقیت روی کارت باشگاه و داشبورد شاگرد ثبت شد!')
  }

  const handleApplyTemplate = tpl => {
    setCoachNoteText(tpl.text)
    setCoachNoteTag(tpl.tag)
  }

  const handlePunchGymAttendance = () => {
    update(draft => {
      if (!Array.isArray(draft.workouts)) draft.workouts = []
      draft.workouts.unshift({
        id: uid(),
        d: todayISO(),
        name: `جلسه سالن ${membership.gymName}`,
        source: 'coach_gate_punch',
        coachConfirmed: true,
      })
    })
    toast(`حضور شاگرد در ${membership.gymName} پانچ شد و از سهمیه دوره کسر گردید.`)
  }

  const handleRenew30Days = () => {
    const today = todayISO()
    const d = new Date()
    d.setDate(d.getDate() + 30)
    const newEnd = d.toISOString().slice(0, 10)

    let updated = null
    update(draft => {
      if (!draft.gymMembership) draft.gymMembership = { ...DEFAULT_MEMBERSHIP }
      draft.gymMembership.startDate = today
      draft.gymMembership.endDate = newEnd
      draft.gymMembership.totalSessions = Number(editTotalSessions) || 12
      draft.gymMembership.feePaid = true
      draft.gymMembership.feePaidDate = today
      draft.gymMembership.issuedBy = 'coach'
      updated = { ...draft.gymMembership }
    })
    if (updated) {
      saveMembership(updated).catch(err => {
        console.warn('[CoachGymMembershipSection] saveMembership error:', err)
      })
    }
    toast(`اشتراک باشگاه به مدت ۳۰ روز و ${toPersianDigits(editTotalSessions)} جلسه تمدید شد.`)
  }

  const handleSaveCardSettings = () => {
    let updated = null
    update(draft => {
      if (!draft.gymMembership) draft.gymMembership = { ...DEFAULT_MEMBERSHIP }
      draft.gymMembership.gymName = editGymName.trim() || DEFAULT_MEMBERSHIP.gymName
      draft.gymMembership.planName = editPlanName.trim() || DEFAULT_MEMBERSHIP.planName
      draft.gymMembership.tier = editTier
      draft.gymMembership.totalSessions = Number(editTotalSessions) || 12
      draft.gymMembership.lockerNumber = editLockerNumber.trim()
      draft.gymMembership.feeAmount = Number(editFeeAmount) || 1800000
      draft.gymMembership.feePaid = editFeePaid
      draft.gymMembership.cardCode = editCardCode.trim() || DEFAULT_MEMBERSHIP.cardCode
      draft.gymMembership.issuedBy = 'coach'
      updated = { ...draft.gymMembership }
    })
    if (updated) {
      saveMembership(updated).catch(err => {
        console.warn('[CoachGymMembershipSection] saveMembership error:', err)
      })
    }
    setIsEditingCard(false)
    toast('مشخصات کارت عضویت باشگاه توسط مربی با موفقیت به‌روزرسانی و در سرور ذخیره شد.')
  }

  return (
    <div className="dossier-section-wrap font-sans text-start">
      <DossierCard
        icon="trophy"
        title="مدیریت کارت باشگاه، گیت و کلاس‌های ورزشی"
        subtitle="کنترل هوشمند سهمیه جلسات، ثبت تردد گیت، تخصیص کمد، و ارسال یادداشت اختصاصی مربی"
        delay={0.04}
        status={<StatusPill icon="link">اتصال مستقیم به کارت شاگرد</StatusPill>}
        actions={
          <>
            <button
              type="button"
              onClick={handlePunchGymAttendance}
              title="پانچ تردد گیت و ثبت حضور در باشگاه"
              className={`${amberBtn} w-full min-[520px]:w-auto`}
            >
              <Icon name="checkCircle" size={14} className="shrink-0" />
              <span>پانچ حضور و کسر جلسه</span>
            </button>
            <button
              type="button"
              onClick={handleRenew30Days}
              title="تمدید ۳۰ روزه کارت باشگاه"
              className={`${compactBtn} w-full border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] hover:bg-[var(--surface-3)] min-[520px]:w-auto`}
            >
              <Icon name="repeat" size={14} className="shrink-0" />
              <span>تمدید ۳۰ روزه دوره</span>
            </button>
          </>
        }
      />
      <DossierCard
        icon="package"
        title={`وضعیت زنده کارت عضویت ${selectedTrainee?.name ? `«${selectedTrainee.name}»` : 'کاربر'}`}
        subtitle={`${membership.gymName} • ${membership.planName}`}
        delay={0.08}
        actions={
          <button
            type="button"
            onClick={() => setIsEditingCard(v => !v)}
            aria-expanded={isEditingCard}
            className={`${compactBtn} ${
              isEditingCard
                ? 'border-[var(--amber)]/40 bg-[var(--amber)]/12 text-[var(--amber)]'
                : 'border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-2)] hover:bg-[var(--surface-3)]'
            }`}
          >
            <Icon name={isEditingCard ? 'xmark' : 'pencil'} size={14} className="shrink-0" />
            <span>{isEditingCard ? 'بستن فرم ویرایش' : 'ویرایش کارت و اشتراک'}</span>
          </button>
        }
      >
        {isEditingCard && (
          <motion.div
            initial={reduce ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
            className="flex flex-col gap-2.5 rounded-xl border border-[var(--amber)]/25 bg-[var(--amber)]/8 p-3"
          >
            <span className="text-[12px] font-extrabold text-[var(--label)]">
              ویرایش پارامترهای کارت عضویت باشگاه:
            </span>
            <div className="grid grid-cols-1 gap-2.5 min-[560px]:grid-cols-2 lg:grid-cols-4">
              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">نام مجموعه/باشگاه:</span>
                <TextField
                  type="text"
                  value={editGymName}
                  onChange={e => setEditGymName(e.target.value)}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">عنوان پلن دوره:</span>
                <TextField
                  type="text"
                  value={editPlanName}
                  onChange={e => setEditPlanName(e.target.value)}
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">سطح اشتراک:</span>
                <select
                  value={editTier}
                  onChange={e => setEditTier(e.target.value)}
                  className="min-h-11 w-full cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[16px] font-bold text-[var(--label)] focus:border-[var(--amber)] focus:outline-none sm:text-[13px]"
                >
                  <option value="gold">طلایی (Gold)</option>
                  <option value="vip">VIP پلاتینیوم</option>
                  <option value="silver">نقره‌ای (Silver)</option>
                  <option value="standard">استاندارد (Standard)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">تعداد کل جلسات:</span>
                <TextField
                  type="number"
                  inputMode="numeric"
                  value={editTotalSessions}
                  onChange={e => setEditTotalSessions(e.target.value)}
                  className="font-mono"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">شماره کمد اختصاصی:</span>
                <TextField
                  type="text"
                  value={editLockerNumber}
                  onChange={e => setEditLockerNumber(e.target.value)}
                  className="font-mono"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">شهریه مصوب (تومان):</span>
                <TextField
                  type="number"
                  inputMode="decimal"
                  value={editFeeAmount}
                  onChange={e => setEditFeeAmount(e.target.value)}
                  className="font-mono"
                />
              </label>

              <label className="flex flex-col gap-1.5">
                <span className="text-[11px] font-extrabold text-[var(--label-2)]">کد بارکد گیت (QR):</span>
                <TextField
                  type="text"
                  value={editCardCode}
                  onChange={e => setEditCardCode(e.target.value)}
                  className="font-mono"
                />
              </label>

              <label className="flex min-h-11 cursor-pointer items-center gap-2.5 self-end rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-[12px] font-bold text-[var(--label)]">
                <input
                  type="checkbox"
                  checked={editFeePaid}
                  onChange={e => setEditFeePaid(e.target.checked)}
                  className="h-5 w-5 shrink-0 accent-[var(--amber)]"
                />
                <span>شهریه دوره تسویه شده است</span>
              </label>
            </div>

            <div className="flex flex-col gap-2 border-t border-[var(--sep)] pt-2.5 min-[520px]:flex-row min-[520px]:justify-end">
              <button
                type="button"
                onClick={() => setIsEditingCard(false)}
                className={`${compactBtn} w-full border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label)] min-[520px]:w-auto`}
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSaveCardSettings}
                className={`${amberBtn} w-full min-[520px]:w-auto`}
              >
                ذخیره تغییرات در کارت شاگرد
              </button>
            </div>
          </motion.div>
        )}

        <div className="grid grid-cols-2 gap-2 min-[560px]:grid-cols-4">
          <MetricTile
            icon="checkCircle"
            label="جلسات مصرف‌شده"
            value={`${toPersianDigits(stats.attendedCount)} از ${stats.isUnlimited ? 'نامحدود' : toPersianDigits(stats.totalSessions)}`}
            valueClassName="text-[14px]"
            hint={`(${toPersianDigits(Math.round(stats.sessionProgressPct))}٪ تکمیل)`}
          />
          <MetricTile
            icon="bolt"
            label="جلسات باقیمانده"
            value={stats.isUnlimited ? '∞' : toPersianDigits(stats.remainingSessions)}
            unit={stats.isUnlimited ? undefined : 'جلسه'}
            tone="ok"
            hint="سهمیه قابل استفاده"
          />
          <MetricTile
            icon="calendar"
            label="اعتبار تقویمی دوره"
            value={toPersianDigits(stats.daysRemaining)}
            unit="روز"
            tone="amber"
            hint={`تا تاریخ ${formatPersianDateShort(membership.endDate)}`}
          />
          <MetricTile
            icon="qr"
            label="کمد و گیت ورود"
            value={`کمد: ${toPersianDigits(membership.lockerNumber || '۴۲')}`}
            valueClassName="text-[14px]"
            tone={membership.feePaid ? 'ok' : 'amber'}
            hint={`(${membership.cardCode}) • ${membership.feePaid ? 'تسویه کامل شهریه ✓' : 'شهریه معوق'}`}
          />
        </div>
      </DossierCard>
      <DossierCard
        icon="chat"
        title="کامپوننت اختصاصی یادداشت مربی روی کارت باشگاه شاگرد"
        subtitle="پیام ثبت‌شده در اینجا بلادرنگ در بالای کارت باشگاه و آمار حضور کاربر نمایش داده می‌شود"
        delay={0.12}
        actions={
          <button
            type="button"
            onClick={handleSaveCoachNote}
            className={`${amberBtn} w-full min-[520px]:w-auto`}
          >
            <Icon name="arrowUpRight" size={14} />
            <span>انتشار روی کارت باشگاه کاربر</span>
          </button>
        }
      >
        <div className="min-w-0">
          <div className="mb-2 text-[11px] font-bold text-[var(--label-3)]">
            الگوهای آماده:
          </div>
          <DossierChipRail ariaLabel="الگوهای آماده پیام سالن">
            {NOTE_TEMPLATES.map((tpl, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => handleApplyTemplate(tpl)}
                className="dossier-chip"
              >
                <Icon name="sparkles" size={12} />
                <span>{tpl.title}</span>
              </button>
            ))}
          </DossierChipRail>
        </div>

        <div className="grid grid-cols-1 gap-2.5 min-[560px]:grid-cols-3">
          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-bold text-[var(--label-2)]">عنوان/برچسب پیام:</span>
            <select
              value={coachNoteTag}
              onChange={e => setCoachNoteTag(e.target.value)}
              className="min-h-11 w-full cursor-pointer rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-3 text-[16px] font-bold text-[var(--label)] focus:border-[var(--amber)] focus:outline-none sm:text-[13px]"
            >
              <option value="نکته تمرینی سالن">نکته تمرینی سالن</option>
              <option value="هشدار ایمنی و فرم حرکت">هشدار ایمنی و فرم حرکت</option>
              <option value="انضباط باشگاه و کمد">انضباط باشگاه و کمد</option>
              <option value="اطلاعیه تمدید دوره">اطلاعیه تمدید دوره</option>
              <option value="پیام انگیزه و پشتکار">پیام انگیزه و پشتکار</option>
            </select>
          </label>

          <label className="flex min-w-0 flex-col gap-1.5">
            <span className="text-[11px] font-bold text-[var(--label-2)]">امضای نام مربی:</span>
            <TextField
              type="text"
              value={coachName}
              onChange={e => setCoachName(e.target.value)}
            />
          </label>

          <div className="flex min-w-0 items-end">
            <span className="pb-2 text-[11px] text-[var(--label-3)]">
              تاریخ ثبت پیام: <b className="font-mono text-[var(--label)]">امروز (۱۴۰۵/۰۱/۲۵)</b>
            </span>
          </div>
        </div>

        <label className="flex min-w-0 flex-col gap-1.5">
          <span className="text-[11px] font-bold text-[var(--label-2)]">
            متن یادداشت و دستورالعمل مربی برای شاگرد:
          </span>
          <TextArea
            rows={3}
            value={coachNoteText}
            onChange={e => setCoachNoteText(e.target.value)}
            placeholder="مثلاً: ورزشکار عزیز، حتماً قبل از شروع تمرینات با وزنه ۱۰ دقیقه گرم کردن هوازی سبک انجام دهید..."
            className="leading-relaxed"
          />
        </label>

        <motion.div
          initial={reduce ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reduce ? 0 : 0.26, ease: EASE }}
          className="min-w-0 rounded-xl border border-dashed border-[var(--sep)] bg-[var(--surface-2)]/50 p-2.5"
        >
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold text-[var(--label-3)]">
            <Icon name="magnifier" size={13} className="shrink-0 text-[var(--amber)]" />
            <span>پیش‌نمایش زنده در کارت باشگاه و آمار کاربر:</span>
          </div>
          <GymCoachNoteCard
            membership={{
              ...membership,
              coachNote: coachNoteText,
              coachName,
              coachNoteTag,
              coachNoteDate: '۱۴۰۵/۰۱/۲۵',
            }}
          />
        </motion.div>
      </DossierCard>

      {gymClasses.length > 0 && (
        <DossierCard
          icon="users"
          title="کلاس‌ها و سانس‌های گروهی فعال باشگاه"
          delay={0.16}
          status={
            <StatusPill tone="accent" icon="calendar">
              {toPersianDigits(gymClasses.length)} کلاس در جدول هفتگی
            </StatusPill>
          }
        >
          <div className="grid grid-cols-1 gap-2 min-[560px]:grid-cols-2 lg:grid-cols-3">
            {gymClasses.map((cls, idx) => (
              <motion.article
                key={cls.id}
                initial={reduce ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: reduce ? 0 : 0.26,
                  delay: reduce ? 0 : Math.min(idx, 6) * 0.035,
                  ease: EASE,
                }}
                className="flex min-w-0 flex-col gap-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="min-w-0 truncate text-[12.5px] font-extrabold text-[var(--label)]">{cls.title}</span>
                  <StatusPill className="shrink-0">{cls.schedule}</StatusPill>
                </div>
                <div className="flex flex-wrap justify-between gap-x-2 gap-y-1 text-[11px] text-[var(--label-3)]">
                  <span className="whitespace-nowrap">ظرفیت: {toPersianDigits(cls.booked)} / {toPersianDigits(cls.capacity)}</span>
                  <span className="whitespace-nowrap">پیشرفت: {toPersianDigits(cls.completedSessions)} از {toPersianDigits(cls.totalPlannedSessions)}</span>
                </div>
                <div className="mt-auto flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenClassAttendance?.(cls)}
                    className={`${compactBtn} flex-1 border-[var(--sep)] bg-[var(--surface)] text-[var(--label)] hover:bg-[var(--surface-3)]`}
                  >
                    حضور و غیاب
                  </button>
                  <button
                    type="button"
                    onClick={() => onClassSessionComplete?.(cls.id)}
                    className={`${amberBtn} shrink-0 whitespace-nowrap`}
                    title="ثبت جلسه"
                  >
                    +۱ جلسه
                  </button>
                </div>
              </motion.article>
            ))}
          </div>
        </DossierCard>
      )}
    </div>
  )
}
