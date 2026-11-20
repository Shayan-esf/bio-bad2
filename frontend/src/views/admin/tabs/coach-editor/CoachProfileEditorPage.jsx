import { useEffect } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import './coach-editor.css'
import { useCoachEditorForm } from './useCoachEditorForm.js'
import CoachEditorHeader, { CoachEditorTabs } from './CoachEditorHeader.jsx'
import CoachCompletionPanel from './CoachCompletionPanel.jsx'
import CoachIdentityTab from './tabs/CoachIdentityTab.jsx'
import CoachAboutTab from './tabs/CoachAboutTab.jsx'
import CoachMediaTab from './tabs/CoachMediaTab.jsx'
import CoachPricingTab from './tabs/CoachPricingTab.jsx'
import CoachClassesTab from './tabs/CoachClassesTab.jsx'
import CoachCredentialsTab from './tabs/CoachCredentialsTab.jsx'
import CoachCaseStudiesTab from './tabs/CoachCaseStudiesTab.jsx'
import CoachContactTab from './tabs/CoachContactTab.jsx'

const TAB_CONTENT = {
  identity: CoachIdentityTab,
  about: CoachAboutTab,
  media: CoachMediaTab,
  pricing: CoachPricingTab,
  classes: CoachClassesTab,
  credentials: CoachCredentialsTab,
  cases: CoachCaseStudiesTab,
  contact: CoachContactTab,
}

export default function CoachProfileEditorPage({ coach = null, onClose, onSaved }) {
  const form = useCoachEditorForm({ coach, onClose, onSaved })
  const ActiveTab = TAB_CONTENT[form.activeTab] || CoachIdentityTab
  const percent = form.completion.percent

  useEffect(() => {
    document.querySelector('.adm-main-viewport')?.scrollTo?.({ top: 0 })
  }, [])

  return (
    <div className="ce-page">
      <CoachEditorHeader coach={coach} form={form} onClose={onClose} />
      <CoachEditorTabs form={form} />

      <div className="ce-grid">
        <div style={{ minWidth: 0 }}>
          <ActiveTab form={form} />
        </div>
        <CoachCompletionPanel completion={form.completion} onJump={form.jumpToMissing} />
      </div>

      <div className="ce-savebar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
          <span
            style={{
              width: 30,
              height: 30,
              borderRadius: 999,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
              background: percent >= 100
                ? 'color-mix(in srgb, var(--green) 14%, transparent)'
                : 'color-mix(in srgb, var(--acc) 12%, transparent)',
              color: percent >= 100 ? 'var(--green)' : 'var(--acc)',
            }}
          >
            <Icon name={percent >= 100 ? 'checkCircle' : 'sparkles'} size={15} />
          </span>
          <span style={{ fontSize: 11.5, color: 'var(--label-2)', lineHeight: 1.7 }}>
            <strong style={{ color: 'var(--label)' }}>{toPersianDigits(percent)}٪</strong> از پروفایل تکمیل شده است
            {percent < 100 ? ' — موارد باقی‌مانده را از ستون کنار تکمیل کنید.' : ' — آماده انتشار در فهرست مربیان.'}
          </span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button type="button" className="ce-btn ce-btn-soft" onClick={() => onClose?.()} disabled={form.submitting}>
            انصراف
          </button>
          <button
            type="button"
            className="ce-btn ce-btn-primary"
            onClick={() => form.handleSubmit()}
            disabled={form.submitting}
          >
            <Icon name={form.submitting ? 'reset' : 'check'} size={14} />
            <span>{form.submitting ? 'در حال ذخیره...' : form.isEditing ? 'ذخیره و انتشار' : 'ثبت مربی'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
