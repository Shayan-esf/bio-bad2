import { useNavigate } from 'react-router-dom'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CharacterAvatar } from '@domains/companion/index.js'
import { COACH_EDITOR_TABS } from './coach-profile-completion.js'
import { CompletionRing } from './CoachCompletionPanel.jsx'

function StatusBadge({ label, tone, icon }) {
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 4,
        fontSize: 10.5,
        fontWeight: 800,
        padding: '3px 9px',
        borderRadius: 999,
        background: `color-mix(in srgb, ${tone} 13%, transparent)`,
        color: tone,
      }}
    >
      {icon && <Icon name={icon} size={11} />}
      <span>{label}</span>
    </span>
  )
}

export default function CoachEditorHeader({ coach, form, onClose }) {
  const nav = useNavigate()
  const { isEditing, completion, submitting } = form
  const avatar = form.photoUrl || coach?.photoUrl || ''

  return (
    <header className="ce-hero">
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14, minWidth: 0, flex: '1 1 420px' }}>
        <button
          type="button"
          onClick={() => onClose?.()}
          className="ce-btn ce-btn-soft"
          style={{ width: 38, height: 38, padding: 0, borderRadius: 12, flexShrink: 0 }}
          title="بازگشت به فهرست مربیان"
        >
          <Icon name="arrowRight" size={17} />
        </button>

        <div
          style={{
            width: 72,
            height: 72,
            borderRadius: 20,
            overflow: 'hidden',
            background: 'var(--surface-2)',
            border: '1px solid var(--sep)',
            flexShrink: 0,
          }}
        >
          {avatar ? (
            <img src={avatar} alt={form.name || 'مربی'} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (coach?.avatarId || form?.avatarId) ? (
            <CharacterAvatar id={coach?.avatarId || form?.avatarId} size={72} ring={false} />
          ) : (
            <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--label-3)' }}>
              <Icon name="personCircle" size={38} />
            </div>
          )}
        </div>

        <div style={{ minWidth: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, fontSize: 19, fontWeight: 900, color: 'var(--label)' }}>
              {isEditing ? `پروفایل مربی: ${form.name || coach.name}` : 'ثبت مربی جدید در بیوپاد'}
            </h1>
            <StatusBadge
              label={form.status === 'verified' ? 'تاییدشده' : form.status === 'suspended' ? 'معلق' : 'در انتظار تایید'}
              tone={form.status === 'verified' ? 'var(--green)' : form.status === 'suspended' ? 'var(--red)' : 'var(--amber)'}
              icon={form.status === 'verified' ? 'checkCircle' : 'hourglass'}
            />
            {form.showInDedicatedSheet && (
              <StatusBadge label="نمایش در فهرست ویژه" tone="var(--acc)" icon="star" />
            )}
            {form.solarEnabled && form.solarPublic && (
              <StatusBadge label="سولار عمومی" tone="var(--amber)" icon="sun" />
            )}
          </div>

          <div style={{ fontSize: 12.5, color: 'var(--label-2)', marginTop: 5 }}>
            {form.specialty || 'مربی رسمی بیوپاد'}
            {form.location ? ` · ${form.location}` : ''}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 9, flexWrap: 'wrap' }}>
            <span style={{ fontSize: 11, color: 'var(--label-3)' }}>
              {toPersianDigits(completion.doneCount)} از {toPersianDigits(completion.totalCount)} بخش تکمیل شده
            </span>
            {isEditing && coach?.id && (
              <button
                type="button"
                onClick={() => nav(`/coaches/${coach.id}`)}
                className="ce-btn ce-btn-ghost"
                style={{ padding: '3px 8px', fontSize: 11 }}
              >
                <Icon name="arrowUpRight" size={12} />
                <span>مشاهده صفحه عمومی</span>
              </button>
            )}
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginInlineStart: 'auto' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <CompletionRing percent={completion.percent} size={56} />
          <div style={{ fontSize: 10.5, color: 'var(--label-3)', lineHeight: 1.7 }}>
            <div style={{ fontWeight: 800, color: 'var(--label-2)' }}>تکمیل پروفایل</div>
            <div>{completion.percent >= 100 ? 'آماده انتشار' : 'برای جذب بیشتر تکمیل کنید'}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button
            type="button"
            className="ce-btn ce-btn-primary"
            disabled={submitting}
            onClick={() => form.handleSubmit()}
          >
            <Icon name={submitting ? 'reset' : 'check'} size={14} />
            <span>{submitting ? 'در حال ذخیره...' : isEditing ? 'ذخیره و انتشار' : 'ثبت مربی'}</span>
          </button>
          <button type="button" className="ce-btn ce-btn-soft" onClick={() => onClose?.()}>
            انصراف
          </button>
        </div>
      </div>
    </header>
  )
}

export function CoachEditorTabs({ form }) {
  return (
    <div className="ce-tabstrip" role="tablist" aria-label="بخش‌های پروفایل مربی">
      {COACH_EDITOR_TABS.map(tab => {
        const isActive = form.activeTab === tab.id
        const missingCount = form.completion.missingByTab[tab.id] || 0
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => form.setActiveTab(tab.id)}
            className={'ce-tab' + (isActive ? ' is-active' : '')}
          >
            <Icon name={tab.icon} size={14} />
            <span>{tab.label}</span>
            {missingCount > 0 && <span className="ce-tab-dot" title={`${toPersianDigits(missingCount)} مورد تکمیل‌نشده`} />}
          </button>
        )
      })}
    </div>
  )
}
