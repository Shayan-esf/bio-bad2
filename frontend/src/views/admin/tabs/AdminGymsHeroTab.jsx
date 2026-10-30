import React, { useState, useEffect } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { mergeHero, mergePromos } from '@views/settings/gyms/connected-gyms-data.js'

export default function AdminGymsHeroTab() {
  const toast = useUI(s => s.toast)
  const [hero, setHero] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    ;(async () => {
      try {
        const res = await api('/api/gyms/hero')
        setHero({
          ...mergeHero(res?.hero),
          metrics: Array.isArray(res?.hero?.metrics) ? res.hero.metrics : [],
          promos: mergePromos(res?.hero?.promos),
        })
      } catch (err) {
        toast(err.message || 'خطا در دریافت تنظیمات هدر')
        setHero({ ...mergeHero(null), metrics: [], promos: mergePromos(null) })
      } finally {
        setLoading(false)
      }
    })()
  }, [])

  const setField = (key, value) => setHero(h => ({ ...h, [key]: value }))
  const setPromoField = (id, key, value) => setHero(h => ({
    ...h,
    promos: h.promos.map(p => (p.id === id ? { ...p, [key]: value } : p)),
  }))

  const save = async () => {
    try {
      setSaving(true)
      await api('/api/admin/gyms/hero/save', {
        method: 'POST',
        body: JSON.stringify({
          enabled: Boolean(hero.enabled),
          title: hero.title,
          badge: hero.badge || '',
          subtitle: hero.subtitle,
          footerNote: hero.footerNote || '',
          metrics: (hero.metrics || []).slice(0, 4),
          promos: (hero.promos || []).map(({ id, tag, title, desc }) => ({ id, tag, title, desc })),
        }),
      })
      toast('هدر و بنرهای باشگاه‌های همکار بروزرسانی شد.')
    } catch (err) {
      toast(err.message || 'خطا در ذخیره تنظیمات هدر')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="text-center py-16 text-xs text-[var(--label-3)] font-medium">درحال بارگذاری تنظیمات هدر…</div>
  }

  return (
    <div className="flex flex-col gap-4 font-sans text-start max-w-3xl">
      {/* Explainer */}
      <div className="p-3.5 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-[11.5px] text-[var(--label-2)] font-medium leading-relaxed">
        این بخش متن‌های صفحه‌ی «باشگاه‌های همکار بیوپاد» (در تنظیمات کاربران) را مدیریت می‌کند:
        تیتر و ویژگی‌های هدر، پانوشت اختیاری، و متن هر سه اسلاید بنر چرخشی.
      </div>

      {/* Enabled toggle */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs">
        <div>
          <div className="text-xs font-black text-[var(--label)]">نمایش هدر</div>
          <div className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5">
            در صورت خاموش بودن، فقط بنرها و لیست باشگاه‌ها نمایش داده می‌شود.
          </div>
        </div>
        <button
          type="button"
          onClick={() => setField('enabled', !hero.enabled)}
          className={`w-11 h-6 rounded-full relative transition-colors cursor-pointer ${hero.enabled ? 'bg-blue-600' : 'bg-[var(--surface-3)] border border-[var(--sep)]'}`}
          aria-pressed={hero.enabled}
        >
          <span
            className={`absolute top-0.5 w-5 h-5 rounded-full bg-white shadow transition-all ${
              hero.enabled ? 'start-5.5' : 'start-0.5'
            }`}
          />
        </button>
      </div>

      {/* Header copy */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div className="text-xs font-black text-[var(--label)]">متن‌های هدر</div>
        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            برچسب کوچک بالای تیتر (اختیاری)
          </label>
          <input
            type="text"
            value={hero.badge || ''}
            onChange={e => setField('badge', e.target.value)}
            maxLength={80}
            placeholder="مثلاً: ویژگی‌های شبکه"
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">تیتر اصلی</label>
          <input
            type="text"
            value={hero.title || ''}
            onChange={e => setField('title', e.target.value)}
            maxLength={80}
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            ویژگی‌های بیوپاد (زیر تیتر، با «·» جدا کنید)
          </label>
          <textarea
            value={hero.subtitle || ''}
            onChange={e => setField('subtitle', e.target.value)}
            rows={2}
            maxLength={240}
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none resize-none"
          />
        </div>
        <div>
          <label className="block text-[11px] font-bold text-[var(--label-2)] mb-1">
            پانوشت اختیاری (بجای «باشگاه فعال فعلی شما» — خالی بماند، همان حالت پیش‌فرض نشان داده می‌شود)
          </label>
          <input
            type="text"
            value={hero.footerNote || ''}
            onChange={e => setField('footerNote', e.target.value)}
            maxLength={120}
            placeholder="مثلاً: تابستان، ثبت‌نام باشگاه‌ها با ۲۰٪ تخفیف"
            className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none"
          />
        </div>
      </div>

      {/* Promo slides */}
      <div className="p-4 rounded-2xl bg-[var(--surface)] border border-[var(--sep)] shadow-xs space-y-3">
        <div>
          <div className="text-xs font-black text-[var(--label)]">متن بنرهای چرخشی</div>
          <div className="text-[10.5px] text-[var(--label-3)] font-medium mt-0.5">
            گرادیان و آیکن هر اسلاید ثابت است؛ فقط متن‌ها قابل ویرایش‌اند. خالی گذاشتن هر متن، متن پیش‌فرض را برمی‌گرداند.
          </div>
        </div>

        {hero.promos.map((promo, index) => (
          <div key={promo.id} className="p-3 rounded-2xl border border-[var(--sep)] bg-[var(--surface-2)]/60 space-y-2.5">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-lg bg-blue-500/15 text-blue-700 dark:text-blue-300 flex items-center justify-center text-[10px] font-black shrink-0">
                {toPersianDigits(index + 1)}
              </span>
              <span className="text-[11.5px] font-black text-[var(--label)] truncate">
                {promo.title || 'اسلاید بدون عنوان'}
              </span>
              {promo.id === 'partners' && (
                <span className="text-[9.5px] font-bold text-[var(--label-3)] ms-auto shrink-0">
                  همراه با دکمه «ثبت باشگاه»
                </span>
              )}
            </div>

            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">برچسب بالای تیتر</label>
              <input
                type="text"
                value={promo.tag || ''}
                onChange={e => setPromoField(promo.id, 'tag', e.target.value)}
                maxLength={80}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">تیتر</label>
              <input
                type="text"
                value={promo.title || ''}
                onChange={e => setPromoField(promo.id, 'title', e.target.value)}
                maxLength={80}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] outline-none"
              />
            </div>
            <div>
              <label className="block text-[10.5px] font-bold text-[var(--label-2)] mb-1">توضیح</label>
              <textarea
                value={promo.desc || ''}
                onChange={e => setPromoField(promo.id, 'desc', e.target.value)}
                rows={2}
                maxLength={240}
                className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] outline-none resize-none"
              />
            </div>
          </div>
        ))}
      </div>

      {/* Save */}
      <div className="flex items-center justify-end">
        <button
          type="button"
          onClick={save}
          disabled={saving}
          className="px-5 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[12.5px] font-black shadow-md shadow-blue-600/25 cursor-pointer"
        >
          {saving ? 'درحال ذخیره…' : 'ذخیره تنظیمات هدر'}
        </button>
      </div>
    </div>
  )
}
