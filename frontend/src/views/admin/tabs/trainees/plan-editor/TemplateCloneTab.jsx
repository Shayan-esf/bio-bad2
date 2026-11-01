import React from 'react'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'

export default function TemplateCloneTab({ routineBank, onCloneFromTemplate }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      <div style={{ fontSize: 12, color: 'var(--label-2)', marginBottom: 6 }}>
        می‌توانید روتین‌های استاندارد ثبت‌شده در سیستم را مستقیماً برای این شاگرد کپی و سپس شخصی‌سازی کنید:
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 12 }}>
        {routineBank.map(tmpl => (
          <div
            key={tmpl.id}
            style={{
              padding: 14,
              borderRadius: 12,
              background: 'var(--surface-2)',
              border: '1px solid var(--sep)',
            }}
          >
            <div style={{ fontSize: 14, fontWeight: 800, color: 'var(--label)', marginBottom: 4 }}>
              {tmpl.nameFa || tmpl.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-2)', marginBottom: 8 }}>
              {tmpl.description || 'برنامه جامع ورزشی طراحی شده توسط تیم مربیگری بیوپاد'}
            </div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--label-3)', marginBottom: 12 }}>
              {toPersianDigits((tmpl.routines || []).length)} روز تمرینی در هفته
            </div>

            <button
              type="button"
              className="btn primary"
              onClick={() => onCloneFromTemplate(tmpl)}
              style={{ fontSize: 11, padding: '5px 12px', width: '100%' }}
            >
              جایگزینی روزهای تمرینی با این الگو
            </button>
          </div>
        ))}
      </div>
    </div>
  )
}
