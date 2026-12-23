import { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { api } from '@shared/api/api.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  solarPackageOf,
  solarSkinProgress,
  solarStats,
  shiftISODate,
  SolarTimeSheetGrid,
  SolarWeekStrip,
  SolarBusinessPanel,
} from '@domains/solar/index.js'
import CoachSolarDeskTab from './CoachSolarDeskTab.jsx'
import CoachSolarModals from './CoachSolarModals.jsx'

const n = value => toPersianDigits(value)

const weekStartOf = iso => {
  const dow = new Date(iso + 'T12:00:00').getDay()
  return shiftISODate(iso, -((dow + 1) % 7))
}

const COACH_TABS = [
  { id: 'desk', label: 'پرونده و شاگردان', icon: 'users' },
  { id: 'timesheet', label: 'شیت تایم و نوبت‌دهی', icon: 'calendar' },
  { id: 'business', label: 'روند و تنظیمات', icon: 'chart' },
]

function Tile({ icon, label, value }) {
  return (
    <div className="rounded-xl bg-black/[0.035] px-3 py-2.5 dark:bg-white/[0.06]">
      <Icon name={icon} size={14} className="text-[var(--label-3)]" />
      <div className="mt-1 text-lg font-black leading-none tabular-nums text-[var(--label)]">{value}</div>
      <div className="mt-1 text-[10px] font-bold text-[var(--label-2)]">{label}</div>
    </div>
  )
}

export default function CoachSolarPage({ ct }) {
  const { activeCoach, ghostCoach, user, toast } = ct
  const today = todayISO()
  const coachId = ghostCoach?.id || activeCoach?.id || user?.coachId || ''
  const solarEnabled = activeCoach?.solarEnabled === true || user?.admin === true

  const [activeSubTab, setActiveSubTab] = useState('desk')
  const [searchQuery, setSearchQuery] = useState('')
  const [deskFilter, setDeskFilter] = useState('all')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [sheetTrainee, setSheetTrainee] = useState(null)
  const [timesheetDate, setTimesheetDate] = useState(today)
  const [appointments, setAppointments] = useState([])
  const [loadingTimesheet, setLoadingTimesheet] = useState(false)
  const [schedule, setSchedule] = useState(null)
  const [loadingSchedule, setLoadingSchedule] = useState(false)
  const [bookModalConfig, setBookModalConfig] = useState(null)
  const [checkinApt, setCheckinApt] = useState(null)
  const [directPunchOpen, setDirectPunchOpen] = useState(false)
  const [blockConfig, setBlockConfig] = useState(null)
  const [settingsOpen, setSettingsOpen] = useState(false)

  const load = useCallback(() => {
    if (!coachId || !solarEnabled) {
      setRows([])
      setLoading(false)
      return
    }
    let alive = true
    setLoading(true)
    api(`/api/coach/solar-overview?coachId=${encodeURIComponent(coachId)}`)
      .then(res => {
        if (!alive) return
        if (res?.ok && Array.isArray(res.trainees)) setRows(res.trainees)
        else {
          setRows([])
          if (res?.error) toast(res.error)
        }
      })
      .catch(err => {
        if (alive) toast(err.message || 'خطا در بارگذاری میز سولار')
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => { alive = false }
  }, [coachId, solarEnabled, toast])

  const loadTimesheet = useCallback(() => {
    if (!coachId || !solarEnabled) {
      setAppointments([])
      setLoadingTimesheet(false)
      return
    }
    let alive = true
    setLoadingTimesheet(true)
    api(`/api/coach/solar/timesheet?coachId=${encodeURIComponent(coachId)}&date=${encodeURIComponent(timesheetDate)}`)
      .then(res => {
        if (!alive) return
        setAppointments(res?.ok && Array.isArray(res.appointments) ? res.appointments : [])
      })
      .catch(err => {
        if (alive) toast(err.message || 'خطا در بارگذاری شیت تایم')
      })
      .finally(() => {
        if (alive) setLoadingTimesheet(false)
      })
    return () => { alive = false }
  }, [coachId, solarEnabled, timesheetDate, toast])

  const loadSchedule = useCallback(() => {
    if (!coachId || !solarEnabled) {
      setSchedule(null)
      setLoadingSchedule(false)
      return
    }
    let alive = true
    setLoadingSchedule(true)
    const from = weekStartOf(timesheetDate)
    const to = shiftISODate(from, 6)
    api(`/api/coach/solar/schedule?coachId=${encodeURIComponent(coachId)}&from=${from}&to=${to}`)
      .then(res => {
        if (!alive) return
        setSchedule(res?.ok ? { settings: res.settings, days: res.days || [], blocks: res.blocks || [] } : null)
      })
      .catch(() => {
        if (alive) setSchedule(null)
      })
      .finally(() => {
        if (alive) setLoadingSchedule(false)
      })
    return () => { alive = false }
  }, [coachId, solarEnabled, timesheetDate])

  useEffect(() => load(), [load])
  useEffect(() => loadTimesheet(), [loadTimesheet])
  useEffect(() => loadSchedule(), [loadSchedule])

  const handleCancelAppointment = async apt => {
    if (!apt?.id) return
    const reason = window.prompt(`علت لغو نوبت «${apt.traineeName}» را وارد کنید:`, 'درخواست شاگرد')
    if (reason === null) return
    try {
      const res = await api('/api/coach/solar/cancel-appointment', {
        method: 'POST',
        body: JSON.stringify({ appointmentId: apt.id, reason }),
      })
      if (res?.ok) {
        toast('نوبت با موفقیت لغو شد.')
        loadTimesheet()
        loadSchedule()
      } else toast(res?.error || 'خطا در لغو نوبت')
    } catch (err) {
      toast(err.message || 'خطا در ارتباط با سرور')
    }
  }

  const handleRemoveBlock = async blk => {
    if (!blk?.id) return
    try {
      const res = await api('/api/coach/solar/remove-block', {
        method: 'POST',
        body: JSON.stringify({ coachId, blockId: blk.id }),
      })
      if (res?.ok) {
        toast('تعطیلی دستگاه حذف شد.')
        loadSchedule()
      } else toast(res?.error || 'خطا در حذف تعطیلی دستگاه')
    } catch (err) {
      toast(err.message || 'خطا در ارتباط با سرور')
    }
  }

  const enrichedRows = useMemo(() => rows.map(row => ({
    ...row,
    _stats: solarStats({ solar: row.solar || undefined }, today),
    _skin: solarSkinProgress({ solar: row.solar || undefined }),
    _pkg: solarPackageOf({ solar: row.solar || undefined }),
  })), [rows, today])

  const aggregates = useMemo(() => {
    let monthSessions = 0
    let remaining = 0
    let withProgram = 0
    let lowQuota = 0
    for (const row of enrichedRows) {
      monthSessions += row._stats.monthVisits
      remaining += row._stats.remaining
      if (row.program) withProgram += 1
      if (row._stats.remaining <= 2) lowQuota += 1
    }
    return { monthSessions, remaining, withProgram, lowQuota }
  }, [enrichedRows])

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return enrichedRows.filter(row => {
      if (q && !(row.name || '').toLowerCase().includes(q)) return false
      if (deskFilter === 'low' && row._stats.remaining > 2) return false
      if (deskFilter === 'program' && !row.program) return false
      return true
    })
  }, [enrichedRows, searchQuery, deskFilter])

  if (!solarEnabled) {
    return (
      <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-6 text-center" style={{ direction: 'rtl' }}>
        <Icon name="sun" size={22} className="mx-auto text-[var(--label-3)]" />
        <div className="mt-2 text-[13px] font-black text-[var(--label)]">سرویس سولار فعال نیست</div>
        <p className="m-0 mt-1 text-[11.5px] font-medium leading-relaxed text-[var(--label-3)]">
          برای دسترسی به میز و شیت تایم سولار، ادمین باید سرویس «سولار و لوسیون» را برای این مربی فعال کند.
        </p>
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4" style={{ direction: 'rtl' }}>
      <section className="card amber p-4" data-tone="amber">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            <CardIcon name="sun" tone="amber" size="md" />
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <h1 className="m-0 text-base font-black text-[var(--label)]">میز سولار و لوسیون</h1>
                <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-black text-amber-800 dark:text-amber-300">
                  مدیریت وقت‌دهی و پرونده
                </span>
              </div>
              <p className="m-0 mt-0.5 text-[11px] font-medium text-[var(--label-2)]">
                سازمان‌دهی پرونده شاگردان، شیت تایم دستگاه‌ها و گزارش درآمد ماهانه
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setBookModalConfig({ open: true })}
              className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-xs font-black text-stone-950 shadow-xs transition-colors hover:bg-amber-400 active:scale-[0.98]"
            >
              <Icon name="calendar" size={14} />
              <span>ثبت وقت جدید</span>
            </button>
            <button
              type="button"
              onClick={() => setDirectPunchOpen(true)}
              className="flex min-h-10 cursor-pointer items-center gap-1.5 rounded-xl border border-black/5 bg-[var(--surface-2)] px-3 text-xs font-bold text-[var(--label)] transition-colors hover:bg-[var(--surface-3)] dark:border-white/10"
            >
              <Icon name="check" size={14} />
              <span>پانچ حضوری</span>
            </button>
          </div>
        </div>

        {activeSubTab === 'desk' ? (
          <div className="mt-3.5 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Tile icon="users" label="شاگردان فعال" value={n(rows.length)} />
            <Tile icon="clipboard" label="دارای برنامه مربی" value={n(aggregates.withProgram)} />
            <Tile icon="sun" label="جلسات این ماه" value={n(aggregates.monthSessions)} />
            <Tile icon="clock" label="جلسات باقیمانده" value={n(aggregates.remaining)} />
          </div>
        ) : (
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-amber-500/[0.08] px-3 py-2 text-xs text-[var(--label-2)]">
            <span className="font-semibold">
              {n(rows.length)} شاگرد · {n(aggregates.monthSessions)} جلسه این ماه
            </span>
            <strong className="font-black tabular-nums text-amber-700 dark:text-amber-300">
              {n(aggregates.remaining)} جلسه باقیمانده
            </strong>
          </div>
        )}
      </section>

      <nav aria-label="بخش‌های میز سولار مربی" className="grid grid-cols-3 gap-1.5 rounded-2xl bg-amber-500/[0.08] p-1.5">
        {COACH_TABS.map(({ id, label, icon }) => {
          const isActive = activeSubTab === id
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveSubTab(id)}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition-colors ${
                isActive ? 'bg-amber-500 text-stone-950 shadow-sm' : 'text-[var(--label-2)] hover:bg-amber-500/10'
              }`}
            >
              <Icon name={icon} size={14} />
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </nav>

      {activeSubTab === 'desk' && (
        <CoachSolarDeskTab
          rows={rows}
          filteredRows={filteredRows}
          aggregates={aggregates}
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          deskFilter={deskFilter}
          setDeskFilter={setDeskFilter}
          loading={loading}
          onRefresh={load}
          onBookTrainee={traineeId => setBookModalConfig({ open: true, traineeId })}
          onOpenProgram={setSheetTrainee}
        />
      )}

      {activeSubTab === 'timesheet' && (
        <div className="flex flex-col gap-3">
          <SolarWeekStrip
            days={schedule?.days || []}
            activeDate={timesheetDate}
            onSelectDate={setTimesheetDate}
            loading={loadingSchedule}
            onOpenSettings={() => setSettingsOpen(true)}
          />
          <SolarTimeSheetGrid
            date={timesheetDate}
            onDateChange={setTimesheetDate}
            appointments={appointments}
            trainees={rows}
            loading={loadingTimesheet}
            settings={schedule?.settings}
            blocks={schedule?.blocks || []}
            onOpenBookModal={cfg => setBookModalConfig({ open: true, ...cfg })}
            onOpenCheckinModal={apt => setCheckinApt(apt)}
            onCancelAppointment={handleCancelAppointment}
            onDirectPunch={() => setDirectPunchOpen(true)}
            onOpenBlock={cfg => setBlockConfig(cfg)}
            onRemoveBlock={handleRemoveBlock}
          />
        </div>
      )}

      {activeSubTab === 'business' && (
        <div className="flex flex-col gap-4">
          <SolarBusinessPanel coachId={coachId} trainees={rows} toast={toast} onChanged={load} />
          <section className="card p-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                <CardIcon name="gear" tone="amber" size="sm" />
                <div className="min-w-0">
                  <h3 className="m-0 text-sm font-black text-[var(--label)]">تنظیمات سالن، ساعات کاری و دستگاه‌ها</h3>
                  <p className="m-0 mt-0.5 text-[11px] text-[var(--label-2)]">
                    تعیین بازهٔ کاری روزانه، مدت هر سانس و مدیریت ظرفیت دستگاه‌های سولار
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSettingsOpen(true)}
                className="min-h-10 shrink-0 cursor-pointer rounded-xl bg-amber-500 px-3.5 text-xs font-black text-stone-950 shadow-xs transition-colors hover:bg-amber-400"
              >
                باز کردن تنظیمات
              </button>
            </div>
          </section>
        </div>
      )}

      <CoachSolarModals
        coachId={coachId}
        rows={rows}
        timesheetDate={timesheetDate}
        schedule={schedule}
        sheetTrainee={sheetTrainee}
        setSheetTrainee={setSheetTrainee}
        bookModalConfig={bookModalConfig}
        setBookModalConfig={setBookModalConfig}
        checkinApt={checkinApt}
        setCheckinApt={setCheckinApt}
        directPunchOpen={directPunchOpen}
        setDirectPunchOpen={setDirectPunchOpen}
        blockConfig={blockConfig}
        setBlockConfig={setBlockConfig}
        settingsOpen={settingsOpen}
        setSettingsOpen={setSettingsOpen}
        load={load}
        loadTimesheet={loadTimesheet}
        loadSchedule={loadSchedule}
        toast={toast}
      />
    </div>
  )
}
