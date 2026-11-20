import React, { useEffect, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { categoryOptionsFor, tagOptionsFor } from '../lib/shop-settings.js'
import OptionListEditor from './product-form/OptionListEditor.jsx'

export default function AdminShopTaxonomyPanel({ settings, saving = false, onSave }) {
  const [categories, setCategories] = useState(() => categoryOptionsFor(settings))
  const [tags, setTags] = useState(() => tagOptionsFor(settings))
  const [hasChanges, setHasChanges] = useState(false)

  useEffect(() => {
    setCategories(categoryOptionsFor(settings))
    setTags(tagOptionsFor(settings))
    setHasChanges(false)
  }, [settings])

  const handleCategoriesChange = next => {
    setCategories(next)
    setHasChanges(true)
  }

  const handleTagsChange = next => {
    setTags(next)
    setHasChanges(true)
  }

  const handleSave = () => {
    onSave({
      ...(settings || {}),
      categories,
      tags
    })
    setHasChanges(false)
  }

  return (
    <div className="space-y-4">
      {/* Intro pitch card */}
      <div className="rounded-2xl border border-purple-500/20 bg-purple-500/5 p-3.5">
        <div className="flex items-center gap-2 text-[12px] font-black text-[var(--label)]">
          <Icon name="tag" size={16} className="text-purple-600 dark:text-purple-400" />
          <span>مدیریت دسته‌بندی‌ها و برچسب‌های فروشگاه</span>
        </div>
        <p className="mt-1 text-[11px] font-medium leading-relaxed text-[var(--label-2)]">
          دسته‌ها و برچسب‌های تعریف‌شده در اینجا بلافاصله در فیلترهای نوار بالای فروشگاه، چیپ‌های اسکرول و فرم ثبت محصول برای مدیر و مربیان ظاهر می‌شوند.
        </p>
      </div>

      {/* Categories Card */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
              <Icon name="grid" size={14} />
            </span>
            <div>
              <h3 className="text-[12.5px] font-black text-[var(--label)]">دسته‌بندی‌های کالا</h3>
              <span className="text-[10px] font-medium text-[var(--label-3)]">
                {toPersianDigits(categories.length)} دسته‌بندی فعال
              </span>
            </div>
          </div>
        </div>

        <p className="mt-2.5 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
          شناسه یکتا (انگلیسی) و عنوان فارسی را وارد کنید. با زدن دکمه «افزودن» دسته به لیست اضافه می‌شود.
        </p>

        <div className="mt-3">
          <OptionListEditor
            items={categories}
            onChange={handleCategoriesChange}
            idPlaceholder="مثال: vitamins"
            labelPlaceholder="عنوان فارسی (مثال: ویتامین‌ها و املاح)"
            addLabel="افزودن دسته"
            emptyHint="هنوز دسته‌بندی اضافه‌نشده است."
          />
        </div>
      </div>

      {/* Tags Card */}
      <div className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 shadow-xs">
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-blue-400">
              <Icon name="sparkles" size={14} />
            </span>
            <div>
              <h3 className="text-[12.5px] font-black text-[var(--label)]">برچسب‌ها و تگ‌ها (Tags)</h3>
              <span className="text-[10px] font-medium text-[var(--label-3)]">
                {toPersianDigits(tags.length)} برچسب فعال
              </span>
            </div>
          </div>
        </div>

        <p className="mt-2.5 text-[10.5px] font-medium leading-relaxed text-[var(--label-3)]">
          برچسب‌هایی مانند «ویژه ریکاوری»، «چربی‌سوز»، «بدون قند» برای فیلتر و جستجوی دقیق‌تر کاربران:
        </p>

        <div className="mt-3">
          <OptionListEditor
            items={tags}
            onChange={handleTagsChange}
            idPlaceholder="مثال: sugar_free"
            labelPlaceholder="عنوان فارسی (مثال: بدون قند)"
            addLabel="افزودن برچسب"
            emptyHint="هنوز برچسبی تعریف نشده است."
          />
        </div>
      </div>

      {/* Save action bar */}
      <div className="sticky bottom-4 z-20 flex items-center justify-between gap-3 rounded-2xl border border-[var(--border)] bg-[var(--surface)]/95 p-3 shadow-lg backdrop-blur-md">
        <div className="text-[11px] font-bold text-[var(--label-2)]">
          {hasChanges ? (
            <span className="text-amber-600 dark:text-amber-400">تغییرات ذخیره‌نشده دارید</span>
          ) : (
            <span>همه تغییرات با سرور همگام است</span>
          )}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={handleSave}
          className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl bg-purple-600 px-4 text-[12px] font-black text-white shadow-xs transition-transform hover:bg-purple-700 active:scale-95 disabled:opacity-50"
        >
          {saving ? (
            <span>در حال ذخیره...</span>
          ) : (
            <>
              <Icon name="check" size={14} />
              <span>ذخیره تغییرات دسته‌ها و تگ‌ها</span>
            </>
          )}
        </button>
      </div>
    </div>
  )
}
