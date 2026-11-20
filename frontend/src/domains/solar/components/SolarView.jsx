import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { fmtDate, todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { confirmSheet } from '@app/sheets.jsx'
import { MOBILE, ensureNotifyPermission } from '@app/lib/mobile.js'
import { fetchCheckins } from '@domains/today/lib/checkin-api.js'
import { api } from '@shared/api/api.js'
import {
  SOLAR_AREA_OPTIONS,
  SOLAR_MINUTE_OPTIONS,
  SOLAR_PACKAGES,
  SOLAR_SKIN_MAX,
  SOLAR_SKIN_MIN,
  SOLAR_SKIN_TONES,
  SOLAR_SPF_OPTIONS,
  SOLAR_SPF_THRESHOLD,
  SOLAR_UV_OPTIONS,
  logSolarVisit,
  removeSolarVisit,
  setSolarPackage,
  setSolarReminder,
  solarMaxSafeMinutes,
  solarNextSession,
  solarNextTiming,
  solarOf,
  solarPackageOf,
  solarPhotoLogsOf,
  solarRecommendedMinutes,
  solarSkinProfileOf,
  solarSkinProgress,
  solarSkinToneOf,
  solarPackageProgress,
  solarStats,
  solarWeekDots,
} from '../lib/solar-model.js'
import {
  SOLAR_DIRECTORY_PATH,
  fetchMySolarRequest,
  solarCoachOf,
  solarRequestStatus,
} from '../lib/solar-directory.js'
import SolarDirectoryBanner from './SolarDirectoryBanner.jsx'
import SolarPackageSection from './SolarPackageSection.jsx'
import SolarReminderCard from './SolarReminderCard.jsx'
import SolarUsageCard from './SolarUsageCard.jsx'
import SolarSkinQuizModal from './SolarSkinQuizModal.jsx'
import SolarPostRecoveryCard from './SolarPostRecoveryCard.jsx'
import SolarLotionTrackerCard from './SolarLotionTrackerCard.jsx'
import SolarPhotoLogModal from './SolarPhotoLogModal.jsx'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

function Seg({ active, onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="flex min-h-9 items-center justify-center rounded-xl border text-[11.5px] font-black transition-colors"
      style={
        active
          ? { background: AMBER, borderColor: AMBER, color: '#fff' }
          : { background: 'var(--surface-2)', borderColor: 'var(--sep)', color: 'var(--label-2)' }
      }
    >
      {children}
    </button>
  )
}

export default function SolarView() {
  const isFa = baseLang(getLang()) === 'fa'
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const today = todayISO()
  const stats = useMemo(() => solarStats(S, today), [S, today])
  const dots = useMemo(() => solarWeekDots(S, today), [S, today])
  const visits = useMemo(() => solarOf(S).visits, [S])
  const skin = useMemo(() => solarSkinProgress(S), [S])
  const next = useMemo(() => solarNextSession(S, today), [S, today])
  const pkg = solarPackageOf(S)
  const reminder = solarOf(S).reminder

  const [minutes, setMinutes] = useState(12)
  const [uv, setUv] = useState(5)
  const [spf, setSpf] = useState(30)
  const [areas, setAreas] = useState(['body'])
  const [skinValue, setSkinValue] = useState(0)
  const [program, setProgram] = useState(null)
  const [solarRequest, setSolarRequest] = useState(null)
  const [skinQuizOpen, setSkinQuizOpen] = useState(false)
  const [photoLogOpen, setPhotoLogOpen] = useState(false)

  const skinProfile = solarSkinProfileOf(S)
  const skinSafety = solarMaxSafeMinutes({
    fitzpatrickType: skinProfile.fitzpatrickType,
    hasPhotosensitiveMed: skinProfile.hasPhotosensitiveMed,
    uv,
  })
  const photoLogs = solarPhotoLogsOf(S)

  const appointment = solarRequest?.nextAppointment || solarRequest?.appointment || null
  const nextTiming = useMemo(() => solarNextTiming(S, today, appointment), [S, today, appointment])

  useEffect(() => {
    let alive = true
    fetchCheckins().then(res => {
      if (!alive) return
      if (res?.ok && res?.solarProgram) setProgram(res.solarProgram)
    })
    return () => {
      alive = false
    }
  }, [])

  // The coach package only becomes the trainee's package after the coach approved the request.
  // The solar shelf therefore reads its own request record, never the general coach request.
  useEffect(() => {
    let alive = true
    fetchMySolarRequest().then(request => {
      if (alive) setSolarRequest(request)
    })
    return () => {
      alive = false
    }
  }, [])

  // The coach's assigned package becomes the trainee's active package, so the remaining-session
  // math and the card both follow what the coach wrote. Adopted once per assignment.
  const adoptedRef = useRef(null)
  useEffect(() => {
    const approved = solarRequest?.status === 'approved' ? solarRequest.packageId : ''
    const pick = program?.packageId || approved
    if (!pick || !SOLAR_PACKAGES.some(p => p.id === pick)) return
    if (adoptedRef.current === pick) return
    adoptedRef.current = pick
    if (pick !== solarOf(S).packageId) setSolarPackage(update, pick, { toast, isFa })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [program?.packageId, solarRequest?.status, solarRequest?.packageId])

  const suggested = solarRecommendedMinutes(uv, spf)

  const toggleArea = id =>
    setAreas(prev => (prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]))

  const handleLog = () => {
    if (!skinSafety.safe) {
      toast?.(
        isFa
          ? 'به دلیل منع دارویی حساس به نور، ثبت جلسه سولار مجاز نیست.'
          : 'Blocked: photosensitive medication active.'
      )
      return
    }
    logSolarVisit(update, { d: today, minutes, uv, spf, areas, skin: skinValue }, { toast, isFa })
  }

  const handleCancelAppointment = apt => {
    if (!apt?.id) return
    confirmSheet({
      title: isFa ? 'لغو نوبت رزرو شده؟' : 'Cancel solar booking?',
      message: isFa
        ? `آیا از لغو نوبت روز ${fmtDate(apt.date, true)} ساعت ${toPersianDigits(apt.startTime)} اطمینان دارید؟`
        : `Cancel appointment on ${fmtDate(apt.date, false)} at ${apt.startTime}?`,
      confirmText: isFa ? 'تایید لغو نوبت' : 'Confirm cancel',
      danger: true,
      onConfirm: async () => {
        try {
          const res = await api('/api/coach/solar/cancel-appointment', {
            method: 'POST',
            body: JSON.stringify({ appointmentId: apt.id, reason: isFa ? 'لغو توسط شاگرد' : 'Cancelled by trainee' }),
          })
          if (res?.ok) {
            toast?.(isFa ? 'نوبت با موفقیت لغو شد' : 'Appointment cancelled')
            setSolarRequest(prev => (prev ? { ...prev, nextAppointment: null, appointment: null } : null))
          } else {
            toast?.(res?.error || (isFa ? 'خطا در لغو نوبت' : 'Failed to cancel'))
          }
        } catch {
          toast?.(isFa ? 'خطا در ارتباط با سرور' : 'Server error')
        }
      },
    })
  }

  const handleRescheduleAppointment = apt => {
    if (!apt?.id) return
    confirmSheet({
      title: isFa ? 'درخواست جابجایی نوبت' : 'Reschedule appointment',
      message: isFa
        ? 'برای تغییر ساعت یا روز نوبت، پیام درخواست به مرکز ارسال می‌شود. ادامه می‌دهید؟'
        : 'A reschedule request will be sent to the center. Continue?',
      confirmText: isFa ? 'ارسال درخواست جابجایی' : 'Request reschedule',
      onConfirm: () => {
        toast?.(isFa ? 'درخواست جابجایی نوبت برای مرکز ارسال شد' : 'Reschedule request sent to center')
      },
    })
  }

  const handlePackage = packageId => {
    if (packageId === pkg.id) return
    setSolarPackage(update, packageId, { toast, isFa })
  }

  const coachName = program?.coachName || ''
  const coachPrices = program?.prices || {}
  const coachPick = program?.packageId || ''
  const priceFor = option =>
    Number(coachPrices[option.id]) > 0 ? Number(coachPrices[option.id]) : option.priceToman

  const coachInfo = solarCoachOf({ request: solarRequest, program })
  // A coach-written programme counts as the coach's approval too; a plain self-service user has
  // neither, and gets the solar directory banner instead of an empty 0-of-8 package meter.
  const hasCoachPackage = Boolean(coachInfo || program?.packageId)
  const coachLabel = coachInfo?.name || coachName
  const solarStatus = solarRequestStatus(solarRequest)

  const applyReminder = async patch => {
    const turningOn = patch?.on === true
    if (turningOn && MOBILE) {
      const allowed = await ensureNotifyPermission()
      if (!allowed) {
        toast?.(isFa ? 'اجازه اعلان داده نشد' : 'Notification permission was not granted')
        return
      }
    }
    setSolarReminder(update, patch, { toast, isFa })
  }

  const confirmRemove = visit => {
    confirmSheet({
      title: isFa ? 'حذف جلسه سولار؟' : 'Delete solar session?',
      message: `${fmtDate(visit.d, true)} · ${n(visit.minutes)} ${isFa ? 'دقیقه' : 'min'}`,
      confirmText: isFa ? 'حذف جلسه' : 'Delete',
      danger: true,
      onConfirm: () => removeSolarVisit(update, visit.id, { toast, isFa }),
    })
  }

  const nextLabel = isFa
    ? next.status === 'done'
      ? 'جلسه امروز ثبت شد؛ وضعیت پوست هم می‌تواند به‌روز شود.'
      : next.status === 'weekDone'
        ? `این هفته ${n(next.weekVisits)} از ${n(next.perWeek)} جلسه تکمیل شده است.`
        : `این هفته ${n(next.weekVisits)} از ${n(next.perWeek)} جلسه ثبت شده؛ ${n(next.remaining)} جلسه مانده.`
    : next.status === 'done'
      ? 'Today’s session is logged; the skin check-in can still be updated.'
      : next.status === 'weekDone'
        ? `${next.weekVisits} of ${next.perWeek} sessions completed this week.`
        : `${next.weekVisits} of ${next.perWeek} sessions logged; ${next.remaining} left.`

  const statsTiles = [
    { key: 'week', icon: 'calendar', label: isFa ? 'این هفته' : 'This week', value: `${n(stats.weekVisits)}/${n(stats.perWeek)}` },
    { key: 'month', icon: 'sun', label: isFa ? 'جلسات ماه' : 'Month visits', value: n(stats.monthVisits) },
    { key: 'minutes', icon: 'clock', label: isFa ? 'دقیقه ماه' : 'Month minutes', value: n(stats.monthMinutes) },
    { key: 'uv', icon: 'flame', label: isFa ? 'میانگین UV' : 'Avg UV', value: n(stats.avgUv) },
    { key: 'spf', icon: 'shield', label: isFa ? 'رعایت SPF' : 'SPF adherence', value: `${n(stats.protectedPct)}٪` },
    { key: 'streak', icon: 'bolt', label: isFa ? 'هفته پیاپی' : 'Week streak', value: n(stats.streakWeeks) },
  ]

  return (
    <div className="narrow pb-24" style={{ direction: isFa ? 'rtl' : 'ltr' }}>
      <PageHeader
        title={isFa ? 'سولار و لوسیون بدن' : 'Solarium & Lotion Care'}
        subtitle={
          hasCoachPackage
            ? isFa
              ? `${n(stats.usedInPackage)} از ${n(pkg.sessions)} جلسه پکیج · ${n(stats.remaining)} جلسه باقی`
              : `${stats.usedInPackage} of ${pkg.sessions} package sessions · ${stats.remaining} left`
            : solarStatus === 'pending'
              ? isFa
                ? 'درخواست پکیج سولار در صف تایید مربی'
                : 'Solar package request awaiting approval'
              : isFa
                ? `${n(stats.usedInPackage)} از ${n(pkg.sessions)} جلسه خوداظهاری · ${n(stats.remaining)} جلسه باقی`
                : `${stats.usedInPackage} of ${pkg.sessions} self-declared sessions · ${stats.remaining} left`
        }
        icon="sun"
        iconColor="amber"
        iconSize="lg"
        backTo="/home"
      />

      {!hasCoachPackage && (
        <SolarDirectoryBanner
          isFa={isFa}
          status={solarStatus}
          coachName={solarRequest?.coachName || ''}
          onOpen={() => nav(SOLAR_DIRECTORY_PATH)}
        />
      )}

      {program && (
        <section
          className="mb-4 rounded-2xl border p-3.5"
          style={{
            borderColor: 'color-mix(in srgb, ' + AMBER + ' 35%, var(--sep))',
            background: 'color-mix(in srgb, ' + AMBER + ' 10%, var(--surface))',
          }}
        >
          <div className="flex items-center gap-2">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.18)', color: '#B45309' }}
            >
              <Icon name="clipboard" size={16} />
            </span>
            <div className="text-[12px] font-black text-[var(--label)]">
              {isFa ? 'برنامه سولار مربی' : 'Coach solar programme'}
              {program.coachName ? (
                <span className="font-bold text-[var(--label-3)]">
                  {' '}
                  · {program.coachName}
                </span>
              ) : null}
            </div>
          </div>
          <div className="mt-2 grid grid-cols-3 gap-1.5 text-center">
            {[
              { label: isFa ? 'جلسه در هفته' : 'Sessions/week', value: n(program.sessionsPerWeek || 0) },
              { label: isFa ? 'دقیقه هر جلسه' : 'Minutes each', value: n(program.minutesPerSession || 0) },
              { label: isFa ? 'SPF لوسیون' : 'Lotion SPF', value: n(program.lotionSpf || 0) },
            ].map(item => (
              <div key={item.label} className="rounded-xl border border-[var(--sep)] bg-[var(--surface)] px-1 py-1.5">
                <div className="text-[12.5px] font-black text-[var(--label)]">{item.value}</div>
                <div className="mt-0.5 text-[9px] font-bold text-[var(--label-3)]">{item.label}</div>
              </div>
            ))}
          </div>
          {program.note && (
            <p className="m-0 mt-2 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
              {program.note}
            </p>
          )}
        </section>
      )}

      {solarStatus !== 'pending' && (
        <SolarUsageCard
          isFa={isFa}
          pkg={pkg}
          stats={stats}
          dots={dots}
          coachName={hasCoachPackage ? coachLabel : ''}
          isSelfDeclared={!hasCoachPackage}
          nextTiming={nextTiming}
          onCancelAppointment={handleCancelAppointment}
          onRescheduleAppointment={handleRescheduleAppointment}
        />
      )}

      <SolarPostRecoveryCard latestVisit={stats.lastVisit} isFa={isFa} />

      <div className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl"
              style={{
                background: !skinSafety.safe ? 'rgba(239,68,68,0.15)' : 'rgba(245,158,11,0.15)',
                color: !skinSafety.safe ? '#EF4444' : '#B45309',
              }}
            >
              <Icon name="shield" size={16} />
            </span>
            <div>
              <div className="text-[12px] font-black text-[var(--label)] flex items-center gap-1.5">
                <span>{isFa ? 'تست نوع پوست و منع دارویی' : 'Skin Safety & Med Guard'}</span>
            
              </div>
              <div className="text-[10px] text-[var(--label-3)] font-medium">
                {!skinSafety.safe
                  ? isFa ? 'مصرف داروی حساس به نور ثبت شده است' : 'Photosensitive medication reported'
                  : isFa ? 'محاسبه سقف مجاز جلسه و بررسی تداخلات دارویی' : 'Calculated safe session cap'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setSkinQuizOpen(true)}
            className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2.5 py-1.5 text-[10.5px] font-black text-[var(--label-2)] hover:text-[var(--label)] active:scale-95 transition-colors"
          >
            {isFa ? 'تست ۳ سوالی' : 'Take quiz'}
          </button>
        </div>
      </div>

      <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-2">
          <span
            className="grid h-8 w-8 shrink-0 place-items-center rounded-xl"
            style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
          >
            <Icon name="plus" size={16} />
          </span>
          <div className="min-w-0">
            <div className="text-[13px] font-black text-[var(--label)]">
              {isFa ? 'ثبت جلسه سولار' : 'Log a solarium session'}
            </div>
            <div className="mt-0.5 truncate text-[10px] font-bold text-[var(--label-3)]">
              {isFa ? `امروز · پیشنهاد ${n(suggested)} دقیقه` : `Today · suggested ${suggested} min`}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3">
          <div>
            <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'مدت جلسه (دقیقه)' : 'Session length (minutes)'}
            </div>
            <div className="grid grid-cols-6 gap-1">
              {SOLAR_MINUTE_OPTIONS.map(option => (
                <Seg key={option} active={minutes === option} onClick={() => setMinutes(option)}>
                  {n(option)}
                </Seg>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'شاخص UV' : 'UV index'}
            </div>
            <div className="grid grid-cols-5 gap-1">
              {SOLAR_UV_OPTIONS.map(option => (
                <Seg key={option} active={uv === option} onClick={() => setUv(option)}>
                  {n(option)}
                </Seg>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">
                {isFa ? 'SPF لوسیون' : 'Lotion SPF'}
              </span>
              {spf < SOLAR_SPF_THRESHOLD && (
                <span className="text-[9.5px] font-bold" style={{ color: '#B45309' }}>
                  {isFa ? `زیر حد محافظت (${n(SOLAR_SPF_THRESHOLD)})` : `Below SPF ${SOLAR_SPF_THRESHOLD}`}
                </span>
              )}
            </div>
            <div className="grid grid-cols-4 gap-1">
              {SOLAR_SPF_OPTIONS.map(option => (
                <Seg key={option} active={spf === option} onClick={() => setSpf(option)}>
                  {option === 0 ? (isFa ? 'بدون' : 'None') : n(option)}
                </Seg>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 text-[10.5px] font-bold text-[var(--label-3)]">
              {isFa ? 'نواحی در معرض نور' : 'Exposed areas'}
            </div>
            <div className="grid grid-cols-3 gap-1">
              {SOLAR_AREA_OPTIONS.map(area => (
                <Seg key={area.id} active={areas.includes(area.id)} onClick={() => toggleArea(area.id)}>
                  {isFa ? area.labelFa : area.labelEn}
                </Seg>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-bold text-[var(--label-3)]">
                {isFa ? 'وضعیت پوست (اختیاری)' : 'Skin condition (optional)'}
              </span>
              <button
                type="button"
                onClick={() => setSkinValue(0)}
                aria-pressed={skinValue === 0}
                className="text-[9.5px] font-bold"
                style={{ color: skinValue === 0 ? '#B45309' : 'var(--label-3)' }}
              >
                {isFa ? 'بدون ثبت' : 'Skip'}
              </button>
            </div>
            <div className="grid grid-cols-5 gap-1">
              {SOLAR_SKIN_TONES.map(tone => {
                const selected = skinValue === tone.value
                return (
                  <button
                    key={tone.value}
                    type="button"
                    onClick={() => setSkinValue(tone.value)}
                    aria-pressed={selected}
                    className="flex min-h-11 flex-col items-center justify-center gap-1 rounded-xl border text-[9.5px] font-bold transition-colors"
                    style={
                      selected
                        ? {
                            borderColor: tone.color,
                            background: `color-mix(in srgb, ${tone.color} 16%, var(--surface))`,
                            color: 'var(--label)',
                          }
                        : { borderColor: 'var(--sep)', background: 'var(--surface-2)', color: 'var(--label-3)' }
                    }
                  >
                    <span
                      className="h-1.5 w-5 rounded-full"
                      style={{ background: tone.color, opacity: selected ? 1 : 0.45 }}
                    />
                    {isFa ? tone.labelFa : tone.labelEn}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLog}
          className="mt-4 flex min-h-11 w-full items-center justify-center gap-2 rounded-xl text-[13px] font-black text-white transition-transform active:scale-[0.99]"
          style={{ background: `linear-gradient(135deg, ${AMBER}, #FBBF24)` }}
        >
          <Icon name="check" size={16} />
          <span>
            {isFa
              ? hasCoachPackage
                ? 'ثبت جلسه امروز'
                : 'ثبت جلسه امروز (خوداظهاری)'
              : hasCoachPackage
                ? 'Log today’s session'
                : 'Log today’s session (self-declared)'}
          </span>
        </button>
      </section>

      <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-1.5">
        <div className="grid grid-cols-3 gap-1.5">
          {statsTiles.map(tile => (
            <div
              key={tile.key}
              className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-2 text-center"
            >
              <Icon name={tile.icon} size={14} className="mx-auto text-[var(--label-3)]" />
              <div className="mt-1 text-[14px] font-black text-[var(--label)]">{tile.value}</div>
              <div className="mt-0.5 text-[9.5px] font-bold text-[var(--label-3)]">{tile.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
            >
              <Icon name="sparkles" size={16} />
            </span>
            <div>
              <div className="text-[13px] font-black text-[var(--label)]">
                {isFa ? 'بهبود رنگ پوست' : 'Skin tone improvement'}
              </div>
              <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">
                {skin.hasData
                  ? isFa
                    ? `${n(skin.sessions)} ثبت وضعیت پوست`
                    : `${skin.sessions} skin check-ins`
                  : isFa
                    ? 'مقایسه اولین و آخرین ثبت'
                    : 'First vs latest check-in'}
              </div>
            </div>
          </div>
          {skin.hasData && skin.sessions > 1 && (
            <span
              className="shrink-0 whitespace-nowrap rounded-full px-2 py-0.5 text-[10px] font-black"
              style={{ background: 'rgba(245,158,11,0.16)', color: '#B45309' }}
            >
              {skin.delta > 0 ? `+${n(skin.delta)}` : n(skin.delta)} {isFa ? 'درجه' : 'steps'}
            </span>
          )}
        </div>

        {skin.hasData ? (
          <>
            <div className="mt-3 flex items-center gap-1">
              {SOLAR_SKIN_TONES.map(tone => (
                <div
                  key={tone.value}
                  className="h-2 flex-1 rounded-full transition-opacity"
                  style={{ background: tone.color, opacity: tone.value <= skin.latest.value ? 1 : 0.22 }}
                />
              ))}
            </div>
            <div className="mt-2 flex items-center justify-between gap-2 text-[10px] font-bold text-[var(--label-3)]">
              <span className="truncate">
                {skin.first.tone?.[isFa ? 'labelFa' : 'labelEn']} · {fmtDate(skin.first.d, true)}
              </span>
              <span className="truncate font-black" style={{ color: '#B45309' }}>
                {skin.latest.tone?.[isFa ? 'labelFa' : 'labelEn']} · {fmtDate(skin.latest.d, true)}
              </span>
            </div>
            <p className="m-0 mt-2 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
              {skin.sessions === 1
                ? isFa
                  ? 'یک ثبت داری؛ بعد از جلسه بعدی مقایسه بهبود ساخته می‌شود.'
                  : 'One check-in so far; the next one starts the comparison.'
                : skin.delta > 0
                  ? isFa
                    ? 'رنگ پوستت نسبت به اولین ثبت رو به بهبود است؛ جلسات و لوسیون فعلی را حفظ کن.'
                    : 'Your skin has improved since the first check-in — keep the current sessions and lotion.'
                  : skin.delta === 0
                    ? isFa
                      ? 'رنگ پوست ثابت مانده؛ بعد از جلسه بعدی دوباره ثبت کن تا روند مشخص شود.'
                      : 'Skin is unchanged; log again after the next session to see the trend.'
                    : isFa
                      ? 'رنگ پوستت افت کرده؛ بین جلسات مرطوب‌کننده و استراحت را بیشتر کن.'
                      : 'Your skin has slipped back — add moisturiser and rest between sessions.'}
            </p>
          </>
        ) : (
          <p className="m-0 mt-3 text-[11px] font-medium leading-relaxed text-[var(--label-3)]">
            {isFa
              ? 'هنوز وضعیت رنگ پوست ثبت نشده. بعد از هر جلسه یکی از گزینه‌های کدر تا درخشان را انتخاب کن تا روند بهبود ساخته شود.'
              : 'No skin check-in yet. After each session pick a rating from dull to glowing to build the improvement trend.'}
          </p>
        )}
      </section>

      <div className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-3.5 shadow-xs">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <span
              className="grid h-8 w-8 place-items-center rounded-xl"
              style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
            >
              <Icon name="camera" size={16} />
            </span>
            <div>
              <div className="text-[12px] font-black text-[var(--label)]">
                {isFa ? 'دفترچه خصوصی عکس پیشرفت رنگ پوست' : 'Shade Photo Journal'}
              </div>
              <div className="text-[10px] text-[var(--label-3)] font-medium">
                {isFa
                  ? `${n(photoLogs.length)} تصویر ثبت‌شده · مقایسه Before/After`
                  : `${photoLogs.length} photos logged · Before/After compare`}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setPhotoLogOpen(true)}
            className="flex items-center gap-1.5 rounded-xl bg-amber-500/15 px-3 py-1.5 text-[10.5px] font-black text-[#B45309] border border-amber-500/30 active:scale-95 transition-colors"
          >
            <Icon name="camera" size={12} />
            <span>{isFa ? 'دفترچه و مقایسه عکس' : 'View Photos'}</span>
          </button>
        </div>
      </div>

      <SolarLotionTrackerCard S={S} update={update} toast={toast} isFa={isFa} />

      {hasCoachPackage && (
        <SolarPackageSection
          isFa={isFa}
          pkg={pkg}
          stats={stats}
          coachName={coachLabel}
          coachPrices={coachPrices}
          coachPick={coachPick}
          priceFor={priceFor}
          onSelect={handlePackage}
        />
      )}

      <SolarReminderCard
        isFa={isFa}
        nextLabel={nextLabel}
        reminder={reminder}
        coachName={coachLabel}
        onToggle={applyReminder}
        onTimeChange={applyReminder}
      />

      <section className="mb-4 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-2">
          <span
            className="grid h-8 w-8 place-items-center rounded-xl"
            style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
          >
            <Icon name="shield" size={16} />
          </span>
          <div className="text-[13px] font-black text-[var(--label)]">
            {isFa ? 'راهنمای لوسیون و محافظت پوست' : 'Lotion & skin protection'}
          </div>
        </div>
        <ul className="m-0 mt-3 flex list-none flex-col gap-2 p-0">
          {[
            {
              icon: 'shieldCheck',
              text: isFa
                ? `لوسیون با SPF حداقل ${n(SOLAR_SPF_THRESHOLD)} برای هر جلسه؛ SPF ۳۰ برای پوست روشن یا حساس.`
                : `Use lotion with SPF ${SOLAR_SPF_THRESHOLD}+ per session; SPF 30 for fair or sensitive skin.`,
            },
            {
              icon: 'clock',
              text: isFa
                ? 'لوسیون را ۱۵ تا ۲۰ دقیقه قبل از ورود بزن و بعد از هر ۲ جلسه تجدید کن.'
                : 'Apply 15–20 minutes before exposure and reapply after every two sessions.',
            },
            {
              icon: 'sun',
              text: isFa
                ? 'در UV بالای ۷ جلسه را کوتاه‌تر کن و نواحی حساس مثل صورت را بپوشان.'
                : 'Above UV 7 keep sessions short and cover sensitive areas such as the face.',
            },
            {
              icon: 'drop',
              text: isFa
                ? 'بعد از جلسه مرطوب‌کننده بزن و آب بدنت را جبران کن.'
                : 'Moisturise after each session and rehydrate.',
            },
          ].map(item => (
            <li key={item.icon} className="flex items-start gap-2 text-[11.5px] font-medium leading-relaxed text-[var(--label-2)]">
              <Icon name={item.icon} size={14} className="mt-0.5 shrink-0 text-[var(--label-3)]" />
              <span>{item.text}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="text-[13px] font-black text-[var(--label)]">
            {isFa ? 'تاریخچه جلسات' : 'Session history'}
          </div>
          <span className="rounded-full bg-[var(--surface-2)] px-2 py-0.5 text-[10px] font-black text-[var(--label-2)]">
            {isFa ? `${n(stats.totalVisits)} جلسه` : `${stats.totalVisits} total`}
          </span>
        </div>

        {visits.length === 0 ? (
          <p className="m-0 mt-3 text-[11.5px] font-medium leading-relaxed text-[var(--label-3)]">
            {isFa
              ? 'هنوز جلسه‌ای ثبت نکرده‌ای. اولین جلسه‌ات را از فرم بالا اضافه کن تا آمار رفت‌وآمد ساخته شود.'
              : 'No sessions yet. Log your first one above to start building attendance stats.'}
          </p>
        ) : (
          <div className="mt-2 flex flex-col">
            {visits.slice(0, 10).map((visit, index) => (
              <div
                key={visit.id || `${visit.d}-${index}`}
                className="flex items-center justify-between gap-2 border-b border-[var(--sep)] py-2 last:border-b-0"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
                    style={{ background: 'rgba(245,158,11,0.14)', color: '#B45309' }}
                  >
                    <Icon name="sun" size={13} />
                  </span>
                  <div className="min-w-0">
                    <div className="truncate text-[11.5px] font-black text-[var(--label)]">
                      {fmtDate(visit.d, true)}
                    </div>
                    <div className="truncate text-[10px] font-medium text-[var(--label-3)]">
                      {visit.areas?.length
                        ? visit.areas
                            .map(id => SOLAR_AREA_OPTIONS.find(area => area.id === id)?.[isFa ? 'labelFa' : 'labelEn'] || id)
                            .join(' · ')
                        : isFa
                          ? 'بدون ناحیه ثبت‌شده'
                          : 'No areas recorded'}
                    </div>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  <div className="text-end">
                    <div className="text-[11.5px] font-black text-[var(--label)]">
                      {n(visit.minutes)} {isFa ? 'دقیقه' : 'min'}
                    </div>
                    <div className="text-[10px] font-bold text-[var(--label-3)]">
                      UV {n(visit.uv)} · SPF {n(visit.spf)}
                      {visit.skin >= SOLAR_SKIN_MIN && visit.skin <= SOLAR_SKIN_MAX
                        ? ` · ${solarSkinToneOf(visit.skin)?.[isFa ? 'labelFa' : 'labelEn']}`
                        : ''}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => confirmRemove(visit)}
                    aria-label={isFa ? 'حذف این جلسه' : 'Delete this session'}
                    className="grid h-8 w-8 place-items-center rounded-lg border border-[var(--sep)] bg-[var(--surface-2)] text-[var(--label-3)]"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <SolarSkinQuizModal
        isOpen={skinQuizOpen}
        onClose={() => setSkinQuizOpen(false)}
        currentProfile={skinProfile}
        update={update}
        toast={toast}
        isFa={isFa}
      />

      <SolarPhotoLogModal
        isOpen={photoLogOpen}
        onClose={() => setPhotoLogOpen(false)}
        S={S}
        update={update}
        toast={toast}
        isFa={isFa}
      />
    </div>
  )
}
