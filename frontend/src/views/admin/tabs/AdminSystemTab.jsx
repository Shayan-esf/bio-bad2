import React, { useEffect, useState } from 'react'
import { api } from '../../../lib/api/api.js'
import { useUI } from '../../../store/ui/useUI.js'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'

const formatUptimeFa = s => {
  if (!s || s < 60) return `${toPersianDigits(Math.floor(s || 0))} ثانیه`
  if (s < 3600) return `${toPersianDigits(Math.floor(s / 60))} دقیقه`
  if (s < 86400) return `${toPersianDigits(Math.floor(s / 3600))} ساعت`
  return `${toPersianDigits(Math.floor(s / 86400))} روز`
}

export default function AdminSystemTab() {
  const toast = useUI(s => s.toast)
  const [health, setHealth] = useState(null)
  const [config, setConfig] = useState(null)
  const [settings, setSettings] = useState({
    inviteOnly: false,
    aiGuestAccess: true,
    maintenanceMode: false,
    maxMediaMb: 10,
  })
  const [loading, setLoading] = useState(true)
  const [savingSettings, setSavingSettings] = useState(false)

  const loadDiagnostics = async () => {
    setLoading(true)
    try {
      const [hRes, cRes, sRes] = await Promise.allSettled([
        api('/api/health'),
        api('/api/config'),
        api('/api/admin/settings'),
      ])
      if (hRes.status === 'fulfilled') setHealth(hRes.value)
      if (cRes.status === 'fulfilled') setConfig(cRes.value)
      if (sRes.status === 'fulfilled' && sRes.value?.settings) {
        setSettings(sRes.value.settings)
      }
    } catch (e) {
      toast(e.message || 'خطا در دریافت وضعیت سرور')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDiagnostics()
  }, [])

  const handleSaveSettings = async () => {
    try {
      setSavingSettings(true)
      await api('/api/admin/settings', {
        method: 'POST',
        body: JSON.stringify({ settings }),
      })
      toast('تنظیمات و فیچرفلگ‌های سراسری با موفقیت ذخیره شد ✅')
      await loadDiagnostics()
    } catch (err) {
      toast(err.message || 'خطا در ذخیره تنظیمات')
    } finally {
      setSavingSettings(false)
    }
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Server Health Header */}
      <div className="card" style={{ margin: 0, padding: 20 }}>
        <div className="row between" style={{ flexWrap: 'wrap', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 14,
                background: health?.ok ? 'color-mix(in srgb, var(--green) 16%, transparent)' : 'color-mix(in srgb, var(--yellow) 16%, transparent)',
                color: health?.ok ? 'var(--green)' : 'var(--yellow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="cloud" size={22} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: 17 }}>سلامت و پیکربندی سرور (System Diagnostics)</h2>
                <span className={`adm-pill ${health?.ok ? 'ok' : 'warn'}`}>
                  {health?.ok ? 'سرویس‌دهی فعال و پایدار' : 'درحال بررسی وضعیت'}
                </span>
              </div>
              <div className="adm-lead" style={{ margin: '4px 0 0' }}>
                بررسی بلادرنگ اتصال پایگاه‌داده، مجوز نوشتن دیسک، وضعیت ناتیفیکیشن‌های وب‌پوش و متغیرهای سرور.
              </div>
            </div>
          </div>

          <button
            type="button"
            className="btn"
            onClick={loadDiagnostics}
            disabled={loading}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 12.5 }}
          >
            <Icon name="reset" size={14} style={{ transform: loading ? 'rotate(180deg)' : 'none', transition: 'all 0.3s' }} />
            <span>تست مجدد اتصال</span>
          </button>
        </div>
      </div>

      {/* Diagnostics Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: 16 }}>
        {/* Card 1: Storage & Database */}
        <div className="card" style={{ margin: 0, padding: 20 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="database" size={17} style={{ color: 'var(--acc)' }} />
            <span>پایگاه‌داده و فضای ذخیره‌سازی داده‌ها</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="adm-kv">
              <span className="k">وضعیت نوشتن داده‌ها (Disk Writable)</span>
              <span className="v">
                <span className={`adm-pill ${health?.writable !== false ? 'ok' : 'bad'}`}>
                  {health?.writable !== false ? 'دسترسی خواندن/نوشتن برقرار' : 'قفل شده / فقط خواندنی'}
                </span>
              </span>
            </div>

            <div className="adm-kv">
              <span className="k">پاسخ‌دهی اندپوینت سلامت (/api/health)</span>
              <span className="v">
                <span className={`adm-pill ${health?.ok ? 'ok' : 'bad'}`}>
                  {health?.ok ? 'کد وضعیت ۲۰۰ OK' : 'خطا یا عدم پاسخ'}
                </span>
              </span>
            </div>

            <div className="adm-kv">
              <span className="k">مدت زمان فعالیت پیوسته سرور (Server Uptime)</span>
              <span className="v" style={{ fontWeight: 700, fontSize: 13 }}>
                {health?.uptime ? formatUptimeFa(health.uptime) : 'درحال محاسبه...'}
              </span>
            </div>

            <div className="adm-kv">
              <span className="k">سقف مجاز حجم آپلود رسانه</span>
              <span className="v" style={{ fontWeight: 700, fontSize: 13 }}>
                {settings?.maxMediaMb ? `${toPersianDigits(settings.maxMediaMb)} مگابایت` : '۱۰ مگابایت استاندارد'}
              </span>
            </div>
          </div>
        </div>

        {/* Card 2: Security & Authentication Services */}
        <div className="card" style={{ margin: 0, padding: 20 }}>
          <h3 style={{ margin: '0 0 12px', fontSize: 15, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Icon name="shield" size={17} style={{ color: '#8b5cf6' }} />
            <span>سرویس‌های احراز هویت و دسترسی</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <div className="adm-kv">
              <span className="k">ورود با نام‌کاربری و رمزعبور</span>
              <span className="v">
                <span className={`adm-pill ${config?.password_login !== false ? 'ok' : 'warn'}`}>
                  {config?.password_login !== false ? 'فعال (Password Enabled)' : 'غیرفعال'}
                </span>
              </span>
            </div>

            <div className="adm-kv">
              <span className="k">سرویس ناتیفیکیشن پوش (VAPID)</span>
              <span className="v">
                <span className={`adm-pill ${config?.vapid_public_key ? 'ok' : 'warn'}`}>
                  {config?.vapid_public_key ? 'کلیدهای VAPID متصل' : 'پیکربندی نشده'}
                </span>
              </span>
            </div>

            <div className="adm-kv">
              <span className="k">سیاست ثبت‌نام سرور</span>
              <span className="v">
                <span className={`adm-pill ${settings?.inviteOnly ? 'warn' : 'ok'}`}>
                  {settings?.inviteOnly ? 'کد دعوت الزامی' : 'ثبت‌نام عمومی'}
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Platform Feature Flags and Live Controls */}
      <div className="card" style={{ margin: 0, padding: 22 }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexWrap: 'wrap', gap: 10 }}>
          <div>
            <h3 style={{ margin: 0, fontSize: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="wrench" size={18} style={{ color: 'var(--acc)' }} />
              <span>تنظیمات و فیچرفلگ‌های سراسری پلتفرم (Platform Feature Flags)</span>
            </h3>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              تغییرات این بخش بدون نیاز به ریستارت کردن سرور به‌صورت بلادرنگ در کل سیستم و اپلیکیشن اعمال می‌شود.
            </div>
          </div>

          <button
            onClick={handleSaveSettings}
            disabled={savingSettings}
            className="btn primary"
            style={{
              padding: '10px 20px',
              borderRadius: 10,
              fontWeight: 700,
              fontSize: 13,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              cursor: savingSettings ? 'wait' : 'pointer',
            }}
          >
            <Icon name="checkCircle2" size={15} />
            <span>{savingSettings ? 'درحال ذخیره...' : 'ذخیره تنظیمات روی سرور'}</span>
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          {/* Toggle 1: Invite Only */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--label)' }}>
                ثبت‌نام فقط با کد دعوت (Invite Only)
              </div>
              <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 2 }}>
                در صورت فعال بودن، کاربران جدید بدون داشتن کد دعوت مجاز به ایجاد حساب نخواهند بود.
              </div>
            </div>
            <input
              type="checkbox"
              checked={!!settings.inviteOnly}
              onChange={e => setSettings(s => ({ ...s, inviteOnly: e.target.checked }))}
              style={{ width: 20, height: 20, cursor: 'pointer' }}
            />
          </div>

          {/* Toggle 2: AI Guest Access */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--label)' }}>
                دسترسی دستیار هوش مصنوعی برای کاربران مهمان و رایگان
              </div>
              <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 2 }}>
                اجازه استفاده از هوش مصنوعی برای تحلیل جلسات تمرین به کاربران بدون اشتراک پولی.
              </div>
            </div>
            <input
              type="checkbox"
              checked={!!settings.aiGuestAccess}
              onChange={e => setSettings(s => ({ ...s, aiGuestAccess: e.target.checked }))}
              style={{ width: 20, height: 20, cursor: 'pointer' }}
            />
          </div>

          {/* Toggle 3: Maintenance Mode */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              borderRadius: 12,
              background: settings.maintenanceMode ? 'color-mix(in srgb, var(--red) 10%, transparent)' : 'var(--surface-2)',
              border: `1px solid ${settings.maintenanceMode ? 'color-mix(in srgb, var(--red) 30%, transparent)' : 'var(--sep)'}`,
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: settings.maintenanceMode ? 'var(--red)' : 'var(--label)' }}>
                حالت تعمیرات و نگهداری اضطراری (Maintenance Mode)
              </div>
              <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 2 }}>
                در زمان بروزرسانی سرور، پیام وضعیت به کاربران نمایش داده شده و عملیات نوشتن متوقف می‌شود.
              </div>
            </div>
            <input
              type="checkbox"
              checked={!!settings.maintenanceMode}
              onChange={e => setSettings(s => ({ ...s, maintenanceMode: e.target.checked }))}
              style={{ width: 20, height: 20, cursor: 'pointer' }}
            />
          </div>

          {/* Input: Max Media Size */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '14px 16px',
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
            }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: 13.5, color: 'var(--label)' }}>
                حداکثر حجم مجاز آپلود رسانه (مگابایت)
              </div>
              <div style={{ fontSize: 12, color: 'var(--label-2)', marginTop: 2 }}>
                سقف سایز فایل‌های تصویر و ویدیو تمرینات ارسالی توسط ورزشکاران.
              </div>
            </div>
            <input
              type="number"
              min="1"
              max="50"
              value={settings.maxMediaMb || 10}
              onChange={e => setSettings(s => ({ ...s, maxMediaMb: Number(e.target.value) || 10 }))}
              style={{
                width: 80,
                padding: '6px 10px',
                borderRadius: 8,
                border: '1px solid var(--sep)',
                background: 'var(--surface)',
                color: 'var(--label)',
                textAlign: 'center',
                fontWeight: 700,
              }}
            />
          </div>
        </div>
      </div>
    </div>
  )
}
