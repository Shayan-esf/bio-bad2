// Pure state builders and payload/validation helpers for the admin exercise form. The modal keeps
// the React state itself; this module only answers "what are the starting values", "is this form
// submittable" and "what goes on the wire", so both stay testable without a renderer.

function initialPrimaries(existing) {
  if (Array.isArray(existing?.primaries) && existing.primaries.length) return [...existing.primaries]
  return existing?.tg ? [existing.tg] : ['chest']
}

function initialSecondaries(existing) {
  if (Array.isArray(existing?.secondaries) && existing.secondaries.length) return [...existing.secondaries]
  if (Array.isArray(existing?.sm) && existing.sm.length) return [...existing.sm]
  return []
}

function initialInstructions(existing) {
  if (Array.isArray(existing?.instructions) && existing.instructions.length) return [...existing.instructions]
  if (Array.isArray(existing?.st) && existing.st.length) return [...existing.st]
  return ['']
}

// Cues and mistakes are edited as one tip per line, so an array from the catalog is joined back.
function initialLines(existing, key) {
  if (Array.isArray(existing?.[key])) return existing[key].join('\n')
  return existing?.[key] || ''
}

export function initialExerciseForm(existing) {
  return {
    // Fields: Basic
    n: existing?.n || '',
    nameFa: existing?.nameFa || existing?.fa || '',
    id: existing?.id || '',
    bp: existing?.bp || 'chest',
    eq: existing?.eq || 'barbell',
    cat: existing?.cat || 'strength',
    difficulty: existing?.difficulty || 'intermediate',

    // Fields: Anatomy
    tg: existing?.tg || 'chest',
    primaries: initialPrimaries(existing),
    secondaries: initialSecondaries(existing),

    // Fields: Instructions
    desc: existing?.desc || existing?.description || '',
    instructions: initialInstructions(existing),
    cues: initialLines(existing, 'cues'),
    mistakes: initialLines(existing, 'mistakes'),

    // Fields: Parameters & Media
    tempo: existing?.tempo || '',
    rest: existing?.rest || 60,
    dbLoad: existing?.dbLoad || '',
    img: existing?.img || '',
    gif: existing?.gif || '',
    url: existing?.url || '',
  }
}

// Auto-generated identifier for a new exercise, derived from its canonical English name.
export function slugExerciseId(n) {
  const slug = n.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').slice(0, 32)
  return `ex_${slug}`
}

// First failing rule wins; the message is shown as a toast and the modal jumps to the basic tab.
export function validateExerciseForm({ cleanN, cleanFa, bp, eq }) {
  if (!cleanFa) return 'لطفاً نام فارسی حرکت را وارد کنید'
  if (!cleanN) return 'لطفاً نام انگلیسی حرکت را وارد کنید'
  if (!bp) return 'لطفاً بخش اصلی بدن را انتخاب کنید'
  if (!eq) return 'لطفاً تجهیزات حرکت را انتخاب کنید'
  return null
}

export function buildExercisePayload({
  id,
  n,
  nameFa,
  bp,
  eq,
  cat,
  difficulty,
  tg,
  primaries,
  secondaries,
  desc,
  instructions,
  cues,
  mistakes,
  tempo,
  rest,
  dbLoad,
  img,
  gif,
  url,
}) {
  const cleanN = n.trim()
  const cleanFa = nameFa.trim()
  return {
    id: id.trim() || undefined,
    n: cleanN,
    nameFa: cleanFa,
    fa: cleanFa,
    bp,
    eq,
    cat,
    difficulty,
    tg: tg || primaries[0] || bp,
    primaries: primaries.length ? primaries : [tg || bp],
    secondaries,
    sm: secondaries,
    desc: desc.trim(),
    instructions: instructions.map(s => s.trim()).filter(Boolean),
    cues: cues.split('\n').map(s => s.trim()).filter(Boolean),
    mistakes: mistakes.split('\n').map(s => s.trim()).filter(Boolean),
    tempo: tempo.trim(),
    rest: Number(rest) || 60,
    dbLoad,
    img: img.trim(),
    gif: gif.trim(),
    url: url.trim(),
  }
}

export function nextExerciseTab(activeTab) {
  if (activeTab === 'basic') return 'anatomy'
  if (activeTab === 'anatomy') return 'instructions'
  if (activeTab === 'instructions') return 'media'
  return activeTab
}

// Step list and muscle-pill updaters, written as updater factories so the caller stays a setter.
export const appendInstructionStep = prev => [...prev, '']

export const removeInstructionStep = idx => prev => prev.filter((_, i) => i !== idx)

export const changeInstructionStep = (idx, val) => prev => {
  const copy = [...prev]
  copy[idx] = val
  return copy
}

export const toggleListValue = m => prev => (prev.includes(m) ? prev.filter(x => x !== m) : [...prev, m])
