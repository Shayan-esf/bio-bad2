import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { fmtNum } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang, exerciseNameFor, exerciseNameClass } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { isBodyweightEq, isAssisted } from '@domains/exercises/lib/exercises.js'
import { hasBarOverride } from '@domains/workout/lib/bar.js'
import { fmtRest, REST_MAX } from '@domains/workout/lib/progression/duration.js'
import { POLICIES_FOR, POLICY_NAME, POLICY_DESC } from '@domains/workout/lib/progression/progression.js'
import { durationSheet } from '@shared/ui/DurationWheel.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Row, Section, Switch } from '@shared/ui/controls.jsx'

const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()

const WEIGHT_STACK_OPTIONS = [null, 1.25, 2.5, 5, 7.5, 10]

export function exerciseSettingsFor(st, ex) {
  const saved = st?.exSettings?.[ex?.id] || {}
  return {
    repsOnly: Boolean(saved.repsOnly),
    eachSide: Boolean(saved.eachSide),
    restSec: Number(saved.restSec) > 0 ? Number(saved.restSec) : 0,
    barWeight: hasBarOverride(st, ex?.id) ? Number(st.barWeights[ex.id]) || 0 : 0,
    weightStack: Number(saved.weightStack) > 0 ? Number(saved.weightStack) : null,
    suggestQuick: saved.suggestQuick !== false,
    countBodyweight: saved.countBodyweight !== undefined
      ? Boolean(saved.countBodyweight)
      : (isBodyweightEq(ex?.id) || isAssisted(ex)),
    bodyweightShare: Number.isFinite(Number(saved.bodyweightShare))
      ? Math.max(5, Math.min(100, Math.round(Number(saved.bodyweightShare))))
      : 100,
    assisted: saved.assisted !== undefined ? Boolean(saved.assisted) : isAssisted(ex),
    prog: saved.prog || 'linear',
    warmupSets: Boolean(saved.warmupSets),
  }
}

function InlineStepper({ valueText, onDec, onInc, onValueClick, decDisabled = false, incDisabled = false, decLabel, incLabel }) {
  return (
    <div className="exset-stepper" onClick={e => e.stopPropagation()}>
      <button
        type="button"
        className="exset-stp-btn"
        onClick={onDec}
        disabled={decDisabled}
        aria-label={decLabel}
      >
        <Icon name="minus" size={14} />
      </button>
      {onValueClick ? (
        <button type="button" className="exset-stp-val exset-stp-val-btn" onClick={onValueClick}>
          <bdi>{valueText}</bdi>
        </button>
      ) : (
        <span className="exset-stp-val"><bdi>{valueText}</bdi></span>
      )}
      <button
        type="button"
        className="exset-stp-btn"
        onClick={onInc}
        disabled={incDisabled}
        aria-label={incLabel}
      >
        <Icon name="plus" size={14} />
      </button>
    </div>
  )
}

function WeightStackPickerSheet({ ex, current, onPick, close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const unit = useStore(s => s.S.unit)
  return (
    <>
      <h3>{isFa ? 'پله وزنه دستگاه (Weight stack)' : 'Weight stack'}</h3>
      <div className={`muted small ${exerciseNameClass(ex)}`} style={{ marginBottom: 12 }}>
        {exerciseNameFor(ex)}
      </div>
      <div className="list">
        {WEIGHT_STACK_OPTIONS.map(step => {
          const active = (step == null && current == null) || step === current
          const label = step == null
            ? (isFa ? 'خاموش: پله‌های عادی وزنه' : 'Off: normal weight steps')
            : `${fmtNum(step)} ${unit}`
          return (
            <button
              key={String(step)}
              type="button"
              className={'item' + (active ? ' on' : '')}
              onClick={() => { onPick(step); close() }}
            >
              <div className="grow"><div className="tt">{label}</div></div>
              {active && <Icon name="check" className="accent" />}
            </button>
          )
        })}
      </div>
    </>
  )
}

function ProgressionPickerSheet({ ex, current, onPick, close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const options = POLICIES_FOR.reps || ['off', 'linear', 'double', 'triple']
  return (
    <>
      <h3>{isFa ? 'الگوی پیشرفت (Progression)' : t('Progression')}</h3>
      <div className={`muted small ${exerciseNameClass(ex)}`} style={{ marginBottom: 12 }}>
        {exerciseNameFor(ex)}
      </div>
      <div className="list">
        {options.map(p => {
          const active = current === p
          return (
            <button
              key={p}
              type="button"
              className={'item' + (active ? ' on' : '')}
              onClick={() => { onPick(p); close() }}
            >
              <div className="grow">
                <div className="tt">{t(POLICY_NAME[p] || p)}</div>
                {POLICY_DESC[p] && <div className="ss">{t(POLICY_DESC[p])}</div>}
              </div>
              {active && <Icon name="check" className="accent" />}
            </button>
          )
        })}
      </div>
    </>
  )
}

export function ExerciseSettingsSheet({ ex, close }) {
  const isFa = baseLang(getLang()) === 'fa'
  const st = useStore(s => s.S)
  const cfg = exerciseSettingsFor(st, ex)

  const patch = (key, value) => {
    update(s => {
      s.exSettings = s.exSettings || {}
      s.exSettings[ex.id] = { ...(s.exSettings[ex.id] || {}), [key]: value, _ts: Date.now() }
    })
  }

  const setBarWeight = next => {
    const clean = Math.max(0, Math.round(next * 100) / 100)
    update(s => {
      s.barWeights = s.barWeights || {}
      if (clean > 0) s.barWeights[ex.id] = clean
      else delete s.barWeights[ex.id]
    })
  }

  const activeRest = cfg.restSec > 0 ? cfg.restSec : (st.restSec || 90)
  const restLabel = fmtRest(activeRest)
  const barLabel = `${fmtNum(cfg.barWeight)} ${st.unit}`
  const shareLabel = isFa ? `${toPersianDigits(cfg.bodyweightShare)} ٪` : `${cfg.bodyweightShare} %`
  const stackSubtitle = cfg.weightStack
    ? (isFa ? `هر پله ${fmtNum(cfg.weightStack)} ${st.unit}` : `${fmtNum(cfg.weightStack)} ${st.unit} steps`)
    : (isFa ? 'خاموش: پله‌های عادی وزنه' : 'Off: normal weight steps')
  const progLabel = t(POLICY_NAME[cfg.prog] || cfg.prog)

  return (
    <div className="exset-sheet">
      <div className="exset-header">
        <button
          type="button"
          className="iconbtn exset-back-btn"
          onClick={close}
          aria-label={t('Back')}
        >
          <Icon name={isFa ? 'chevronRight' : 'chevronLeft'} size={18} />
        </button>
        <div className="exset-header-text">
          <h3 className="exset-title">
            {isFa ? 'تنظیمات این حرکت' : 'Settings for this exercise'}
          </h3>
          <div className={`exset-sub ${exerciseNameClass(ex)}`}>
            {exerciseNameFor(ex)}
          </div>
        </div>
        <Button size="sm" variant="ghost" onClick={close}>
          {t('Done')}
        </Button>
      </div>

      <Section>
        <Row
          icon="scale"
          iconTint="var(--blue)"
          title={isFa ? 'فقط تکرار (بدون وزنه)' : 'Reps only'}
          subtitle={isFa ? 'ثبت این حرکت بدون وزنه.' : 'Log this exercise without weight.'}
        >
          <Switch checked={cfg.repsOnly} onChange={v => patch('repsOnly', v)} />
        </Row>

        <Row
          icon="repeat"
          iconTint="var(--teal)"
          title={isFa ? 'هر طرف جداگانه' : 'Each side'}
          subtitle={isFa
            ? 'تکرارهای چپ و راست را جداگانه ثبت کن. پیشرفت بر اساس سمت ضعیف‌تر پیش می‌رود.'
            : 'Log the left and right reps separately. Progression follows the weaker side.'}
        >
          <Switch checked={cfg.eachSide} onChange={v => patch('eachSide', v)} />
        </Row>

        <Row
          icon="timer"
          iconTint="var(--orange)"
          title={isFa ? 'استراحت برای این حرکت' : t('Rest for this exercise')}
          subtitle={cfg.restSec > 0
            ? (isFa ? 'زمان اختصاصی این حرکت' : 'Custom rest for this exercise')
            : (isFa ? 'استفاده از پیش‌فرض شما' : 'Using your default')}
        >
          <InlineStepper
            valueText={restLabel}
            decDisabled={activeRest <= 0}
            incDisabled={activeRest >= REST_MAX}
            decLabel={t('Decrease')}
            incLabel={t('Increase')}
            onValueClick={() => durationSheet({
              title: isFa ? 'استراحت برای این حرکت' : t('Rest for this exercise'),
              value: cfg.restSec,
              max: REST_MAX,
              off: isFa ? `پیش‌فرض (${fmtRest(st.restSec)})` : t('Default ({0})', fmtRest(st.restSec)),
              footer: t('Rest after each set of this exercise. 0:00 means your default rest.'),
              onDone: v => patch('restSec', v),
            })}
            onDec={() => patch('restSec', Math.max(0, activeRest - 15))}
            onInc={() => patch('restSec', Math.min(REST_MAX, activeRest + 15))}
          />
        </Row>

        <Row
          icon="dumbbell"
          iconTint="var(--indigo)"
          title={isFa ? 'وزن هالتر یا سورتمه' : 'Bar or sled weight'}
          subtitle={isFa ? 'در محاسبه‌گر صفحه‌ها استفاده می‌شود' : 'Used by the plate calculator'}
        >
          <InlineStepper
            valueText={barLabel}
            decDisabled={cfg.barWeight <= 0}
            decLabel={t('Decrease')}
            incLabel={t('Increase')}
            onDec={() => setBarWeight(cfg.barWeight - 2.5)}
            onInc={() => setBarWeight(cfg.barWeight + 2.5)}
          />
        </Row>

        <Row
          icon="compact"
          iconTint="var(--purple)"
          title={isFa ? 'استک وزنه (پله دستگاه)' : 'Weight stack'}
          subtitle={stackSubtitle}
          accessory="chevron"
          onClick={() => ui().openSheet(c => (
            <WeightStackPickerSheet
              ex={ex}
              current={cfg.weightStack}
              onPick={v => patch('weightStack', v)}
              close={c}
            />
          ))}
        />

        <Row
          icon="sparkles"
          iconTint="var(--yellow)"
          title={isFa ? 'پیشنهاد در تمرین‌های سریع' : 'Suggest in quick workouts'}
          subtitle={isFa
            ? 'خاموش بودن باعث می‌شود در انتخاب‌های خودکار نیاید. همچنان می‌توانید دستی اضافه‌اش کنید.'
            : 'Off keeps it out of the picks made for you. You can still add it by hand.'}
        >
          <Switch checked={cfg.suggestQuick} onChange={v => patch('suggestQuick', v)} />
        </Row>

        <Row
          icon="figureStrength"
          iconTint="var(--acc)"
          title={isFa ? 'محاسبه وزن بدن' : 'Count your body weight'}
          subtitle={isFa
            ? 'حجم تمرین از وزن بدن آن روز به‌علاوه وزنه اضافه‌شده (منهای کمک در دستگاه‌های کمکی) استفاده می‌کند. رکوردها همچنان از وزنه اضافه‌شده استفاده می‌کنند.'
            : 'Volume uses your body weight that day plus the added weight (minus the help on assisted ones). Records still use the added weight.'}
        >
          <Switch checked={cfg.countBodyweight} onChange={v => patch('countBodyweight', v)} />
        </Row>

        <Row
          icon="target"
          iconTint="var(--green)"
          title={isFa ? 'سهم از وزن بدن' : 'Share of body weight'}
          subtitle={isFa
            ? 'چه درصدی از وزن خود را جابه‌جا می‌کنید. شنا حدود ۶۵٪ و بارفیکس و اسکوات ۱۰۰٪ است.'
            : 'How much of your weight you move. Push-ups are about 65 %, pull-ups and squats 100 %.'}
        >
          <InlineStepper
            valueText={shareLabel}
            decDisabled={cfg.bodyweightShare <= 5}
            incDisabled={cfg.bodyweightShare >= 100}
            decLabel={t('Decrease')}
            incLabel={t('Increase')}
            onDec={() => patch('bodyweightShare', Math.max(5, cfg.bodyweightShare - 5))}
            onInc={() => patch('bodyweightShare', Math.min(100, cfg.bodyweightShare + 5))}
          />
        </Row>

        <Row
          icon="arrowDown"
          iconTint="var(--pink)"
          title={isFa ? 'دستگاه کمکی' : 'Assisted machine'}
          subtitle={isFa
            ? 'وزنه به شما کمک می‌کند، پس کمتر بهتر است: رکوردها و پیشنهادهای شما رو به پایین می‌رود.'
            : 'The weight helps you, so less is better: your records and suggestions go down.'}
        >
          <Switch checked={cfg.assisted} onChange={v => patch('assisted', v)} />
        </Row>

        <Row
          icon="trendingUp"
          iconTint="var(--blue)"
          title={isFa ? 'پیشرفت' : t('Progression')}
          value={progLabel}
          accessory="chevron"
          onClick={() => ui().openSheet(c => (
            <ProgressionPickerSheet
              ex={ex}
              current={cfg.prog}
              onPick={v => patch('prog', v)}
              close={c}
            />
          ))}
        />

        <Row
          icon="steps"
          iconTint="var(--orange)"
          title={isFa ? 'شروع با ست‌های گرم‌کردن' : 'Start with warm-up sets'}
          subtitle={isFa
            ? 'ست‌های گرم‌کردن به‌صورت خودکار قبل از ست‌های اصلی اضافه می‌شوند.'
            : 'Warm-up sets are added automatically before work sets.'}
        >
          <Switch checked={cfg.warmupSets} onChange={v => patch('warmupSets', v)} />
        </Row>
      </Section>
    </div>
  )
}

export const exerciseSettingsSheet = ex => ui().openSheet(close => <ExerciseSettingsSheet ex={ex} close={close} />)
