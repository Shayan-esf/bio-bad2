import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import Icon from '@shared/ui/Icon.jsx'
import { Thumb } from '../../../../media/index.js'
import { WorkoutSetSchemePicker } from '../../../../workout/index.js'

function Field({ label, wide = false, children }) {
  return (
    <div className={`ebr__cell${wide ? ' is-wide' : ''}`}>
      <span className="ebr__label">{label}</span>
      <div className="ebr__control">{children}</div>
    </div>
  )
}

export default function ExerciseBuilderRow({
  ex,
  catEx,
  contraindication,
  isSuperset,
  baseOneRm,
  onUpdateField,
  onApplySetScheme,
  onToggleSuperset,
  onRemove,
  onOpenLoadCalculator,
  onOpenCaution,
}) {
  return (
    <div className={`ebr${isSuperset ? ' is-superset' : ''}`}>
      <div className="ebr__id">
        <div className="ebr__thumb">
          {catEx ? <Thumb ex={catEx} /> : <Icon name="dumbbell" size={17} />}
        </div>

        <div className="ebr__copy">
          <div className="ebr__name-row">
            <span className="ebr__name">{ex.name}</span>

            {isSuperset && (
              <span className="ebr__tag is-superset">
                سوپرست {ex.supersetGroup || 'A'}
                {toPersianDigits(ex.supersetOrder || 1)}
              </span>
            )}

            {catEx?.t && <span className="ebr__tag">{catEx.t}</span>}
          </div>

          {contraindication && (
            <button
              type="button"
              onClick={() => onOpenCaution({ exId: ex.id, exName: ex.name, ...contraindication })}
              className={`ebr__caution${contraindication.severity === 'critical' ? ' is-critical' : ''}`}
            >
              <Icon name="alertTriangle" size={11} className="shrink-0" />
              <span className="truncate">{contraindication.label}</span>
            </button>
          )}

          {isSuperset && (
            <div className="ebr__handoff">
              <Icon name="bolt" size={11} className="mt-0.5 shrink-0" />
              <span>
                انتقال سریع به حرکت بعدی — استراحت میانی{' '}
                {toPersianDigits(ex.interExerciseRestSec || 10)} ثانیه
              </span>
            </div>
          )}

          {ex.cue ? (
            <div className="ebr__cue">نکته: {ex.cue}</div>
          ) : catEx?.eq ? (
            <div className="ebr__cue">تجهیزات: {catEx.eq}</div>
          ) : null}
        </div>

        <button
          type="button"
          onClick={() => onRemove(ex.id)}
          aria-label={`حذف حرکت ${ex.name}`}
          className="ebr__remove"
        >
          <Icon name="trash" size={16} />
        </button>
      </div>

      <div className="ebr__fields">
        <Field label="ست">
          <WorkoutSetSchemePicker
            mode="input"
            type="number"
            value={ex.sets}
            onChange={val => onUpdateField(ex.id, 'sets', val)}
            onSelect={scheme => onApplySetScheme(ex.id, scheme)}
            className="w-full"
            inputWidth="w-full"
            placeholder="ست"
          />
          <button
            type="button"
            onClick={() => onToggleSuperset(ex)}
            aria-pressed={isSuperset ? 'true' : 'false'}
            title={isSuperset ? 'خروج از سوپرست' : 'باندل کردن به عنوان سوپرست (A1/A2)'}
            className={`ebr__ss${isSuperset ? ' is-on' : ''}`}
          >
            SS
          </button>
        </Field>

        <Field label="تکرار">
          <WorkoutSetSchemePicker
            mode="input"
            value={ex.reps}
            onChange={val => onUpdateField(ex.id, 'reps', val)}
            onSelect={scheme => onApplySetScheme(ex.id, scheme)}
            className="w-full"
            inputWidth="w-full"
            placeholder="تکرار"
          />
        </Field>

        <Field label="RPE">
          <input
            type="text"
            value={ex.rpe}
            aria-label={`RPE حرکت ${ex.name}`}
            onChange={e => onUpdateField(ex.id, 'rpe', e.target.value)}
            className="ebr__input is-amber"
          />
        </Field>

        <Field label="استراحت (ثانیه)">
          <input
            type="number"
            value={ex.restSec}
            aria-label={`استراحت حرکت ${ex.name} بر حسب ثانیه`}
            onChange={e => onUpdateField(ex.id, 'restSec', e.target.value)}
            className="ebr__input"
          />
        </Field>

        <Field label="بار هدف" wide>
          <input
            type="text"
            value={ex.load}
            placeholder="مثلاً ۸۵ کیلو"
            aria-label={`بار هدف حرکت ${ex.name}`}
            onChange={e => onUpdateField(ex.id, 'load', e.target.value)}
            className="ebr__input"
          />
          <button
            type="button"
            onClick={() => onOpenLoadCalculator({ exId: ex.id, exName: ex.name, baseOneRm })}
            className="ebr__rm"
            title="محاسبه بار بر پایه درصد ۱RM"
          >
            ٪۱RM
          </button>
        </Field>
      </div>
    </div>
  )
}
