import React, { useState, useEffect, useRef, forwardRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Section, Row, SelectRow, Switch, Segmented } from '@shared/ui/controls.jsx'
import { t, baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { DEMO } from '@app/lib/demo.js'
import { MOBILE } from '@app/lib/mobile.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { isAdminSurfaceVisible } from '@app/lib/presenter.js'
import { useStore } from '@store/core/useStore.js'
import { IS_ANDROID } from '@shared/api/api.js'
import { confirmSheet, menuSheet, equipmentProfileSheet, plateInventorySheet, dumbbellInventorySheet } from '@app/sheets.jsx'
import ChangelogModal from '@shared/ui/ChangelogModal.jsx'
import { healthStatus, loadHealth, enableHealth, disableHealth, openHealthConnect, onHealthChange } from '@domains/health/platform/health-sync.js'
import { HealthConnectModalSheet } from '@domains/health/index.js'
import { ACCENTS, ACCENT_NAMES, fmtPlate } from '@shared/lib/i18n/format.js'
import { CUSTOM, accentKey, adjustedIn, applyAccent, cleanHex, inkOn, isGrey } from '@app/lib/accent.js'
import { setRestAccent } from '@domains/workout/lib/rest-alert.js'
import { ALL_EQUIPMENT, newProfile } from '@domains/exercises/lib/equipment.js'
import { dumbbellsOf } from '@domains/exercises/lib/dumbbells.js'
import { inventoryFor, ownsPlates } from '@domains/workout/lib/plates.js'
import { figureOf } from '@domains/exercises/lib/exercises.js'
import { HOME_SECTION_AUDIENCE_OPTIONS, getHomeSectionAudience } from '@domains/subscription/lib/home-visibility.js'
import ThemeManagerSection from '../components/ThemeManagerSection.jsx'
import PresenterModeCard from '../components/PresenterModeCard.jsx'

export const DownloadProgress = forwardRef(function DownloadProgress(_, ref) {
  const [pct, setPct] = useState(0)
  const [text, setText] = useState(t('Starting download…'))
  if (ref) ref(function update(received, total) {
    if (total > 0) {
      const p = Math.min(100, Math.round((received / total) * 100))
      setPct(p)
      setText(t('{0} %', p))
    } else {
      setText(t('{0} MB', (received / 1_000_000).toFixed(1)))
    }
  })
  return (
    <div style={{ textAlign: 'center', padding: '8px 0' }}>
      <h3>{t('Downloading update…')}</h3>
      <div style={{ margin: '16px 0', height: 6, borderRadius: 3, background: 'var(--fill-3)', overflow: 'hidden' }}>
        <div style={{ height: '100%', width: pct + '%', background: 'var(--acc)', borderRadius: 3, transition: 'width .2s' }} />
      </div>
      <div className="muted small">{text}</div>
    </div>
  )
})

export function accentLabel(S) {
  const k = accentKey(S)
  return k === CUSTOM ? t('Your own color') : t(ACCENT_NAMES[k] || 'Green')
}

const OWN_COLOR_SETTLE_MS = 400

export function AccentSwatches({ S, update }) {
  const key = accentKey(S)
  const own = cleanHex(S.accentCustom)
  const onCustom = key === CUSTOM
  const pickPreset = k => { update(s => { s.accent = k }); setRestAccent(k) }
  const pickOwn = hex => {
    const c = cleanHex(hex)
    if (!c || (onCustom && c === own)) return
    update(s => { s.accent = CUSTOM; s.accentCustom = c })
    setRestAccent(c)
  }

  const inputRef = useRef(null)
  const pending = useRef(null)
  const timer = useRef(0)
  const pickOwnRef = useRef(pickOwn)
  pickOwnRef.current = pickOwn
  const commit = () => {
    clearTimeout(timer.current)
    const c = pending.current
    pending.current = null
    if (c) pickOwnRef.current(c)
  }
  const preview = hex => {
    const c = cleanHex(hex)
    if (!c) return
    const de = document.documentElement
    applyAccent(de, c, de.dataset.theme)
    pending.current = c
    clearTimeout(timer.current)
    timer.current = setTimeout(commit, OWN_COLOR_SETTLE_MS)
  }
  const hasInput = !(own && !onCustom)
  useEffect(() => {
    const el = inputRef.current
    if (!el) return
    const onChange = () => { pending.current = cleanHex(el.value) || pending.current; commit() }
    el.addEventListener('change', onChange)
    return () => el.removeEventListener('change', onChange)
  }, [hasInput])
  useEffect(() => commit, [])
  useEffect(() => {
    if (!pending.current && inputRef.current) inputRef.current.value = own || '#30d158'
  }, [own])

  const ownLabel = t('Your own color')
  const grey = own && isGrey(own)
  const notes = own && onCustom ? [
    adjustedIn(own, 'dark') && (grey ? t('Greys show lighter in dark mode, so buttons don’t look switched off.') : t('A touch lighter in dark mode, so you can still read it.')),
    adjustedIn(own, 'light') && (grey ? t('Greys show darker in light mode, so buttons don’t look switched off.') : t('A touch darker in light mode, so you can still read it.')),
  ].filter(Boolean) : []
  return <>
    <div className="swatches" style={{ flexBasis: '100%', paddingInlineStart: 41 }}>
      {Object.entries(ACCENTS).map(([k, c]) => (
        <button key={k} className={'swatch' + (key === k ? ' on' : '')}
          style={{ background: c }} onClick={() => pickPreset(k)} aria-label={t(ACCENT_NAMES[k] || k)} />
      ))}
      {!hasInput
        ? <button className="swatch swatch-own" style={{ background: own }} onClick={() => pickOwn(own)} aria-label={ownLabel} />
        : <span className={'swatch swatch-own' + (own ? ' on' : ' unset')} style={own ? { background: own, color: inkOn(own) } : undefined}>
          {own ? <Icon name="pencil" /> : <Icon name="plus" />}
          <input ref={inputRef} type="color" className="swatch-input" defaultValue={own || '#30d158'}
            onChange={e => preview(e.target.value)}
            aria-label={own ? t('Change your own color') : t('Pick your own color')} />
        </span>}
    </div>
    {notes.map(n => <span key={n} className="lrow-s swatch-note" style={{ flexBasis: '100%', paddingInlineStart: 41 }}>{n}</span>)}
  </>
}

export function EquipmentCard({ S, update }) {
  const profiles = S.equipProfiles || []
  const remove = p => confirmSheet({
    title: t('Delete profile?'), message: t('"{0}" and its equipment list will be removed.', p.name),
    confirmText: t('Delete'), danger: true,
    onConfirm: () => update(s => {
      s.equipProfiles = (s.equipProfiles || []).filter(x => x.id !== p.id)
      if (s.activeEquipId === p.id) s.activeEquipId = (s.equipProfiles[0] && s.equipProfiles[0].id) || null
    }),
  })

  const plateSummary = ownsPlates(S)
    ? inventoryFor(S).map(p => fmtPlate(p.w) + '×' + p.n).join(' · ') || t('None')
    : t('Standard set. Tap to count the pairs you own.')
  const bells = dumbbellsOf(S)
  const dumbbellSummary = bells.length
    ? bells.map(fmtPlate).join(' · ')
    : t('Any weight. Tap to list the ones you own.')
  return <Section title={t('Equipment')} footer={t('Filters the exercise library and picker, and flags routine exercises that need something you don’t have in the active profile.')}>
    <Row icon="plate" iconTint="var(--orange)" title={t('Plates')} subtitle={plateSummary} accessory="chevron" onClick={() => plateInventorySheet()} />
    <Row icon="dumbbell" iconTint="var(--teal)" title={t('Dumbbells')} subtitle={dumbbellSummary} accessory="chevron" onClick={() => dumbbellInventorySheet()} />
    <Row icon="kettlebell" iconTint="var(--acc)" title={t('Filter by equipment')}>
      <Switch checked={!!S.equipFilterOn} onChange={v => update(s => {
        s.equipFilterOn = v
        if (v && (!s.equipProfiles || s.equipProfiles.length === 0)) {
          const def = newProfile(t('General equipment'))
          def.equipment = [...ALL_EQUIPMENT]
          s.equipProfiles = [def]
          s.activeEquipId = def.id
        }
      })} />
    </Row>
    {profiles.length > 0 && <SelectRow icon="house" iconTint="var(--blue)" title={t('Active profile')}
      value={S.activeEquipId || (profiles[0] && profiles[0].id) || ''} onChange={v => update(s => { s.activeEquipId = v })}
      options={profiles.map(p => ({ value: p.id, label: p.name }))} />}
    {profiles.length === 0 && (
      <Row icon="house" iconTint="var(--teal)" title={t('General equipment')}
        subtitle={t('Tap to configure your general equipment')} accessory="chevron"
        onClick={() => {
          const def = newProfile(t('General equipment'))
          def.equipment = [...ALL_EQUIPMENT]
          update(s => {
            s.equipProfiles = [def]
            s.activeEquipId = def.id
            s.equipFilterOn = true
          })
          equipmentProfileSheet(def)
        }}
      />
    )}
    {profiles.map(p => (
      <Row key={p.id} icon="house" iconTint="var(--teal)" title={p.name}
        subtitle={t('{0} equipment types', p.equipment.length)} accessory="chevron"
        onClick={() => equipmentProfileSheet(p)}>
        <button className="iconbtn" aria-label={t('Delete')} onClick={ev => { ev.stopPropagation(); remove(p) }}><Icon name="trash" /></button>
      </Row>
    ))}
    <Row icon="plus" iconTint="var(--acc)" title={t('Add equipment profile')} accessory="chevron" onClick={() => equipmentProfileSheet(null)} />
  </Section>
}

export function HealthConnectCard({ S, toast, update }) {
  const [st, setSt] = useState(null)
  const [h, setH] = useState(null)
  const [busy, setBusy] = useState(false)
  const [showDetail, setShowDetail] = useState(false)
  useEffect(() => {
    let gone = false
    Promise.all([healthStatus(), loadHealth()]).then(([s, f]) => { if (!gone) { setSt(s); setH(f) } }).catch(() => {})
    const off = onHealthChange(f => { if (!gone) setH(f) })
    return () => { gone = true; off() }
  }, [])
  if (!st || !h || st.status === 'unsupported') return null

  if (st.status !== 'available') return (
    <Section title={t('Health Connect')}>
      <Row icon="heart" iconTint="var(--red)" title={t('Health Connect')}
        subtitle={st.status === 'update'
          ? t('Update Health Connect to share workouts and weigh-ins with other apps.')
          : t('Install Health Connect to share workouts and weigh-ins with other apps.')}
        accessory="chevron" onClick={() => openHealthConnect().catch(() => {})} />
    </Section>
  )

  const turnOn = async () => {
    setBusy(true)
    try {
      const r = await enableHealth(S)
      if (r.health) setH(r.health)
      else setH(await loadHealth())
      if (r.ok) toast(t('Writing to Health Connect'))
      else toast(r.reason === 'denied' ? t('Health Connect permission not granted') : t('Could not write to Health Connect'))
    } catch { toast(t('Could not write to Health Connect')) }
    setBusy(false)
  }
  const turnOff = removeWritten => async () => {
    setBusy(true)
    try { setH(await disableHealth({ removeWritten })) }
    catch { toast(t('Could not remove it from Health Connect')) }
    setBusy(false)
  }
  const askOff = () => menuSheet({
    title: t('Stop writing to Health Connect?'),
    subtitle: t('What openGym already wrote can stay in Health Connect as your data, or be removed from it.'),
    items: [
      { icon: 'check', label: t('Stop, keep what it wrote'), onClick: turnOff(false) },
      { icon: 'trash', label: t('Stop and remove what it wrote'), danger: true, onClick: turnOff(true) },
    ],
  })

  return (
    <>
      <Section title={t('Health Connect')}
        footer={h.on ? t('Workouts and weigh-ins sync with Health Connect. Manage permissions and live biometrics below.') : null}>
        <Row icon="heart" iconTint="var(--red)" title={t('Write to Health Connect')}
          subtitle={t('Finished workouts and weigh-ins, from this phone only.')}>
          <Switch checked={!!h.on} disabled={busy} onChange={v => (v ? turnOn() : askOff())} />
        </Row>
        {h.on && <Row icon="bolt" iconTint="var(--accent)" title={t('Biometrics & live sync')}
          subtitle={t('Sleep, resting heart rate, HRV and manual sync')}
          accessory="chevron" onClick={() => setShowDetail(true)} />}
        {h.on && h.error === 'permission' && <Row icon="warning" iconTint="var(--orange)"
          title={t('Permission withdrawn. Tap to allow again')} accessory="chevron" onClick={turnOn} />}
        {h.on && <Row icon="list" iconTint="var(--blue)" title={t('Open Health Connect')}
          accessory="chevron" onClick={() => openHealthConnect().catch(() => {})} />}
      </Section>
      {showDetail && (
        <HealthConnectModalSheet
          S={S}
          update={update}
          toast={toast}
          close={() => setShowDetail(false)}
        />
      )}
    </>
  )
}

export function SettingsLookPage({ S, update, user }) {
  const presenterMode = useStore(s => s.presenterMode)
  const lang = baseLang(getLang())
  const showPresenterSection = presenterMode || isAdminSurfaceVisible({
    user,
    presenterMode,
    localhost: isLocalhost(),
  })

  return (
    <div className="space-y-4">
      {/* Admin-only Presenter Mode Controller (moved here from Settings root) */}
      {showPresenterSection && (
        <PresenterModeCard lang={lang} />
      )}

      {/* Redesigned Theme Manager & Extensible Options */}
      <ThemeManagerSection
        S={S}
        update={update}
        footer={DEMO || MOBILE || !user ? undefined : t('synced with your profile')}
      />

      {/* Accent Color & Visual Figures */}
      <Section title={lang === 'fa' ? 'رنگ تاکیدی و گرافیک' : t('Accent color')}>
        <div className="lrow" style={{ flexWrap: 'wrap', rowGap: 12, paddingBottom: 14 }}>
          <span className="lrow-i" style={{ '--tint': 'var(--purple)' }}><Icon name="palette" /></span>
          <span className="lrow-m"><span className="lrow-t">{t('Accent color')}</span></span>
          <span className="lrow-v">{accentLabel(S)}</span>
          <AccentSwatches S={S} update={update} />
        </div>
        <Row icon="figureStrength" iconTint="var(--teal)" title={t('Body diagram')}>
          <Segmented
            className="seg-inline"
            options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}
            value={S.body === 'female' ? 'female' : 'male'}
            onChange={v => update(s => { s.body = v })}
          />
        </Row>
        <Row icon="figureStrength" iconTint="var(--teal)" title={t('Exercise drawings')}
          subtitle={t('Where an exercise is drawn on both figures. Your workouts stay exactly as they are.')}>
          <Segmented
            className="seg-inline"
            options={[{ value: 'male', label: t('Male') }, { value: 'female', label: t('Female') }]}
            value={figureOf(S)}
            onChange={v => update(s => { s.exFigure = v })}
          />
        </Row>
      </Section>

      {/* Home Screen Cards */}
      <Section title={t('On Home')}>
        <Row icon="qr" iconTint="var(--blue)" title={t('Gym check-in')}
          subtitle={t('Show a card on Home with your membership QR codes.')}>
          <Switch checked={S.checkIn !== false} onChange={v => update(s => { s.checkIn = v })} />
        </Row>
        <Row icon="scale" iconTint="var(--green)" title={t('Body weight')}
          subtitle={t('Show the body weight card on Home.')}>
          <Switch checked={S.showWeightCard !== false} onChange={v => update(s => { s.showWeightCard = v })} />
        </Row>
        {!DEMO && <Row icon="cloud" iconTint="var(--blue)" title={t('Show connection status')}
          subtitle={t('Off: the bar at the top is hidden. A dot on Home still warns when syncing is stuck.')}>
          <Switch checked={S.connStatus !== false} onChange={v => update(s => { s.connStatus = v; if (v) s.connLocal = true })} />
        </Row>}
        <SelectRow
          icon="trophy"
          iconTint="var(--blue)"
          title={lang === 'fa' ? 'نمایش چالش‌های ۳۰ روزه' : '30-day challenges visibility'}
          subtitle={lang === 'fa' ? 'انتخاب مشتریان مجاز برای مشاهده در صفحه امروز' : 'Choose which audience sees this on Home'}
          value={getHomeSectionAudience(S, 'thirtyDayChallenges')}
          onChange={v => update(s => {
            s.homeSections = { ...(s.homeSections || {}), thirtyDayChallenges: v }
          })}
          options={HOME_SECTION_AUDIENCE_OPTIONS.map(o => ({
            value: o.value,
            label: lang === 'fa' ? o.labelFa : o.labelEn,
          }))}
        />
        <SelectRow
          icon="video"
          iconTint="var(--blue)"
          title={lang === 'fa' ? 'نمایش دوره‌های ویدیویی' : 'Video courses visibility'}
          subtitle={lang === 'fa' ? 'انتخاب مشتریان مجاز برای مشاهده در صفحه امروز' : 'Choose which audience sees this on Home'}
          value={getHomeSectionAudience(S, 'videoCourses')}
          onChange={v => update(s => {
            s.homeSections = { ...(s.homeSections || {}), videoCourses: v }
          })}
          options={HOME_SECTION_AUDIENCE_OPTIONS.map(o => ({
            value: o.value,
            label: lang === 'fa' ? o.labelFa : o.labelEn,
          }))}
        />
      </Section>
    </div>
  )
}

export function SettingsAboutPage({
  lang,
  user,
  android,
  updateInfo,
  checking,
  onUpdateRowClick,
  checkNow,
  standalone,
}) {
  const isFa = lang === 'fa'
  const [showChangelogModal, setShowChangelogModal] = useState(false)
  const openLink = url => { try { window.open(url, '_blank', 'noopener') } catch { /* popup blocked */ } }

  return <>
    <div
      className="mb-5 p-5 sm:p-6 rounded-3xl relative overflow-hidden transition-all text-center"
      style={{
        background: 'linear-gradient(180deg, rgba(var(--acc-rgb, 99, 102, 241), 0.10) 0%, rgba(var(--acc-rgb, 99, 102, 241), 0.03) 45%, var(--surface) 100%)',
        border: '1px solid rgba(var(--acc-rgb, 99, 102, 241), 0.18)',
        boxShadow: '0 12px 30px -18px rgba(var(--acc-rgb, 99, 102, 241), 0.45)',
      }}
    >
      <div
        className="absolute -top-12 -right-12 w-36 h-36 rounded-full pointer-events-none opacity-20 blur-2xl"
        style={{ background: 'var(--acc)' }}
      />

      <div className="relative z-10 flex flex-col items-center">
        <div
          className="w-[76px] h-[76px] rounded-[22px] flex items-center justify-center mb-3.5"
          style={{
            background: '#fff',
            border: '1px solid rgba(21, 93, 252, 0.14)',
            boxShadow: '0 12px 26px -14px rgba(21, 93, 252, 0.55)',
          }}
        >
          <img src="/biopod_mark.svg" alt={isFa ? 'نشان بیوپاد' : 'BioPad mark'} width={48} height={48} />
        </div>

        <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[var(--label-1)] mb-1">
          {isFa ? 'بیوپاد · BioPad' : 'BioPad'}
        </h2>

        <p className="text-[12.5px] text-[var(--label-2)] max-w-xs font-medium leading-relaxed mb-3.5">
          {isFa
            ? 'سامانه هوشمند تمرین، پایش بیومتریک و فیزیولوژی ورزشی'
            : 'Smart Athletic Performance & Biometric Monitoring System'}
        </p>

        <div className="flex flex-wrap items-center justify-center gap-2">
          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: 'rgba(var(--acc-rgb, 99, 102, 241), 0.12)',
              color: 'var(--acc)',
              border: '1px solid rgba(var(--acc-rgb, 99, 102, 241), 0.25)',
            }}
          >
            <span>{isFa ? `نسخه ${toPersianDigits(__APP_VERSION__)}` : `v${__APP_VERSION__}`}</span>
          </span>

          <span
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold"
            style={{
              background: 'rgba(16, 185, 129, 0.12)',
              color: 'rgb(5, 150, 105)',
              border: '1px solid rgba(16, 185, 129, 0.25)',
            }}
          >
            <span className="w-1.5 h-1.5 rounded-full" style={{ background: 'rgb(16, 185, 129)' }} />
            <span>{isFa ? 'نسخه رسمی و فعال' : 'Active & Stable'}</span>
          </span>
        </div>
      </div>
    </div>

    <div className="grid grid-cols-2 gap-2.5 mb-5">
      {[
        {
          icon: 'sparkles',
          tint: 'var(--acc)',
          title: isFa ? 'مربی هوشمند' : 'AI Coaching',
          desc: isFa ? 'ارزیابی مستمر و راهنمایی تکنیکی' : 'Adaptive guidance & feedback',
        },
        {
          icon: 'chartLine',
          tint: 'var(--blue)',
          title: isFa ? 'پایش فیزیولوژی' : 'Biometrics',
          desc: isFa ? 'آنالیز پیشرفته هایپرتروفی' : 'Volume & muscle progression',
        },
        {
          icon: 'flame',
          tint: 'var(--orange)',
          title: isFa ? 'تغذیه تطبیقی' : 'Nutrition',
          desc: isFa ? 'محاسبه ماکروها و کالری TDEE' : 'Live macros & metabolic balance',
        },
        {
          icon: 'shield',
          tint: 'var(--green)',
          title: isFa ? 'امنیت و حریم خصوصی' : 'Privacy First',
          desc: isFa ? 'ذخیره‌سازی رمزنگاری‌شده داده‌ها' : 'Local-first encrypted data',
        },
      ].map((item, idx) => (
        <div
          key={idx}
          className="p-3.5 rounded-2xl flex flex-col justify-between transition-all border"
          style={{
            background: 'var(--surface)',
            borderColor: 'var(--border)',
          }}
        >
          <div
            className="w-8 h-8 rounded-xl flex items-center justify-center mb-2"
            style={{
              background: `color-mix(in srgb, ${item.tint} 14%, transparent)`,
              color: item.tint,
            }}
          >
            <Icon name={item.icon} style={{ fontSize: 17 }} />
          </div>
          <div>
            <div className="text-[12.5px] font-bold text-[var(--label-1)] mb-0.5">{item.title}</div>
            <div className="text-[10.5px] text-[var(--label-3)] leading-snug font-medium">{item.desc}</div>
          </div>
        </div>
      ))}
    </div>

    <Section
      title={isFa ? 'ارتباط با ما' : 'Contact & support'}
      footer={isFa
        ? 'معرفی کامل بیوپاد، آموزش‌ها و پشتیبانی از این راه‌ها در دسترس است.'
        : 'Product updates, guides and support are available through these channels.'}>
      <Row icon="globe" iconTint="var(--blue)"
        title={isFa ? 'وب‌سایت معرفی' : 'Website'}
        subtitle="biopad.vercel.app"
        accessory="chevron"
        onClick={() => openLink('https://biopad.vercel.app/fa')} />
      <Row icon="instagram" iconTint="var(--pink)"
        title={isFa ? 'اینستاگرام' : 'Instagram'}
        subtitle={<span dir="ltr">@biopadto</span>}
        accessory="chevron"
        onClick={() => openLink('https://instagram.com/biopadto')} />
      <Row icon="telegram" iconTint="var(--teal)"
        title={isFa ? 'تلگرام و پشتیبانی' : 'Telegram support'}
        subtitle={<span dir="ltr">@biopadsuport_bot</span>}
        accessory="chevron"
        onClick={() => openLink('https://t.me/biopadsuport_bot')} />
    </Section>

    <Section
      title={isFa ? 'به‌روزرسانی و تغییرات برنامه' : t('Updates')}
      footer={isFa
        ? 'به‌روزرسانی‌های بیوپاد به صورت خودکار یا از این بخش قابل بررسی و دریافت است.'
        : (MOBILE ? (android ? t('Releases are checked on gitlab.com. The download is verified against its checksum before the installer opens.') : null) : t('The web app updates together with your server. The Android app installs its own updates from here.'))}>
      <Row icon="info" iconTint="var(--grey)" title={t('Version')} value={(isFa ? '' : 'v') + (isFa ? toPersianDigits(__APP_VERSION__) : __APP_VERSION__)} />
      <Row
        icon="sparkles"
        iconTint="var(--acc)"
        title={isFa ? 'امکانات و تغییرات نسخه (Changelog)' : t("What's New in this Version")}
        subtitle={isFa ? 'مشاهده امکانات جدید این نسخه و به‌زودی' : t('See latest updates and upcoming roadmap')}
        accessory="chevron"
        onClick={() => setShowChangelogModal(true)}
      />
      {MOBILE
        ? android && <Row icon="download" iconTint="var(--green)"
            title={updateInfo?.hasUpdate ? (isFa ? `به‌روزرسانی به بیوپاد v${toPersianDigits(updateInfo.latestVersion)}` : t('Update to openGym v{0}', updateInfo.latestVersion)) : t('Check for updates')}
            subtitle={checking ? t('Checking…') : (isFa ? `نسخه فعلی شما v${toPersianDigits(__APP_VERSION__)}` : t('You have v{0}', __APP_VERSION__))}
            accessory="chevron"
            onClick={() => (updateInfo?.hasUpdate ? onUpdateRowClick() : checkNow())} />
        : (!isFa && <Row icon="download" iconTint="var(--green)" title={t('Get the Android app')}
            subtitle={t('Download the APK from opengym.ch')} accessory="chevron"
            onClick={() => window.open('https://opengym.ch/#download', '_blank', 'noopener')} />)}
    </Section>

    {!MOBILE && !standalone() && <Section title={t('Tip')}>
      <Row icon="share" iconTint="var(--blue)"
        title={IS_ANDROID ? t('In Chrome: ⋮ menu → Add to Home screen') : t('In Safari: Share → Add to Home Screen')}
        subtitle={(isFa ? 'برای نصب بیوپاد به عنوان یک اپلیکیشن تمام‌صفحه و سریع.' : t('to install openGym as a full-screen app.')) + ' ' + (user ? (isFa ? 'داده‌ها با حساب کاربری شما همگام است.' : t('Your data syncs with your profile. Sign in anywhere and it’s there.')) : (isFa ? 'داده‌ها روی این دستگاه ذخیره می‌شود؛ گاهی پشتیبان بگیرید.' : t('Guest data stays on this device, so export a backup now and then!')))} />
    </Section>}

    <div
      className="mt-6 mb-4 p-4 rounded-2xl text-center border"
      style={{
        background: 'var(--surface-2, rgba(0,0,0,0.02))',
        borderColor: 'var(--border)',
      }}
    >
      <div className="text-[11.5px] text-[var(--label-2)] leading-relaxed font-medium mb-2">
        {isFa
          ? 'بیوپاد ابزار پایش سلامت و عملکرد ورزشی است و جایگزین توصیه‌ی مستقیم پزشک نیست.'
          : 'BioPad is an athletic performance & wellness monitoring tool and does not replace medical advice.'}
      </div>
      <div className="text-[11px] text-[var(--label-3)] leading-relaxed">
        <span className="font-bold text-[var(--label-2)]">{isFa ? 'بیوپاد · BioPad' : 'BioPad'}</span> v{__APP_VERSION__}
        <br />
        {isFa ? 'سامانه هوشمند تمرین و مدیریت برنامه ورزشی' : t('free & open source (AGPL v3)')}
        <div className="mt-1 opacity-70">
          Exercise media © Aliaksandr Makatserchyk, Gym visual.
        </div>
      </div>
    </div>

    {showChangelogModal && (
      <ChangelogModal
        isOpen={showChangelogModal}
        onClose={() => setShowChangelogModal(false)}
      />
    )}
  </>
}
