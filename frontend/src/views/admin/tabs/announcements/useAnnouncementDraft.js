import { useState } from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { api } from '@shared/api/api.js'
import { computeExpiresAt } from '@shared/lib/time/expires.js'

export function useAnnouncementDraft({ toast, loadAnnouncements }) {
  // Draft form states
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [category, setCategory] = useState('update') // update | alert | maintenance | promo | event | training
  const [priority, setPriority] = useState('normal') // normal | urgent
  const [displayMode, setDisplayMode] = useState('banner') // banner | card_highlight | modal_popup | ticker
  const [targetAudience, setTargetAudience] = useState('all') // all | athletes | coaches | premium | free
  const [schedulePreset, setSchedulePreset] = useState('permanent') // permanent | 24h | 3d | 7d | custom
  const [customExpiresAt, setCustomExpiresAt] = useState('')
  const [ctaText, setCtaText] = useState('')
  const [ctaUrl, setCtaUrl] = useState('')
  const [sendPush, setSendPush] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  // Live preview interactive state
  const [previewExpanded, setPreviewExpanded] = useState(false)
  const [previewDismissed, setPreviewDismissed] = useState(false)

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!title.trim() || !content.trim()) return toast('عنوان و متن پیام الزامی است.')

    const expiresAt = computeExpiresAt(schedulePreset, customExpiresAt)

    try {
      setSubmitting(true)
      const res = await api('/api/admin/announcements/new', {
        method: 'POST',
        body: JSON.stringify({
          title: title.trim(),
          content: content.trim(),
          category,
          priority,
          displayMode,
          targetAudience,
          scheduleType: schedulePreset === 'permanent' ? 'permanent' : 'scheduled',
          expiresAt,
          ctaText: ctaText.trim(),
          ctaUrl: ctaUrl.trim(),
          sendPush,
        }),
      })

      const pushMsg = res.pushedCount > 0
        ? ` و وب‌پوش به ${toPersianDigits(res.pushedCount)} کاربر ارسال شد`
        : ''
      toast(`اعلان جدید با موفقیت ثبت شد${pushMsg}!`)

      // Reset form
      setTitle('')
      setContent('')
      setCtaText('')
      setCtaUrl('')
      setSchedulePreset('permanent')
      setCustomExpiresAt('')
      setPreviewDismissed(false)
      setPreviewExpanded(false)

      await loadAnnouncements()
    } catch (err) {
      toast(err.message || 'خطا در انتشار اعلان')
    } finally {
      setSubmitting(false)
    }
  }

  return {
    title,
    setTitle,
    content,
    setContent,
    category,
    setCategory,
    priority,
    setPriority,
    displayMode,
    setDisplayMode,
    targetAudience,
    setTargetAudience,
    schedulePreset,
    setSchedulePreset,
    customExpiresAt,
    setCustomExpiresAt,
    ctaText,
    setCtaText,
    ctaUrl,
    setCtaUrl,
    sendPush,
    setSendPush,
    submitting,
    previewExpanded,
    setPreviewExpanded,
    previewDismissed,
    setPreviewDismissed,
    handleCreate,
  }
}