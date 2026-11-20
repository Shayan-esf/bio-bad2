import { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import CoachAboutMeSectionManager from '@domains/coaching/features/profile/components/CoachAboutMeSectionManager.jsx'
import { SERVICE_PRESETS } from '@domains/coaching/lib/coach-media.js'
import { SectionCard, TextInput } from '../CoachEditorControls.jsx'

function ServicesManager({ form }) {
  const [draft, setDraft] = useState('')

  const add = () => {
    if (!draft.trim()) return
    form.addService(draft)
    setDraft('')
  }

  return (
    <SectionCard
      title="خدمات کلیدی مربی"
      subtitle="حداقل ۳ خدمت ثبت کنید؛ این موارد در بخش «چه چیزی دریافت می‌کنید» صفحه مربی نمایش داده می‌شوند."
      icon="checkCircle"
      tone="var(--green)"
    >
      {form.services.length > 0 && (
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 12 }}>
          {form.services.map((service, index) => (
            <span
              key={`${service}-${index}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 5,
                padding: '5px 8px 5px 10px',
                borderRadius: 999,
                background: 'color-mix(in srgb, var(--green) 10%, transparent)',
                color: 'var(--label)',
                fontSize: 11.5,
                fontWeight: 700,
              }}
            >
              <Icon name="check" size={11} />
              <span>{service}</span>
              <button
                type="button"
                onClick={() => form.removeService(index)}
                style={{ border: 0, background: 'transparent', color: 'var(--label-3)', cursor: 'pointer', padding: 0, display: 'flex' }}
                title="حذف خدمت"
              >
                <Icon name="xmark" size={11} />
              </button>
            </span>
          ))}
        </div>
      )}

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        <div style={{ flex: '1 1 220px', minWidth: 200 }}>
          <TextInput
            value={draft}
            onChange={setDraft}
            placeholder="خدمت جدید را بنویسید..."
            onKeyDown={e => {
              if (e.key === 'Enter') {
                e.preventDefault()
                add()
              }
            }}
          />
        </div>
        <button type="button" className="ce-btn ce-btn-primary" onClick={add}>
          <Icon name="plus" size={13} />
          <span>افزودن</span>
        </button>
      </div>

      <div style={{ marginTop: 10 }}>
        <div style={{ fontSize: 10.5, fontWeight: 800, color: 'var(--label-3)', marginBottom: 6 }}>
          پیشنهادهای آماده (برای افزودن یا حذف کلیک کنید):
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {SERVICE_PRESETS.map(preset => {
            const isOn = form.services.includes(preset)
            return (
              <button
                key={preset}
                type="button"
                onClick={() => form.toggleService(preset)}
                className={'ce-pill' + (isOn ? ' is-on' : '')}
              >
                {isOn ? '✓ ' : '+ '}
                {preset}
              </button>
            )
          })}
        </div>
      </div>
    </SectionCard>
  )
}

export default function CoachAboutTab({ form }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <SectionCard
        title="معرفی حرفه‌ای و کارت‌های درباره مربی"
        subtitle="متن آزاد و فیلدهای ساختاریافته با هم صفحه «درباره مربی» را می‌سازند."
        icon="note"
        tone="var(--acc)"
      >
        <CoachAboutMeSectionManager
          bio={form.bio}
          setBio={form.setBio}
          aboutStructured={form.aboutStructured}
          setAboutStructured={form.setAboutStructured}
          toast={form.toast}
        />
      </SectionCard>

      <ServicesManager form={form} />
    </div>
  )
}
