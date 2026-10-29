import React, { useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { toPersianDigits } from '@shared/lib/i18n/format.js'
import { formatPersianDateLong } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import BioPodLogo from '@shared/ui/BioPodLogo.jsx'

export default function AccountBannedScreen() {
  const banInfo = useStore(s => s.banInfo)
  const clearBanInfo = useStore(s => s.clearBanInfo)
  const setUser = useStore(s => s.setUser)
  const user = useStore(s => s.user)
  const toast = useUI(s => s.toast)
  const [checking, setChecking] = useState(false)

  const handleCheckStatus = async () => {
    try {
      setChecking(true)
      const res = await api('/api/me')
      if (res?.user && !res.user.disabled) {
        clearBanInfo()
        setUser(res.user)
        toast('قفل حساب شما برداشته شد. خوش آمدید! ✅')
      } else {
        toast('حساب شما کماکان مسدود است. لطفاً با پشتیبانی در ارتباط باشید.')
      }
    } catch (e) {
      if (e?.status === 403 && (e?.data?.code === 'account_disabled' || e?.data?.banned)) {
        toast(e.data.reason ? `کماکان مسدود: ${e.data.reason}` : 'حساب شما کماکان مسدود است.')
      } else {
        toast(e.message || 'خطا در ارتباط با سرور')
      }
    } finally {
      setChecking(false)
    }
  }

  const handleLogout = async () => {
    try {
      await api('/api/logout', { method: 'POST', body: '{}' })
    } catch {}
    clearBanInfo()
    setUser(null)
    localStorage.removeItem('gym_user')
    localStorage.removeItem('gym_owner')
    sessionStorage.removeItem('gym_ban_info')
    toast('از حساب کاربری خارج شدید.')
    window.location.reload()
  }

  const banDateFormatted = (() => {
    if (!banInfo?.banDate) return null
    try {
      const d = new Date(banInfo.banDate)
      return formatPersianDateLong(d)
    } catch {
      return null
    }
  })()

  const userName = banInfo?.userName || user?.name || 'کاربر گرامی'

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        background: 'radial-gradient(ellipse at top, color-mix(in srgb, #dc2626 18%, var(--bg)) 0%, var(--bg) 75%)',
        color: 'var(--label)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 20px',
        textAlign: 'center',
        direction: 'rtl',
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: 440,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 18,
          margin: 'auto',
        }}
      >
        {/* Brand Logo & Glowing Lock Icon */}
        <div style={{ position: 'relative', marginBottom: 4 }}>
          <div
            style={{
              position: 'absolute',
              inset: -12,
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(239,68,68,0.35) 0%, transparent 70%)',
              filter: 'blur(8px)',
              pointerEvents: 'none',
            }}
          />
          <div
            style={{
              width: 76,
              height: 76,
              borderRadius: 24,
              background: 'linear-gradient(135deg, #ef4444 0%, #b91c1c 100%)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 12px 28px -6px rgba(239, 68, 68, 0.45), inset 0 1px 1px rgba(255,255,255,0.4)',
              position: 'relative',
            }}
          >
            <Icon name="lock" size={38} />
          </div>
        </div>

        {/* Header Texts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <h2
            style={{
              fontSize: 22,
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: 'var(--label)',
              margin: 0,
            }}
          >
            دسترسی شما به اپلیکیشن مسدود شده است
          </h2>
          <p
            style={{
              fontSize: 13,
              color: 'var(--label-2)',
              margin: 0,
              lineHeight: 1.6,
            }}
          >
            حساب کاربری «{userName}» توسط مدیر سیستم قفل شده و امکان ورود یا مشاهده بخش‌های برنامه وجود ندارد.
          </p>
        </div>

        {/* Custom Reason Box Written By Admin */}
        <div
          style={{
            width: '100%',
            borderRadius: 18,
            padding: '16px 18px',
            background: 'color-mix(in srgb, #ef4444 8%, var(--surface-2))',
            border: '1.5px solid color-mix(in srgb, #ef4444 35%, var(--sep))',
            textAlign: 'right',
            boxShadow: '0 8px 24px -8px rgba(0,0,0,0.12)',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              fontSize: 12.5,
              fontWeight: 800,
              color: '#ef4444',
            }}
          >
            <Icon name="info" size={17} />
            <span>پیام و دلیل مدیریت سیستم:</span>
          </div>

          <div
            style={{
              fontSize: 13.5,
              fontWeight: 600,
              lineHeight: 1.75,
              color: 'var(--label)',
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              background: 'var(--surface)',
              padding: '12px 14px',
              borderRadius: 12,
              border: '1px solid var(--sep)',
            }}
          >
            {banInfo?.reason?.trim()
              ? banInfo.reason
              : 'دسترسی شما به اپلیکیشن به صلاحدید مدیریت موقتاً مسدود گردیده است. جهت بررسی یا رفع مسدودی با پشتیبانی تماس حاصل فرمایید.'}
          </div>

          {/* Metadata: Date and Admin */}
          {(banDateFormatted || banInfo?.bannedBy) && (
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: 8,
                fontSize: 11,
                color: 'var(--label-3)',
                paddingTop: 4,
                borderTop: '1px dashed color-mix(in srgb, #ef4444 20%, var(--sep))',
              }}
            >
              {banDateFormatted && (
                <span>تاریخ مسدودی: {banDateFormatted}</span>
              )}
              {banInfo?.bannedBy && (
                <span>توسط: {banInfo.bannedBy}</span>
              )}
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
          <button
            type="button"
            className="btn primary"
            disabled={checking}
            onClick={handleCheckStatus}
            style={{
              width: '100%',
              padding: '13px 18px',
              fontSize: 13.5,
              fontWeight: 800,
              borderRadius: 14,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              cursor: checking ? 'wait' : 'pointer',
            }}
          >
            <Icon name="refresh" size={16} />
            <span>{checking ? 'درحال بررسی وضعیت...' : 'بررسی مجدد وضعیت دسترسی'}</span>
          </button>

          <button
            type="button"
            className="btn"
            onClick={handleLogout}
            style={{
              width: '100%',
              padding: '11px 18px',
              fontSize: 13,
              fontWeight: 700,
              borderRadius: 14,
              color: 'var(--red)',
              borderColor: 'color-mix(in srgb, var(--red) 35%, var(--sep))',
              background: 'transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              cursor: 'pointer',
            }}
          >
            <Icon name="logout" size={15} />
            <span>خروج از این حساب کاربری</span>
          </button>
        </div>

        {/* Brand note */}
        <div style={{ marginTop: 10, opacity: 0.65, display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: 'var(--label-3)' }}>
          <BioPodLogo size={18} interactive={false} />
          <span>سامانه هوشمند سلامت و تمرین بیو پاد</span>
        </div>
      </div>
    </div>
  )
}
