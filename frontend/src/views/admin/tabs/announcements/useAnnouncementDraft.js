import { useState } from 'react'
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
  const [pushAt, setPushAt] = useState('')
  const [pushFeedback, setPushFeedback] = useState('')
  const [pushChecking, setPushChecking] = useState(false)
  const [sendPush, setSendPush] = useState(false)
  const canSendPush = category === 'promo' || (priority === 'urgent' && ['alert', 'maintenance'].includes(category))
  const [submitting, setSubmitting] = useState(false)

  // Live preview interactive state
  const [previewExpanded, setPreviewExpanded] = useState(false)
  const [previewDismissed, setPreviewDismissed] = useState(false)

  const inspectPush = async operation => {
    if (!title.trim() || !content.trim()) return setPushFeedback('ابتدا عنوان و متن اعلان را وارد کن.')
    setPushChecking(true)
    setPushFeedback('')
    try {
      const result = await api('/api/admin/announcements/new', {
        method: 'POST',
        body: JSON.stringify({ title, content, category, priority, targetAudience, sendPush: true, [operation]: true }),
      })
      setPushFeedback(operation === 'test' ? 'ارسال آزمایشی به گوشی ادمین پذیرفته شد.'
        : new Intl.NumberFormat('fa-IR').format(result.audience) + ' حساب واجد شرایط اولیه')
    } catch (error) {
      setPushFeedback(operation === 'test' && error.status === 409
        ? 'ابتدا اعلان بیوپاد را روی گوشی همین حساب فعال کن.'
        : 'بررسی ارسال انجام نشد. دوباره تلاش کن.')
    } finally { setPushChecking(false) }
  }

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
          sendPush: canSendPush && sendPush,
          pushAt: canSendPush && sendPush && pushAt ? new Date(pushAt).toISOString() : null,
        }),
      })

      toast(res.pushQueued
        ? 'در صندوق منتشر شد و پوش برای کاربران واجد شرایط در صف ارسال است.'
        : 'اطلاعیه در صندوق اعلان‌های اپ منتشر شد.')

      // Reset form
      setTitle('')
      setContent('')
      setCtaText('')
      setCtaUrl('')
      setSendPush(false)
      setPushAt('')
      setPushFeedback('')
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
    pushAt, setPushAt, pushFeedback, pushChecking, inspectPush,
    sendPush,
    setSendPush,
    canSendPush,
    submitting,
    previewExpanded,
    setPreviewExpanded,
    previewDismissed,
    setPreviewDismissed,
    handleCreate,
  }
}