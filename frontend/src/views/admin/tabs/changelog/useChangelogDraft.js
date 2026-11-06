import { useState } from 'react'
import { api } from '@shared/api/api.js'

const emptyAddedRow = () => ({ title: '', desc: '', tag: 'جدید' })
const emptyComingRow = () => ({ title: '', desc: '', eta: 'بزودی' })
const rowsOf = (list, emptyRow) => (Array.isArray(list) && list.length > 0 ? list : [emptyRow()])

// The editor lives inside a sheet now, so the draft is seeded once from what the sheet was opened
// with: a changelog for an edit, the standard first-draft values for a new version.
function seedDraft(seedItem) {
  if (!seedItem) {
    return {
      editingId: null,
      version: 'v2.5.0',
      title: '',
      summary: '',
      releaseDate: new Date().toLocaleDateString('fa-IR'),
      badgeText: 'نسخه جدید',
      active: true,
      forcePopup: true,
      added: [emptyAddedRow()],
      comingSoon: [emptyComingRow()],
    }
  }
  return {
    editingId: seedItem.id,
    version: seedItem.version || '',
    title: seedItem.title || '',
    summary: seedItem.summary || '',
    releaseDate: seedItem.releaseDate || '',
    badgeText: seedItem.badgeText || 'نسخه جدید',
    active: seedItem.active !== false,
    forcePopup: !!seedItem.forcePopup,
    added: rowsOf(seedItem.added, emptyAddedRow),
    comingSoon: rowsOf(seedItem.comingSoon, emptyComingRow),
  }
}

export function useChangelogDraft({ toast, loadChangelogs, seedItem = null, onSaved }) {
  const seed = seedDraft(seedItem)

  const [editingId] = useState(seed.editingId)
  const [submitting, setSubmitting] = useState(false)

  // Draft form states
  const [version, setVersion] = useState(seed.version)
  const [title, setTitle] = useState(seed.title)
  const [summary, setSummary] = useState(seed.summary)
  const [releaseDate, setReleaseDate] = useState(seed.releaseDate)
  const [badgeText, setBadgeText] = useState(seed.badgeText)
  const [active, setActive] = useState(seed.active)
  const [forcePopup, setForcePopup] = useState(seed.forcePopup)

  // Dynamic lists
  const [addedItems, setAddedItems] = useState(seed.added)
  const [comingSoonItems, setComingSoonItems] = useState(seed.comingSoon)

  const handleAddAddedRow = () => {
    setAddedItems(prev => [...prev, emptyAddedRow()])
  }

  const handleRemoveAddedRow = (index) => {
    setAddedItems(prev => prev.filter((_, i) => i !== index))
  }

  const handleUpdateAddedRow = (index, field, value) => {
    setAddedItems(prev => prev.map((item, i) => i === index ? { ...item, [field]: value } : item))
  }

  const handleAddComingRow = () => {
    setComingSoonItems(prev => [...prev, emptyComingRow()])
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
        loadChangelogs()
        onSaved?.()
      }
    } catch (err) {
      toast(err.message || 'خطا در ثبت چنج‌لاگ')
    } finally {
      setSubmitting(false)
    }
  }

  return {
    editingId, submitting,
    version, setVersion, title, setTitle, summary, setSummary, releaseDate, setReleaseDate,
    badgeText, setBadgeText, active, setActive, forcePopup, setForcePopup,
    addedItems, comingSoonItems,
    handleAddAddedRow, handleRemoveAddedRow, handleUpdateAddedRow,
    handleAddComingRow, handleRemoveComingRow, handleUpdateComingRow,
    getCurrentDraftObject, handleSave,
  }
}
