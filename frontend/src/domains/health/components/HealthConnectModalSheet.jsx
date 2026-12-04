import React, { useState, useEffect, useMemo, useRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CardIcon from '@shared/ui/CardIcon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { isAddonActive, toggleAddon, canAccessAddon } from '@domains/addons/lib/addon-store.js'
import { addonById } from '@domains/addons/lib/addons-data.js'
import { effectiveSubscription } from '@domains/subscription/index.js'
import { AddonSubscriptionModal } from '@domains/addons/index.js'
import { isLocalhost } from '@app/lib/dev-auth.js'
import { MOBILE } from '@app/lib/mobile.js'
import HealthSyncReport from './HealthSyncReport.jsx'
import { readHealthSyncSnapshot } from '../platform/health-sync-report.js'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import {
  getProviderType,
  getProviderStatus,
  enableHealthProvider,
  disableHealthProvider,
  loadHealthConfig,
  openHealthSettings,
  HEALTH_PROVIDERS
} from '../platform/health-provider.js'

/**
 * Modern Custom Toggle Switch (iOS / Material Pill)
 */
function Switch({ checked, onChange, disabled, isFa = true, tone = 'emerald' }) {
  const activeColor = tone === 'purple' ? '#8B5CF6' : tone === 'amber' ? '#F59E0B' : '#10B981'
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={{
        position: 'relative',
        width: 44,
        height: 24,
        borderRadius: 999,
        backgroundColor: checked ? activeColor : 'var(--surface-3)',
        border: '1px solid var(--border)',
        cursor: disabled ? 'not-allowed' : 'pointer',
        transition: 'background-color 0.2s ease, border-color 0.2s ease',
        padding: 2,
        display: 'inline-flex',
        alignItems: 'center',
        opacity: disabled ? 0.5 : 1,
        flexShrink: 0,
      }}
    >
      <span
        style={{
          width: 18,
          height: 18,
          borderRadius: '50%',
          backgroundColor: '#FFFFFF',
          boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
          transform: checked
            ? (isFa ? 'translateX(-20px)' : 'translateX(20px)')
            : 'translateX(0)',
          transition: 'transform 0.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
        }}
      />
    </button>
  )
}

const BIOMETRIC_CARDS = [
  {
    id: 'health_steps_activity',
    nameFa: 'گام‌شمار و تحرک روزانه',
    nameEn: 'Daily Steps & Mobility',
    descFa: 'همگام‌سازی گام‌ها، مسافت و دقایق فعال از ساعت',
    descEn: 'Sync steps, distance and active minutes from watch',
    icon: 'steps',
    tone: 'amber',
  },
  {
    id: 'health_vitals_heart',
    nameFa: 'ضربان قلب و نبض استراحت',
    nameEn: 'Heart Rate & Cardio BPM',
    descFa: 'دریافت نبض استراحت و ضربان ۲۴ ساعته',
    descEn: 'Resting pulse and 24h cardio telemetry',
    icon: 'heart',
    tone: 'pink',
  },
  {
    id: 'health_hrv_recovery',
    nameFa: 'نوسان ضربان HRV و ریکاوری',
    nameEn: 'HRV & Autonomic Recovery',
    descFa: 'سنجش توازن سیستم عصبی خودکار (ANS) و ریکاوری',
    descEn: 'Autonomic nervous recovery and strain balance',
    icon: 'bolt',
    tone: 'purple',
  },
  {
    id: 'health_sleep_telemetry',
    nameFa: 'پایش خواب و مراحل استیج‌ها',
    nameEn: 'Sleep Telemetry & Stages',
    descFa: 'خواندن خودکار زمان خواب و استیج‌های عمیق/REM',
    descEn: 'Sleep duration and deep/REM stages from smartwatch',
    icon: 'moon',
    tone: 'blue',
  },
  {
    id: 'health_calories_burn',
    nameFa: 'کالری‌سوزی و مصرف انرژی',
    nameEn: 'Active Calories & Burn',
    descFa: 'کالری فعال تمرینات و تراز متابولیک روزانه',
    descEn: 'Active workout burn and daily energy expenditure',
    icon: 'flame',
    tone: 'orange',
  },
  {
    id: 'health_blood_oxygen',
    nameFa: 'اشباع اکسیژن خون (SpO2)',
    nameEn: 'Blood Oxygen (SpO2)',
    descFa: 'دریافت درصد اشباع اکسیژن و حداقل شبانه',
    descEn: 'Oxygen saturation percentage and nighttime minimum',
    icon: 'drop',
    tone: 'cyan',
  },
  {
    id: 'health_blood_pressure',
    deviceRequirement: {
      fa: 'برای دریافت فشار خون، به فشارسنج سازگاری نیاز دارید که برنامهٔ همراهش داده را در Health Connect ثبت کند. ساعت یا دست‌بند معمولی ممکن است این قابلیت را نداشته باشد.',
      en: 'Use a compatible blood pressure monitor whose companion app writes blood pressure readings to Health Connect. A standard watch or fitness band may lack this feature.',
    },
    nameFa: 'فشار خون و سلامت عروق',
    nameEn: 'Arterial Blood Pressure',
    descFa: 'ثبت فشار سیستولیک و دیاستولیک از فشارسنج',
    descEn: 'Systolic and diastolic blood pressure readings',
    icon: 'activity',
    tone: 'indigo',
  },
  {
    id: 'health_body_composition',
    deviceRequirement: {
      fa: 'برای دریافت داده‌های ترکیب بدنی، به ترازوی هوشمند سازگار یا دستگاه سنجش ترکیب بدن نیاز دارید که برنامهٔ همراهش داده را در Health Connect ثبت کند. ساعت یا دست‌بند معمولی ممکن است این قابلیت را نداشته باشد.',
      en: 'Use a compatible smart scale or body composition device whose companion app writes the readings to Health Connect. A standard watch or fitness band may lack this feature.',
    },
    nameFa: 'ترکیب بدنی و ترازوی هوشمند',
    nameEn: 'Smart Scale & Body Composition',
    descFa: 'همگام‌سازی وزن، درصد چربی و شاخص BMI',
    descEn: 'Sync body weight, body fat percent and BMI',
    icon: 'scale',
    tone: 'mint',
  },
  {
    id: 'health_skin_temperature',
    nameFa: 'دمای شبانه پوست و التهاب',
    nameEn: 'Nightly Skin Temperature',
    descFa: 'انحراف دمای پوست نسبت به میانگین در خواب',
    descEn: 'Overnight skin temperature deviations from baseline',
    icon: 'thermometer',
    tone: 'peach',
  },
  {
    id: 'health_menstrual_cycle',
    nameFa: 'سلامت زنان و چرخه هورمونی',
    nameEn: "Women's Health & Cycle",
    descFa: 'فازهای هورمونی و توصیه‌های تمرینی تطبیقی',
    descEn: 'Hormonal phases and adaptive training insights',
    icon: 'flower',
    tone: 'pink',
  },
]

/**
 * HealthConnectModalSheet
 * High-craft light & dark adaptive sheet for Google Health Connect & wearable telemetry.
 */
export default function HealthConnectModalSheet({
  isOpen,
  onClose,
  close: propClose,
  S: propS,
  update: propUpdate,
  toast: propToast,
  isFa: isFaProp,
  onConfigChanged,
}) {
  const isFa = isFaProp !== undefined ? isFaProp : baseLang(getLang()) === 'fa'
  const storeToast = useUI(s => s.toast)
  const toast = propToast || storeToast || (() => {})
  const handleClose = onClose || propClose || (() => {})

  const user = useStore(s => s.user)
  const storeS = useStore(s => s.S)
  const storeUpdate = useStore(s => s.update)
  const S = propS || storeS
  const update = propUpdate || storeUpdate

  const isAdmin = Boolean(user?.admin || isLocalhost())
  const currentSub = useMemo(() => effectiveSubscription(S?.subscription), [S?.subscription])
  const [blockedAddon, setBlockedAddon] = useState(null)
  const [pendingDeviceCard, setPendingDeviceCard] = useState(null)
  const deviceDialog = useRef(null)

  const [providerType, setProviderType] = useState(HEALTH_PROVIDERS.NONE)
  const [statusInfo, setStatusInfo] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [syncing, setSyncing] = useState(false)
  const [syncReport, setSyncReport] = useState(null)

  const isAppleHealth = providerType === HEALTH_PROVIDERS.HEALTHKIT
  const providerLabel = isAppleHealth
    ? (isFa ? 'اپل هلث' : 'Apple Health')
    : (isFa ? 'هلث کانکت' : 'Google Health Connect')

  useEffect(() => {
    if (isOpen === false) return
    let mounted = true
    Promise.all([getProviderType(), getProviderStatus(), loadHealthConfig()]).then(([pType, st, cfg]) => {
      if (!mounted) return
      setProviderType(pType)
      setStatusInfo(st || { status: 'unsupported', granted: false })
      setHealthConfig(cfg || { on: false, written: {}, at: 0 })
    }).catch(() => {})

    return () => { mounted = false }
  }, [isOpen])

  useEffect(() => {
    if (isOpen === false || !pendingDeviceCard) return
    const dialog = deviceDialog.current
    dialog.showModal()
    return () => dialog.close()
  }, [isOpen, pendingDeviceCard])

  useEffect(() => {
    if (isOpen === false) return
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !pendingDeviceCard) {
        handleClose()
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isOpen, handleClose, pendingDeviceCard])

  if (isOpen !== undefined && !isOpen) return null

  const handleToggleMaster = async () => {
    if (!MOBILE) {
      toast(isFa
        ? 'نسخه سلامت فقط در نسخه اپلیکیشن فعال است و در نسخه وب‌اپ فعال نمی‌باشد'
        : 'Health features are only active in the mobile app and not available on web app')
      return
    }
    if (healthConfig.on) {
      try {
        const next = await disableHealthProvider({ removeWritten: false })
        setHealthConfig(next)
        onConfigChanged?.()
        toast(isFa ? `همگام‌سازی با ${providerLabel} متوقف شد` : `${providerLabel} sync paused`)
      } catch (err) {
        toast(isFa ? 'خطا در توقف سرویس' : 'Failed to stop service')
      }
    } else {
      if (!isAdmin && currentSub.tier === 'basic') {
        setBlockedAddon({
          name: 'ارتباط خودکار با ساعت و سنسورها',
          englishName: 'Auto-Sync Wearable Biometrics',
          access: 'plus',
          surface: 'سنسورهای سلامت',
          icon: 'sensors',
          colors: ['#0284C7', '#38BDF8'],
        })
        return
      }
      try {
        const res = await enableHealthProvider(S)
        if (res.ok) {
          setHealthConfig(res.health || (await loadHealthConfig()))
          setStatusInfo(await getProviderStatus())
          onConfigChanged?.()
          toast(isFa ? `اتصال به ${providerLabel} برقرار شد` : `Connected to ${providerLabel}`)
        } else {
          toast(isFa ? 'مجوز دسترسی داده نشد یا برنامه موجود نیست' : 'Permission denied or app missing')
        }
      } catch (err) {
        toast(isFa ? `خطا در فعال‌سازی ${providerLabel}` : `Error enabling ${providerLabel}`)
      }
    }
  }

  const handleManualSync = async () => {
    if (!MOBILE) {
      toast(isFa
        ? 'همگام‌سازی شاخص‌های سلامت فقط در نسخه اپلیکیشن امکان‌پذیر است'
        : 'Health telemetry sync is only available in the mobile app')
      return
    }
    setSyncing(true)
    try {
      const status = await getProviderStatus()
      if (status.status !== 'available') {
        toast(isFa ? 'Health Connect در دسترس نیست' : `${providerLabel} is unavailable`)
        return
      }
      const snapshot = await readHealthSyncSnapshot(status)
      setStatusInfo(status)
      setSyncReport(snapshot.report)

      const updated = await loadHealthConfig()
      setHealthConfig(updated)
      onConfigChanged?.()

      toast(isFa ? 'داده‌ها از ساعت هوشمند به‌روزرسانی شد' : 'Biometrics updated from device')
    } catch (err) {
      toast(isFa ? 'خطا در همگام‌سازی' : 'Sync error: ' + err.message)
    } finally {
      setSyncing(false)
    }
  }

  const handleOpenSystemSettings = async () => {
    if (!MOBILE) {
      toast(isFa
        ? `تنظیمات ${providerLabel} فقط در نسخه اپلیکیشن موبایل فعال است`
        : 'Health system settings are only available in the mobile app')
      return
    }
    try {
      await openHealthSettings()
      toast(isFa ? `تنظیمات ${providerLabel} باز شد` : `Opened ${providerLabel} settings`)
    } catch (err) {
      toast(isFa ? 'خطا در باز کردن تنظیمات سیستم' : 'Error opening system settings')
    }
  }

  const isConnected = statusInfo.status === 'available' && (statusInfo.readGranted ?? statusInfo.granted) && healthConfig.on
  const isUnsupported = statusInfo.status === 'unsupported'
  const lastSyncDate = healthConfig.at ? new Date(healthConfig.at) : null
  const lastSyncStr = lastSyncDate
    ? `${String(lastSyncDate.getHours()).padStart(2, '0')}:${String(lastSyncDate.getMinutes()).padStart(2, '0')}`
    : null

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.45)',
        backdropFilter: 'blur(8px)',
        WebkitBackdropFilter: 'blur(8px)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'flex-end',
        justifyContent: 'center',
      }}
      onClick={handleClose}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '560px',
          maxHeight: '92vh',
          backgroundColor: 'var(--surface)',
          borderTopLeftRadius: '28px',
          borderTopRightRadius: '28px',
          border: '1px solid var(--border)',
          borderBottom: 'none',
          boxShadow: '0 -10px 40px rgba(0, 0, 0, 0.16)',
          overflowY: 'auto',
          padding: '16px 20px 28px',
          color: 'var(--label)',
          direction: isFa ? 'rtl' : 'ltr',
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Grab Handle */}
        <div style={{
          width: 40,
          height: 4,
          borderRadius: 999,
          backgroundColor: 'var(--border)',
          margin: '0 auto 16px',
        }} />

        {/* Header */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <CardIcon name="sensors" tone="emerald" size="md" />
            <div>
              <h2 style={{ margin: 0, fontSize: '17px', fontWeight: 900, color: 'var(--label)', letterSpacing: '-0.02em' }}>
                {isFa ? `مدیریت داده‌های ${providerLabel}` : (isAppleHealth ? 'Apple Health (HealthKit)' : 'Google Health Connect')}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 3 }}>
                <span style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 5,
                  padding: '2px 8px',
                  borderRadius: 999,
                  fontSize: '11px',
                  fontWeight: 800,
                  backgroundColor: !MOBILE
                    ? 'rgba(245, 158, 11, 0.12)'
                    : isConnected
                    ? 'rgba(16, 185, 129, 0.12)'
                    : isUnsupported
                    ? 'rgba(245, 158, 11, 0.12)'
                    : 'var(--surface-2)',
                  color: !MOBILE
                    ? '#F59E0B'
                    : isConnected ? '#10B981' : isUnsupported ? '#F59E0B' : 'var(--label-2)',
                  border: `1px solid ${!MOBILE ? 'rgba(245, 158, 11, 0.25)' : isConnected ? 'rgba(16, 185, 129, 0.25)' : 'var(--border)'}`,
                }}>
                  <span style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: !MOBILE ? '#F59E0B' : isConnected ? '#10B981' : isUnsupported ? '#F59E0B' : 'var(--label-3)'
                  }} />
                  {!MOBILE
                    ? (isFa ? 'فقط در نسخه اپلیکیشن' : 'App Only')
                    : isConnected
                    ? (isFa ? 'متصل و همگام' : 'Connected')
                    : isUnsupported
                    ? (isFa ? 'شبیه‌ساز تله‌متری وب' : 'Web Simulator')
                    : (isFa ? 'غیرفعال / قطع اتصال' : 'Disconnected')}
                </span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            style={{
              width: 34,
              height: 34,
              borderRadius: '50%',
              backgroundColor: 'var(--surface-2)',
              border: '1px solid var(--border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              color: 'var(--label-2)',
              transition: 'background-color 0.15s ease',
            }}
            title={isFa ? 'بستن' : 'Close'}
          >
            <Icon name="xmark" size={16} />
          </button>
        </div>

        {/* Web App Unsupported Notice */}
        {!MOBILE && (
          <div
            style={{
              padding: '14px 16px',
              borderRadius: 20,
              backgroundColor: 'rgba(245, 158, 11, 0.08)',
              border: '1px solid rgba(245, 158, 11, 0.25)',
              display: 'flex',
              alignItems: 'flex-start',
              gap: 12,
              marginBottom: 16,
            }}
          >
            <div
              style={{
                width: 36,
                height: 36,
                borderRadius: 12,
                backgroundColor: 'rgba(245, 158, 11, 0.15)',
                color: '#D97706',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
                marginTop: 2,
              }}
            >
              <Icon name="device" size={20} />
            </div>
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 900, fontSize: '13.5px', color: 'var(--label)' }}>
                {isFa ? 'نسخه سلامت فقط در نسخه اپ فعال است' : 'Health Features are Mobile App Only'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--label-2)', marginTop: 4, lineHeight: 1.6 }}>
                {isFa
                  ? 'قابلیت پایش علائم حیاتی، اتصال به ساعت‌های هوشمند (Apple Watch، سامسونگ، شیائومی، گارمین) و سرویس‌های هلث کانکت و اپل هلث فقط در نسخه اپلیکیشن موبایل فعال بوده و در نسخه وب‌اپ فعال نمی‌باشد.'
                  : 'Vital biometrics tracking, smartwatch integration (Apple Watch, Samsung, Xiaomi, Garmin), and Health Connect / Apple Health are only active in the mobile app and are not available in the web app version.'}
              </div>
              <div style={{ fontSize: '11px', color: 'var(--label-3)', marginTop: 6, lineHeight: 1.5 }}>
                {isFa
                  ? 'به دلیل عدم پشتیبانی مرورگرهای وب از سنسورهای محلی، برای دریافت تله‌متری زنده و پایش مداوم، لطفاً از نسخه اپلیکیشن موبایل بیوپد استفاده کنید.'
                  : 'Due to browser security policies regarding local hardware sensors, please use the BioPad native mobile app for live telemetry.'}
              </div>
            </div>
          </div>
        )}

        {/* Master Connection Switch Card */}
        <div
          style={{
            padding: '16px',
            borderRadius: 20,
            backgroundColor: isConnected ? 'rgba(16, 185, 129, 0.05)' : 'var(--surface-2)',
            border: `1px solid ${isConnected ? 'rgba(16, 185, 129, 0.25)' : 'var(--border)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            marginBottom: 20,
            transition: 'all 0.25s ease',
            opacity: !MOBILE ? 0.75 : 1,
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--label)' }}>
              {isFa ? 'ارتباط خودکار با ساعت و سنسورها' : 'Auto-Sync Wearable Biometrics'}
            </div>
            <div className="muted small" style={{ fontSize: '11.5px', color: 'var(--label-2)', marginTop: 3 }}>
              {!MOBILE
                ? (isFa ? 'غیرفعال در نسخه وب‌اپ (فقط در نسخه اپلیکیشن فعال است)' : 'Disabled on web app (available in mobile app only)')
                : healthConfig.on
                ? (isFa ? 'همگام‌سازی دوطرفه سشن‌های ورزشی، خواب و علائم زیستی فعال است' : 'Bi-directional sync of workouts, sleep & vitals active')
                : (isFa ? 'برای تبادل خودکار داده‌های سلامتی، سوییچ را فعال کنید' : 'Toggle to enable bi-directional telemetry sync')}
            </div>
          </div>

          <Switch
            checked={!MOBILE ? false : healthConfig.on}
            onChange={handleToggleMaster}
            disabled={!MOBILE}
            isFa={isFa}
            tone="emerald"
          />
        </div>

        {/* Granular Permissions & Biometric Cards Visibility Matrix */}
        <div style={{ marginBottom: 18 }}>
          <div style={{
            fontSize: '12px',
            fontWeight: 800,
            color: 'var(--label-2)',
            textTransform: 'uppercase',
            letterSpacing: '0.04em',
            marginBottom: 10,
            display: 'flex',
            alignItems: 'center',
            gap: 6
          }}>
            <Icon name="layers" style={{ fontSize: 13 }} />
            <span>{isFa ? 'کارت‌ها و دسترسی‌های تفکیکی سلامت (۱۰ شاخص زیستی)' : 'Biometrics & Card Visibility (10 Features)'}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {isAppleHealth && (
              <p className="m-0 px-1 text-xs text-[var(--label-2)]">
                {isFa
                  ? 'اپل واچ را با آیفون جفت کنید. دسترسی BioPad را در برنامهٔ Health، بخش پروفایل و برنامه‌ها، مدیریت کنید.'
                  : 'Pair Apple Watch with your iPhone. Manage BioPad access in the Health app under your profile and Apps.'}
              </p>
            )}
            {/* 0. Write Stream: Workouts Export */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 14px',
                borderRadius: 16,
                backgroundColor: 'var(--surface-card, var(--surface))',
                border: '1px solid var(--border)',
                gap: 10
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <CardIcon name="dumbbell" tone="blue" size="sm" />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: 'var(--label)' }}>
                    {isFa ? `ارسال تمرینات به ${providerLabel} (Write)` : `Export Workouts to ${providerLabel}`}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--label-2)', marginTop: 2 }}>
                    {isFa
                      ? (isAppleHealth ? 'ذخیره تمرین‌ها در Apple Health و همگام با اکوسیستم اپل' : 'ذخیره تمرین‌ها برای Google Fit، سامسونگ و برنامه‌های دیگر')
                      : (isAppleHealth ? 'Sync finished sessions with Apple HealthKit ecosystem' : 'Sync finished sessions with system health ecosystem')}
                  </div>
                </div>
              </div>
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                color: statusInfo.granted ? 'var(--accent)' : 'var(--label-2)',
                padding: '2px 8px',
                borderRadius: 999,
                backgroundColor: 'var(--surface-2)',
                flexShrink: 0
              }}>
                {statusInfo.granted ? (isFa ? 'فعال' : 'Active') : (isFa ? 'بدون مجوز' : 'No permission')}
              </span>
            </div>

            {/* 1-10 Biometric Cards & Addons */}
            {BIOMETRIC_CARDS.map(card => {
              const active = card.deviceRequirement ? S?.addons?.[card.id] === 'active' : isAddonActive(S, card.id)
              return (
                <div
                  key={card.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '12px 14px',
                    borderRadius: 16,
                    backgroundColor: 'var(--surface-card, var(--surface))',
                    border: '1px solid var(--border)',
                    gap: 10,
                    opacity: active ? 1 : 0.65,
                    transition: 'opacity 0.2s ease',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                    <CardIcon name={card.icon} tone={card.tone} size="sm" />
                    <div style={{ minWidth: 0 }}>
                      <div style={{
                        fontSize: '13.5px',
                        fontWeight: 800,
                        color: 'var(--label)',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {isFa ? card.nameFa : card.nameEn}
                      </div>
                      <div style={{
                        fontSize: '11px',
                        color: 'var(--label-2)',
                        marginTop: 2,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}>
                        {isFa ? card.descFa : card.descEn}
                      </div>
                    </div>
                  </div>

                  <Switch
                    checked={active}
                    onChange={nextChecked => {
                      if (nextChecked && !isAdmin) {
                        const addonMeta = addonById(card.id)
                        if (addonMeta && !canAccessAddon(currentSub.tier, addonMeta)) {
                          setBlockedAddon(addonMeta)
                          return
                        }
                      }
                      if (nextChecked && card.deviceRequirement) {
                        setPendingDeviceCard(card)
                        return
                      }
                      toggleAddon(update, card.id, nextChecked, toast, isFa)
                    }}
                    isFa={isFa}
                    tone={card.tone}
                  />
                </div>
              )
            })}
          </div>
        </div>

        <HealthSyncReport report={syncReport} isFa={isFa} />

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
          <button
            type="button"
            onClick={handleManualSync}
            disabled={syncing || !healthConfig.on}
            style={{
              flex: 1,
              padding: '12px 16px',
              borderRadius: 14,
              backgroundColor: 'var(--primary-action, #0A090A)',
              color: 'var(--on-primary, #FFFFFF)',
              fontWeight: 800,
              fontSize: '13.5px',
              border: 'none',
              cursor: syncing ? 'wait' : (!healthConfig.on ? 'not-allowed' : 'pointer'),
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              opacity: healthConfig.on ? 1 : 0.45,
              transition: 'opacity 0.2s ease, transform 0.1s ease',
            }}
          >
            <Icon name="history" className={syncing ? 'animate-spin' : ''} style={{ fontSize: 16 }} />
            <span>
              {syncing
                ? (isFa ? 'در حال همگام‌سازی...' : 'Syncing...')
                : (isFa ? 'همگام‌سازی اکنون' : 'Sync Now')}
            </span>
          </button>

          <button
            type="button"
            onClick={handleOpenSystemSettings}
            style={{
              padding: '12px 16px',
              borderRadius: 14,
              backgroundColor: 'var(--surface-2)',
              color: 'var(--label)',
              fontWeight: 700,
              fontSize: '13px',
              border: '1px solid var(--border)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              transition: 'background-color 0.15s ease',
            }}
            title={isFa ? `باز کردن برنامه ${providerLabel}` : 'Open System Settings'}
          >
            <Icon name="gear" style={{ fontSize: 15 }} />
            <span>{isFa ? 'تنظیمات سیستم' : 'Manage App'}</span>
          </button>
        </div>

        {/* Timestamp Footer */}
        {lastSyncStr && (
          <div style={{
            textAlign: 'center',
            fontSize: '11.5px',
            color: 'var(--label-2)',
            fontWeight: 500
          }}>
            {isFa
              ? `آخرین همگام‌سازی موفق: ساعت ${toPersianDigits(lastSyncStr)}`
              : `Last successful sync: ${lastSyncStr}`}
          </div>
        )}
      </div>

      {pendingDeviceCard && (
        <dialog
          ref={deviceDialog}
          className="card m-auto w-[calc(100%_-_2rem)] max-w-sm space-y-4 p-5 text-start text-[var(--label)] backdrop:bg-black/60"
          dir={isFa ? 'rtl' : 'ltr'}
          aria-labelledby="health-device-title"
          aria-describedby="health-device-description"
          onClick={event => event.stopPropagation()}
          onCancel={event => {
            event.preventDefault()
            setPendingDeviceCard(null)
          }}
        >
          <h2 id="health-device-title" className="font-bold">
            {isFa ? pendingDeviceCard.nameFa : pendingDeviceCard.nameEn}
          </h2>
          <p id="health-device-description" className="muted text-sm">
            {pendingDeviceCard.deviceRequirement[isFa ? 'fa' : 'en']}
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" className="btn" onClick={() => setPendingDeviceCard(null)}>
              {isFa ? 'انصراف' : 'Cancel'}
            </button>
            <button type="button" className="btn primary" onClick={() => {
              toggleAddon(update, pendingDeviceCard.id, true, toast, isFa)
              setPendingDeviceCard(null)
            }}>
              {isFa ? 'تأیید و افزودن کارت' : 'Confirm and add card'}
            </button>
          </div>
        </dialog>
      )}

      {/* Addon Subscription & Profile Bonus Modal */}
      <AddonSubscriptionModal
        addon={blockedAddon}
        isOpen={Boolean(blockedAddon)}
        onClose={() => setBlockedAddon(null)}
        isFa={isFa}
      />
    </div>
  )
}
