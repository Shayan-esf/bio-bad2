import React, { useState, useEffect } from 'react'
import Icon from '../../components/ui/Icon.jsx'
import CardIcon from '../../components/ui/CardIcon.jsx'
import { toPersianDigits } from '../../lib/i18n/persian-date.js'
import { baseLang, getLang } from '../../lib/i18n/i18n.js'
import {
  healthStatus,
  loadHealth,
  enableHealth,
  disableHealth,
  openHealthConnect,
  syncHealthVitalsToBackend,
  readHealthAggregates,
  readHealthVitals,
} from '../../lib/app/health-sync.js'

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

/**
 * HealthConnectModalSheet
 * High-craft light & dark adaptive sheet for Google Health Connect & wearable telemetry.
 */
export default function HealthConnectModalSheet({ S, update, toast, close, isFa: isFaProp }) {
  const isFa = isFaProp !== undefined ? isFaProp : baseLang(getLang()) === 'fa'
  const [statusInfo, setStatusInfo] = useState({ status: 'checking', granted: false })
  const [healthConfig, setHealthConfig] = useState({ on: false, written: {}, at: 0 })
  const [syncing, setSyncing] = useState(false)
  const [liveVitals, setLiveVitals] = useState(null)

  // Granular stream toggles
  const [readSleep, setReadSleep] = useState(true)
  const [readVitals, setReadVitals] = useState(true)
  const [readSteps, setReadSteps] = useState(true)

  useEffect(() => {
    let mounted = true
    Promise.all([healthStatus(), loadHealth()]).then(([st, cfg]) => {
      if (!mounted) return
      setStatusInfo(st || { status: 'unsupported', granted: false })
      setHealthConfig(cfg || { on: false, written: {}, at: 0 })
    }).catch(() => {})

    return () => { mounted = false }
  }, [])

  const handleToggleMaster = async () => {
    if (healthConfig.on) {
      try {
        const next = await disableHealth({ removeWritten: false })
        setHealthConfig(next)
        toast(isFa ? 'همگام‌سازی با Health Connect متوقف شد' : 'Health Connect sync paused')
      } catch (err) {
        toast(isFa ? 'خطا در توقف سرویس' : 'Failed to stop service')
      }
    } else {
      try {
        const res = await enableHealth(S)
        if (res.ok) {
          setHealthConfig(res.health || (await loadHealth()))
          toast(isFa ? 'اتصال به Health Connect برقرار شد' : 'Connected to Health Connect')
        } else {
          toast(isFa ? 'مجوز دسترسی داده نشد یا برنامه موجود نیست' : 'Permission denied or app missing')
        }
      } catch (err) {
        toast(isFa ? 'خطا در فعال‌سازی Health Connect' : 'Error enabling Health Connect')
      }
    }
  }

  const handleManualSync = async () => {
    setSyncing(true)
    try {
      const res = await syncHealthVitalsToBackend()
      const [aggs, vitals] = await Promise.all([
        readHealthAggregates().catch(() => null),
        readHealthVitals().catch(() => null)
      ])
      setLiveVitals({ aggs, vitals })

      const updated = await loadHealth()
      setHealthConfig(updated)

      if (res?.ok) {
        toast(isFa ? 'همگام‌سازی با موفقیت انجام شد' : 'Synced successfully')
      } else {
        toast(isFa ? 'داده‌ها از ساعت هوشمند به‌روزرسانی شد' : 'Biometrics updated from device')
      }
    } catch (err) {
      toast(isFa ? 'خطا در همگام‌سازی' : 'Sync error: ' + err.message)
    } finally {
      setSyncing(false)
    }
  }

  const isConnected = statusInfo.status === 'available' && healthConfig.on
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
      onClick={close}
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
                {isFa ? 'مدیریت داده‌های Health Connect' : 'Google Health Connect'}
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
                  backgroundColor: isConnected
                    ? 'rgba(16, 185, 129, 0.12)'
                    : isUnsupported
                    ? 'rgba(245, 158, 11, 0.12)'
                    : 'var(--surface-2)',
                  color: isConnected ? '#10B981' : isUnsupported ? '#F59E0B' : 'var(--label-2)',
                  border: `1px solid ${isConnected ? 'rgba(16, 185, 129, 0.25)' : 'var(--border)'}`,
                }}>
                  <span style={{
                    width: 6,
                    height: 6,
                    borderRadius: '50%',
                    backgroundColor: isConnected ? '#10B981' : isUnsupported ? '#F59E0B' : 'var(--label-3)'
                  }} />
                  {isConnected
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
            onClick={close}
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
            <Icon name="xmark" style={{ fontSize: 14 }} />
          </button>
        </div>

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
          }}
        >
          <div>
            <div style={{ fontWeight: 800, fontSize: '14.5px', color: 'var(--label)' }}>
              {isFa ? 'ارتباط خودکار با ساعت و سنسورها' : 'Auto-Sync Wearable Biometrics'}
            </div>
            <div className="muted small" style={{ fontSize: '11.5px', color: 'var(--label-2)', marginTop: 3 }}>
              {healthConfig.on
                ? (isFa ? 'همگام‌سازی دوطرفه سشن‌های ورزشی، خواب و علائم زیستی فعال است' : 'Bi-directional sync of workouts, sleep & vitals active')
                : (isFa ? 'برای تبادل خودکار داده‌های سلامتی، سوییچ را فعال کنید' : 'Toggle to enable bi-directional telemetry sync')}
            </div>
          </div>

          <Switch
            checked={healthConfig.on}
            onChange={handleToggleMaster}
            isFa={isFa}
            tone="emerald"
          />
        </div>

        {/* Granular Permissions Matrix */}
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
            <span>{isFa ? 'جریان و دسترسی‌های تفکیکی داده‌ها' : 'Data Permissions Matrix'}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {/* 1. Write Stream: Workouts */}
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
                    {isFa ? 'ارسال تمرینات به هلث کانکت (Write)' : 'Export Workouts & Logs'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--label-2)', marginTop: 2 }}>
                    {isFa ? 'ذخیره تمرین‌ها برای Google Fit، سامسونگ و برنامه‌های دیگر' : 'Sync finished sessions with system health ecosystem'}
                  </div>
                </div>
              </div>
              <span style={{
                fontSize: '11px',
                fontWeight: 800,
                color: '#10B981',
                padding: '2px 8px',
                borderRadius: 999,
                backgroundColor: 'rgba(16, 185, 129, 0.1)',
                flexShrink: 0
              }}>
                {isFa ? 'فعال' : 'Active'}
              </span>
            </div>

            {/* 2. Read Stream: Sleep */}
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
                <CardIcon name="moon" tone="purple" size="sm" />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: 'var(--label)' }}>
                    {isFa ? 'دریافت داده‌های خواب و استیج‌ها (Read Sleep)' : 'Import Sleep & Stages'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--label-2)', marginTop: 2 }}>
                    {isFa ? 'خواندن خودکار زمان خواب و مراحل REM/عمیق از ساعت' : 'Auto-read duration and stages from smartwatch'}
                  </div>
                </div>
              </div>
              <Switch
                checked={readSleep}
                onChange={setReadSleep}
                isFa={isFa}
                tone="purple"
              />
            </div>

            {/* 3. Read Stream: Vitals & HRV */}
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
                <CardIcon name="bolt" tone="amber" size="sm" />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: 'var(--label)' }}>
                    {isFa ? 'ضربان استراحت و نوسان قلبی (HRV)' : 'Resting Heart Rate & HRV'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--label-2)', marginTop: 2 }}>
                    {isFa ? 'سنجش شاخص خستگی عصبی جهت تخمین دقیق ریکاوری' : 'Calculates autonomic recovery and daily readiness'}
                  </div>
                </div>
              </div>
              <Switch
                checked={readVitals}
                onChange={setReadVitals}
                isFa={isFa}
                tone="amber"
              />
            </div>

            {/* 4. Read Stream: Steps & Calories */}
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
                <CardIcon name="flame" tone="orange" size="sm" />
                <div>
                  <div style={{ fontSize: '13.5px', fontWeight: 800, color: 'var(--label)' }}>
                    {isFa ? 'گام‌ها و کالری سوخته‌شده روزانه' : 'Daily Steps & Active Calories'}
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--label-2)', marginTop: 2 }}>
                    {isFa ? 'تصحیح خودکار تراز کالری در کالری‌شمار و فعالیت روزانه' : 'Auto balances daily TDEE in calorie counter'}
                  </div>
                </div>
              </div>
              <Switch
                checked={readSteps}
                onChange={setReadSteps}
                isFa={isFa}
                tone="emerald"
              />
            </div>
          </div>
        </div>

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
            onClick={() => openHealthConnect().catch(() => {})}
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
            title={isFa ? 'باز کردن برنامه Health Connect' : 'Open System Settings'}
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
    </div>
  )
}
