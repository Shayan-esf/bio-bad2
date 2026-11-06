import { useState, useMemo } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits, formatPersianDateShort } from '@shared/lib/i18n/persian-date.js'
import { todayISO, uid } from '@shared/lib/i18n/format.js'
import {
  calculateMembershipStats,
  membershipOf,
  formatCurrencyToman,
  DEFAULT_MEMBERSHIP,
} from '../../../membership/lib/membership-model.js'
import { saveMembership } from '../../../membership/lib/membership-api.js'
import Icon from '@shared/ui/Icon.jsx'
import QrCanvas from '@shared/ui/qr/QrCanvas.jsx'
import { GymCoachNoteCard } from '../../../today/index.js'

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

  const membership = useMemo(() => membershipOf(S), [S])
  const stats = useMemo(() => calculateMembershipStats(S), [S])

  // Coach Note Editor State
  const [coachNoteText, setCoachNoteText] = useState(membership.coachNote || '')
  const [coachNoteTag, setCoachNoteTag] = useState(membership.coachNoteTag || 'نکته تمرینی سالن')
  const [coachName, setCoachName] = useState(membership.coachName || 'مربی ارشد شایان')
  const [isEditingCard, setIsEditingCard] = useState(false)

  // Card details edit form
  const [editGymName, setEditGymName] = useState(membership.gymName || DEFAULT_MEMBERSHIP.gymName)
  const [editPlanName, setEditPlanName] = useState(membership.planName || DEFAULT_MEMBERSHIP.planName)
  const [editTier, setEditTier] = useState(membership.tier || 'gold')
  const [editTotalSessions, setEditTotalSessions] = useState(membership.totalSessions || 12)
  const [editLockerNumber, setEditLockerNumber] = useState(membership.lockerNumber || '۴۲')
  const [editFeeAmount, setEditFeeAmount] = useState(membership.feeAmount || 1800000)
  const [editFeePaid, setEditFeePaid] = useState(membership.feePaid !== false)
  const [editCardCode, setEditCardCode] = useState(membership.cardCode || DEFAULT_MEMBERSHIP.cardCode)

  // Save Coach Note to Trainee's Card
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

  // Quick Apply Note Template
  const handleApplyTemplate = tpl => {
    setCoachNoteText(tpl.text)
    setCoachNoteTag(tpl.tag)
  }

  // Punch attendance for Gym Membership (logs gym workout session)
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

  // Renew Gym Membership by 30 days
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

  // Save Full Membership Card Settings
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
      {/* 1. Header & Live Telemetry Ribbon */}
      <div className="coach-card flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] text-[var(--label-2)] flex items-center justify-center font-black">
            <Icon name="trophy" size={22} />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-sm sm:text-base font-black text-[var(--label)] m-0">
                مدیریت کارت باشگاه، گیت و کلاس‌های ورزشی
              </h2>
              <span className="text-[10.5px] font-black px-2 py-0.5 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] border border-[var(--sep)]">
                اتصال مستقیم به کارت شاگرد
              </span>
            </div>
            <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
              کنترل هوشمند سهمیه جلسات، ثبت تردد گیت، تخصیص کمد، و ارسال یادداشت اختصاصی مربی
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
          <button
            type="button"
            onClick={handlePunchGymAttendance}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-black bg-[var(--amber)] hover:brightness-105 text-[#20160a] shadow-xs cursor-pointer transition-[filter]"
            title="پانچ تردد گیت و ثبت حضور در باشگاه"
          >
            <Icon name="checkCircle" size={14} />
            <span>پانچ حضور و کسر جلسه</span>
          </button>

          <button
            type="button"
            onClick={handleRenew30Days}
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 min-h-11 px-3.5 rounded-xl text-xs font-black bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-[var(--sep)] shadow-xs cursor-pointer transition-colors"
            title="تمدید ۳۰ روزه کارت باشگاه"
          >
            <Icon name="repeat" size={14} />
            <span>تمدید ۳۰ روزه دوره</span>
          </button>
        </div>
      </div>

      {/* 2. Live Card Overview & Quick Stats Grid */}
      <div className="coach-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--amber)]/15 text-[var(--amber)] flex items-center justify-center">
              <Icon name="package" size={16} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                وضعیت زنده کارت عضویت {selectedTrainee?.name ? `«${selectedTrainee.name}»` : 'کاربر'}
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                {membership.gymName} • {membership.planName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingCard(v => !v)}
            className="inline-flex items-center justify-center gap-1.5 min-h-11 px-3 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
          >
            <Icon name={isEditingCard ? 'xmark' : 'pencil'} size={14} />
            <span>{isEditingCard ? 'بستن فرم ویرایش' : 'ویرایش کارت و اشتراک'}</span>
          </button>
        </div>

        {/* Card Editor Form */}
        {isEditingCard && (
          <div className="p-4 rounded-xl bg-[var(--amber)]/[0.08] border border-[var(--amber)]/20 space-y-3 text-xs">
            <div className="font-bold text-[var(--label)]">
              ویرایش پارامترهای کارت عضویت باشگاه:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">نام مجموعه/باشگاه:</label>
                <input
                  type="text"
                  value={editGymName}
                  onChange={e => setEditGymName(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">عنوان پلن دوره:</label>
                <input
                  type="text"
                  value={editPlanName}
                  onChange={e => setEditPlanName(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">سطح اشتراک:</label>
                <select
                  value={editTier}
                  onChange={e => setEditTier(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
                >
                  <option value="gold">طلایی (Gold)</option>
                  <option value="vip">VIP پلاتینیوم</option>
                  <option value="silver">نقره‌ای (Silver)</option>
                  <option value="standard">استاندارد (Standard)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">تعداد کل جلسات:</label>
                <input
                  type="number"
                  value={editTotalSessions}
                  onChange={e => setEditTotalSessions(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] font-mono focus:outline-none focus:border-[var(--amber)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">شماره کمد اختصاصی:</label>
                <input
                  type="text"
                  value={editLockerNumber}
                  onChange={e => setEditLockerNumber(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] font-mono focus:outline-none focus:border-[var(--amber)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">شهریه مصوب (تومان):</label>
                <input
                  type="number"
                  value={editFeeAmount}
                  onChange={e => setEditFeeAmount(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] font-mono focus:outline-none focus:border-[var(--amber)]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">کد بارکد گیت (QR):</label>
                <input
                  type="text"
                  value={editCardCode}
                  onChange={e => setEditCardCode(e.target.value)}
                  className="w-full min-h-11 px-3 rounded-lg border border-[var(--sep)] bg-[var(--surface)] text-base text-[var(--label)] font-mono focus:outline-none focus:border-[var(--amber)]"
                />
              </div>

              <div className="flex flex-col justify-end">
                <label className="flex items-center gap-2 cursor-pointer pb-2 font-bold text-[var(--label)]">
                  <input
                    type="checkbox"
                    checked={editFeePaid}
                    onChange={e => setEditFeePaid(e.target.checked)}
                    className="w-5 h-5 rounded accent-[var(--amber)]"
                  />
                  <span>شهریه دوره تسویه شده است</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[var(--sep)]">
              <button
                type="button"
                onClick={() => setIsEditingCard(false)}
                className="min-h-11 px-4 rounded-xl text-xs font-bold bg-[var(--surface-2)] text-[var(--label)] border border-[var(--sep)]"
              >
                انصراف
              </button>
              <button
                type="button"
                onClick={handleSaveCardSettings}
                className="min-h-11 px-4 rounded-xl bg-[var(--amber)] text-[#20160a] text-xs font-black cursor-pointer hover:brightness-105 transition-[filter]"
              >
                ذخیره تغییرات در کارت شاگرد
              </button>
            </div>
          </div>
        )}

        {/* 4 Status Badges */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center text-xs">
          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] text-[var(--label-3)] font-bold">جلسات مصرف‌شده</div>
            <div className="text-base sm:text-lg font-black font-mono text-[var(--label)] mt-1">
              {toPersianDigits(stats.attendedCount)} از {stats.isUnlimited ? 'نامحدود' : toPersianDigits(stats.totalSessions)}
            </div>
            <div className="text-[10.5px] text-[var(--amber)] font-bold mt-0.5">
              ({toPersianDigits(Math.round(stats.sessionProgressPct))}٪ تکمیل)
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] text-[var(--label-3)] font-bold">جلسات باقیمانده</div>
            <div className="text-base sm:text-lg font-black font-mono text-emerald-600 dark:text-emerald-400 mt-1">
              {stats.isUnlimited ? '∞' : toPersianDigits(stats.remainingSessions)} جلسه
            </div>
            <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
              سهمیه قابل استفاده
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] text-[var(--label-3)] font-bold">اعتبار تقویمی دوره</div>
            <div className="text-base sm:text-lg font-black font-mono text-amber-600 dark:text-amber-400 mt-1">
              {toPersianDigits(stats.daysRemaining)} روز
            </div>
            <div className="text-[10.5px] text-[var(--label-3)] mt-0.5">
              تا تاریخ {formatPersianDateShort(membership.endDate)}
            </div>
          </div>

          <div className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)]">
            <div className="text-[11px] text-[var(--label-3)] font-bold">کمد و گیت ورود</div>
            <div className="text-sm sm:text-base font-extrabold text-[var(--label)] mt-1 flex items-center justify-center gap-1.5">
              <span>کمد: {toPersianDigits(membership.lockerNumber || '۴۲')}</span>
              <span className="text-[10.5px] text-[var(--label-3)] font-mono">({membership.cardCode})</span>
            </div>
            <div className="text-[10.5px] text-emerald-600 dark:text-emerald-400 font-bold mt-0.5">
              {membership.feePaid ? 'تسویه کامل شهریه ✓' : 'شهریه معوق'}
            </div>
          </div>
        </div>
      </div>

      {/* 3. DEDICATED COACH NOTE COMPONENT FOR USER'S GYM CARD */}
      <div className="coach-card space-y-4">
        <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3 flex-wrap gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-[var(--amber)]/15 text-[var(--amber)] flex items-center justify-center">
              <Icon name="chat" size={17} />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                کامپوننت اختصاصی یادداشت مربی روی کارت باشگاه شاگرد
              </h3>
              <p className="text-[11px] text-[var(--label-3)] m-0 mt-0.5">
                پیام ثبت‌شده در اینجا بلادرنگ در بالای کارت باشگاه و آمار حضور کاربر نمایش داده می‌شود
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSaveCoachNote}
            className="inline-flex items-center justify-center gap-1.5 min-h-11 px-4 rounded-xl text-xs font-black bg-[var(--amber)] hover:brightness-105 text-[#20160a] shadow-xs cursor-pointer transition-[filter]"
          >
            <Icon name="arrowUpRight" size={14} />
            <span>انتشار روی کارت باشگاه کاربر</span>
          </button>
        </div>

        {/* Quick Template Buttons */}
        <div>
          <div className="text-[11px] font-bold text-[var(--label-3)] mb-2">
            الگوهای آماده:
          </div>
          <div className="dossier-nav" role="group" aria-label="الگوهای آماده پیام سالن">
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
          </div>
        </div>

        {/* Note Composer Inputs */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              عنوان/برچسب پیام:
            </label>
            <select
              value={coachNoteTag}
              onChange={e => setCoachNoteTag(e.target.value)}
              className="w-full min-h-11 px-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-base sm:text-xs font-bold text-[var(--label)] focus:outline-none focus:border-[var(--amber)] cursor-pointer"
            >
              <option value="نکته تمرینی سالن">نکته تمرینی سالن</option>
              <option value="هشدار ایمنی و فرم حرکت">هشدار ایمنی و فرم حرکت</option>
              <option value="انضباط باشگاه و کمد">انضباط باشگاه و کمد</option>
              <option value="اطلاعیه تمدید دوره">اطلاعیه تمدید دوره</option>
              <option value="پیام انگیزه و پشتکار">پیام انگیزه و پشتکار</option>
            </select>
          </div>

          <div>
            <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
              امضای نام مربی:
            </label>
            <input
              type="text"
              value={coachName}
              onChange={e => setCoachName(e.target.value)}
              className="w-full min-h-11 px-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-base sm:text-xs font-bold text-[var(--label)] focus:outline-none focus:border-[var(--amber)]"
            />
          </div>

          <div className="flex items-end">
            <span className="text-[11px] text-[var(--label-3)] pb-2">
              تاریخ ثبت پیام: <b className="text-[var(--label)] font-mono">امروز (۱۴۰۵/۰۱/۲۵)</b>
            </span>
          </div>
        </div>

        {/* Note Text Area */}
        <div className="space-y-1.5">
          <label className="block text-[11px] font-bold text-[var(--label-2)]">
            متن یادداشت و دستورالعمل مربی برای شاگرد:
          </label>
          <textarea
            rows={3}
            value={coachNoteText}
            onChange={e => setCoachNoteText(e.target.value)}
            placeholder="مثلاً: ورزشکار عزیز، حتماً قبل از شروع تمرینات با وزنه ۱۰ دقیقه گرم کردن هوازی سبک انجام دهید..."
            className="w-full min-h-[92px] p-3 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-base sm:text-xs text-[var(--label)] leading-relaxed focus:outline-none focus:border-[var(--amber)]"
          />
        </div>

        {/* Live Preview on Card */}
        <div className="pt-2">
          <div className="text-[11px] font-bold text-[var(--label-3)] mb-1.5 flex items-center gap-1.5">
            <Icon name="magnifier" size={13} className="text-[var(--amber)]" />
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
        </div>
      </div>

      {/* 4. Gym Classes Section Integration */}
      {gymClasses.length > 0 && (
        <div className="coach-card space-y-3.5">
          <div className="flex items-center justify-between border-b border-[var(--sep)] pb-3">
            <div className="flex items-center gap-2">
              <Icon name="person" size={16} className="text-[var(--amber)]" />
              <h3 className="text-sm font-extrabold text-[var(--label)] m-0">
                کلاس‌ها و سانس‌های گروهی فعال باشگاه
              </h3>
            </div>
            <span className="text-[11px] text-[var(--label-3)]">
              {toPersianDigits(gymClasses.length)} کلاس در جدول هفتگی
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
            {gymClasses.map(cls => (
              <div
                key={cls.id}
                className="p-3.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[var(--label)]">{cls.title}</span>
                  <span className="shrink-0 text-[10.5px] font-bold text-[var(--label-2)] bg-[var(--surface-3)] px-2 py-0.5 rounded-md">
                    {cls.schedule}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-[var(--label-3)]">
                  <span>ظرفیت: {toPersianDigits(cls.booked)} / {toPersianDigits(cls.capacity)}</span>
                  <span>پیشرفت: {toPersianDigits(cls.completedSessions)} از {toPersianDigits(cls.totalPlannedSessions)}</span>
                </div>
                <div className="flex gap-1.5 pt-1">
                  <button
                    type="button"
                    onClick={() => onOpenClassAttendance?.(cls)}
                    className="flex-1 min-h-11 rounded-lg text-center text-xs font-bold bg-[var(--surface)] text-[var(--label)] border border-[var(--sep)] hover:bg-[var(--surface-3)] cursor-pointer transition-colors"
                  >
                    حضور و غیاب
                  </button>
                  <button
                    type="button"
                    onClick={() => onClassSessionComplete?.(cls.id)}
                    className="shrink-0 min-h-11 px-3 rounded-lg text-center text-xs font-bold bg-[var(--amber)] text-[#20160a] cursor-pointer hover:brightness-105 transition-[filter]"
                    title="ثبت جلسه"
                  >
                    +۱ جلسه
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
