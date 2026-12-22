import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'

const MAX_FILE_BYTES = 300 * 1024 * 1024

export default function UserDataBackupSection({ user }) {
  const [file, setFile] = useState(null)
  const [sourceUsers, setSourceUsers] = useState([])
  const [sourceUserId, setSourceUserId] = useState('')
  const [preview, setPreview] = useState(null)
  const [phase, setPhase] = useState('')
  const [message, setMessage] = useState(null)

  const exportData = async () => {
    try {
      setPhase('export')
      const backup = await api(`/api/admin/user/backup/export?id=${encodeURIComponent(user.id)}`, { timeout: 300_000 })
      const blob = new Blob([JSON.stringify(backup)], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `biopad-user-${String(user.name || 'user').replace(/[^a-zA-Z0-9_-]+/g, '-')}-${user.id}.json`
      document.body.appendChild(link)
      link.click()
      link.remove()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
      setMessage({ text: 'پشتیبان اطلاعات این کاربر دریافت شد.' })
    } catch (error) {
      setMessage({ error: true, text: error.message || 'خروجی اطلاعات کاربر انجام نشد.' })
    } finally { setPhase('') }
  }

  const executeImport = async mode => {
    setPhase(mode)
    setMessage(null)
    try {
      const body = JSON.parse((await file.text()).replace(/^\uFEFF/, ''))
      const query = new URLSearchParams({ id: user.id, mode })
      if (sourceUserId) query.set('sourceUserId', sourceUserId)
      const result = await api(`/api/admin/user/backup/import?${query}`, {
        method: 'POST', body: JSON.stringify(body), timeout: 300_000,
      })
      if (result.needsSource) {
        setSourceUsers(result.sourceUsers || [])
        setSourceUserId(result.sourceUsers?.[0]?.id || '')
        setPreview(null)
        setMessage({ text: 'این فایل پشتیبان کامل چندکاربره است؛ کاربر مبدأ را انتخاب و دوباره پیش‌نمایش بگیرید.' })
      } else if (mode === 'preview') {
        setPreview(result)
        setMessage({ text: `پیش‌نمایش آماده است؛ ${toPersianDigits(result.workouts || 0)} تمرین، ${toPersianDigits(result.documents || 0)} پروندهٔ جانبی، ${toPersianDigits(result.media || 0)} رسانه و ${toPersianDigits(result.collections || 0)} مجموعهٔ مرتبط.` })
      } else {
        setFile(null)
        setPreview(null)
        setSourceUsers([])
        setMessage({ text: `بازیابی انجام شد؛ ${toPersianDigits(result.workouts || 0)} تمرین و ${toPersianDigits(result.documents || 0)} پروندهٔ جانبی وارد شد.` })
      }
    } catch (error) {
      const text = error instanceof SyntaxError
        ? 'فایل انتخاب‌شده JSON معتبر نیست.'
        : error.message || 'بازیابی اطلاعات کاربر انجام نشد.'
      setMessage({ error: true, text })
    } finally { setPhase('') }
  }

  const submitImport = async mode => {
    if (!file || phase) return
    if (file.size > MAX_FILE_BYTES) {
      setMessage({ error: true, text: 'حجم فایل باید حداکثر ۳۰۰ مگابایت باشد.' })
      return
    }
    if (mode === 'restore') {
      confirmSheet({
        title: 'بازیابی اطلاعات کاربر',
        body: `اطلاعات پشتیبان روی حساب «${user.name}» بازیابی شود؟ اطلاعات ورود و نقش حساب تغییر نمی‌کند.`,
        confirmText: 'بازیابی',
        danger: true,
        onConfirm: () => executeImport('restore'),
      })
      return
    }
    await executeImport(mode)
  }

  return (
    <section className="card" style={{ margin: '14px 0', padding: 16 }} aria-labelledby="user-data-backup-title">
      <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 6 }}>
        <Icon name="database" size={17} style={{ color: 'var(--acc)' }} />
        <h3 id="user-data-backup-title" style={{ margin: 0, fontSize: 14 }}>پشتیبان اطلاعات کاربر</h3>
      </div>
      <p className="adm-hint" style={{ margin: '0 0 12px' }}>
        تمرین‌ها، پرونده‌های سلامت و تغذیه، اطلاعات مرتبط و رسانه‌های این حساب. اطلاعات ورود و دسترسی مدیریتی بازیابی نمی‌شود.
      </p>
      <button type="button" className="btn" disabled={!!phase} onClick={exportData} style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
        <Icon name="download" size={15} />{phase === 'export' ? 'در حال آماده‌سازی…' : 'دریافت پشتیبان کاربر'}
      </button>
      <div style={{ borderTop: '1px solid var(--sep)', marginTop: 14, paddingTop: 13, display: 'grid', gap: 10 }}>
        <label style={{ display: 'grid', gap: 6, fontSize: 12, color: 'var(--label-2)' }}>
          انتخاب فایل پشتیبان کاربر یا پشتیبان کامل قدیمی
          <input type="file" accept=".json,application/json" disabled={!!phase} onChange={event => {
            setFile(event.target.files?.[0] || null)
            setSourceUsers([]); setSourceUserId(''); setPreview(null); setMessage(null)
            event.target.value = ''
          }} />
        </label>
        {file && <div style={{ fontSize: 12, overflowWrap: 'anywhere' }}><bdi>{file.name}</bdi></div>}
        {sourceUsers.length > 0 && (
          <label style={{ display: 'grid', gap: 6, fontSize: 12 }}>
            کاربر مبدأ در پشتیبان
            <select value={sourceUserId} onChange={event => { setSourceUserId(event.target.value); setPreview(null) }}>
              {sourceUsers.map(source => <option key={source.id} value={source.id}>{source.name} · {source.id}</option>)}
            </select>
          </label>
        )}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
          <button type="button" className="btn" disabled={!file || !!phase} onClick={() => submitImport('preview')}>
            {phase === 'preview' ? 'در حال بررسی…' : 'پیش‌نمایش و اعتبارسنجی'}
          </button>
          {preview && <button type="button" className="btn primary" disabled={!!phase} onClick={() => submitImport('restore')}>
            {phase === 'restore' ? 'در حال بازیابی…' : 'بازیابی اطلاعات'}
          </button>}
        </div>
        {message && <p role={message.error ? 'alert' : 'status'} style={{ margin: 0, fontSize: 12, color: message.error ? 'var(--red)' : 'var(--label-2)' }}>{message.text}</p>}
      </div>
    </section>
  )
}
