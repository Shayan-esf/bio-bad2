import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { api } from '@shared/api/api.js'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import {
  SOLAR_PACKAGES,
  solarPackageOf,
  solarSkinProgress,
  solarStats,
  shiftISODate,
  SolarTimeSheetGrid,
  SolarWeekStrip,
  SolarBusinessPanel,
  SolarBookAppointmentModal,
  SolarCheckinModal,
  SolarDirectPunchModal,
  SolarBlockModal,
  SolarSettingsSheet,
} from '@domains/solar/index.js'
import SolarProgramSheet from '../dossier/SolarProgramSheet.jsx'

const n = value => toPersianDigits(value)
const AMBER = '#F59E0B'

const packageLabel = id => SOLAR_PACKAGES.find(p => p.id === id)?.label || ''

const weekStartOf = iso => {
  const dow = new Date(iso + 'T12:00:00').getDay()
  return shiftISODate(iso, -((dow + 1) % 7))
}

const COACH_TABS = [
  { id: 'desk', label: 'پرونده و شاگردان', icon: 'users' },
  { id: 'timesheet', label: 'شیت تایم و نوبت‌دهی', icon: 'calendar' },
  { id: 'business', label: 'روند و تنظیمات', icon: 'chart' },
]

const DESK_FILTERS = [
  { id: 'all', label: 'همه شاگردان' },
  { id: 'low', label: 'سهمیه رو به پایان' },
  { id: 'program', label: 'دارای برنامه مربی' },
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

  // 3-Tab state: 'desk' | 'timesheet' | 'business'
  const [activeSubTab, setActiveSubTab] = useState('desk')
  const [searchQuery, setSearchQuery] = useState('')
  const [deskFilter, setDeskFilter] = useState('all')

  // Overview data
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [sheetTrainee, setSheetTrainee] = useState(null)

  // Timesheet data
  const [timesheetDate, setTimesheetDate] = useState(today)
  const [appointments, setAppointments] = useState([])
  const [loadingTimesheet, setLoadingTimesheet] = useState(false)

  // Week schedule
  const [schedule, setSchedule] = useState(null)
  const [loadingSchedule, setLoadingSchedule] = useState(false)

  // Modals state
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
        if (res?.ok && Array.isArray(res.appointments)) {
          setAppointments(res.appointments)
        } else {
          setAppointments([])
        }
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
      } else {
        toast(res?.error || 'خطا در لغو نوبت')
      }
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
      } else {
        toast(res?.error || 'خطا در حذف تعطیلی دستگاه')
      }
    } catch (err) {
      toast(err.message || 'خطا در ارتباط با سرور')
    }
  }

  const enrichedRows = useMemo(() => {
    return rows.map(row => {
      const stats = solarStats({ solar: row.solar || undefined }, today)
      const skin = solarSkinProgress({ solar: row.solar || undefined })
      const pkg = solarPackageOf({ solar: row.solar || undefined })
      return { ...row, _stats: stats, _skin: skin, _pkg: pkg }
    })
  }, [rows, today])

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
      {/* 1. Adaptive Coach Solar Hero Card */}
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

        {/* Expanded KPIs on Desk tab, Compact strip on Timesheet & Business tabs */}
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

      {/* 2. Standardized 3-Tab Segmented Navigation */}
      <nav
        aria-label="بخش‌های میز سولار مربی"
        className="grid grid-cols-3 gap-1.5 rounded-2xl bg-amber-500/[0.08] p-1.5"
      >
        {COACH_TABS.map(({ id, label, icon }) => {
          const isActive = activeSubTab === id
          return (
            <button
              key={id}
              type="button"
              aria-current={isActive ? 'page' : undefined}
              onClick={() => setActiveSubTab(id)}
              className={`flex min-h-11 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2 text-xs font-black transition-colors ${
                isActive
                  ? 'bg-amber-500 text-stone-950 shadow-sm'
                  : 'text-[var(--label-2)] hover:bg-amber-500/10'
              }`}
            >
              <Icon name={icon} size={14} />
              <span className="truncate">{label}</span>
            </button>
          )
        })}
      </nav>

      {/* 3. TAB 1: Trainees & Program Files Desk */}
      {activeSubTab === 'desk' && (
        <div className="flex flex-col gap-3">
          {/* Search & Quick Filters */}
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative flex-1">
              <input
                type="search"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="جستجوی نام شاگرد در پرونده سولار..."
                className="min-h-10 w-full rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-3 text-xs font-bold text-[var(--label)] placeholder:text-[var(--label-3)] focus:border-amber-500 focus:outline-none"
              />
            </div>

            <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
              {DESK_FILTERS.map(f => {
                const active = deskFilter === f.id
                return (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setDeskFilter(f.id)}
                    className={`min-h-9 shrink-0 cursor-pointer rounded-xl px-3 text-[11px] font-black transition-colors ${
                      active
                        ? 'bg-amber-500 text-stone-950'
                        : 'border border-[var(--sep)] bg-[var(--surface)] text-[var(--label-2)]'
                    }`}
                  >
                    {f.label}
                    {f.id === 'low' && aggregates.lowQuota > 0 ? ` (${n(aggregates.lowQuota)})` : ''}
                  </button>
                )
              })}

              <button
                type="button"
                onClick={load}
                className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[11px] font-bold text-[var(--label-2)] hover:bg-[var(--surface-3)]"
                aria-label="بروزرسانی"
              >
                <Icon name="repeat" size={13} className={loading ? 'animate-spin' : ''} />
              </button>
            </div>
          </div>

          {loading ? (
            <div className="card p-6 text-center text-xs font-bold text-[var(--label-3)]">
              در حال بارگذاری پرونده شاگردان...
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="card p-6 text-center">
              <Icon name="users" size={22} className="mx-auto text-[var(--label-3)]" />
              <p className="m-0 mt-2 text-xs font-medium leading-relaxed text-[var(--label-3)]">
                {rows.length === 0
                  ? 'هنوز شاگردی ندارید. پس از پذیرش شاگردان، پرونده سولار آن‌ها اینجا نمایش داده می‌شود.'
                  : 'شاگردی با این فیلتر یافت نشد.'}
              </p>
            </div>
          ) : (
            filteredRows.map(row => {
              const stats = row._stats
              const skin = row._skin
              const pkg = row._pkg
              const assigned = row.program?.packageId ? packageLabel(row.program.packageId) : ''
              const photo = row.photoUrl || row.avatarUrl || row.photo || (typeof row.avatar === 'string' && (row.avatar.startsWith('data:') || row.avatar.includes('/') || row.avatar.startsWith('http')) ? row.avatar : null)
              const avatarId = row.avatarId || (!photo && typeof row.avatar === 'string' && !row.avatar.includes('/') ? row.avatar : null)

              return (
                <div key={row.id} className="card p-3.5">
                  <div className="flex flex-col justify-between gap-2.5 sm:flex-row sm:items-center">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <span
                        className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl text-[12px] font-black"
                        style={{ background: 'rgba(245,158,11,0.16)', color: '#B45309' }}
                      >
                        {photo ? (
                          <img src={photo} alt={row.name} className="h-full w-full object-cover" />
                        ) : avatarId ? (
                          <CharacterAvatar id={avatarId} size={40} ring={false} />
                        ) : (
                          row.initials || (row.name || 'ش').slice(0, 2)
                        )}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-black text-[var(--label)]">{row.name}</div>
                        <div className="truncate text-[10.5px] font-bold text-[var(--label-3)]">
                          {pkg.label}
                          {assigned ? ` · برنامه مربی: ${assigned}` : ''}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setBookModalConfig({ open: true, traineeId: row.id })}
                        className="flex min-h-9 cursor-pointer items-center gap-1 rounded-xl border border-amber-500/30 bg-amber-500/15 px-2.5 text-[11px] font-black text-amber-800 transition-colors hover:bg-amber-500/25 dark:text-amber-300"
                        title="ثبت وقت برای شاگرد"
                      >
                        <Icon name="calendar" size={13} />
                        <span>دادن وقت</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSheetTrainee({ id: row.id, name: row.name })}
                        className="flex min-h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-xl bg-amber-500 px-3 text-[11px] font-black text-stone-950 shadow-xs transition-colors hover:bg-amber-400"
                      >
                        <Icon name="pencil" size={13} />
                        برنامه و قیمت‌ها
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${stats.usedPercent}%`, background: `linear-gradient(90deg, ${AMBER}, #FBBF24)` }}
                    />
                  </div>

                  {/* Status Pills */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="whitespace-nowrap rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-black text-amber-800 dark:text-amber-300">
                      {n(stats.usedInPackage)} از {n(pkg.sessions)} جلسه
                    </span>
                    <span className={`whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black ${
                      stats.remaining <= 2
                        ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                        : 'bg-[var(--surface-2)] text-[var(--label-2)]'
                    }`}>
                      {n(stats.remaining)} جلسه باقی
                    </span>
                    <span className="whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                      این هفته {n(stats.weekVisits)}/{n(stats.perWeek)}
                    </span>
                    {skin.hasData && skin.sessions > 1 && (
                      <span className="whitespace-nowrap rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-black text-emerald-700 dark:text-emerald-300">
                        پوست {skin.delta > 0 ? `+${n(skin.delta)}` : n(skin.delta)} درجه
                      </span>
                    )}
                    <span className="whitespace-nowrap text-[10px] font-bold text-[var(--label-3)]">
                      {stats.lastVisit ? `آخرین جلسه ${fmtDate(stats.lastVisit.d, true)}` : 'بدون جلسه ثبت‌شده'}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* 4. TAB 2: Timesheet & Appointments */}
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

      {/* 5. TAB 3: Trends, Revenue & Salon Settings */}
      {activeSubTab === 'business' && (
        <div className="flex flex-col gap-4">
          <SolarBusinessPanel coachId={coachId} trainees={rows} toast={toast} onChanged={load} />

          {/* Dedicated Salon & Working Hours Settings Card */}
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

      {/* Modals */}
      {sheetTrainee && (
        <SolarProgramSheet
          trainee={sheetTrainee}
          close={() => {
            setSheetTrainee(null)
            load()
          }}
        />
      )}

      {bookModalConfig?.open && (
        <SolarBookAppointmentModal
          coachId={coachId}
          trainees={rows}
          initialDate={bookModalConfig.date || timesheetDate}
          initialTime={bookModalConfig.time || '12:00'}
          initialDeviceId={bookModalConfig.deviceId || 'device_stand_1'}
          initialTraineeId={bookModalConfig.traineeId || ''}
          onBooked={() => {
            loadTimesheet()
            loadSchedule()
            load()
          }}
          onClose={() => setBookModalConfig(null)}
          toast={toast}
        />
      )}

      {checkinApt && (
        <SolarCheckinModal
          appointment={checkinApt}
          onCompleted={() => {
            loadTimesheet()
            loadSchedule()
            load()
          }}
          onClose={() => setCheckinApt(null)}
          toast={toast}
        />
      )}

      {directPunchOpen && (
        <SolarDirectPunchModal
          coachId={coachId}
          trainees={rows}
          onPunched={() => {
            loadTimesheet()
            loadSchedule()
            load()
          }}
          onClose={() => setDirectPunchOpen(false)}
          toast={toast}
        />
      )}

      {blockConfig && (
        <SolarBlockModal
          coachId={coachId}
          initialDate={blockConfig.date || timesheetDate}
          initialDeviceId={blockConfig.deviceId || 'device_stand_1'}
          initialTime={blockConfig.time || '12:00'}
          onBlocked={() => {
            loadSchedule()
            loadTimesheet()
          }}
          onClose={() => setBlockConfig(null)}
          toast={toast}
        />
      )}

      {settingsOpen && (
        <SolarSettingsSheet
          coachId={coachId}
          settings={schedule?.settings}
          onSaved={() => {
            loadSchedule()
            loadTimesheet()
          }}
          onClose={() => setSettingsOpen(false)}
          toast={toast}
        />
      )}
    </div>
  )
}
