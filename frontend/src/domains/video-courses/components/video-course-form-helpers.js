/* Presets and initial state mapper for VideoCourseForm. */
export const EMPTY = {
  title: '',
  subtitle: '',
  description: '',
  badge: '',
  category: '',
  categoryLabel: '',
  level: '',
  coverImage: '',
  introVideoUrl: '',
  price: '',
  accentColor: '#155dfc',
}

export const CATEGORY_PRESETS = [
  { id: 'strength', label: 'قدرتی' },
  { id: 'fat_loss', label: 'چربی‌سوزی' },
  { id: 'cardio', label: 'هوازی' },
  { id: 'mobility', label: 'انعطاف و اصلاحی' },
  { id: 'core', label: 'میان‌تنه' },
  { id: 'nutrition', label: 'تغذیه ورزشی' },
]

export const LEVEL_PRESETS = ['مبتدی', 'متوسط', 'پیشرفته', 'همه سطوح']
export const PRICE_PRESETS = [0, 99000, 199000, 390000]
export const ACCENT_SWATCHES = ['#155dfc', '#15803d', '#7131f5', '#f97316', '#ec4899', '#0ea5e9']

let localKey = 0
export const nextKey = () => `s_${++localKey}`

export const splitList = value => String(value || '').split(/[,،]/).map(item => item.trim()).filter(Boolean)

export const inputClass = 'w-full rounded-xl border border-[var(--border)] bg-[var(--surface-2)] px-3 py-2 text-[12px] font-bold text-[var(--label)] outline-hidden transition-colors focus:border-blue-500'
export const areaClass = `${inputClass} min-h-[78px] resize-y leading-relaxed`

export function fromInitial(initial) {
  if (!initial) return { fields: { ...EMPTY }, tags: '', highlights: '', faqs: [], sessions: [], attachments: [] }
  const fields = {}
  for (const key of Object.keys(EMPTY)) {
    fields[key] = initial[key] === undefined || initial[key] === null ? EMPTY[key] : String(initial[key])
  }
  if (fields.price === '0') fields.price = ''
  return {
    fields,
    tags: (initial.tags || []).join('، '),
    highlights: (initial.highlights || []).join('، '),
    faqs: (initial.faqs || []).map(faq => ({ q: faq.q || '', a: faq.a || '' })),
    sessions: (initial.sessions || []).map(session => ({
      _key: nextKey(),
      title: session.title || '',
      chapter: session.chapter || '',
      description: session.description || '',
      videoUrl: session.videoUrl || '',
      textContent: session.textContent || '',
      attachmentUrl: session.attachmentUrl || '',
      attachmentTitle: session.attachmentTitle || '',
      attachmentType: session.attachmentType || 'pdf',
      minutes: Math.round((Number(session.durationSec) || 0) / 60) || '',
      isPreview: !!session.isPreview,
    })),
    attachments: (initial.attachments || []).map(att => ({
      _key: nextKey(),
      title: att.title || '',
      url: att.url || '',
      description: att.description || '',
      type: att.type || 'pdf',
      isPreview: !!att.isPreview,
    })),
  }
}

