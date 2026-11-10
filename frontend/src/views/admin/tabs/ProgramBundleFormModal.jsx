import React, { useEffect, useMemo, useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import CustomSelect from '../components/CustomSelect.jsx'

const CATEGORIES = [
  { value: 'hypertrophy', label: 'حجم و هایپرتروفی' },
  { value: 'cutting', label: 'کات و تفکیک' },
  { value: 'wellness', label: 'مفاصل و سلامت' },
  { value: 'keto', label: 'کتوژنیک' },
]

const COLORS = {
  hypertrophy: 'from-blue-600 to-indigo-600',
  cutting: 'from-rose-600 to-orange-600',
  wellness: 'from-emerald-600 to-teal-600',
  keto: 'from-amber-600 to-yellow-600',
}

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 10,
  background: 'var(--surface-2)',
  border: '1.5px solid var(--sep)',
  fontSize: 13,
  color: 'var(--label)',
  outline: 'none',
  boxSizing: 'border-box',
}

const workoutFromRoutine = routine => ({
  splitTitle: routine.nameFa || routine.name || 'روتین تمرینی',
  daysCount: (routine.routines || []).length,
  desc: routine.description || routine.about || '',
  data: (routine.routines || []).map((day, index) => ({
    dayId: day.key || `d_${index}`,
    title: day.name || `جلسه ${index + 1}`,
    targetMuscles: '',
    exercises: (day.exercises || day.ex || []).map(ex => ({
      id: ex.id,
      name: ex.name || '',
      sets: Math.max(1, Number(ex.sets) || 3),
      reps: String(ex.reps ?? '10'),
      load: ex.weight ? `${ex.weight} kg` : (ex.load || ''),
      rpe: ex.rpe || '',
    })).filter(ex => ex.id || ex.name),
  })),
})

const nutritionFromTemplate = template => ({
  title: template.title || 'رژیم انتخابی',
  targetKcal: Number(template.targetCalories) || 0,
  proteinG: Number(template.proteinGrams) || 0,
  carbsG: Number(template.carbsGrams) || 0,
  fatG: Number(template.fatsGrams) || 0,
  desc: template.generalNotes || '',
})

const supplementsFromStack = stack => ({
  title: stack.name || 'استک مکمل',
  items: (stack.supplements || []).map(item => ({
    name: item.name,
    dosage: item.dosage || '',
    timing: item.timing || '',
    method: item.method || '',
  })).filter(item => item.name),
})

export function ProgramBundleFormModal({ bundle, onClose, onSaved }) {
  const toast = useUI(s => s.toast)
  const [form, setForm] = useState(() => ({
    title: bundle?.title || '',
    subtitle: bundle?.subtitle || '',
    badge: bundle?.badge || 'پکیج جامع ادمین',
    category: bundle?.category || 'hypertrophy',
    level: bundle?.level || 'متوسط',
    duration: bundle?.duration || '۸ هفته',
    routineId: bundle?.sourceRoutineId || '',
    dietId: bundle?.sourceDietId || '',
    stackId: bundle?.sourceStackId || '',
    published: bundle ? bundle.published !== false : true,
  }))
  const [sources, setSources] = useState({ routines: [], diets: [], stacks: [] })
  const [loadingSources, setLoadingSources] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let alive = true
    Promise.all([
      api('/api/admin/system-routines'),
      api('/api/admin/diet-templates'),
      api('/api/admin/supplement-stacks'),
    ]).then(([routinesRes, dietsRes, stacksRes]) => {
      if (!alive) return
      setSources({
        routines: routinesRes?.systemRoutines || [],
        diets: dietsRes?.templates || [],
        stacks: stacksRes?.stacks || [],
      })
    }).catch(err => {
      if (alive) toast(err.message || 'دریافت بانک‌های تمرین، رژیم و مکمل ممکن نشد')
    }).finally(() => {
      if (alive) setLoadingSources(false)
    })
    return () => { alive = false }
  }, [toast])

  const set = (key, value) => setForm(prev => ({ ...prev, [key]: value }))

  const routineOptions = useMemo(
    () => sources.routines.map(item => ({ value: item.id, label: item.nameFa || item.name || item.id })),
    [sources.routines]
  )
  const dietOptions = useMemo(
    () => sources.diets.map(item => ({
      value: item.id,
      label: `${item.title || item.id}${item.published === false ? ' (پیش‌نویس)' : ''}`,
    })),
    [sources.diets]
  )
  const stackOptions = useMemo(
    () => sources.stacks.map(item => ({
      value: item.id,
      label: `${item.name || item.id}${item.published === false ? ' (پیش‌نویس)' : ''}`,
    })),
    [sources.stacks]
  )

  const routine = sources.routines.find(item => item.id === form.routineId) || null
  const diet = sources.diets.find(item => item.id === form.dietId) || null
  const stack = sources.stacks.find(item => item.id === form.stackId) || null

  const snapshot = useMemo(() => {
    const workout = routine ? workoutFromRoutine(routine) : (bundle?.workout || null)
    const nutrition = diet ? nutritionFromTemplate(diet) : (bundle?.nutrition || null)
    const supplements = stack ? supplementsFromStack(stack) : (bundle?.supplements || null)
    return { workout, nutrition, supplements }
  }, [routine, diet, stack, bundle])

  const handleSubmit = async e => {
    e.preventDefault()
    if (!form.title.trim()) {
      toast('عنوان پکیج را وارد کنید')
      return
    }
    if (!snapshot.workout || !(snapshot.workout.data || []).length) {
      toast('یک پک تمرینی با حداقل یک روز انتخاب کنید')
      return
    }
    if (!snapshot.nutrition || !Number(snapshot.nutrition.targetKcal)) {
      toast('یک رژیم با کالری هدف مشخص انتخاب کنید')
      return
    }
    if (!snapshot.supplements || !(snapshot.supplements.items || []).length) {
      toast('یک استک مکمل انتخاب کنید')
      return
    }

    try {
      setSaving(true)
      await api('/api/admin/program-bundles', {
        method: 'POST',
        body: JSON.stringify({
          id: bundle?.id || undefined,
          title: form.title.trim(),
          subtitle: form.subtitle.trim(),
          badge: form.badge.trim(),
          category: form.category,
          level: form.level,
          duration: form.duration.trim(),
          icon: bundle?.icon || 'rocket',
          color: COLORS[form.category] || COLORS.hypertrophy,
          workout: snapshot.workout,
          nutrition: snapshot.nutrition,
          supplements: snapshot.supplements,
          sourceRoutineId: form.routineId || bundle?.sourceRoutineId || '',
          sourceDietId: form.dietId || bundle?.sourceDietId || '',
          sourceStackId: form.stackId || bundle?.sourceStackId || '',
          published: form.published,
        }),
      })
      toast(form.published ? 'پکیج جامع در بانک عمومی مربیان منتشر شد' : 'پکیج جامع به‌صورت پیش‌نویس ذخیره شد')
      onSaved()
      onClose()
    } catch (err) {
      toast(err.message || 'خطا در ذخیره پکیج جامع')
    } finally {
      setSaving(false)
    }
  }

  const fa = toPersianDigits
  const busy = saving || loadingSources

  return (
    <div
      className="adm-modal"
      style={{
        width: 'min(96vw, 720px)',
        display: 'flex',
        flexDirection: 'column',
        maxHeight: 'min(92vh, calc(100dvh - 24px))',
        overflow: 'hidden',
        direction: 'rtl',
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '16px 20px',
        borderBottom: '1px solid var(--sep)',
        background: 'var(--surface-2)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'color-mix(in srgb, var(--acc) 15%, transparent)',
            color: 'var(--acc)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}>
            <Icon name="layers" size={18} />
          </div>
          <div>
            <div style={{ fontSize: 15, fontWeight: 800, color: 'var(--label)' }}>
              {bundle ? 'ویرایش پکیج جامع ۳۶۰ درجه' : 'ساخت پکیج جامع ۳۶۰ درجه'}
            </div>
            <div style={{ fontSize: 11, color: 'var(--label-3)' }}>
              یک پک تمرین + یک رژیم + یک استک مکمل را در یک بسته جمع کنید
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          style={{ background: 'transparent', border: 'none', color: 'var(--label-3)', cursor: 'pointer', padding: 4 }}
        >
          <Icon name="xmark" size={18} />
        </button>
      </div>

      <form onSubmit={handleSubmit} style={{ padding: 20, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 14 }}>
        <div>
          <label className="adm-field-label">عنوان پکیج *</label>
          <input
            type="text"
            value={form.title}
            onChange={e => set('title', e.target.value)}
            placeholder="مثال: دوره ۸ هفته‌ای حجم خشک با تمرین، رژیم و مکمل"
            style={inputStyle}
            required
          />
        </div>

        <div>
          <label className="adm-field-label">توضیح کوتاه</label>
          <textarea
            rows={2}
            value={form.subtitle}
            onChange={e => set('subtitle', e.target.value)}
            placeholder="این بسته برای چه ورزشکاری مناسب است و چه چیزی به او می‌دهد..."
            style={{ ...inputStyle, resize: 'vertical' }}
          />
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 12 }}>
          <div>
            <label className="adm-field-label">دسته‌بندی</label>
            <CustomSelect
              value={form.category}
              onChange={e => set('category', e.target.value)}
              options={CATEGORIES}
            />
          </div>
          <div>
            <label className="adm-field-label">سطح</label>
            <input type="text" value={form.level} onChange={e => set('level', e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label className="adm-field-label">مدت دوره</label>
            <input type="text" value={form.duration} onChange={e => set('duration', e.target.value)} style={inputStyle} />
          </div>
          <div>
            <label className="adm-field-label">برچسب روی کارت</label>
            <input type="text" value={form.badge} onChange={e => set('badge', e.target.value)} style={inputStyle} />
          </div>
        </div>

        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: 12,
          padding: '14px',
          borderRadius: 12,
          background: 'var(--surface-2)',
          border: '1px solid var(--sep)',
        }}>
          <div style={{ fontSize: 12.5, fontWeight: 800, color: 'var(--label)' }}>اجزای پکیج</div>

          <div>
            <label className="adm-field-label">پک تمرینی</label>
            <CustomSelect
              value={form.routineId}
              onChange={e => set('routineId', e.target.value)}
              options={[{ value: '', label: loadingSources ? 'در حال دریافت…' : 'انتخاب پک تمرینی' }, ...routineOptions]}
            />
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 5 }}>
              {routine
                ? `${fa((routine.routines || []).length)} جلسه · ${fa((routine.routines || []).reduce((sum, day) => sum + ((day.exercises || day.ex || []).length), 0))} حرکت`
                : bundle?.workout?.splitTitle
                  ? `بسته فعلی: ${bundle.workout.splitTitle}`
                  : 'هنوز انتخاب نشده'}
            </div>
          </div>

          <div>
            <label className="adm-field-label">رژیم</label>
            <CustomSelect
              value={form.dietId}
              onChange={e => set('dietId', e.target.value)}
              options={[{ value: '', label: loadingSources ? 'در حال دریافت…' : 'انتخاب رژیم' }, ...dietOptions]}
            />
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 5 }}>
              {diet
                ? `${fa(Number(diet.targetCalories) || 0)} کالری · پروتئین ${fa(Number(diet.proteinGrams) || 0)} گرم`
                : bundle?.nutrition?.targetKcal
                  ? `بسته فعلی: ${bundle.nutrition.title || 'رژیم'} (${fa(bundle.nutrition.targetKcal)} کالری)`
                  : 'هنوز انتخاب نشده'}
            </div>
          </div>

          <div>
            <label className="adm-field-label">استک مکمل</label>
            <CustomSelect
              value={form.stackId}
              onChange={e => set('stackId', e.target.value)}
              options={[{ value: '', label: loadingSources ? 'در حال دریافت…' : 'انتخاب استک مکمل' }, ...stackOptions]}
            />
            <div style={{ fontSize: 11, color: 'var(--label-3)', marginTop: 5 }}>
              {stack
                ? `${fa((stack.supplements || []).length)} مکمل: ${(stack.supplements || []).slice(0, 4).map(item => item.name).join('، ')}`
                : bundle?.supplements?.items?.length
                  ? `بسته فعلی: ${bundle.supplements.title || 'استک'} (${fa(bundle.supplements.items.length)} مکمل)`
                  : 'هنوز انتخاب نشده'}
            </div>
          </div>
        </div>

        <div>
          <label className="adm-field-label">وضعیت انتشار</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <button
              type="button"
              onClick={() => set('published', true)}
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                border: `1.5px solid ${form.published ? 'var(--acc)' : 'var(--sep)'}`,
                background: form.published ? 'color-mix(in srgb, var(--acc) 12%, transparent)' : 'var(--surface-2)',
                color: form.published ? 'var(--acc)' : 'var(--label-2)',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              عمومی (بانک مربیان)
            </button>
            <button
              type="button"
              onClick={() => set('published', false)}
              style={{
                padding: '9px 12px',
                borderRadius: 10,
                border: `1.5px solid ${!form.published ? 'var(--label-2)' : 'var(--sep)'}`,
                background: !form.published ? 'var(--surface-3)' : 'var(--surface-2)',
                color: form.published ? 'var(--label-3)' : 'var(--label)',
                fontSize: 12.5,
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              خصوصی (پیش‌نویس ادمین)
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, paddingTop: 6, borderTop: '1px solid var(--sep)' }}>
          <button
            type="button"
            onClick={onClose}
            style={{ padding: '9px 16px', borderRadius: 10, background: 'var(--surface-2)', border: '1px solid var(--sep)', color: 'var(--label-2)', fontSize: 12.5, fontWeight: 700, cursor: 'pointer' }}
          >
            انصراف
          </button>
          <button
            type="submit"
            disabled={busy}
            style={{ padding: '9px 18px', borderRadius: 10, background: 'var(--acc)', border: 'none', color: 'var(--on-acc)', fontSize: 12.5, fontWeight: 800, cursor: busy ? 'wait' : 'pointer', opacity: busy ? 0.65 : 1 }}
          >
            {saving ? 'در حال ذخیره…' : bundle ? 'ذخیره تغییرات' : 'ثبت و انتشار پکیج'}
          </button>
        </div>
      </form>
    </div>
  )
}
