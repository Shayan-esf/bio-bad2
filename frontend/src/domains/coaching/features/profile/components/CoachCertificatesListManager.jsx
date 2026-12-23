import { publicMediaUrl } from '@shared/api/public-media-url.js'
import { useRef, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  CERTIFICATES_MAX,
  certificatesToText,
  uploadCoachMedia,
} from '@domains/coaching/lib/coach-media.js'

export default function CoachCertificatesListManager({
  certificatesPreview = [],
  setCertificatesText,
  toast,
}) {
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingIndex, setEditingIndex] = useState(null)
  const [formTitle, setFormTitle] = useState('')
  const [formIssuer, setFormIssuer] = useState('')
  const [formYear, setFormYear] = useState('۱۴۰۲')
  const [formUrl, setFormUrl] = useState('')
  const [uploadingCert, setUploadingCert] = useState(false)
  const fileInputRef = useRef(null)

  const updateCertificates = newList => {
    setCertificatesText(certificatesToText(newList))
  }

  const handleOpenAdd = () => {
    if (certificatesPreview.length >= CERTIFICATES_MAX) {
      toast?.(`حداکثر سقف مجاز (${toPersianDigits(CERTIFICATES_MAX)} مدرک) تکمیل شده است.`)
      return
    }
    setEditingIndex(null)
    setFormTitle('')
    setFormIssuer('')
    setFormYear('۱۴۰۲')
    setFormUrl('')
    setIsFormOpen(true)
  }

  const handleOpenEdit = index => {
    const item = certificatesPreview[index]
    if (!item) return
    setEditingIndex(index)
    setFormTitle(item.title || '')
    setFormIssuer(item.issuer || '')
    setFormYear(item.year || '')
    setFormUrl(item.url || '')
    setIsFormOpen(true)
  }

  const handleFileUpload = async e => {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      setUploadingCert(true)
      const url = await uploadCoachMedia(file, 'coach_certificate')
      setFormUrl(url)
      toast?.('فایل مدرک با موفقیت در سرور آپلود شد.')
    } catch (err) {
      toast?.(err?.message || 'خطا در آپلود فایل مدرک')
    } finally {
      setUploadingCert(false)
      e.target.value = ''
    }
  }

  const handleSaveForm = e => {
    e?.preventDefault()
    const title = formTitle.trim()
    if (!title) {
      toast?.('لطفاً عنوان مدرک یا گواهینامه را وارد کنید.')
      return
    }

    const newRecord = {
      title,
      ...(formIssuer.trim() ? { issuer: formIssuer.trim() } : {}),
      ...(formYear.trim() ? { year: formYear.trim() } : {}),
      ...(formUrl.trim() ? { url: formUrl.trim() } : {}),
    }

    if (editingIndex !== null) {
      const updated = certificatesPreview.map((c, i) => (i === editingIndex ? newRecord : c))
      updateCertificates(updated)
      toast?.('مدرک با موفقیت ویرایش شد.')
    } else {
      if (certificatesPreview.length >= CERTIFICATES_MAX) {
        toast?.(`حداکثر سقف مجاز (${toPersianDigits(CERTIFICATES_MAX)} مدرک) تکمیل شده است.`)
        return
      }
      updateCertificates([...certificatesPreview, newRecord])
      toast?.('مدرک جدید به لیست افزوده شد.')
    }

    setIsFormOpen(false)
  }

  const handleDelete = index => {
    const item = certificatesPreview[index]
    if (!item) return
    if (!confirm(`آیا از حذف مدرک «${item.title}» اطمینان دارید؟`)) return
    const updated = certificatesPreview.filter((_, i) => i !== index)
    updateCertificates(updated)
    toast?.('مدرک از لیست حذف شد.')
  }

  return (
    <div className="p-3.5 rounded-2xl bg-[var(--surface-2)] border border-[var(--sep)] space-y-3">
      {/* Header and Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <label className="text-xs font-bold text-[var(--label)]">
              مدارک، دوره‌ها و افتخارات رسمی مربی
            </label>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-black">
              {toPersianDigits(certificatesPreview.length)} از {toPersianDigits(CERTIFICATES_MAX)}
            </span>
          </div>
          <p className="text-[11px] text-[var(--label-3)] mt-0.5">
            ثبت مدارک معتبر فدراسیونی، بین‌المللی و دانشگاهی باعث افزایش اعتبار پروفایل شما می‌شود.
          </p>
        </div>

        <button
          type="button"
          disabled={certificatesPreview.length >= CERTIFICATES_MAX}
          onClick={handleOpenAdd}
          className="py-1.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-stone-950 font-bold text-xs cursor-pointer flex items-center gap-1.5 shadow-xs transition-all active:scale-[0.98]"
        >
          <Icon name="plus" size={14} />
          <span>افزودن مدرک جدید</span>
        </button>
      </div>

      {/* Add / Edit Certificate Form */}
      {isFormOpen && (
        <form
          onSubmit={handleSaveForm}
          className="p-3.5 rounded-xl bg-[var(--surface-card)] border-2 border-amber-500/50 space-y-3 shadow-sm"
        >
          <div className="flex items-center justify-between pb-2 border-b border-[var(--sep)]">
            <div className="text-xs font-black text-amber-500 flex items-center gap-1.5">
              <Icon name={editingIndex !== null ? 'pencil' : 'plus'} size={14} />
              <span>{editingIndex !== null ? 'ویرایش اطلاعات مدرک' : 'افزودن مدرک جدید به لیست'}</span>
            </div>
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              <Icon name="xmark" size={14} />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {/* Title */}
            <div className="sm:col-span-2">
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                عنوان مدرک / گواهینامه <span className="text-red-500">*</span>:
              </label>
              <input
                type="text"
                value={formTitle}
                onChange={e => setFormTitle(e.target.value)}
                placeholder="مثال: مربیگری فیتنس و بدنسازی درجه ۱"
                className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Year */}
            <div>
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                سال اخذ:
              </label>
              <input
                type="text"
                value={formYear}
                onChange={e => setFormYear(e.target.value)}
                placeholder="مثال: ۱۴۰۲ یا ۲۰۲۳"
                className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono text-center"
              />
            </div>

            {/* Issuer */}
            <div className="sm:col-span-3">
              <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
                مرجع صادرکننده:
              </label>
              <input
                type="text"
                value={formIssuer}
                onChange={e => setFormIssuer(e.target.value)}
                placeholder="مثال: فدراسیون بدنسازی و پرورش اندام ایران / آکادمی ملی المپیک"
                className="w-full px-3 py-1.5 rounded-xl bg-[var(--surface-2)] text-xs text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* File Upload / Certificate URL */}
            <div className="sm:col-span-3 space-y-1.5">
              <label className="block text-[11px] font-bold text-[var(--label-2)]">
                تصویر یا فایل مدرک (اختیاری):
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,application/pdf"
                className="hidden"
                onChange={handleFileUpload}
              />
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={uploadingCert}
                  onClick={() => fileInputRef.current?.click()}
                  className="py-1.5 px-3 rounded-xl bg-[var(--surface-2)] hover:bg-[var(--surface-3)] text-xs font-bold text-[var(--label)] border border-[var(--sep)] cursor-pointer flex items-center gap-1.5 transition-colors"
                >
                  <Icon name="camera" size={13} />
                  <span>{uploadingCert ? 'در حال آپلود فایل...' : formUrl ? 'تغییر فایل مدرک' : 'آپلود اسکن/تصویر مدرک'}</span>
                </button>

                {formUrl && (
                  <div className="flex items-center gap-2 px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-500 text-[11px] font-bold">
                    <Icon name="shieldCheck" size={13} />
                    <span>فایل مدرک پیوست شد</span>
                    <button
                      type="button"
                      onClick={() => setFormUrl('')}
                      className="text-red-500 hover:text-red-400 cursor-pointer ms-1"
                      title="حذف پیوست"
                    >
                      <Icon name="xmark" size={12} />
                    </button>
                  </div>
                )}
              </div>
              <input
                type="text"
                dir="ltr"
                value={formUrl}
                onChange={e => setFormUrl(e.target.value)}
                placeholder="یا آدرس اینترنتی مستقیم مدرک: https://..."
                className="w-full px-3 py-1 rounded-lg bg-[var(--surface-2)] text-[11px] text-[var(--label)] border border-[var(--sep)] focus:outline-none focus:border-amber-500 font-mono"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[var(--sep)]">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="py-1.5 px-3 rounded-xl text-xs text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              className="py-1.5 px-4 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs cursor-pointer shadow-xs active:scale-[0.98] transition-all"
            >
              {editingIndex !== null ? 'ذخیره تغییرات مدرک' : 'ثبت مدرک در لیست'}
            </button>
          </div>
        </form>
      )}

      {/* Certificates List */}
      {certificatesPreview.length === 0 ? (
        <div
          onClick={handleOpenAdd}
          className="p-6 rounded-2xl border-2 border-dashed border-[var(--sep)] hover:border-amber-500/60 cursor-pointer flex flex-col items-center justify-center text-center group transition-all"
        >
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center mb-2 group-hover:scale-110 transition-transform">
            <Icon name="shieldCheck" size={20} />
          </div>
          <span className="text-xs font-bold text-[var(--label)]">لیست مدارک رسمی خالی است</span>
          <span className="text-[11px] text-[var(--label-3)] mt-0.5">
            جهت افزودن مدارک مربیگری و قهرمانی خود، روی این بخش کلیک کنید
          </span>
        </div>
      ) : (
        <div className="space-y-2">
          {certificatesPreview.map((item, index) => (
            <div
              key={`${item.title}-${index}`}
              className="flex items-center justify-between gap-3 p-3 rounded-xl bg-[var(--surface-card)] border border-[var(--sep)] hover:border-amber-500/40 transition-all"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-500 flex items-center justify-center shrink-0">
                  <Icon name="shieldCheck" size={18} />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[var(--label)] truncate">
                    {item.title}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-[10.5px] text-[var(--label-3)] mt-0.5">
                    {item.issuer && <span>{item.issuer}</span>}
                    {item.issuer && item.year && <span>•</span>}
                    {item.year && <span>سال {toPersianDigits(item.year)}</span>}
                    {item.url && (
                      <>
                        <span>•</span>
                        <a
                          href={publicMediaUrl(item.url)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-amber-500 hover:underline flex items-center gap-0.5"
                        >
                          <Icon name="arrowUpRight" size={10} />
                          <span>مشاهده فایل مدرک</span>
                        </a>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleOpenEdit(index)}
                  className="p-1.5 rounded-lg text-[var(--label-3)] hover:text-amber-500 hover:bg-amber-500/10 cursor-pointer transition-colors"
                  title="ویرایش مدرک"
                >
                  <Icon name="pencil" size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(index)}
                  className="p-1.5 rounded-lg text-red-500/70 hover:text-red-500 hover:bg-red-500/10 cursor-pointer transition-colors"
                  title="حذف مدرک"
                >
                  <Icon name="trash" size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
