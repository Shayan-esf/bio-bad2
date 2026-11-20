import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { fmtTomanFa } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { profileOf } from '@shared/lib/profile/profile-model.js'
import Icon from '@shared/ui/Icon.jsx'
import SubPageHeader from '@shared/ui/SubPageHeader.jsx'
import {
  SOLAR_DEVICES,
  SOLAR_PACKAGES,
  SolarRequestModal,
  fetchMySolarRequest,
  fetchSolarCoach,
  solarPackageById,
  solarPackageProgress,
  solarRequestPackage,
} from '@domains/solar/index.js'

const AMBER = '#F59E0B'
const n = value => toPersianDigits(value)

function InfoTile({ icon, label, value }) {
  return (
    <div className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] px-2 py-2 text-center">
      <Icon name={icon} size={14} className="mx-auto text-[var(--label-3)]" />
      <div className="mt-1 text-[12px] font-black text-[var(--label)]">{value}</div>
      <div className="mt-0.5 text-[9px] font-bold text-[var(--label-3)]">{label}</div>
    </div>
  )
}

export default function SolarCoachDetailView() {
  const { id } = useParams()
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'
  const profile = profileOf(S, user)

  const [coach, setCoach] = useState(null)
  const [request, setRequest] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selectedId, setSelectedId] = useState('steady')
  const [requestOpen, setRequestOpen] = useState(false)

  useEffect(() => {
    let alive = true
    setLoading(true)
    Promise.all([
      fetchSolarCoach(id).catch(() => null),
      fetchMySolarRequest(user?.id || ''),
    ]).then(([nextCoach, nextRequest]) => {
      if (!alive) return
      setCoach(nextCoach)
      setRequest(nextRequest)
      setLoading(false)
    })
    return () => {
      alive = false
    }
  }, [id, user?.id])

  const selectedPkg = solarPackageById(selectedId) || SOLAR_PACKAGES[1]
  const approvedHere = request?.status === 'approved' && request.coachId === id
  const pendingHere = request?.status === 'pending' && request.coachId === id
  const rejectedHere = request?.status === 'rejected' && request.coachId === id
  const pendingElsewhere = request?.status === 'pending' && request.coachId !== id
  const approvedElsewhere = request?.status === 'approved' && request.coachId !== id
  const activePkg = approvedHere ? solarRequestPackage(request) : null
  const progress = activePkg ? solarPackageProgress(S, activePkg) : null

  const backToList = () => nav('/solar/services', { replace: true })
  const back = () => {
    if ((window.history.state?.idx || 0) > 0) nav(-1)
    else backToList()
  }

  if (loading) {
    return (
      <div className="narrow px-3 pb-24 pt-3 sm:px-0">
        <SubPageHeader title={isFa ? 'پروفایل سولار' : 'Solar profile'} backLabel={isFa ? 'سولارها' : 'Solar'} onBack={back} />
        <div className="h-44 animate-pulse rounded-3xl border border-[var(--sep)] bg-[var(--surface-2)]" />
        <div className="mt-3 h-32 animate-pulse rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]" />
      </div>
    )
  }

  if (!coach) {
    return (
      <div className="narrow px-3 pb-24 pt-3 sm:px-0">
        <SubPageHeader title={isFa ? 'پروفایل سولار' : 'Solar profile'} backLabel={isFa ? 'سولارها' : 'Solar'} onBack={back} />
        <div className="rounded-3xl border border-[var(--sep)] bg-[var(--surface)] p-8 text-center">
          <Icon name="sun" size={28} className="mx-auto text-[var(--label-3)]" />
          <div className="mt-2 text-[12.5px] font-black text-[var(--label)]">
            {isFa ? 'این پروفایل سولار در دسترس نیست' : 'This solar profile is unavailable'}
          </div>
          <p className="m-0 mt-1 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
            {isFa
              ? 'ممکن است ادمین انتشار عمومی آن را غیرفعال کرده باشد.'
              : 'An admin may have unpublished it.'}
          </p>
          <button
            type="button"
            onClick={backToList}
            className="mt-4 min-h-10 rounded-xl bg-[var(--surface-2)] px-4 text-[11.5px] font-black text-[var(--label-2)]"
          >
            {isFa ? 'بازگشت به فهرست سولارها' : 'Back to solar centres'}
          </button>
        </div>
      </div>
    )
  }

  const photo = coach.cardPhotoUrl || coach.photoUrl || ''
  const hours = isFa ? '۹ تا ۲۲' : '09:00–22:00'

  return (
    <div className="narrow px-3 pb-24 pt-3 sm:px-0">
      <SubPageHeader title={isFa ? 'پروفایل سولار' : 'Solar profile'} backLabel={isFa ? 'سولارها' : 'Solar'} onBack={back} />

      <section
        className="overflow-hidden rounded-3xl border"
        style={{
          borderColor: `color-mix(in srgb, ${AMBER} 30%, var(--sep))`,
          background: 'linear-gradient(155deg, rgba(245,158,11,0.17), var(--surface) 58%)',
        }}
      >
        <div className="flex items-start gap-3 p-4">
          <span className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-2xl border border-[var(--sep)] bg-[var(--surface)]">
            {photo ? (
              <img src={photo} alt={coach.name} className="h-full w-full object-cover" />
            ) : (
              <Icon name="personCircle" size={34} className="text-[var(--label-3)]" />
            )}
          </span>
          <div className="min-w-0 flex-1">
            <span
              className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9px] font-black"
              style={{ background: 'rgba(245,158,11,0.2)', color: '#B45309' }}
            >
              <Icon name="checkCircle" size={10} />
              {isFa ? 'پروفایل سولار تاییدشده' : 'Approved solar profile'}
            </span>
            <h1 className="m-0 mt-1.5 truncate text-[17px] font-black text-[var(--label)]">{coach.name}</h1>
            <div className="mt-0.5 truncate text-[10.5px] font-bold text-[var(--label-3)]">
              {[coach.specialty, coach.location].filter(Boolean).join(' · ') || (isFa ? 'مرکز سولار' : 'Solar centre')}
            </div>
            <div className="mt-2 flex flex-wrap gap-1">
              <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]">
                {isFa ? `${n(SOLAR_PACKAGES.length)} پکیج` : `${SOLAR_PACKAGES.length} packages`}
              </span>
              <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]">
                {isFa ? `${n(SOLAR_DEVICES.length)} دستگاه` : `${SOLAR_DEVICES.length} devices`}
              </span>
              <span className="rounded-full bg-[var(--surface)] px-2 py-0.5 text-[9.5px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]">
                {hours}
              </span>
            </div>
          </div>
        </div>
        {coach.bio && (
          <p className="m-0 border-t border-[var(--sep)] px-4 py-3 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
            {coach.bio}
          </p>
        )}
      </section>

      {approvedHere && activePkg && progress && (
        <section
          className="mt-3 rounded-2xl border p-4"
          style={{ borderColor: `color-mix(in srgb, ${AMBER} 45%, var(--sep))`, background: 'rgba(245,158,11,0.08)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <Icon name="checkCircle" size={16} style={{ color: AMBER }} />
              <span className="truncate text-[12px] font-black text-[var(--label)]">
                {isFa ? `پکیج فعال شما · ${activePkg.label}` : `Your active package · ${activePkg.label}`}
              </span>
            </div>
            <span className="shrink-0 text-[11px] font-black" style={{ color: '#B45309' }}>
              {n(progress.remaining)} {isFa ? 'جلسه باقی' : 'left'}
            </span>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-[24px] font-black leading-none" style={{ color: AMBER }}>{n(progress.used)}</span>
            <span className="text-[11px] font-bold text-[var(--label-2)]">
              {isFa ? `از ${n(progress.sessions)} جلسه این ماه` : `of ${progress.sessions} this month`}
            </span>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--surface-3)]">
            <div
              className="h-full rounded-full"
              style={{ width: `${progress.percent}%`, background: `linear-gradient(90deg, ${AMBER}, #FBBF24)` }}
            />
          </div>
          <button
            type="button"
            onClick={() => nav('/solar')}
            className="mt-3 flex min-h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--surface)] text-[11.5px] font-black text-[var(--label-2)] ring-1 ring-[var(--sep)]"
          >
            <Icon name="sun" size={14} />
            {isFa ? 'ثبت جلسه و مشاهده پکیج در صفحه سولار' : 'Log a session on the solar page'}
          </button>
        </section>
      )}

      {pendingHere && (
        <div className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2.5 text-[11px] font-bold text-[var(--label-2)]">
          ⏳ {isFa ? 'درخواست پکیج تو برای این مرکز در صف تایید مربی است.' : 'Your package request is awaiting this coach’s approval.'}
        </div>
      )}

      {pendingElsewhere && (
        <div className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2.5 text-[11px] font-bold text-[var(--label-2)]">
          ⏳ {isFa
            ? `یک درخواست سولار در صف بررسی «${request.coachName || 'مربی دیگر'}» داری؛ تا تعیین وضعیت، درخواست جدید ثبت نمی‌شود.`
            : `You have a pending solar request with ${request.coachName || 'another coach'}.`}
        </div>
      )}

      {approvedElsewhere && (
        <div className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] px-3 py-2.5 text-[11px] font-bold text-[var(--label-2)]">
          {isFa
            ? `پکیج سولار فعال تو از «${request.coachName || 'مربی دیگر'}» است. برای ثبت جلسه به صفحه سولار برو.`
            : `Your active solar package belongs to ${request.coachName || 'another coach'}.`}
          <button type="button" onClick={() => nav('/solar')} className="ms-1 font-black" style={{ color: '#B45309' }}>
            {isFa ? 'صفحه سولار' : 'Solar page'}
          </button>
        </div>
      )}

      {rejectedHere && request.reviewNote && (
        <div className="mt-3 rounded-2xl border border-rose-500/25 bg-rose-500/10 px-3 py-2.5 text-[10.5px] leading-relaxed text-rose-800 dark:text-rose-200">
          <span className="font-black">{isFa ? 'درخواست قبلی تایید نشد: ' : 'Last request was not accepted: '}</span>
          {request.reviewNote}
        </div>
      )}

      <section className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-2">
          <span
            className="grid h-8 w-8 place-items-center rounded-xl"
            style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
          >
            <Icon name="gift" size={16} />
          </span>
          <div>
            <div className="text-[13px] font-black text-[var(--label)]">
              {isFa ? 'پکیج‌های سولار' : 'Solar packages'}
            </div>
            <div className="mt-0.5 text-[10px] font-bold text-[var(--label-3)]">
              {isFa ? 'جلسه، سانس هفتگی و قیمت این مرکز' : 'Sessions, weekly cadence and price'}
            </div>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-2">
          {SOLAR_PACKAGES.map(pkg => {
            const selected = pkg.id === selectedId
            return (
              <button
                key={pkg.id}
                type="button"
                onClick={() => setSelectedId(pkg.id)}
                aria-pressed={selected}
                className="flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-start"
                style={
                  selected
                    ? { borderColor: AMBER, background: 'rgba(245,158,11,0.08)' }
                    : { borderColor: 'var(--sep)', background: 'var(--surface-2)' }
                }
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 text-[12.5px] font-black text-[var(--label)]">
                    {pkg.label}
                    {selected && <Icon name="checkCircle" size={13} style={{ color: AMBER }} />}
                  </div>
                  <div className="mt-0.5 text-[10px] font-medium text-[var(--label-3)]">
                    {n(pkg.sessions)} جلسه · {n(pkg.perWeek)} جلسه در هفته · {pkg.note}
                  </div>
                </div>
                <div className="shrink-0 text-end">
                  <div className="text-[12px] font-black text-[var(--label)]">{fmtTomanFa(pkg.priceToman)}</div>
                  <div className="text-[9px] font-bold text-[var(--label-3)]">{isFa ? 'تومان' : 'Toman'}</div>
                </div>
              </button>
            )
          })}
        </div>
      </section>

      <section className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-2">
          <span
            className="grid h-8 w-8 place-items-center rounded-xl"
            style={{ background: 'rgba(245,158,11,0.15)', color: '#B45309' }}
          >
            <Icon name="device" size={16} />
          </span>
          <div className="text-[13px] font-black text-[var(--label)]">
            {isFa ? 'دستگاه‌ها و سانس‌ها' : 'Devices & sessions'}
          </div>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          {SOLAR_DEVICES.map(device => (
            <div key={device.id} className="rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] p-3">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full" style={{ background: device.accent }} />
                <span className="text-[10px] font-black text-[var(--label)]">{device.shortName}</span>
              </div>
              <div className="mt-1 text-[9.5px] font-medium leading-relaxed text-[var(--label-3)]">{device.lamps}</div>
              <div className="mt-1 text-[9px] font-bold text-[var(--label-3)]">UV max {n(device.uvMax)}</div>
            </div>
          ))}
        </div>
        <div className="mt-2 grid grid-cols-3 gap-1.5">
          <InfoTile icon="clock" label={isFa ? 'ساعات کاری' : 'Hours'} value={hours} />
          <InfoTile icon="timer" label={isFa ? 'هر سانس' : 'Per session'} value={isFa ? '۲۰ دقیقه' : '20 min'} />
          <InfoTile icon="sun" label={isFa ? 'هر هفته' : 'Per week'} value={isFa ? `${n(selectedPkg.perWeek)} نوبت` : `${selectedPkg.perWeek} slots`} />
        </div>
      </section>

      <section className="mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-4">
        <div className="flex items-center gap-2 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
          <Icon name="shieldCheck" size={15} className="shrink-0" />
          <span>
            {isFa
              ? 'این پروفایل و خدمات سولار توسط ادمین بیوپاد بررسی و تایید شده است. جلسات با پروتکل فاصله ۴۸ ساعته و لوسیون محافظ ثبت می‌شوند.'
              : 'BioPad has reviewed and approved this solar profile. Sessions follow the 48-hour rest protocol and protective lotion.'}
          </span>
        </div>
      </section>

      <div className="sticky bottom-3 mt-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface)] p-2.5 backdrop-blur-md">
        {approvedHere ? (
          <button
            type="button"
            onClick={() => nav('/solar')}
            className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl text-[12px] font-black text-white"
            style={{ background: `linear-gradient(135deg, ${AMBER}, #FBBF24)` }}
          >
            <Icon name="sun" size={15} />
            {isFa ? 'مشاهده پکیج و ثبت جلسه' : 'View package and log a session'}
          </button>
        ) : pendingHere || pendingElsewhere ? (
          <button
            type="button"
            disabled
            className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label-3)]"
          >
            <Icon name="hourglass" size={15} />
            {isFa ? 'در انتظار تایید مربی' : 'Awaiting coach approval'}
          </button>
        ) : approvedElsewhere ? (
          <button
            type="button"
            onClick={() => nav('/solar')}
            className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl bg-[var(--surface-2)] text-[12px] font-black text-[var(--label-2)]"
          >
            <Icon name="checkCircle" size={15} />
            {isFa ? 'مشاهده پکیج فعال' : 'View active package'}
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setRequestOpen(true)}
            className="flex min-h-11 w-full items-center justify-center gap-1.5 rounded-xl text-[12px] font-black text-white"
            style={{ background: `linear-gradient(135deg, ${AMBER}, #FBBF24)` }}
          >
            <Icon name="plus" size={15} />
            {isFa ? `ثبت درخواست ${selectedPkg.label}` : `Request ${selectedPkg.label}`}
          </button>
        )}
      </div>

      {requestOpen && (
        <SolarRequestModal
          coach={coach}
          pkg={selectedPkg}
          isFa={isFa}
          user={user}
          profile={profile}
          toast={toast}
          onClose={() => setRequestOpen(false)}
          onSubmitted={next => {
            if (next) setRequest(next)
          }}
        />
      )}
    </div>
  )
}
