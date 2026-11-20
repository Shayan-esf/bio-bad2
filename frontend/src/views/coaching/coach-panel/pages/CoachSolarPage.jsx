import React, { useCallback, useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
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

// Saturday is the start of the Persian week, so a day's offset from it is (getDay() + 1) % 7.
const weekStartOf = iso => {
  const dow = new Date(iso + 'T12:00:00').getDay()
  return shiftISODate(iso, -((dow + 1) % 7))
}

function Tile({ icon, label, value }) {
  return (
    <div className="flex-1 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2.5">
      <Icon name={icon} size={15} className="text-[var(--label-3)]" />
      <div className="mt-1 text-[18px] font-black text-[var(--label)]">{value}</div>
      <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">{label}</div>
    </div>
  )
}

export default function CoachSolarPage({ ct }) {
  const { activeCoach, ghostCoach, user, toast } = ct
  const today = todayISO()
  const coachId = ghostCoach?.id || activeCoach?.id || user?.coachId || ''
  const solarEnabled = activeCoach?.solarEnabled === true || user?.admin === true

  // Sub-tab: 'timesheet' | 'desk' | 'business'
  const [activeSubTab, setActiveSubTab] = useState('desk')

  // Overview data
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [sheetTrainee, setSheetTrainee] = useState(null)

  // Timesheet data
  const [timesheetDate, setTimesheetDate] = useState(today)
  const [appointments, setAppointments] = useState([])
  const [loadingTimesheet, setLoadingTimesheet] = useState(false)

  // Week schedule: settings, per-day summaries and device blocks for the week shown.
  const [schedule, setSchedule] = useState(null)
  const [loadingSchedule, setLoadingSchedule] = useState(false)

  // Modals state
  const [bookModalConfig, setBookModalConfig] = useState(null) // { open: bool, date, time, deviceId, traineeId }
  const [checkinApt, setCheckinApt] = useState(null)
  const [directPunchOpen, setDirectPunchOpen] = useState(false)
  const [blockConfig, setBlockConfig] = useState(null) // { date, deviceId, time }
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
    return () => {
      alive = false
    }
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
    return () => {
      alive = false
    }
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
    return () => {
      alive = false
    }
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

  const aggregates = useMemo(() => {
    let monthSessions = 0
    let remaining = 0
    let withProgram = 0
    for (const row of rows) {
      const stats = solarStats({ solar: row.solar || undefined }, today)
      monthSessions += stats.monthVisits
      remaining += stats.remaining
      if (row.program) withProgram += 1
    }
    return { monthSessions, remaining, withProgram }
  }, [rows, today])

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

  const subTabClass = id =>
    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
      activeSubTab === id
        ? 'bg-amber-500 text-stone-950 font-black shadow-xs'
        : 'text-[var(--label-2)] hover:text-[var(--label)]'
    }`

  return (
    <div className="flex flex-col gap-3.5" style={{ direction: 'rtl' }}>
      {/* Page Header & View Mode Switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-[16px] font-black text-[var(--label)] m-0">میز سولار و لوسیون</h1>
            <span className="rounded-full bg-amber-500/15 px-2 py-0.5 text-[10px] font-black text-amber-600 dark:text-amber-400 border border-amber-500/30">
              زمانبندی و کسبوکار
            </span>
          </div>
          <div className="mt-0.5 text-[11px] font-bold text-[var(--label-3)]">
            زمانبندی سانسها، نوبتدهی دستگاهها، مدیریت پرونده و گزارش درآمد
          </div>
        </div>

        {/* View Mode Toggle: Timesheet / Desk / Business */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs font-bold">
          <button type="button" onClick={() => setActiveSubTab('timesheet')} className={subTabClass('timesheet')}>
            <Icon name="calendar" size={14} />
            <span>شیت تایم و نوبت‌دهی</span>
          </button>
          <button type="button" onClick={() => setActiveSubTab('desk')} className={subTabClass('desk')}>
            <Icon name="users" size={14} />
            <span>میز شاگردان و برنامهها</span>
          </button>
          <button type="button" onClick={() => setActiveSubTab('business')} className={subTabClass('business')}>
            <Icon name="calculator" size={14} />
            <span>کسبوکار و درآمد</span>
          </button>
        </div>
      </div>

      {/* KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <Tile icon="users" label="شاگردان" value={n(rows.length)} />
        <Tile icon="clipboard" label="دارای برنامه مربی" value={n(aggregates.withProgram)} />
        <Tile icon="sun" label="جلسات این ماه" value={n(aggregates.monthSessions)} />
        <Tile icon="clock" label="جلسات باقیمانده" value={n(aggregates.remaining)} />
      </div>

      {/* SUB-VIEW 1: Timesheet Calendar Grid */}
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

      {/* SUB-VIEW 2: Trainees & Program Desk */}
      {activeSubTab === 'desk' && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-[12.5px] font-black text-[var(--label)]">
              لیست وضعیت و پکیجهای شاگردان
            </span>
            <button
              type="button"
              onClick={load}
              className="flex min-h-8 items-center gap-1.5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 text-[10.5px] font-bold text-[var(--label-2)] hover:bg-[var(--surface-3)]"
            >
              <Icon name="repeat" size={13} className={loading ? 'animate-spin' : ''} />
              بروزرسانی
            </button>
          </div>

          {loading ? (
            <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-5 text-center text-[11.5px] font-bold text-[var(--label-3)]">
              در حال بارگذاری شاگردان...
            </div>
          ) : rows.length === 0 ? (
            <div className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-6 text-center">
              <Icon name="users" size={22} className="mx-auto text-[var(--label-3)]" />
              <p className="m-0 mt-2 text-[11.5px] font-medium leading-relaxed text-[var(--label-3)]">
                هنوز شاگردی ندارید. پس از پذیرش شاگردان، میز سولار آنها اینجا نمایش داده میشود.
              </p>
            </div>
          ) : (
            rows.map(row => {
              const stats = solarStats({ solar: row.solar || undefined }, today)
              const skin = solarSkinProgress({ solar: row.solar || undefined })
              const pkg = solarPackageOf({ solar: row.solar || undefined })
              const assigned = row.program?.packageId ? packageLabel(row.program.packageId) : ''
              return (
                <div key={row.id} className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 shadow-xs">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                    <div className="flex min-w-0 items-center gap-2.5">
                      {(() => {
                        const photo = row.photoUrl || row.avatarUrl || row.photo || (typeof row.avatar === 'string' && (row.avatar.startsWith('data:') || row.avatar.includes('/') || row.avatar.startsWith('http')) ? row.avatar : null)
                        const avatarId = row.avatarId || (!photo && typeof row.avatar === 'string' && !row.avatar.includes('/') ? row.avatar : null)
                        return (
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
                        )
                      })()}
                      <div className="min-w-0">
                        <div className="truncate text-[13px] font-black text-[var(--label)]">{row.name}</div>
                        <div className="truncate text-[10.5px] font-bold text-[var(--label-3)]">
                          {pkg.label}
                          {assigned ? ` · برنامه مربی: ${assigned}` : ''}
                        </div>
                      </div>
                    </div>

                    {/* Action buttons per trainee */}
                    <div className="flex items-center gap-1.5 self-end sm:self-auto">
                      <button
                        type="button"
                        onClick={() => setBookModalConfig({ open: true, traineeId: row.id })}
                        className="flex min-h-8 items-center gap-1 rounded-xl bg-amber-500/15 text-amber-700 dark:text-amber-400 border border-amber-500/30 px-2.5 text-[10.5px] font-black hover:bg-amber-500/25 transition-all cursor-pointer"
                        title="ثبت وقت برای شاگرد"
                      >
                        <Icon name="calendar" size={13} />
                        <span>دادن وقت</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setSheetTrainee({ id: row.id, name: row.name })}
                        className="flex min-h-8 shrink-0 items-center gap-1.5 rounded-xl px-3 text-[11px] font-black text-white shadow-xs cursor-pointer"
                        style={{ background: `linear-gradient(135deg, ${AMBER}, #FBBF24)` }}
                      >
                        <Icon name="pencil" size={13} />
                        برنامه و قیمت‌ها
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
                    <div
                      className="h-full rounded-full transition-all"
                      style={{ width: `${stats.usedPercent}%`, background: `linear-gradient(90deg, ${AMBER}, #FBBF24)` }}
                    />
                  </div>

                  {/* Badges Ribbon */}
                  <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                    <span className="whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black" style={{ background: 'rgba(245,158,11,0.16)', color: '#B45309' }}>
                      {n(stats.usedInPackage)} از {n(pkg.sessions)} جلسه
                    </span>
                    <span className="whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                      {n(stats.remaining)} جلسه باقی
                    </span>
                    <span className="whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                      این هفته {n(stats.weekVisits)}/{n(stats.perWeek)}
                    </span>
                    {skin.hasData && skin.sessions > 1 && (
                      <span className="whitespace-nowrap rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
                        پوست {skin.delta > 0 ? `+${n(skin.delta)}` : n(skin.delta)} درجه
                      </span>
                    )}
                    <span className="whitespace-nowrap text-[10px] font-bold text-[var(--label-3)]">
                      {stats.lastVisit ? `آخرین جلسه ${fmtDate(stats.lastVisit.d, true)}` : 'بدون جلسه ثبتشده'}
                    </span>
                  </div>
                </div>
              )
            })
          )}
        </div>
      )}

      {/* SUB-VIEW 3: Business & Revenue */}
      {activeSubTab === 'business' && (
        <SolarBusinessPanel coachId={coachId} trainees={rows} toast={toast} onChanged={load} />
      )}

      {/* Program & Price Sheet Modal */}
      {sheetTrainee && (
        <SolarProgramSheet
          trainee={sheetTrainee}
          close={() => {
            setSheetTrainee(null)
            load()
          }}
        />
      )}

      {/* Book Appointment Modal */}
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

      {/* Checkin / Session Completion Modal */}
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

      {/* Direct Punch Modal */}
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

      {/* Device Block Modal */}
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

      {/* Working Hours Settings Sheet */}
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
