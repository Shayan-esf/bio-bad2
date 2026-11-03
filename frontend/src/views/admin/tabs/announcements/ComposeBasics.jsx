import React from 'react'

export default function ComposeBasics({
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
}) {
  return (
    <>
      {/* Title */}
      <div>
        <label style={{ display: 'block', fontSize: 12.5, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
          عنوان اعلان و تیتر نوتیفیکیشن *
        </label>
        <input
          type="text"
          value={title}
          onChange={e => setTitle(e.target.value)}
          placeholder="مثال: آغاز جشنواره بهاره اشتراک بیوپاد پلاس با ۴۰٪ تخفیف"
          style={{
            width: '100%',
            padding: '11px 14px',
            borderRadius: 12,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            color: 'var(--label)',
            fontSize: 13.5,
          }}
          required
        />
      </div>

      {/* Content */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <label style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--label-2)' }}>
            متن پیام و جزئیات اعلان *
          </label>
          <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
            {content.length > 120 ? 'متن طولانی (دکمه مشاهده کامل فعال خواهد شد)' : 'متن کوتاه'}
          </span>
        </div>
        <textarea
          rows={4}
          value={content}
          onChange={e => setContent(e.target.value)}
          placeholder="متن کامل پیام را اینجا بنویسید. اگر متن طولانی باشد، کاربر دکمه مشاهده کامل را می‌زند تا متن به صورت آکاردئونی یا پاپ‌آپ باز شود..."
          style={{
            width: '100%',
            padding: '12px 14px',
            borderRadius: 12,
            border: '1px solid var(--sep)',
            background: 'var(--surface-2)',
            color: 'var(--label)',
            fontSize: 13,
            lineHeight: '1.6',
            resize: 'vertical',
          }}
          required
        />
      </div>

      {/* Grid 1: Category & Priority */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            نوع و دسته‌بندی اعلان
          </label>
          <select
            value={category}
            onChange={e => setCategory(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 11,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <option value="update">✨ بروزرسانی سیستم و امکانات جدید</option>
            <option value="alert">⚠️ هشدار امنیتی و اطلاعیه ضروری</option>
            <option value="maintenance">🔧 تعمیرات سرور و سرویس‌دهی</option>
            <option value="promo">⭐ جشنواره، تخفیف و اشتراک</option>
            <option value="event">🏆 چالش ورزشی و مسابقات بیوپاد</option>
            <option value="training">💪 پروتکل تمرین، بازیابی و تغذیه</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            سطح اولویت اعلان
          </label>
          <select
            value={priority}
            onChange={e => setPriority(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 11,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <option value="normal">عادی (نمایش استاندارد)</option>
            <option value="urgent">فوری و اولویت بالا (هایلایت پررنگ ⚡)</option>
          </select>
        </div>
      </div>

      {/* Grid 2: Display Mode & Target Audience */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14 }}>
        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            حالت کامپوننت و قالب نمایش سمت کاربر
          </label>
          <select
            value={displayMode}
            onChange={e => setDisplayMode(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 11,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <option value="banner">📌 بنر بالای صفحه (استاندارد با مشاهده کامل)</option>
            <option value="card_highlight">✨ کارت برجسته گرادیانت (ویترین نئونی)</option>
            <option value="modal_popup">🪟 پاپ‌آپ / دیالوگ تمام صفحه (ورود کاربر)</option>
            <option value="ticker">⚡ نوار باریک فوری (تیکر مینیمال بالای صفحه)</option>
          </select>
        </div>

        <div>
          <label style={{ display: 'block', fontSize: 12, fontWeight: 700, color: 'var(--label-2)', marginBottom: 6 }}>
            گروه مخاطبان هدف (Target Audience)
          </label>
          <select
            value={targetAudience}
            onChange={e => setTargetAudience(e.target.value)}
            style={{
              width: '100%',
              padding: '10px 12px',
              borderRadius: 11,
              border: '1px solid var(--sep)',
              background: 'var(--surface-2)',
              color: 'var(--label)',
              fontSize: 12.5,
              fontWeight: 600,
            }}
          >
            <option value="all">🌐 همه کاربران و مربیان (سراسری)</option>
            <option value="athletes">🏃 فقط ورزشکاران و کاربران عمومی</option>
            <option value="coaches">🏋️ فقط مربیان و مدیران باشگاه‌ها</option>
            <option value="premium">💎 فقط مشترکین ویژه (پلاس و پرمیوم)</option>
            <option value="free">🌱 فقط کاربران رایگان و پلن پایه</option>
          </select>
        </div>
      </div>
    </>
  )
}