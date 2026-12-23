import Icon from '@shared/ui/Icon.jsx'
import { useState, useMemo } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { CoachChallengeProgramEditor } from '@domains/coaching/index.js'
import { ThirtyDayChallengeFlow } from '@domains/today/index.js'
import { CATEGORY_OPTIONS, inputStyle } from './challenge-form-constants.js'
import ChallengeAttachmentsSection from './ChallengeAttachmentsSection.jsx'
import ChallengeInfoFields from './ChallengeInfoFields.jsx'
import { ChallengeFormFooter } from './ChallengeFormFooterAndMeta.jsx'

export function ThirtyDayChallengeFormModal({ challenge, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const [form, setForm] = useState(() => ({
    title: challenge?.title || '',
    subtitle: challenge?.subtitle || '',
    badge: challenge?.badge || '',
    badgeTone: challenge?.badgeTone || 'amber',
    category: challenge?.category || 'fat_loss',
    categoryLabel: challenge?.categoryLabel || '',
    level: challenge?.level || '',
    durationDays: challenge?.durationDays ?? 30,
    daysPerWeek: challenge?.daysPerWeek ?? 4,
    sessionMinutes: challenge?.sessionMinutes ?? 35,
    participantsCount: challenge?.participantsCount ?? 0,
    equipment: challenge?.equipment || '',
    image: challenge?.image || '',
    gif: challenge?.gif || '',
    videoUrl: challenge?.videoUrl || '',
    price: challenge?.price ?? 0,
    accentColor: challenge?.accentColor || '#f59e0b',
    gradient: challenge?.gradient || '',
    tags: Array.isArray(challenge?.tags) ? challenge.tags.join('، ') : '',
    highlights: Array.isArray(challenge?.highlights) ? challenge.highlights.join('\n') : '',
    active: challenge ? challenge.active !== false : true,
  }))
  const [activeTab, setActiveTab] = useState('all')
  const [previewOpen, setPreviewOpen] = useState(false)
  const [program, setProgram] = useState(() => challenge?.program ? JSON.parse(JSON.stringify(challenge.program)) : {
    days: Array.from({ length: challenge?.daysPerWeek || 4 }, (_, i) => ({
      id: `day_${i + 1}`,
      title: '',
      targetMuscles: '',
      rest: false,
      rounds: 2,
      exercises: [],
      note: '',
    })),
    notes: '',
  })
  const [attachments, setAttachments] = useState(() => (Array.isArray(challenge?.attachments) ? challenge.attachments.map(a => ({ ...a })) : []))
  const [saving, setSaving] = useState(false)

  const set = (key, val) => setForm(prev => ({ ...prev, [key]: val }))
  const splitList = raw => raw.split(/[,،\n]/).map(t => t.trim()).filter(Boolean)

  const addAttachment = () => setAttachments(prev => [...prev, { id: `att_${Date.now()}`, title: '', url: '', description: '', type: 'pdf', isPreview: false }])
  const updateAttachment = (index, patch) => setAttachments(prev => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)))
  const removeAttachment = index => setAttachments(prev => prev.filter((_, i) => i !== index))

  const buildPayload = () => ({
    title: form.title,
    subtitle: form.subtitle,
    badge: form.badge,
    badgeTone: form.badgeTone || 'amber',
    category: form.category,
    categoryLabel: form.categoryLabel || CATEGORY_OPTIONS.find(c => c.value === form.category)?.label,
    level: form.level,
    durationDays: Math.min(120, Math.max(7, Math.round(Number(form.durationDays) || 30))),
    daysPerWeek: Number(form.daysPerWeek) || 4,
    sessionMinutes: Number(form.sessionMinutes) || 35,
    participantsCount: Math.max(0, Math.round(Number(form.participantsCount) || 0)),
    equipment: form.equipment,
    image: form.image,
    gif: form.gif,
    videoUrl: form.videoUrl.trim(),
    price: Math.max(0, Math.round(Number(form.price) || 0)),
    accentColor: form.accentColor,
    gradient: form.gradient,
    tags: splitList(form.tags),
    highlights: form.highlights.split(/\n+/).map(t => t.trim()).filter(Boolean),
    program: program?.days?.some(d => d.rest || (d.exercises || []).length > 0) ? program : null,
    attachments: attachments.filter(a => a.title?.trim() || a.url?.trim()),
    active: form.active,
  })

  const previewChallenge = useMemo(
    () => ({ id: challenge?.id || 'preview_ch', ...buildPayload(), title: form.title || 'عنوان چالش' }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [form, challenge?.id, program, attachments]
  )

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast('لطفاً عنوان چالش را وارد کنید')
      return
    }
    try {
      setSaving(true)
      await api('/api/admin/thirty-day-challenges/save', {
        method: 'POST',
        body: JSON.stringify({ id: challenge?.id || undefined, ...buildPayload() }),
      })
      toast(challenge ? 'چالش ۳۰ روزه با موفقیت بروزرسانی شد' : 'چالش ۳۰ روزه جدید با موفقیت ایجاد شد')
      onSaved()
      onClose()
    } catch (err) {
      toast(err.message || 'خطا در ذخیره چالش')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div
      className="adm-modal"
      style={{
        width: 'min(92vw, 560px)',
        maxHeight: 'min(90vh, calc(100dvh - 24px))',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        direction: 'rtl',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', borderBottom: '1px solid var(--sep)', background: 'var(--surface-2)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ width: 34, height: 34, borderRadius: 10, background: 'color-mix(in srgb, var(--acc) 15%, transparent)', color: 'var(--acc)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="trophy" size={17} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {challenge ? 'ویرایش چالش ۳۰ روزه' : 'ایجاد چالش ۳۰ روزه جدید'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
              کاتالوگ چالش‌های آماده صفحه امروز
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button type="button" onClick={onClose} style={{ background: 'transparent', border: 'none', color: 'var(--label-3)', cursor: 'pointer', padding: 4, order: 2 }}>
            <Icon name="xmark" size={18} />
          </button>
          <button
            type="button"
            onClick={() => setPreviewOpen(true)}
            style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 12px', borderRadius: 10,
              background: 'color-mix(in srgb, var(--acc) 12%, transparent)', color: 'var(--acc)',
              border: '1px solid color-mix(in srgb, var(--acc) 30%, transparent)',
              fontSize: 12, fontWeight: 800, cursor: 'pointer', order: 1,
            }}
          >
            <Icon name="eye" size={14} />
            <span>پیش‌نمایش صفحه چالش</span>
          </button>
        </div>
      </div>

      <div style={{ display: 'flex', borderBottom: '1px solid var(--sep)', background: 'var(--surface)', padding: '0 16px', overflowX: 'auto', gap: 8 }}>
        {[
          { id: 'all', icon: 'layers', label: 'همه بخش‌ها' },
          { id: 'info', icon: 'info', label: 'مشخصات و کاور' },
          { id: 'program', icon: 'dumbbell', label: 'برنامه روزها (صفحه دوره)', badge: `${toPersianDigits(program.days.length)} روز`, badgeColor: 'var(--acc)' },
          { id: 'attachments', icon: 'fileText', label: 'فایل‌ها و مستندات', badge: attachments.length > 0 ? toPersianDigits(attachments.length) : null, badgeColor: '#3b82f6' },
        ].map(tab => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'flex', alignItems: 'center', gap: 6, padding: '10px 12px', border: 'none',
              borderBottom: activeTab === tab.id ? '2px solid var(--acc)' : '2px solid transparent',
              background: 'transparent', color: activeTab === tab.id ? 'var(--acc)' : 'var(--label-3)',
              fontSize: 12, fontWeight: 800, cursor: 'pointer',
            }}
          >
            <Icon name={tab.icon} size={13} />
            <span>{tab.label}</span>
            {tab.badge && (
              <span style={{ borderRadius: 10, background: `color-mix(in srgb, ${tab.badgeColor} 15%, transparent)`, padding: '1px 6px', fontSize: 10, fontWeight: 800, color: tab.badgeColor }}>
                {tab.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} style={{ padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
        {(activeTab === 'all' || activeTab === 'info') && (
          <ChallengeInfoFields form={form} setForm={setForm} set={set} challenge={challenge} />
        )}

        {(activeTab === 'all' || activeTab === 'program') && (
          <div style={{ borderRadius: 14, border: '1px solid color-mix(in srgb, var(--acc) 25%, transparent)', background: 'color-mix(in srgb, var(--acc) 6%, transparent)', padding: '14px' }}>
            <CoachChallengeProgramEditor program={program} onChange={setProgram} />
          </div>
        )}

        {(activeTab === 'all' || activeTab === 'attachments') && (
          <ChallengeAttachmentsSection
            attachments={attachments}
            addAttachment={addAttachment}
            updateAttachment={updateAttachment}
            removeAttachment={removeAttachment}
            inputStyle={inputStyle}
          />
        )}

        <ChallengeFormFooter onClose={onClose} saving={saving} isEdit={Boolean(challenge)} />
      </form>

      {previewOpen && <ThirtyDayChallengeFlow challenge={previewChallenge} close={() => setPreviewOpen(false)} />}
    </div>
  )
}
