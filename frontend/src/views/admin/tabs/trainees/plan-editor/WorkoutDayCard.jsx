import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function WorkoutDayCard({
  day,
  dayIdx,
  onRemoveDay,
  onUpdateDayTitle,
  onAddExercise,
  onUpdateExercise,
  onRemoveExercise,
}) {
  return (
    <div
      style={{
        padding: 14,
        borderRadius: 12,
        background: 'var(--surface-2)',
        border: '1px solid var(--sep)',
      }}
    >
      {/* Day Header */}
      <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 12 }}>
        <input
          type="text"
          value={day.title}
          onChange={e => onUpdateDayTitle(dayIdx, 'title', e.target.value)}
          placeholder="عنوان جلسه (مثلاً روز ۱: سینه و سرشانه)"
          style={{
            flex: 2,
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            fontSize: 12,
            fontWeight: 700,
            color: 'var(--label)',
          }}
        />
        <input
          type="text"
          value={day.targetMuscles}
          onChange={e => onUpdateDayTitle(dayIdx, 'targetMuscles', e.target.value)}
          placeholder="عضلات هدف"
          style={{
            flex: 1,
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid var(--sep)',
            background: 'var(--surface)',
            fontSize: 12,
            color: 'var(--label)',
          }}
        />
        <button
          type="button"
          onClick={() => onRemoveDay(dayIdx)}
          style={{
            padding: '6px 10px',
            borderRadius: 8,
            border: '1px solid #ef444450',
            background: '#ef444415',
            color: '#ef4444',
            cursor: 'pointer',
            fontSize: 11,
            fontWeight: 700,
          }}
        >
          حذف روز
        </button>
      </div>

      {/* Exercises Table */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {(day.exercises || []).map((ex, exIdx) => (
          <div
            key={ex.id || exIdx}
            style={{
              display: 'grid',
              gridTemplateColumns: '2fr 80px 90px 90px 70px 2fr 36px',
              gap: 6,
              alignItems: 'center',
              padding: '6px 10px',
              borderRadius: 8,
              background: 'var(--surface)',
              border: '1px solid var(--sep)',
            }}
          >
            <input
              type="text"
              value={ex.name}
              onChange={e => onUpdateExercise(dayIdx, exIdx, 'name', e.target.value)}
              placeholder="نام حرکت"
              style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)' }}
            />
            <input
              type="number"
              value={ex.sets}
              onChange={e => onUpdateExercise(dayIdx, exIdx, 'sets', e.target.value)}
              placeholder="ست"
              title="تعداد ست"
              style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)', textAlign: 'center' }}
            />
            <input
              type="text"
              value={ex.reps}
              onChange={e => onUpdateExercise(dayIdx, exIdx, 'reps', e.target.value)}
              placeholder="تکرار"
              title="تکرارها"
              style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)', textAlign: 'center' }}
            />
            <input
              type="text"
              value={ex.load}
              onChange={e => onUpdateExercise(dayIdx, exIdx, 'load', e.target.value)}
              placeholder="وزنه/بار"
              title="وزنه پیشنهادی"
              style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)', textAlign: 'center' }}
            />
            <input
              type="text"
              value={ex.rpe}
              onChange={e => onUpdateExercise(dayIdx, exIdx, 'rpe', e.target.value)}
              placeholder="RPE"
              title="شاخص RPE"
              style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)', textAlign: 'center' }}
            />
            <input
              type="text"
              value={ex.cue}
              onChange={e => onUpdateExercise(dayIdx, exIdx, 'cue', e.target.value)}
              placeholder="نکته تکنیکی و راهنمای مربی"
              style={{ padding: '4px 8px', borderRadius: 6, border: '1px solid var(--sep)', fontSize: 11, background: 'var(--surface-2)', color: 'var(--label)' }}
            />
            <button
              type="button"
              onClick={() => onRemoveExercise(dayIdx, exIdx)}
              style={{
                height: 28,
                borderRadius: 6,
                border: 'none',
                background: '#ef444420',
                color: '#ef4444',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="trash" size={13} />
            </button>
          </div>
        ))}

        <button
          type="button"
          onClick={() => onAddExercise(dayIdx)}
          style={{
            padding: '6px',
            borderRadius: 8,
            border: '1px dashed var(--sep)',
            background: 'transparent',
            fontSize: 11,
            fontWeight: 700,
            color: 'var(--acc)',
            cursor: 'pointer',
            marginTop: 4,
          }}
        >
          + افزودن حرکت به این روز
        </button>
      </div>
    </div>
  )
}
