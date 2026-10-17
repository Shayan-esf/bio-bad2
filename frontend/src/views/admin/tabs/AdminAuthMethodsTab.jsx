import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

const DEFAULT_AUTH_CONFIG = {
  passkeys: {
    enabled: true,
    name: 'کلیدهای عبور امن (Passkeys / WebAuthn)',
    descFa: 'ورود بدون رمز با بیومتریک (اثرانگشت و تشخیص چهره یا پین سخت‌افزاری دستگاه)',
    userVerification: 'required',
  },
  password: {
    enabled: true,
    name: 'ورود سنتی با نام کاربری و رمز عبور',
    descFa: 'امکان ورود و ثبت‌نام با رمزعبور متنی و ایمیل',
    minLength: 6,
    requireSpecialChar: false,
    maxAttempts: 5,
  },
  deviceLink: {
    enabled: true,
    name: 'پیوند دستگاه‌ها و ورود با کد QR (Device Linking)',
    descFa: 'ورود سریع در گوشی با اسکن کد QR از مرورگر لاگین‌شده',
    ttlMinutes: 5,
  },
  magicLink: {
    enabled: true,
    name: 'ورود با لینک ایمیلی و توکن یکبار مصرف (Magic Link)',
    descFa: 'ارسال لینک جادویی ورود موقت به ایمیل کاربر',
    ttlMinutes: 15,
  },
  smsOtp: {
    enabled: false,
    name: 'ورود سریع با پیامک (SMS OTP)',
    descFa: 'احراز هویت با ارسال کد پیامکی یکبارمصرف به شماره موبایل کاربر',
    provider: 'kavenegar',
    apiKey: '',
    template: 'biopad_verify',
  },
  googleOAuth: {
    enabled: false,
    name: 'ورود با حساب گوگل (Google Sign-In / OAuth 2.0)',
    descFa: 'ورود با یک کلیک از طریق اکانت جیمیل کاربر',
    clientId: '',
    clientSecret: '',
  },
  guestMode: {
    enabled: true,
    name: 'حالت مهمان و تمرین آفلاین بدون ثبت‌نام',
    descFa: 'اجازه ورود به محیط تمرین و استفاده موقت بدون ایجاد حساب',
    allowSync: false,
  },
  inviteOnly: {
    enabled: false,
    name: 'حالت ثبت‌نام انحصاری با کد دعوت (Invite-Only)',
    descFa: 'کاربران جدید تنها با داشتن کد دعوت معتبر قادر به ثبت‌نام هستند',
  },
}

export default function AdminAuthMethodsTab() {
  const toast = useUI(s => s.toast)
  const [config, setConfig] = useState(DEFAULT_AUTH_CONFIG)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  const loadConfig = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/auth-methods')
      if (res?.config) {
        setConfig({
          ...DEFAULT_AUTH_CONFIG,
          ...res.config,
        })
      }
    } catch (err) {
      toast(err.message || 'خطا در دریافت تنظیمات روش‌های ورود')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadConfig()
  }, [])

  const handleToggle = (key) => {
    setConfig(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        enabled: !prev[key]?.enabled,
      },
    }))
  }

  const handleFieldChange = (key, field, value) => {
    setConfig(prev => ({
      ...prev,
      [key]: {
        ...prev[key],
        [field]: value,
      },
    }))
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      const res = await api('/api/admin/auth-methods', {
        method: 'POST',
        body: JSON.stringify({ config }),
      })
      if (res?.ok) {
        toast('تنظیمات روش‌های ورود و احراز هویت با موفقیت ذخیره شد ✅')
        if (res.config) setConfig(res.config)
      }
    } catch (err) {
      toast(err.message || 'خطا در ذخیره‌سازی تنظیمات')
    } finally {
      setSaving(false)
    }
  }

  const activeCount = Object.values(config).filter(v => v?.enabled).length

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* 1. Header Card */}
      <div className="card" style={{ margin: 0, padding: '18px 20px' }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 14 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 14,
                background: 'linear-gradient(135deg, #0284c7, #10b981)',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 16px rgba(2, 132, 199, 0.3)',
              }}
            >
              <Icon name="lock" size={24} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 17 }}>مدیریت روش‌های ورود و احراز هویت</h2>
                <span
                  style={{
                    padding: '3px 8px',
                    borderRadius: 999,
                    background: 'rgba(2, 132, 199, 0.15)',
                    color: '#0284c7',
                    fontSize: 11,
                    fontWeight: 800,
                  }}
                >
                  {toPersianDigits(activeCount)} روش فعال
                </span>
              </div>
              <div className="adm-lead" style={{ margin: '4px 0 0' }}>
                پیکربندی کلیدهای عبور بیومتریک، ورود سنتی با رمزعبور، لینک جادویی، پیامک، پیوند QR و سیاست کد دعوت.
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="btn primary"
            style={{
              padding: '10px 24px',
              borderRadius: 12,
              fontWeight: 800,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: 'pointer',
            }}
          >
            <Icon name="check" size={15} />
            <span>{saving ? 'درحال ذخیره...' : 'ذخیره تغییرات'}</span>
          </button>
        </div>
      </div>

      {/* 2. Authentication Methods Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {/* Passkeys (WebAuthn) Card */}
        <div
          className="card"
          style={{
            margin: 0,
            padding: 18,
            borderTop: '4px solid #0284c7',
            background: config.passkeys?.enabled ? 'var(--surface)' : 'var(--surface-2)',
            opacity: config.passkeys?.enabled ? 1 : 0.75,
          }}
        >
          <div className="row between" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(2, 132, 199, 0.15)',
                  color: '#0284c7',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="key" size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                  {config.passkeys?.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-3)' }}>پیشنهادی و امن‌ترین روش</div>
              </div>
            </div>

            <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={!!config.passkeys?.enabled}
                onChange={() => handleToggle('passkeys')}
              />
              <span className="slider round" />
            </label>
          </div>

          <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
            {config.passkeys?.descFa}
          </p>

          <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
              الزام تایید هویت بیومتریک (User Verification)
            </label>
            <select
              value={config.passkeys?.userVerification || 'required'}
              onChange={e => handleFieldChange('passkeys', 'userVerification', e.target.value)}
              disabled={!config.passkeys?.enabled}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
            >
              <option value="required">الزامی (اثرانگشت، FaceID یا پین اجباری است)</option>
              <option value="preferred">ترجیحی (در صورت پشتیبانی سخت‌افزار)</option>
            </select>
          </div>
        </div>

        {/* Traditional Password Login Card */}
        <div
          className="card"
          style={{
            margin: 0,
            padding: 18,
            borderTop: '4px solid #10b981',
            background: config.password?.enabled ? 'var(--surface)' : 'var(--surface-2)',
            opacity: config.password?.enabled ? 1 : 0.75,
          }}
        >
          <div className="row between" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(16, 185, 129, 0.15)',
                  color: '#10b981',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="lock" size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                  {config.password?.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-3)' }}>استاندارد رمزعبور و ایمیل</div>
              </div>
            </div>

            <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={!!config.password?.enabled}
                onChange={() => handleToggle('password')}
              />
              <span className="slider round" />
            </label>
          </div>

          <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
            {config.password?.descFa}
          </p>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                حداقل طول رمزعبور
              </label>
              <input
                type="number"
                min="4"
                max="32"
                value={config.password?.minLength || 6}
                onChange={e => handleFieldChange('password', 'minLength', Number(e.target.value))}
                disabled={!config.password?.enabled}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
              />
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                سقف تلاش اشتباه
              </label>
              <input
                type="number"
                min="3"
                max="20"
                value={config.password?.maxAttempts || 5}
                onChange={e => handleFieldChange('password', 'maxAttempts', Number(e.target.value))}
                disabled={!config.password?.enabled}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
              />
            </div>
          </div>
        </div>

        {/* Device Linking & QR Code Card */}
        <div
          className="card"
          style={{
            margin: 0,
            padding: 18,
            borderTop: '4px solid #8b5cf6',
            background: config.deviceLink?.enabled ? 'var(--surface)' : 'var(--surface-2)',
            opacity: config.deviceLink?.enabled ? 1 : 0.75,
          }}
        >
          <div className="row between" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(139, 92, 246, 0.15)',
                  color: '#8b5cf6',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="sparkles" size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                  {config.deviceLink?.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-3)' }}>انتقال آسان حساب به گوشی</div>
              </div>
            </div>

            <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={!!config.deviceLink?.enabled}
                onChange={() => handleToggle('deviceLink')}
              />
              <span className="slider round" />
            </label>
          </div>

          <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
            {config.deviceLink?.descFa}
          </p>

          <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              مدت زمان اعتبار هر کد اتصال (دقیقه)
            </label>
            <select
              value={config.deviceLink?.ttlMinutes || 5}
              onChange={e => handleFieldChange('deviceLink', 'ttlMinutes', Number(e.target.value))}
              disabled={!config.deviceLink?.enabled}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
            >
              <option value="3">۳ دقیقه (بسیار امن)</option>
              <option value="5">۵ دقیقه (پیش‌فرض)</option>
              <option value="15">۱۵ دقیقه</option>
            </select>
          </div>
        </div>

        {/* Magic Link Email Card */}
        <div
          className="card"
          style={{
            margin: 0,
            padding: 18,
            borderTop: '4px solid #f59e0b',
            background: config.magicLink?.enabled ? 'var(--surface)' : 'var(--surface-2)',
            opacity: config.magicLink?.enabled ? 1 : 0.75,
          }}
        >
          <div className="row between" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(245, 158, 11, 0.15)',
                  color: '#f59e0b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="note" size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                  {config.magicLink?.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-3)' }}>ورود امن با یک کلیک از ایمیل</div>
              </div>
            </div>

            <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={!!config.magicLink?.enabled}
                onChange={() => handleToggle('magicLink')}
              />
              <span className="slider round" />
            </label>
          </div>

          <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
            {config.magicLink?.descFa}
          </p>

          <div style={{ borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
            <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
              مدت زمان اعتبار لینک ارسالی (دقیقه)
            </label>
            <select
              value={config.magicLink?.ttlMinutes || 15}
              onChange={e => handleFieldChange('magicLink', 'ttlMinutes', Number(e.target.value))}
              disabled={!config.magicLink?.enabled}
              style={{ width: '100%', padding: '8px 12px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
            >
              <option value="10">۱۰ دقیقه</option>
              <option value="15">۱۵ دقیقه (پیش‌فرض)</option>
              <option value="30">۳۰ دقیقه</option>
            </select>
          </div>
        </div>

        {/* SMS OTP Verification Card */}
        <div
          className="card"
          style={{
            margin: 0,
            padding: 18,
            borderTop: '4px solid #ec4899',
            background: config.smsOtp?.enabled ? 'var(--surface)' : 'var(--surface-2)',
            opacity: config.smsOtp?.enabled ? 1 : 0.75,
          }}
        >
          <div className="row between" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(236, 72, 153, 0.15)',
                  color: '#ec4899',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="bell" size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                  {config.smsOtp?.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-3)' }}>ارسال کد تایید به موبایل</div>
              </div>
            </div>

            <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={!!config.smsOtp?.enabled}
                onChange={() => handleToggle('smsOtp')}
              />
              <span className="slider round" />
            </label>
          </div>

          <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
            {config.smsOtp?.descFa}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, borderTop: '1px solid var(--sep)', paddingTop: 12 }}>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                ارائه‌دهنده پیامک
              </label>
              <select
                value={config.smsOtp?.provider || 'kavenegar'}
                onChange={e => handleFieldChange('smsOtp', 'provider', e.target.value)}
                disabled={!config.smsOtp?.enabled}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12 }}
              >
                <option value="kavenegar">کاوه نگار (Kavenegar OTP)</option>
                <option value="melipayamak">ملی پیامک (Melipayamak)</option>
                <option value="faraz">فراز اس‌ام‌اس (FarazSMS)</option>
              </select>
            </div>
            <div>
              <label style={{ display: 'block', fontSize: 11.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 4 }}>
                کلید API پنل پیامک
              </label>
              <input
                type="password"
                placeholder="کلید API وب‌سرویس پیامک"
                value={config.smsOtp?.apiKey || ''}
                onChange={e => handleFieldChange('smsOtp', 'apiKey', e.target.value)}
                disabled={!config.smsOtp?.enabled}
                style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid var(--sep)', background: 'var(--surface-2)', color: 'var(--label)', fontSize: 12, direction: 'ltr' }}
              />
            </div>
          </div>
        </div>

        {/* Invite-Only Registration Policy Card */}
        <div
          className="card"
          style={{
            margin: 0,
            padding: 18,
            borderTop: '4px solid #6366f1',
            background: config.inviteOnly?.enabled ? 'var(--surface)' : 'var(--surface-2)',
          }}
        >
          <div className="row between" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(99, 102, 241, 0.15)',
                  color: '#6366f1',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="shield" size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                  {config.inviteOnly?.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-3)' }}>کنترل ثبت‌نام اعضای جدید</div>
              </div>
            </div>

            <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={!!config.inviteOnly?.enabled}
                onChange={() => handleToggle('inviteOnly')}
              />
              <span className="slider round" />
            </label>
          </div>

          <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
            {config.inviteOnly?.descFa}
          </p>

          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: config.inviteOnly?.enabled ? 'rgba(99, 102, 241, 0.1)' : 'var(--surface-3)',
              fontSize: 12,
              color: 'var(--label)',
              border: '1px solid var(--sep)',
            }}
          >
            {config.inviteOnly?.enabled
              ? '🔒 ثبت‌نام آزاد غیرفعال است؛ فقط کاربرانی که کد دعوت معتبر داشته باشند می‌توانند حساب بسازند.'
              : '🌍 ثبت‌نام عمومی فعال است؛ هر فردی می‌تواند بدون نیاز به کد دعوت در بیوپاد ثبت‌نام کند.'}
          </div>
        </div>

        {/* Guest Mode Card */}
        <div
          className="card"
          style={{
            margin: 0,
            padding: 18,
            borderTop: '4px solid #64748b',
            background: config.guestMode?.enabled ? 'var(--surface)' : 'var(--surface-2)',
          }}
        >
          <div className="row between" style={{ marginBottom: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                style={{
                  width: 36,
                  height: 36,
                  borderRadius: 10,
                  background: 'rgba(100, 116, 139, 0.15)',
                  color: '#64748b',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name="users" size={18} />
              </div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: 'var(--label)' }}>
                  {config.guestMode?.name}
                </div>
                <div style={{ fontSize: 11, color: 'var(--label-3)' }}>تمرین فوری بدون نیاز به لاگین</div>
              </div>
            </div>

            <label className="switch" style={{ margin: 0, cursor: 'pointer' }}>
              <input
                type="checkbox"
                checked={!!config.guestMode?.enabled}
                onChange={() => handleToggle('guestMode')}
              />
              <span className="slider round" />
            </label>
          </div>

          <p style={{ fontSize: 12, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 14px' }}>
            {config.guestMode?.descFa}
          </p>

          <div
            style={{
              padding: '10px 12px',
              borderRadius: 10,
              background: 'var(--surface-3)',
              fontSize: 12,
              color: 'var(--label)',
              border: '1px solid var(--sep)',
            }}
          >
            {config.guestMode?.enabled
              ? '✅ ورزشکاران می‌توانند قبل از ساخت حساب، برنامه تمرینی خود را تست و تمرین را شروع کنند.'
              : '⛔ ورود مهمان غیرفعال است؛ ثبت‌نام برای هرگونه استفاده الزامی می‌باشد.'}
          </div>
        </div>
      </div>
    </div>
  )
}
