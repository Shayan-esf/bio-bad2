import { useState } from 'react'
import CardIcon from '@shared/ui/CardIcon.jsx'
import Icon from '@shared/ui/Icon.jsx'

const PRIORITY_OPTIONS = [
  { id: 'coach_first', label: 'چالش مربی در اولویت' },
  { id: 'closest_deadline', label: 'نزدیک‌ترین مهلت پایان' },
  { id: 'highest_progress', label: 'بیشترین درصد پیشرفت' },
]

export default function ChallengeSettingsTab({
  S,
  isUserCoach = false,
  onCreateCoachChallenge,
  onSavePrefs,
}) {
  const prefs = S?.challengePrefs || {}

  const [autoSyncWorkouts, setAutoSyncWorkouts] = useState(prefs.autoSyncWorkouts ?? true)
  const [autoSyncRecords, setAutoSyncRecords] = useState(prefs.autoSyncRecords ?? true)
  const [dailyReminder, setDailyReminder] = useState(prefs.dailyReminder ?? false)
  const [showInLeaderboard, setShowInLeaderboard] = useState(prefs.showInLeaderboard ?? true)
  const [homePriority, setHomePriority] = useState(prefs.homePriority || 'coach_first')

  const handleSave = () => {
    onSavePrefs?.({
      autoSyncWorkouts,
      autoSyncRecords,
      dailyReminder,
      showInLeaderboard,
      homePriority,
    })
  }

  return (
    <div className="flex flex-col gap-4">
      {/* 1. Auto-Sync Settings */}
      <section className="card blue space-y-4 p-4" data-tone="blue">
        <div className="flex items-center gap-2">
          <CardIcon name="refresh" tone="blue" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-[var(--label)]">همگام‌سازی خودکار پیشرفت</h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              اتصال مستقیم چالش‌ها به تمرینات و رکوردهای ثبت‌شده در بیوپاد
            </p>
          </div>
        </div>

        <ToggleRow
          title="همگام‌سازی جلسات تمرین و استریک"
          desc="با ثبت هر جلسه تمرین، چالش‌های پیوستگی و تعداد جلسه به‌صورت خودکار به‌روز شوند."
          checked={autoSyncWorkouts}
          onChange={() => setAutoSyncWorkouts(v => !v)}
        />

        <div className="border-t border-black/5 pt-3.5 dark:border-white/5">
          <ToggleRow
            title="همگام‌سازی وزن بدن و رکوردهای وزنه"
            desc="تغییرات وزن و رکوردهای 1RM جدید در چالش‌های لاغری و رکورد اعمال شوند."
            checked={autoSyncRecords}
            onChange={() => setAutoSyncRecords(v => !v)}
          />
        </div>
      </section>

      {/* 2. Home Widget Priority */}
      <section className="card blue p-4" data-tone="blue">
        <div className="mb-3 flex items-center gap-2">
          <CardIcon name="trophy" tone="blue" size="sm" />
          <div>
            <h3 className="m-0 text-sm font-black text-[var(--label)]">اولویت نمایش در کارت صفحه امروز</h3>
            <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
              کدام چالش فعال به‌عنوان چالش اصلی روی کارت امروز نمایش داده شود؟
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {PRIORITY_OPTIONS.map(opt => {
            const active = homePriority === opt.id
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setHomePriority(opt.id)}
                className={`flex min-h-11 cursor-pointer items-center justify-between rounded-xl border px-3.5 py-2 text-xs font-black transition-colors ${
                  active
                    ? 'border-blue-600 bg-blue-500/12 text-blue-700 dark:text-blue-300'
                    : 'border-black/5 bg-black/[0.02] text-[var(--label)] dark:border-white/5 dark:bg-white/[0.03]'
                }`}
              >
                <span>{opt.label}</span>
                {active && <Icon name="check" size={14} />}
              </button>
            )
          })}
        </div>
      </section>

      {/* 3. Reminders & Leaderboard Privacy */}
      <section className="card blue space-y-4 p-4" data-tone="blue">
        <ToggleRow
          title="یادآور روزانه ثبت چالش"
          desc="اگر تا عصر پیشرفت چالش‌های امروز ثبت نشده باشد، یک یادآوری کوتاه دریافت کن."
          checked={dailyReminder}
          onChange={() => setDailyReminder(v => !v)}
        />

        <div className="border-t border-black/5 pt-3.5 dark:border-white/5">
          <ToggleRow
            title="نمایش در جدول رتبه‌بندی عمومی"
            desc="نمایش نام و درصد پیشرفت شما برای سایر شرکت‌کنندگان در چالش‌های سراسری."
            checked={showInLeaderboard}
            onChange={() => setShowInLeaderboard(v => !v)}
          />
        </div>
      </section>

      {/* 4. Coach-only Create Challenge Card (moved cleanly out of PageHeader) */}
      {isUserCoach && onCreateCoachChallenge && (
        <section className="card blue flex items-center justify-between gap-3 p-4" data-tone="blue">
          <div className="min-w-0">
            <div className="text-xs font-black text-[var(--label)]">ساخت چالش اختصاصی مربی</div>
            <p className="mb-0 mt-1 text-[11px] text-[var(--label-2)]">
              برای شاگردان خود چالش استریک، کاهش وزن یا رکورد جدید تعریف کنید.
            </p>
          </div>
          <button
            type="button"
            onClick={onCreateCoachChallenge}
            className="min-h-10 shrink-0 cursor-pointer rounded-xl bg-blue-500/12 px-3 text-xs font-black text-blue-700 transition-colors hover:bg-blue-500/20 dark:text-blue-300"
          >
            ساخت چالش
          </button>
        </section>
      )}

      {/* 5. Save Button */}
      <button
        type="button"
        onClick={handleSave}
        className="flex min-h-12 w-full cursor-pointer items-center justify-center gap-2 rounded-2xl bg-blue-700 px-4 py-3 text-sm font-black text-white shadow-sm transition-colors hover:bg-blue-600 active:scale-[0.99]"
      >
        <Icon name="check" size={16} />
        <span>ذخیره تنظیمات چالش‌ها</span>
      </button>
    </div>
  )
}

function ToggleRow({ title, desc, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-3">
      <div className="min-w-0">
        <div className="text-xs font-black text-[var(--label)]">{title}</div>
        <p className="mb-0 mt-1 text-[11px] leading-relaxed text-[var(--label-2)]">{desc}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={onChange}
        className={`relative h-7 w-12 shrink-0 cursor-pointer rounded-full transition-colors ${
          checked ? 'bg-blue-600' : 'bg-black/15 dark:bg-white/20'
        }`}
      >
        <span
          className={`absolute top-1 size-5 rounded-full bg-white shadow-sm transition-all ${
            checked ? 'right-1' : 'right-6'
          }`}
        />
      </button>
    </div>
  )
}
