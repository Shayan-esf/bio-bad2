import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'

export default function AdminBackupTab() {
  const toast = useUI(s => s.toast)
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [sweeping, setSweeping] = useState(false)

  const loadStorageStats = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/system/storage')
      if (res) setStats(res)
    } catch (err) {
      toast(err.message || 'خطا در دریافت وضعیت دیسک')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadStorageStats()
  }, [])

  const handleExportBackup = async () => {
    try {
      setExporting(true)
      // Trigger authenticated browser file download
      const response = await fetch('/api/admin/backup/export', {
        headers: {
          'X-Requested-With': 'XMLHttpRequest',
        },
      })
      if (!response.ok) throw new Error('دانلود بکاپ با خطا مواجه شد.')
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `biopod-backup-${new Date().toISOString().slice(0, 10)}.json`
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
      toast('فایل پشتیبان کامل سیستم با موفقیت دانلود شد ✅')
    } catch (err) {
      toast(err.message || 'خطا در خروجی گرفتن از پایگاه‌داده')
    } finally {
      setExporting(false)
    }
  }

  const handleSweepMedia = async () => {
    if (!confirm('آیا از اجرای فرآیند پاکسازی فایل‌های بدون استفاده و بهینه‌سازی دیسک اطمینان دارید؟')) return
    try {
      setSweeping(true)
      const res = await api('/api/admin/system/sweep', { method: 'POST' })
      toast(`پاکسازی با موفقیت انجام شد (${toPersianDigits(res?.swept || 0)} فایل یتیم پاک شد).`)
      await loadStorageStats()
    } catch (err) {
      toast(err.message || 'خطا در پاکسازی فایل‌ها')
    } finally {
      setSweeping(false)
    }
  }

  const formatBytes = (bytes) => {
    if (!bytes || bytes === 0) return '۰ بایت'
    const k = 1024
    const sizes = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    const val = (bytes / Math.pow(k, i)).toFixed(1)
    return `${toPersianDigits(val)} ${sizes[i]}`
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      {/* Intro Header */}
      <div className="card" style={{ margin: 0, padding: 20 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              background: 'linear-gradient(135deg, #10b981, #0284c7)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 14px color-mix(in srgb, #10b981 30%, transparent)',
            }}
          >
            <Icon name="database" size={22} />
          </div>
          <div>
            <h2 style={{ margin: 0, fontSize: 17 }}>پشتیبان‌گیری کامل، سلامت دیتابیس و مدیریت دیسک</h2>
            <div className="adm-lead" style={{ margin: '4px 0 0' }}>
              خروجی گرفتن ساختاریافته از تمام داده‌های کاربران، مربیان، تمرینات و تصاویر به همراه فرآیند پاکسازی فایل‌های دورریختنی.
            </div>
          </div>
        </div>
      </div>

      {/* Storage and Health Metric Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: 14,
        }}
      >
        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--label-3)' }}>حجم پایگاه‌داده اصلی (db.json)</span>
            <Icon name="database" size={16} style={{ color: 'var(--acc)' }} />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 8 }}>
            {loading ? '...' : formatBytes(stats?.dbSizeBytes)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>حاوی رکوردهای کاربران، مربیان و اشتراک‌ها</div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--label-3)' }}>پرونده‌های تمرینی ورزشکاران</span>
            <Icon name="folder" size={16} style={{ color: '#8b5cf6' }} />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 8 }}>
            {loading ? '...' : `${toPersianDigits(stats?.userStatesCount || 0)} پرونده`}
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>فایل‌های تفکیک‌شده state-uid.json</div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--sep)', borderRadius: 14, padding: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 12, color: 'var(--label-3)' }}>فضای رسانه‌ها و تصاویر (uploads)</span>
            <Icon name="image" size={16} style={{ color: '#f59e0b' }} />
          </div>
          <div style={{ fontSize: 22, fontWeight: 800, color: 'var(--label)', marginTop: 8 }}>
            {loading ? '...' : formatBytes(stats?.uploadsSizeBytes)}
          </div>
          <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 4 }}>
            شامل {toPersianDigits(stats?.uploadsCount || 0)} تصویر پروفایل و ویدیو تمرین
          </div>
        </div>
      </div>

      {/* Main Operations Grid */}
      <div className="adm-desktop-grid">
        {/* Export Backup Card */}
        <div className="adm-col-main">
          <div className="card" style={{ margin: 0, padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <Icon name="download" size={20} style={{ color: 'var(--acc)' }} />
              <h3 style={{ margin: 0, fontSize: 16 }}>خروجی پشتیبان استاندارد (Full System JSON Backup)</h3>
            </div>
            <p style={{ fontSize: 13, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 16px' }}>
              این فرآیند یک بسته فشرده و امن شامل پایگاه‌داده اصلی (`db.json`)، رکوردهای کامل جلسات تمرینی تمام کاربران (`state-*.json`)،
              پیکربندی مربیان، باشگاه‌ها، اشتراک‌ها و کدهای تخفیف را با برچسب زمان معتبر استخراج می‌کند. می‌توانید این بسته را برای بازیابی سرور،
              انتقال ماشین، یا نگهداری سرد ذخیره نمایید.
            </p>

            <button
              onClick={handleExportBackup}
              disabled={exporting}
              className="btn primary"
              style={{
                padding: '12px 24px',
                borderRadius: 12,
                fontWeight: 700,
                fontSize: 13.5,
                display: 'inline-flex',
                alignItems: 'center',
                gap: 8,
                cursor: exporting ? 'wait' : 'pointer',
              }}
            >
              <Icon name="download" size={16} />
              <span>{exporting ? 'درحال آماده‌سازی بسته بکاپ...' : 'دانلود فایل پشتیبان کامل سیستم (JSON)'}</span>
            </button>
          </div>
        </div>

        {/* Maintenance and Disk Cleanup Card */}
        <div className="adm-col-side">
          <div className="card" style={{ margin: 0, padding: 22 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <Icon name="wrench" size={20} style={{ color: '#eab308' }} />
              <h3 style={{ margin: 0, fontSize: 15 }}>پاکسازی مدیا و بهینه‌سازی دیسک</h3>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--label-2)', lineHeight: 1.6, margin: '0 0 16px' }}>
              تصاویر موقت، فایل‌های آپلودشده بدون ارجاع در تمرینات، و رکوردهای منسوخ‌شده را شناسایی کرده و حافظه آزاد دیسک سرور را بازیابی می‌کند.
            </p>

            <button
              onClick={handleSweepMedia}
              disabled={sweeping}
              className="btn"
              style={{
                width: '100%',
                padding: '12px 18px',
                borderRadius: 12,
                fontWeight: 700,
                fontSize: 13,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 8,
                background: 'var(--surface-2)',
                border: '1px solid var(--sep)',
                color: 'var(--label)',
                cursor: sweeping ? 'wait' : 'pointer',
              }}
            >
              <Icon name="refresh" size={15} />
              <span>{sweeping ? 'درحال اجرای Garbage Collection...' : 'اجرای پاکسازی دیسک و مدیاهای یتیم'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
