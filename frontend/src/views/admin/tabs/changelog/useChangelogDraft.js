import { useState } from 'react'
import { api } from '@shared/api/api.js'
import { CHANGELOG_SEEN_KEY } from '@shared/ui/ChangelogModal.jsx'

export function useChangelogDraft({ toast, changelogs, loadChangelogs }) {
  // Editor Modal State
  const [isEditorOpen, setIsEditorOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  // Draft form states
  const [version, setVersion] = useState('')
  const [title, setTitle] = useState('')
  const [summary, setSummary] = useState('')
  const [releaseDate, setReleaseDate] = useState('')
  const [badgeText, setBadgeText] = useState('نسخه جدید')
  const [active, setActive] = useState(true)
  const [forcePopup, setForcePopup] = useState(true)

  // Dynamic lists
  const [addedItems, setAddedItems] = useState([
    { title: '', desc: '', tag: 'جدید' }
  ])
  const [comingSoonItems, setComingSoonItems] = useState([
    { title: '', desc: '', eta: 'بزودی' }
  ])

  // Live Preview Modal State
  const [previewData, setPreviewData] = useState(null)
  const [isPreviewOpen, setIsPreviewOpen] = useState(false)

  const openNewForm = () => {
    setEditingId(null)
    setVersion('v2.5.0')
    setTitle('')
    setSummary('')
    setReleaseDate(new Date().toLocaleDateString('fa-IR'))
    setBadgeText('نسخه جدید')
    setActive(true)
    setForcePopup(true)
    setAddedItems([{ title: '', desc: '', tag: 'جدید' }])
    setComingSoonItems([{ title: '', desc: '', eta: 'بزودی' }])
    setIsEditorOpen(true)
  }

  const openEditForm = (item) => {
    setEditingId(item.id)
    setVersion(item.version || '')
    setTitle(item.title || '')
    setSummary(item.summary || '')
    setReleaseDate(item.releaseDate || '')
    setBadgeText(item.badgeText || 'نسخه جدید')
    setActive(item.active !== false)
    setForcePopup(!!item.forcePopup)
    setAddedItems(Array.isArray(item.added) && item.added.length > 0 ? item.added : [{ title: '', desc: '', tag: 'جدید' }])
    setComingSoonItems(Array.isArray(item.comingSoon) && item.comingSoon.length > 0 ? item.comingSoon : [{ title: '', desc: '', eta: 'بزودی' }])
    setIsEditorOpen(true)
  }

  const handleAddAddedRow = () => {
    setAddedItems(prev => [...prev, { title: '', desc: '', tag: 'جدید' }])
  }

  const handleRemoveAddedRow = (index) => {
    setAddedItems(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpdateAddedRow = (index, field, value) => {
    setAddedItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  const handleAddComingRow = () => {
    setComingSoonItems(prev => [...prev, { title: '', desc: '', eta: 'بزودی' }])
  }

  const handleRemoveComingRow = (index) => {
    setComingSoonItems(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpdateComingRow = (index, field, value) => {
    setComingSoonItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  const getCurrentDraftObject = () => ({
    id: editingId || 'draft_preview',
    version,
    title: title || 'عنوان آزمایشی نسخه جدید',
    summary,
    releaseDate,
    badgeText,
    active,
    forcePopup,
    added: addedItems.filter(x => x.title.trim()),
    comingSoon: comingSoonItems.filter(x => x.title.trim()),
  })

  const handleOpenLivePreview = (customItem = null) => {
    const item = customItem || getCurrentDraftObject()
    setPreviewData(item)
    setIsPreviewOpen(true)
  }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!version.trim() || !title.trim()) {
      return toast('لطفاً شماره نسخه و عنوان را وارد کنید.')
    }

    const payload = {
      id: editingId,
      version: version.trim(),
      title: title.trim(),
      summary: summary.trim(),
      releaseDate: releaseDate.trim(),
      badgeText: badgeText.trim(),
      active,
      forcePopup,
      added: addedItems.filter(x => x.title.trim()),
      comingSoon: comingSoonItems.filter(x => x.title.trim()),
    }

    try {
      setSubmitting(true)
      const res = await api('/api/admin/changelog', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      if (res?.ok) {
        toast('نسخه چنج‌لاگ با موفقیت ذخیره و منتشر شد.')
        setIsEditorOpen(false)
        loadChangelogs()
      }
    } catch (err) {
      toast(err.message || 'خطا در ثبت چنج‌لاگ')
    } finally {
      setSubmitting(false)
    }
  }

  const handleTestClientPopup = () => {
    try {
      localStorage.removeItem(CHANGELOG_SEEN_KEY)
      toast('حافظه بازدید کاربر ریست شد. مودال برای خود شما دوباره باز می‌شود.')
      const activeVer = changelogs.find(c => c.active !== false) || changelogs[0]
      if (activeVer) {
        handleOpenLivePreview(activeVer)
      }
    } catch {}
  }

  return {
    isEditorOpen, setIsEditorOpen, editingId, submitting,
    version, setVersion, title, setTitle, summary, setSummary, releaseDate, setReleaseDate,
    badgeText, setBadgeText, active, setActive, forcePopup, setForcePopup,
    addedItems, comingSoonItems,
    previewData, isPreviewOpen, setIsPreviewOpen,
    openNewForm, openEditForm,
    handleAddAddedRow, handleRemoveAddedRow, handleUpdateAddedRow,
    handleAddComingRow, handleRemoveComingRow, handleUpdateComingRow,
    handleOpenLivePreview, handleSave, handleTestClientPopup,
  }
}
