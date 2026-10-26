import React, { useState, useEffect } from 'react'
import Icon from '../../../components/ui/Icon.jsx'
import { toPersianDigits } from '../../../lib/i18n/persian-date.js'
import { useUI } from '../../../store/ui/useUI.js'
import { api } from '../../../lib/api/api.js'
import ChangelogModal, { CHANGELOG_SEEN_KEY } from '../../../components/ui/ChangelogModal.jsx'

export default function AdminChangelogTab() {
  const toast = useUI(s => s.toast)
  const [changelogs, setChangelogs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')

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

  const loadChangelogs = async () => {
    try {
      setLoading(true)
      const res = await api('/api/admin/changelogs')
      if (res?.changelogs) {
        setChangelogs(res.changelogs)
      }
    } catch (err) {
      toast(err.message || 'خطا در بارگذاری نسخه‌ها')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadChangelogs()
  }, [])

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

  const handleDelete = async (id, ver) => {
    if (!window.confirm(`آیا از حذف اطلاعات نسخه ${ver} اطمینان دارید؟`)) return
    try {
      await api('/api/admin/changelog/delete', {
        method: 'POST',
        body: JSON.stringify({ id }),
      })
      toast(`نسخه ${ver} حذف شد.`)
      loadChangelogs()
    } catch (err) {
      toast(err.message || 'خطا در حذف نسخه')
    }
  }

  const handleToggleActive = async (item) => {
    try {
      await api('/api/admin/changelog', {
        method: 'POST',
        body: JSON.stringify({
          ...item,
          active: !item.active,
        }),
      })
      toast(item.active ? 'نسخه غیرفعال شد.' : 'نسخه برای کاربران فعال شد.')
      loadChangelogs()
    } catch (err) {
      toast(err.message || 'خطا در تغییر وضعیت')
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

  const filtered = changelogs.filter(c => {
    if (!search) return true
    return (
      (c.version || '').toLowerCase().includes(search.toLowerCase()) ||
      (c.title || '').toLowerCase().includes(search.toLowerCase())
    )
  })

  // KPIs
  const totalReleases = changelogs.length
  const activeRelease = changelogs.find(c => c.active !== false)
  const totalAddedFeatures = changelogs.reduce((acc, c) => acc + (c.added?.length || 0), 0)
  const totalComingFeatures = changelogs.reduce((acc, c) => acc + (c.comingSoon?.length || 0), 0)

  return (
    <div className="space-y-6 direction-rtl" dir="rtl">
      {/* 1. Header KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="flex items-center gap-2 text-[var(--label-3)] text-xs font-bold mb-1">
            <Icon name="sparkles" size={14} className="text-sky-500" />
            <span>نسخه‌های ثبت‌شده</span>
          </div>
          <div className="text-xl font-black text-[var(--label)]">
            {toPersianDigits(totalReleases)}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="flex items-center gap-2 text-[var(--label-3)] text-xs font-bold mb-1">
            <Icon name="check" size={14} className="text-emerald-500" />
            <span>نسخه فعال فعلی</span>
          </div>
          <div className="text-xl font-black text-emerald-600 dark:text-emerald-400">
            {activeRelease ? toPersianDigits(activeRelease.version) : '—'}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="flex items-center gap-2 text-[var(--label-3)] text-xs font-bold mb-1">
            <Icon name="star" size={14} className="text-amber-500" />
            <span>امکانات اضافه‌شده</span>
          </div>
          <div className="text-xl font-black text-[var(--label)]">
            {toPersianDigits(totalAddedFeatures)} مورد
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
          <div className="flex items-center gap-2 text-[var(--label-3)] text-xs font-bold mb-1">
            <Icon name="activity" size={14} className="text-purple-500" />
            <span>نقشه راه و به‌زودی</span>
          </div>
          <div className="text-xl font-black text-purple-600 dark:text-purple-400">
            {toPersianDigits(totalComingFeatures)} قابلیت
          </div>
        </div>
      </div>

      {/* 2. Action Toolbar */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2 flex-1 min-w-[240px]">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="جستجو در نسخه‌ها یا عناوین آپدیت..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-10 pr-9 pl-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-[var(--acc)] transition-colors"
            />
            <span className="absolute right-3 top-3 text-[var(--label-3)]">
              <Icon name="search" size={14} />
            </span>
          </div>

          <button
            type="button"
            onClick={handleTestClientPopup}
            className="h-10 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-[var(--label)] border border-[var(--sep)] text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
            title="ریست کردن حافظه بازدید تا مودال روی گوشی یا مرورگر خودتان دوباره تست شود"
          >
            <Icon name="eye" size={14} />
            <span className="hidden sm:inline">تست باز شدن مودال کاربر</span>
          </button>
        </div>

        <button
          type="button"
          onClick={openNewForm}
          className="h-10 px-4 rounded-xl bg-[var(--acc,#0284c7)] hover:opacity-90 active:scale-95 text-white text-xs font-extrabold shadow-sm transition-all cursor-pointer flex items-center gap-1.5 border-0"
        >
          <Icon name="plus" size={14} />
          <span>ثبت نسخه و چنج‌لاگ جدید</span>
        </button>
      </div>

      {/* 3. Changelogs List / Cards */}
      {loading ? (
        <div className="p-10 text-center text-sm text-[var(--label-3)]">
          در حال دریافت اطلاعات نسخه‌ها...
        </div>
      ) : filtered.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[var(--surface)] border border-[var(--sep)] text-[var(--label-3)]">
          هیچ نسخه‌ای یافت نشد. می‌توانید با دکمه بالا اولین چنج‌لاگ را ثبت کنید.
        </div>
      ) : (
        <div className="grid gap-3">
          {filtered.map(item => (
            <div
              key={item.id}
              className={`p-4 rounded-2xl bg-[var(--surface)] border transition-all ${
                item.active !== false ? 'border-[var(--sep)]' : 'border-dashed border-[var(--sep)] opacity-70'
              }`}
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1.5 flex-1 min-w-[260px]">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-sky-500/15 text-sky-600 dark:text-sky-400 border border-sky-500/25">
                      نسخه {toPersianDigits(item.version)}
                    </span>

                    {item.badgeText && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                        {item.badgeText}
                      </span>
                    )}

                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.active !== false
                        ? 'bg-emerald-500/15 text-emerald-600 dark:text-emerald-400'
                        : 'bg-zinc-500/15 text-zinc-500'
                    }`}>
                      {item.active !== false ? 'منتشر شده و فعال' : 'پیش‌نویس / غیرفعال'}
                    </span>

                    {item.forcePopup && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-500/15 text-purple-600 dark:text-purple-400">
                        مودال خودکار کاربر ✓
                      </span>
                    )}

                    {item.releaseDate && (
                      <span className="text-xs text-[var(--label-3)] mr-auto">
                        تاریخ: {toPersianDigits(item.releaseDate)}
                      </span>
                    )}
                  </div>

                  <h4 className="text-sm font-extrabold text-[var(--label)] m-0">
                    {item.title}
                  </h4>

                  {item.summary && (
                    <p className="text-xs text-[var(--label-2)] leading-relaxed m-0">
                      {item.summary}
                    </p>
                  )}

                  {/* Summary badges */}
                  <div className="flex items-center gap-3 pt-2 text-xs text-[var(--label-3)]">
                    <span className="flex items-center gap-1 font-bold text-emerald-600 dark:text-emerald-400">
                      <span>✓</span>
                      <span>{toPersianDigits(item.added?.length || 0)} قابلیت جدید</span>
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 font-bold text-purple-600 dark:text-purple-400">
                      <span>✦</span>
                      <span>{toPersianDigits(item.comingSoon?.length || 0)} مورد نقشه راه</span>
                    </span>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="flex items-center gap-1.5 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleOpenLivePreview(item)}
                    className="h-8 px-3 rounded-lg bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold text-[var(--label)] border border-[var(--sep)] transition-all cursor-pointer flex items-center gap-1"
                    title="مشاهده مودال به صورتی که کاربر می‌بیند"
                  >
                    <Icon name="eye" size={13} />
                    <span>پیش‌نمایش</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    className={`h-8 px-2.5 rounded-lg text-xs font-bold border transition-all cursor-pointer ${
                      item.active !== false
                        ? 'bg-amber-500/10 hover:bg-amber-500/20 text-amber-600 border-amber-500/20'
                        : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-600 border-emerald-500/20'
                    }`}
                  >
                    {item.active !== false ? 'غیرفعال‌سازی' : 'فعال‌سازی'}
                  </button>

                  <button
                    type="button"
                    onClick={() => openEditForm(item)}
                    className="h-8 px-3 rounded-lg bg-sky-500/10 hover:bg-sky-500/20 text-sky-600 dark:text-sky-400 border border-sky-500/20 text-xs font-bold transition-all cursor-pointer flex items-center gap-1"
                  >
                    <Icon name="pencil" size={13} />
                    <span>ویرایش</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.version)}
                    className="h-8 w-8 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-600 border border-rose-500/20 flex items-center justify-center transition-all cursor-pointer"
                    title="حذف این نسخه"
                  >
                    <Icon name="trash" size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Full Create / Edit Modal */}
      {isEditorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setIsEditorOpen(false)}
          className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm overflow-y-auto"
          dir="rtl"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="w-full max-w-2xl my-8 rounded-3xl bg-[var(--surface)] border border-[var(--sep)] shadow-2xl p-6 text-[var(--label)] flex flex-col max-h-[90vh] overflow-hidden"
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[var(--sep)] flex-shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[var(--acc)]/15 text-[var(--acc)] flex items-center justify-center">
                  <Icon name="sparkles" size={16} />
                </span>
                <div>
                  <h3 className="text-base font-black m-0">
                    {editingId ? `ویرایش چنج‌لاگ نسخه ${version}` : 'ثبت و انتشار نسخه جدید'}
                  </h3>
                  <p className="text-[11px] text-[var(--label-3)] m-0">
                    مشخصات، قابلیت‌های جدید و برنامه‌های آینده این نسخه را ثبت فرمایید.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleOpenLivePreview()}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/15 text-purple-600 dark:text-purple-400 border border-purple-500/30 text-xs font-bold flex items-center gap-1 cursor-pointer transition-all hover:bg-purple-500/25"
                >
                  <Icon name="eye" size={13} />
                  <span>پیش‌نمایش مودال</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="w-7 h-7 rounded-full bg-[var(--surface-2)] text-[var(--label-2)] flex items-center justify-center border-0 cursor-pointer"
                >
                  <Icon name="x" size={14} />
                </button>
              </div>
            </div>

            {/* Form Fields Scrollable */}
            <form onSubmit={handleSave} className="flex-1 overflow-y-auto py-4 space-y-5 pl-1">
              {/* General Info */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                    شماره نسخه *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="مثال: v2.5.0"
                    value={version}
                    onChange={e => setVersion(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold outline-none focus:border-[var(--acc)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                    تاریخ انتشار
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: ۱۴۰۵/۰۸/۱۰"
                    value={releaseDate}
                    onChange={e => setReleaseDate(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-[var(--acc)]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                    برچسب نشان
                  </label>
                  <input
                    type="text"
                    placeholder="مثال: آپدیت بزرگ / جدید"
                    value={badgeText}
                    onChange={e => setBadgeText(e.target.value)}
                    className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-[var(--acc)]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                  عنوان اصلی نسخه *
                </label>
                <input
                  type="text"
                  required
                  placeholder="مثال: به‌روزرسانی بزرگ: دستیار هوشمند، آنالیز بدن و بج‌های افتخاری"
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold outline-none focus:border-[var(--acc)]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
                  توضیح خلاصه / هایلایت (اختیاری)
                </label>
                <textarea
                  rows={2}
                  placeholder="توضیح مختصر ۱ الی ۲ خطی درباره هدف این به‌روزرسانی..."
                  value={summary}
                  onChange={e => setSummary(e.target.value)}
                  className="w-full p-2.5 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none focus:border-[var(--acc)] resize-none"
                />
              </div>

              {/* Switches */}
              <div className="p-3 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] flex flex-wrap items-center justify-between gap-4">
                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--label)]">
                  <input
                    type="checkbox"
                    checked={active}
                    onChange={e => setActive(e.target.checked)}
                    className="w-4 h-4 rounded text-[var(--acc)]"
                  />
                  <span>فعال و منتشر شده برای کاربران</span>
                </label>

                <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-[var(--label)]">
                  <input
                    type="checkbox"
                    checked={forcePopup}
                    onChange={e => setForcePopup(e.target.checked)}
                    className="w-4 h-4 rounded text-purple-600"
                  />
                  <span>باز شدن خودکار مودال برای کاربران در اولین ورود</span>
                </label>
              </div>

              {/* Dynamic Added Items */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-black text-emerald-600 dark:text-emerald-400">
                    <span className="w-2 h-2 rounded-full bg-emerald-500" />
                    <span>قابلیت‌های اضافه شده در این نسخه (Added)</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddAddedRow}
                    className="text-xs font-bold text-emerald-600 hover:underline flex items-center gap-1 border-0 bg-transparent cursor-pointer"
                  >
                    <span>+ افزودن ردیف قابلیت جدید</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {addedItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="عنوان قابلیت (مثال: آنالیز ترکیبات بدنی)"
                          value={item.title}
                          onChange={e => handleUpdateAddedRow(idx, 'title', e.target.value)}
                          className="flex-1 h-9 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold outline-none focus:border-emerald-500"
                        />
                        <input
                          type="text"
                          placeholder="برچسب (جدید / ویژه)"
                          value={item.tag}
                          onChange={e => handleUpdateAddedRow(idx, 'tag', e.target.value)}
                          className="w-24 h-9 px-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none"
                        />
                        {addedItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveAddedRow(idx)}
                            className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center border-0 cursor-pointer"
                            title="حذف ردیف"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="توضیح کوتاه قابلیت..."
                        value={item.desc}
                        onChange={e => handleUpdateAddedRow(idx, 'desc', e.target.value)}
                        className="w-full h-8 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[11px] text-[var(--label-2)] outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Dynamic Coming Soon Items */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-black text-purple-600 dark:text-purple-400">
                    <span className="w-2 h-2 rounded-full bg-purple-500" />
                    <span>به‌زودی چه چیزهایی اضافه می‌شود؟ (Coming Soon)</span>
                  </div>

                  <button
                    type="button"
                    onClick={handleAddComingRow}
                    className="text-xs font-bold text-purple-600 hover:underline flex items-center gap-1 border-0 bg-transparent cursor-pointer"
                  >
                    <span>+ افزودن ردیف به‌زودی</span>
                  </button>
                </div>

                <div className="space-y-2">
                  {comingSoonItems.map((item, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          placeholder="عنوان ویژگی آینده (مثال: کالری‌شمار تصویری هوش مصنوعی)"
                          value={item.title}
                          onChange={e => handleUpdateComingRow(idx, 'title', e.target.value)}
                          className="flex-1 h-9 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] font-bold outline-none focus:border-purple-500"
                        />
                        <input
                          type="text"
                          placeholder="زمان تخمینی (مثال: نسخه ۲.۶)"
                          value={item.eta}
                          onChange={e => handleUpdateComingRow(idx, 'eta', e.target.value)}
                          className="w-28 h-9 px-2 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-xs text-[var(--label)] outline-none"
                        />
                        {comingSoonItems.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveComingRow(idx)}
                            className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-600 flex items-center justify-center border-0 cursor-pointer"
                            title="حذف ردیف"
                          >
                            <Icon name="trash" size={13} />
                          </button>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="توضیح کوتاه ویژگی آینده..."
                        value={item.desc}
                        onChange={e => handleUpdateComingRow(idx, 'desc', e.target.value)}
                        className="w-full h-8 px-2.5 rounded-lg bg-[var(--surface)] border border-[var(--sep)] text-[11px] text-[var(--label-2)] outline-none"
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Form Footer Buttons */}
              <div className="pt-3 border-t border-[var(--sep)] flex items-center justify-end gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsEditorOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold text-[var(--label-2)] border-0 cursor-pointer"
                >
                  انصراف
                </button>

                <button
                  type="submit"
                  disabled={submitting}
                  className="px-6 py-2 rounded-xl bg-[var(--acc,#0284c7)] hover:opacity-90 active:scale-95 text-white font-bold text-xs shadow-md transition-all cursor-pointer border-0 disabled:opacity-50"
                >
                  {submitting ? 'در حال ذخیره‌سازی...' : editingId ? 'بروزرسانی تغییرات نسخه' : 'انتشار و ذخیره نسخه'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 5. Live Simulator Preview Modal */}
      {isPreviewOpen && previewData && (
        <ChangelogModal
          changelog={previewData}
          isOpen={isPreviewOpen}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </div>
  )
}
