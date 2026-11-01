import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Section, Row, SelectRow, Switch, Segmented } from '@shared/ui/controls.jsx'
import { t, LANGS, INSTR_LANGS, baseLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { weekStartOf, MONDAY, SUNDAY, SATURDAY } from '@shared/lib/i18n/format.js'
import { starterPlanSheet, confirmSheet, menuSheet } from '@app/sheets.jsx'
import { deleteRoutine } from '@domains/workout/lib/routines.js'
import { PlanExerciseManagerSheet } from '@domains/plan/index.js'
import { useUI } from '@store/ui/useUI.js'
import { speedUnitOf } from '@domains/workout/lib/progression/speed.js'
import { formulaOf, FORMULA_NAMES } from '@domains/workout/lib/progression/onerm.js'

export function SettingsPlanPage({
  S,
  update,
  mode,
  setScheduleMode,
  liveQ,
  externalQ,
  lang,
  nav,
  toast,
}) {
  const routines = S?.routines || []
  const totalExercises = routines.reduce((acc, r) => acc + (r.exercises?.length || 0), 0)
  const isFa = baseLang(lang) === 'fa'

  const openExerciseSelectorSheet = () => {
    useUI.getState().openSheet(close => (
      <PlanExerciseManagerSheet close={close} nav={nav} />
    ))
  }

  const deleteAllRoutines = () => {
    if (!routines.length) {
      toast(isFa ? 'هیچ روتین یا تمرینی برای حذف وجود ندارد.' : t('No routines to delete'))
      return
    }
    confirmSheet({
      title: isFa ? 'حذف تمام تمارین و روتین‌ها؟' : t('Delete all routines and exercises?'),
      message: isFa
        ? `آیا از حذف تمام ${toPersianDigits(routines.length)} روتین و ${toPersianDigits(totalExercises)} تمرین ثبت شده اطمینان دارید؟ این عمل قابل بازگشت نیست.`
        : t('Are you sure you want to delete all {0} routines and {1} exercises? This cannot be undone.', routines.length, totalExercises),
      confirmText: isFa ? 'حذف همه تمارین' : t('Delete all'),
      danger: true,
      onConfirm: () => {
        update(s => {
          s.routines = []
          s.week = {}
          s.dayPlan = {}
          if (s.rotation) delete s.rotation
          if (s.queue) delete s.queue
        })
        toast(isFa ? 'تمامی تمارین و روتین‌ها حذف شدند.' : t('All routines and exercises removed'))
      },
    })
  }

  const clearScheduleOnly = () => {
    confirmSheet({
      title: isFa ? 'پاک کردن زمان‌بندی روزها؟' : t('Clear weekly schedule?'),
      message: isFa
        ? 'روتین‌ها حفظ می‌شوند، اما اختصاص آنها به روزهای هفته پاک خواهد شد.'
        : t('Routines will be kept, but their schedule on calendar days will be cleared.'),
      confirmText: isFa ? 'پاک کردن زمان‌بندی' : t('Clear schedule'),
      danger: true,
      onConfirm: () => {
        update(s => {
          s.week = {}
          s.dayPlan = {}
        })
        toast(isFa ? 'زمان‌بندی روزهای هفته پاک شد.' : t('Weekly schedule cleared'))
      },
    })
  }

  const deleteSingleRoutine = (r) => {
    confirmSheet({
      title: isFa ? `حذف روتین «${r.name}»؟` : t('Delete “{0}”?', r.name),
      message: isFa
        ? `این روتین و ${toPersianDigits(r.exercises?.length || 0)} تمرین داخل آن حذف خواهند شد.`
        : t('This routine and its {0} exercises will be deleted.', r.exercises?.length || 0),
      confirmText: isFa ? 'حذف روتین' : t('Delete routine'),
      danger: true,
      onConfirm: () => {
        update(s => { deleteRoutine(s, r.id) })
        toast(isFa ? `روتین «${r.name}» حذف شد.` : t('Routine deleted'))
      },
    })
  }

  return <>
    <Section>
      <Row icon="repeat" iconTint="var(--orange)" title={t('How you train')}>
        {externalQ
          ? <span className="small dim">{t('Rotation')} · {t('Externally managed')}</span>
          : <Segmented className="seg-inline"
              options={[{ value: 'week', label: t('Fixed Week') }, { value: 'rotation', label: t('Rotation') }]}
              value={mode} onChange={setScheduleMode} />}
      </Row>
      {mode === 'rotation' && !liveQ && <Row icon="calendar" iconTint="var(--orange)" title={t('Build your loop in Plan')}
        accessory="chevron" onClick={() => nav('/plan')} />}
      <Row icon="calendar" iconTint="var(--orange)" title={t('Week starts on')}>
        <Segmented className="seg-inline"
          options={baseLang(lang) === 'fa' ? [
            { value: SATURDAY, label: t('Saturday') },
            { value: MONDAY, label: t('Monday') },
            { value: SUNDAY, label: t('Sunday') },
          ] : [
            { value: MONDAY, label: t('Monday') },
            { value: SUNDAY, label: t('Sunday') },
          ]}
          value={S?.weekStart === SUNDAY ? SUNDAY : S?.weekStart === SATURDAY ? SATURDAY : baseLang(lang) === 'fa' && S?.weekStart !== MONDAY ? SATURDAY : weekStartOf(S)}
          onChange={v => update(s => { s.weekStart = v })} />
      </Row>
    </Section>
    <Section>
      <Row icon="clipboard" iconTint="var(--green)" title={t('Load starter plan')} accessory="chevron" onClick={starterPlanSheet} />
    </Section>
    <Section
      title={isFa ? 'مدیریت و حذف تمارین' : t('Manage & delete exercises')}
      footer={isFa ? 'می‌توانید روتین‌ها و تمارین را تکی ویرایش یا حذف کنید، یا تمام برنامه را پاک نمایید.' : t('Manage or delete planned routines and exercises.')}
    >
      {routines.length > 0 ? (
        <>
          <Row
            icon="check"
            iconTint="var(--indigo)"
            title={isFa ? 'انتخاب و حذف تمارین خاص' : t('Select & delete specific exercises')}
            subtitle={isFa ? 'باز کردن پنجره انتخاب چندگانه و حذف گزینشی تمارین' : t('Open multi-select sheet to delete specific exercises')}
            accessory="chevron"
            onClick={openExerciseSelectorSheet}
          />
          {routines.map(r => (
            <Row
              key={r.id}
              icon="dumbbell"
              iconTint="var(--blue)"
              title={r.name || (isFa ? 'روتین بدون نام' : t('Unnamed routine'))}
              subtitle={isFa ? `${toPersianDigits(r.exercises?.length || 0)} تمرین ثبت شده` : t('{0} exercises', r.exercises?.length || 0)}
              accessory={
                <button
                  type="button"
                  className="iconbtn danger text-red-500 hover:text-red-700 p-1"
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteSingleRoutine(r)
                  }}
                  title={isFa ? 'حذف این روتین' : t('Delete routine')}
                  aria-label={isFa ? `حذف روتین ${r.name}` : t('Delete {0}', r.name)}
                >
                  <Icon name="trash" />
                </button>
              }
              onClick={() => nav(`/plan/routine/${r.id}`)}
            />
          ))}
          <Row
            icon="calendar"
            iconTint="var(--orange)"
            title={isFa ? 'پاک کردن زمان‌بندی روزهای هفته' : t('Clear weekly schedule')}
            subtitle={isFa ? 'برداشتن روتین‌ها از تقویم بدون حذف خود تمرین‌ها' : t('Remove routines from week days')}
            onClick={clearScheduleOnly}
          />
          <Row
            icon="trash"
            iconTint="var(--red)"
            title={isFa ? 'حذف تمام تمارین و روتین‌ها' : t('Delete all routines and exercises')}
            subtitle={isFa ? `حذف کامل ${toPersianDigits(routines.length)} روتین و تمام تمارین` : t('Delete all {0} routines and exercises', routines.length)}
            danger
            onClick={deleteAllRoutines}
          />
        </>
      ) : (
        <Row
          icon="dumbbell"
          iconTint="var(--grey)"
          title={isFa ? 'برنامه تمرینی خالی است' : t('No routines in plan')}
          subtitle={isFa ? 'در حال حاضر هیچ روتین یا تمرینی برای حذف وجود ندارد.' : t('Your plan is currently empty.')}
        />
      )}
    </Section>
  </>
}

export function SettingsUnitsPage({ S, update, setUnit, lang, ctx }) {
  const switchUnit = v => {
    if (v === S.unit) return
    menuSheet({
      title: t('Convert to {0}?', v),
      subtitle: t('Every stored weight (logged sets, working weights, routine targets, body weight, bar weights) is in {0}. Convert the numbers, or keep them and only change the label?', S.unit),
      items: [
        { icon: 'calculator', label: t('Convert the numbers'), onClick: () => setUnit(v) },
        { icon: 'pencil', label: t('Keep the numbers, change the label'), onClick: () => setUnit(v, { convert: false }) },
      ],
    })
  }

  return <>
    <Section>
      <SelectRow
        icon="globe" iconTint="var(--blue)" title={t('Language')}
        value={lang} onChange={v => update(s => { s.lang = v; s.langAuto = false })}
        options={Object.entries(LANGS).map(([k, name]) => ({
          value: k, label: name,
          subtitle: INSTR_LANGS.includes(k) ? null : t("Exercise instructions aren't translated into this language yet, so they stay in English."),
        }))}
      />
      {ctx.nameLang && <>
        <Row icon="globe" iconTint="var(--purple)" title={t('English exercise names')}
          subtitle={t('Show the English name in parentheses next to the translated one.')}>
          <Switch checked={S.enParens?.[baseLang(lang)] ?? (baseLang(lang) === 'fa' ? false : true)}
            disabled={S.enOnly?.[baseLang(lang)] === true}
            onChange={v => update(s => { s.enParens = { ...(s.enParens || {}), [baseLang(lang)]: v } })} />
        </Row>
        <Row icon="globe" iconTint="var(--purple)" title={t('English names only')}
          subtitle={t('Replace the translated names with the original English ones.')}>
          <Switch checked={S.enOnly?.[baseLang(lang)] === true}
            onChange={v => update(s => { s.enOnly = { ...(s.enOnly || {}), [baseLang(lang)]: v } })} />
        </Row>
      </>}
    </Section>
    <Section footer={t('Switching the unit offers to convert every stored weight.')}>
      <Row icon="scale" iconTint="var(--teal)" title={t('Weight unit')}>
        <Segmented className="seg-inline"
          options={[{ value: 'kg', label: 'kg' }, { value: 'lb', label: 'lb' }]}
          value={S.unit} onChange={v => switchUnit(v)} />
      </Row>
      <Row icon="ruler" iconTint="var(--teal)" title={t('Weight decimals')} subtitle={t('How precisely weights are shown.')}>
        <Segmented className="seg-inline"
          options={[{ value: 1, label: t('0.5') }, { value: 2, label: t('0.25') }]}
          value={S.wdec === 2 ? 2 : 1} onChange={v => update(s => { s.wdec = v })} />
      </Row>
      <Row icon="figureRun" iconTint="var(--teal)" title={t('Speed unit')}>
        <Segmented className="seg-inline"
          options={[{ value: 'kmh', label: 'km/h' }, { value: 'mph', label: 'mph' }]}
          value={speedUnitOf(S)} onChange={v => update(s => { s.speedUnit = v })} />
      </Row>
      <SelectRow icon="chart" iconTint="var(--teal)" title={t('1RM formula')}
        value={formulaOf(S)} onChange={v => update(s => { s.oneRmFormula = v })}
        options={[
          { value: 'epley', label: 'Epley', subtitle: t('The common one. A bit generous at higher reps.') },
          { value: 'brzycki', label: 'Brzycki', subtitle: t('More conservative above five reps.') },
          { value: 'lombardi', label: 'Lombardi', subtitle: t('Generous, especially at high reps.') },
          { value: 'oconner', label: FORMULA_NAMES.oconner, subtitle: t('The most conservative of the classics.') },
          { value: 'mayhew', label: 'Mayhew' },
          { value: 'wathan', label: 'Wathan' },
          { value: 'lander', label: 'Lander' },
          { value: 'weighted', label: t('Blend of all'), subtitle: t('Averages seven formulas and reads your RIR when you log it.') },
        ]} />
    </Section>
  </>
}
