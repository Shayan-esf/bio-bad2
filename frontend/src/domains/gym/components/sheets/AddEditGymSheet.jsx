import React, { useState } from 'react'
import GymDetailsFields, { detailFromGym, detailPayload } from '../gym-details/GymDetailsFields.jsx'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'

export function AddEditGymSheet({ initialGym = null, close, onSaved }) {
  const toast = useUI(s => s.toast)
  const isEditing = Boolean(initialGym?.id)

  const [name, setName] = useState(initialGym?.name || '')
  const [managerName, setManagerName] = useState(initialGym?.managerName || '')
  const [city, setCity] = useState(initialGym?.city || 'تهران')
  const [district, setDistrict] = useState(initialGym?.district || '')
  const [address, setAddress] = useState(initialGym?.address || '')
  const [phone, setPhone] = useState(initialGym?.phone || '')
  const [mobile, setMobile] = useState(initialGym?.mobile || '')
  const [hallCapacity, setHallCapacity] = useState(String(initialGym?.hallCapacity || 60))
  const [contractUntil, setContractUntil] = useState(initialGym?.contractUntil || '۱۴۰۵/۱۲/۲۹')
  const [licensed, setLicensed] = useState(initialGym ? Boolean(initialGym.licensed) : true)
  const [coverImage, setCoverImage] = useState(initialGym?.coverImage || '')
  const [logoUrl, setLogoUrl] = useState(initialGym?.logoUrl || '')
  const [galleryText, setGalleryText] = useState(
    Array.isArray(initialGym?.gallery)
      ? initialGym.gallery
        .map(item => (typeof item === 'string' ? item : [item?.url, item?.caption].filter(Boolean).join(' | ')))
        .filter(Boolean)
        .join('\n')
      : ''
  )
  const [description, setDescription] = useState(initialGym?.description || '')
  const [featuresText, setFeaturesText] = useState(
    Array.isArray(initialGym?.features) ? initialGym.features.join('، ') : 'گیت هوشمند بیوپاد، دستگاه‌های پیشرفته، بوفه سلامت'
  )
  const [instagram, setInstagram] = useState(initialGym?.instagram || '')
  const [website, setWebsite] = useState(initialGym?.website || '')
  const [mapUrl, setMapUrl] = useState(initialGym?.mapUrl || '')
  const [details, setDetails] = useState(() => detailFromGym(initialGym))
  const [submitting, setSubmitting] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!name.trim()) return toast('نام مجموعه ورزشی الزامی است.')
    try {
      setSubmitting(true)
      const features = featuresText
        .split(/[،,]/)
        .map(f => f.trim())
        .filter(Boolean)

      await api('/api/admin/gyms/save', {
        method: 'POST',
        body: JSON.stringify({
          id: initialGym?.id,
          name: name.trim(),
          managerName: managerName.trim(),
          city: city.trim() || 'تهران',
          district: district.trim(),
          address: address.trim(),
          phone: phone.trim(),
          mobile: mobile.trim(),
          coverImage: coverImage.trim(),
          logoUrl: logoUrl.trim(),
          gallery: galleryText
            .split('\n')
            .map(line => {
              const [url, ...captionParts] = line.split('|')
              const caption = captionParts.join('|').trim()
              return { url: url.trim(), ...(caption ? { caption } : {}) }
            })
            .filter(item => item.url),
          instagram: instagram.trim(),
          website: website.trim(),
          mapUrl: mapUrl.trim(),
          description: description.trim(),
          features,
          hallCapacity: hallCapacity === '' ? undefined : Number(hallCapacity),
          contractUntil: contractUntil.trim(),
          licensed,
          status: initialGym?.status || 'active',
          ...detailPayload(details),
        })
      })
      toast(isEditing ? 'مشخصات مجموعه با موفقیت بروزرسانی شد.' : 'مجموعه ورزشی با موفقیت ثبت شد.')
      onSaved?.()
      close()
    } catch (err) {
      toast(err.message || 'خطا در ثبت مجموعه ورزشی')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="p-3 sm:p-5 font-sans text-start max-w-xl mx-auto">
      <h3 className="text-base font-black text-[var(--label)] m-0 mb-4">
        {isEditing ? `ویرایش مجموعه ورزشی «${initialGym.name}»` : 'ثبت مجموعه ورزشی متصل جدید'}
      </h3>
      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            نام باشگاه / سالن ورزشی *
          </label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="مثال: مجموعه ورزشی آریو"
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
            required
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">نام مدیر / مسئول</label>
            <input
              type="text"
              value={managerName}
              onChange={e => setManagerName(e.target.value)}
              placeholder="مثال: مهندس رضایی"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">شهر</label>
            <input
              type="text"
              value={city}
              onChange={e => setCity(e.target.value)}
              placeholder="مثال: تهران"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">منطقه / محله</label>
            <input
              type="text"
              value={district}
              onChange={e => setDistrict(e.target.value)}
              placeholder="مثال: زعفرانیه"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">لینک تصویر کاور باشگاه</label>
            <input
              type="url"
              value={coverImage}
              onChange={e => setCoverImage(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none ltr-text"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">آدرس کامل مجموعه</label>
          <input
            type="text"
            value={address}
            onChange={e => setAddress(e.target.value)}
            placeholder="مثال: خیابان شریعتی، بالاتر از پل صدر، کوچه..."
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">لینک لوگوی باشگاه</label>
            <input
              type="url"
              value={logoUrl}
              onChange={e => setLogoUrl(e.target.value)}
              placeholder="https://..."
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none ltr-text"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">اینستاگرام باشگاه</label>
            <input
              type="text"
              value={instagram}
              onChange={e => setInstagram(e.target.value)}
              placeholder="biopod.gym یا لینک کامل"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none ltr-text"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">وب‌سایت باشگاه</label>
            <input
              type="text"
              value={website}
              onChange={e => setWebsite(e.target.value)}
              placeholder="example.com"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none ltr-text"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">لینک نقشه (اختیاری)</label>
            <input
              type="url"
              value={mapUrl}
              onChange={e => setMapUrl(e.target.value)}
              placeholder="خالی بماند، از آدرس جستجو می‌شود"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none ltr-text"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            گالری تصاویر باشگاه (هر خط: لینک | توضیح تصویر)
          </label>
          <textarea
            value={galleryText}
            onChange={e => setGalleryText(e.target.value)}
            rows={3}
            placeholder={'https://.../salon.jpg | سالن اصلی\nhttps://.../pool.jpg | استخر'}
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none ltr-text"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">تلفن ثابت مجموعه</label>
            <input
              type="text"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="۰۲۱..."
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none ltr-text"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">شماره همراه مدیر</label>
            <input
              type="text"
              value={mobile}
              onChange={e => setMobile(e.target.value)}
              placeholder="۰۹۱۲..."
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none ltr-text"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">درباره مجموعه و خدمات</label>
          <textarea
            value={description}
            onChange={e => setDescription(e.target.value)}
            rows={2}
            placeholder="معرفی کوتاه امکانات و محیط سالن..."
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[var(--label-2)] mb-1">
            امکانات و تجهیزات (با کاما یا ویرگول جدا کنید)
          </label>
          <input
            type="text"
            value={featuresText}
            onChange={e => setFeaturesText(e.target.value)}
            placeholder="گیت هوشمند بیوپاد، سونا، پارکینگ، بوفه"
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
          />
        </div>

        <GymDetailsFields values={details} onChange={setDetails} />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">ظرفیت سالن (نفر همزمان)</label>
            <input
              type="number"
              value={hallCapacity}
              onChange={e => setHallCapacity(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--label-2)] mb-1">تاریخ پایان قرارداد</label>
            <input
              type="text"
              value={contractUntil}
              onChange={e => setContractUntil(e.target.value)}
              placeholder="۱۴۰۵/۱۲/۲۹"
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
            />
          </div>
        </div>

        <div className="flex items-center gap-2 pt-1">
          <input
            type="checkbox"
            id="licensedCheckModal"
            checked={licensed}
            onChange={e => setLicensed(e.target.checked)}
            className="rounded"
          />
          <label htmlFor="licensedCheckModal" className="text-xs font-bold text-[var(--label)] cursor-pointer">
            دارای مجوز رسمی فدراسیون و وزارت ورزش
          </label>
        </div>

        <div className="flex gap-2.5 pt-3 border-t border-[var(--sep)]">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 py-2.5 px-4 rounded-xl text-xs sm:text-sm font-black bg-teal-600 hover:bg-teal-500 text-white shadow-sm cursor-pointer transition-transform active:scale-95"
          >
            {submitting ? 'درحال ثبت...' : isEditing ? 'ذخیره تغییرات' : 'ثبت مجموعه ورزشی'}
          </button>
          <button
            type="button"
            onClick={close}
            className="py-2.5 px-5 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs sm:text-sm font-bold text-[var(--label)] hover:bg-[var(--surface-3)] cursor-pointer"
          >
            انصراف
          </button>
        </div>
      </form>
    </div>
  )
}
