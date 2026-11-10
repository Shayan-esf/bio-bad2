// Moved verbatim out of src/app/sheets.jsx (P4). Starter-plan chooser, plan tools, plan file import/export and printing.
import { useEffect, useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { activeProfile, profileEquipment } from '@domains/exercises/lib/equipment.js'
import { todayISO, uid, exCount, routineCount, DAYN } from '@shared/lib/i18n/format.js'
import { t, tn, dateLocale, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import { nav } from '@app/lib/nav.js'
import { buildStarterPlan, starterPlanDays, starterPlanOptions } from '@domains/workout/lib/progression/starter.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button, Switch } from '@shared/ui/controls.jsx'
import { buildPlanBundle, parsePlan, mergePlan, printPlan, planPrintHTML } from '@domains/workout/lib/plan-share.js'
import { MOBILE, shareExport, printHtml } from '@app/lib/mobile.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'
import { api } from '@shared/api/api.js'
import { confirmSheet } from '@app/sheets.jsx'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export const PLAN_COPY = {
  ppl: () => ({ name: t('Push / Pull / Legs'), about: t('Push, pull and legs each get their own day.') }),
  'upper-lower': () => ({ name: t('Upper / Lower'), about: t('Upper body twice, lower body twice.') }),
  'full-body': () => ({ name: t('Full Body'), about: t('Three sessions, the whole body each time.') }),
  '5x5': () => ({ name: t('5×5'), about: t('Five sets of five on the main barbell lifts.') })
}

export function loadStarterPlan(planId, profile) {
  const plan = buildStarterPlan(planId, profile ? profileEquipment(profile) : undefined)
  if (!plan) return false
  update(st => {
    // Loading the same plan again reuses the routines it added last time (same name, same
    // exercises) for the weekdays instead of a second Upper A, Lower A, ... under the same names.
    // A plan fitted to different equipment has other exercises, so it is added alongside.
    const idOf = {}
    const sameLift = (a, b) => a.ex.length === b.ex.length && a.ex.every((e, i) => e.id === b.ex[i].id)
    plan.routines.forEach(r => {
      const have = st.routines.find(x => x.name === r.name && sameLift(x, r))
      if (have) idOf[r.id] = have.id
      else { st.routines.push(r); idOf[r.id] = r.id }
    })
    plan.schedule.forEach(({ day, routineId }) => { st.week[day] = [idOf[routineId]] })
  })
  if (plan.fit) toast(t('{0} loaded, fitted to "{1}": {2} swapped, {3} dropped', PLAN_COPY[planId]().name, profile.name, plan.fit.swapped, plan.fit.dropped))
  else toast(t('{0} loaded', PLAN_COPY[planId]().name))
  return true
}

export const dayList = days => new Intl.ListFormat(dateLocale()).format(days.map(d => t(DAYN[d])))

export function StarterPlanChooser({ close }) {
  const week = useStore(s => s.S.week)
  const routines = useStore(s => s.S.routines)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)
  const isFa = baseLang(getLang()) === 'fa'
  const profiles = useStore(s => s.S.equipProfiles) || []
  const [systemPrograms, setSystemPrograms] = useState([])

  useEffect(() => {
    api('/api/system-routines')
      .then(res => {
        if (Array.isArray(res?.systemRoutines)) setSystemPrograms(res.systemRoutines)
      })
      .catch(() => {})
  }, [])

  // Fitting starts on for the profile you already filter by; '' leaves the plan as written.
  const [fitId, setFitId] = useState(() => activeProfile(useStore.getState().S)?.id || '')
  const fit = profiles.find(p => p.id === fitId) || null

  const chooseSystemProgram = prog => {
    close()
    confirmSheet({
      title: isFa ? `بارگذاری برنامه «${prog.nameFa || prog.name}»؟` : `Load ${prog.name}?`,
      message: isFa
        ? `این برنامه رسمی شامل ${toPersianDigits(prog.routines?.length || 0)} جلسه تمرینی است و به برنامه تمرینی شما افزوده می‌شود.`
        : `This program contains ${prog.routines?.length || 0} routine days and will be loaded into your training schedule.`,
      confirmText: isFa ? 'افزودن برنامه' : 'Load program',
      onConfirm: () => {
        update(draft => {
          const newRoutines = (prog.routines || []).map(r => ({
            id: uid(),
            name: r.name,
            emoji: r.emoji || 'dumbbell',
            ex: (r.exercises || r.ex || []).map(e => ({
              id: e.id,
              sets: Number(e.sets) || 3,
              reps: Number(e.reps) || 10,
              weight: 0,
            })),
          }))
          draft.routines = [...(draft.routines || []), ...newRoutines]
          const defaultDays = [1, 3, 5, 2, 4, 6]
          newRoutines.forEach((r, idx) => {
            const day = defaultDays[idx % defaultDays.length]
            draft.week[day] = [r.id]
          })
        })
        toast(isFa ? `برنامه «${prog.nameFa || prog.name}» با موفقیت افزوده شد!` : 'Program loaded successfully!')
      },
    })
  }

  const choose = (id, name) => {
    const days = starterPlanDays(id)
    close()
    // A confirmation is only worth showing when one of those days is actually occupied — by a
    // routine that still exists, not by a stale id the Plan already shows as "Rest".
    const taken = day => [].concat(week[day] || []).some(id => routines.some(r => r.id === id))
    if (!days.some(taken)) { loadStarterPlan(id, fit); return }
    confirmSheet({
      title: t('Load {0}?', name),
      message: t('The new plan goes on {0}. Your existing routines stay; only those days of the weekly plan change.', dayList(days)),
      confirmText: t('Load plan'),
      onConfirm: () => loadStarterPlan(id, fit)
    })
  }
  return <>
    <h3>{t('Choose starter plan')}</h3>
    {profiles.length > 0
      ? <div className="chips" style={{ margin: '0 0 10px' }}>
          <div className="small dim" style={{ width: '100%' }}>{t('Fit to my equipment')}</div>
          <button className={'chip nocap' + (!fit ? ' on' : '')} onClick={() => setFitId('')}>{t('As written')}</button>
          {profiles.map(p => <button key={p.id} className={'chip nocap' + (fit?.id === p.id ? ' on' : '')} onClick={() => setFitId(p.id)}>{p.name}</button>)}
        </div>
      : <div className="small dim" style={{ margin: '0 0 10px' }}>{t('Add an equipment profile in Settings to fit a plan to what you own.')}</div>}

    {systemPrograms.length > 0 && (
      <>
        <div className="small dim" style={{ margin: '14px 0 6px', fontWeight: 800, color: 'var(--acc)', display: 'flex', alignItems: 'center', gap: 6 }}>
          <Icon name="crown" size={13} />
          <span>{isFa ? 'برنامه‌های رسمی مربیان سیستم' : 'Official System Programs'}</span>
        </div>
        <div className="list" style={{ marginBottom: 14 }}>
          {systemPrograms.map(prog => (
            <div key={prog.id} className="item" {...tappable(() => chooseSystemProgram(prog))}>
              <span className="lrow-i" style={{ background: 'color-mix(in srgb, var(--acc) 15%, transparent)', color: 'var(--acc)' }}>
                <Icon name="crown" />
              </span>
              <div className="grow">
                <div className="tt" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span>{isFa ? (prog.nameFa || prog.name) : prog.name}</span>
                  {prog.difficulty && (
                    <span style={{ fontSize: 10, padding: '1px 6px', borderRadius: 6, background: 'var(--surface-3)', color: 'var(--label-2)' }}>
                      {prog.difficulty === 'beginner' ? 'مبتدی' : prog.difficulty === 'advanced' ? 'پیشرفته' : 'متوسط'}
                    </span>
                  )}
                </div>
                <div className="ss">
                  {t('{0} days per week', prog.daysPerWeek || (prog.routines || []).length)} · {prog.description || (isFa ? 'برنامه طراحی‌شده توسط مربی ارشد' : 'Designed by Master Coach')}
                </div>
              </div>
              <Icon name="chevronRight" className="chev" />
            </div>
          ))}
        </div>
      </>
    )}

    <div className="small dim" style={{ margin: '14px 0 6px', fontWeight: 700 }}>
      {isFa ? 'الگوهای کلاسیک سیستم' : 'Classic Starter Plans'}
    </div>
    <div className="list">
      {starterPlanOptions().map(({ id, days }) => {
        const { name, about } = PLAN_COPY[id]()
        return <div key={id} className="item" {...tappable(() => choose(id, name))}>
          <span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="clipboard" /></span>
          <div className="grow"><div className="tt">{name}</div><div className="ss">{t('{0} days per week', days)} · {about}</div></div>
          <Icon name="chevronRight" className="chev" />
        </div>
      })}
    </div>
  </>
}

export const starterPlanSheet = () => ui().openSheet(close => <StarterPlanChooser close={close} />)

export const planToolsSheet = () => ui().openSheet(close => <PlanTools close={close} />)

export const planHasRoutines = st => (st.routines || []).some(r => r.ex && r.ex.length)

export async function exportPlanFile() {
  const st = S(), user = useStore.getState().user
  const bundle = buildPlanBundle(st, user?.name ? t('{0}’s plan', user.name) : '')
  const json = JSON.stringify(bundle, null, 2)
  const name = 'opengym-plan-' + todayISO() + '.json'
  if (MOBILE) { try { await shareExport(json, name) } catch (e) { /* dismissed */ } return }
  const blob = new Blob([json], { type: 'application/json' })
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; a.click(); URL.revokeObjectURL(a.href)
  toast(t('Plan file saved. Send it to a friend!'))
}

export function printWholePlan() {
  const st = S(), owner = useStore.getState().user?.name || ''
  if (MOBILE) printHtml(planPrintHTML(st, owner), t('Weekly Training Plan')).catch(() => { /* dismissed */ })
  else printPlan(st, owner)
}

export function importPlanFile(f, onRead) {
  if (!f) return
  const rd = new FileReader()
  rd.onload = () => {
    try { const bundle = parsePlan(rd.result, S().unit || 'kg'); onRead?.(); planImportSheet(bundle) }
    // parsePlan's own refusal is written for people; anything else is not shown raw.
    catch (e) { toast(e?.code === 'not-plan' ? t('Import failed: {0}', e.message) : t('Couldn’t read that file.')) }
  }
  rd.readAsText(f)
}

export function PlanTools({ close }) {
  const st = useStore(s => s.S)
  const fileRef = useRef(null)
  const hasRoutines = planHasRoutines(st)

  const exportFile = async () => { await exportPlanFile(); close() }
  const pickFile = ev => {
    const f = ev.target.files[0]; ev.target.value = ''
    importPlanFile(f, close)
  }

  return <>
    <h3>{t('Share your plan')}</h3>
    <div className="muted small" style={{ marginBottom: 16 }}>{t('Send your routines to a friend, or put your week on paper.')}</div>
    <Button variant="primary" icon="share" onClick={exportFile} disabled={!hasRoutines}>{t('Export plan file')}</Button>
    <div className="dim small" style={{ margin: '7px 2px 0', lineHeight: 1.4 }}>{t('A small file a friend can import into their own openGym. Routines only, none of your workouts or weigh-ins.')}</div>
    <div style={{ height: 12 }} />
    <Button variant="tinted" icon="note" onClick={() => { close(); printWholePlan() }} disabled={!hasRoutines}>{t('Print / Save as PDF')}</Button>
    <div className="dim small" style={{ margin: '7px 2px 0', lineHeight: 1.4 }}>{t('A clean printout, one page per plan. No exercise ever gets split across pages.')}</div>
    {!hasRoutines && <div className="dim small" style={{ margin: '12px 2px 0' }}>{t('Add an exercise to a routine first. An empty plan has nothing to share.')}</div>}
    <h4 className="sec">{t('Got a plan from a friend?')}</h4>
    <Button variant="ghost" icon="download" onClick={() => fileRef.current?.click()}>{t('Import a plan file')}</Button>
    <input ref={fileRef} type="file" accept="application/json,.json" onChange={pickFile} hidden />
  </>
}

export const planImportSheet = bundle => ui().openSheet(close => <PlanImport bundle={bundle} close={close} />)

export function PlanImport({ bundle, close }) {
  const [schedule, setSchedule] = useState(false)
  const apply = () => {
    update(s => mergePlan(s, bundle, { schedule }))
    close()
    toast(tn('Added {0} routine to your plan', 'Added {0} routines to your plan', bundle.routineCount))
    nav('/plan')
  }
  return <>
    <h3>{bundle.name ? t('Import “{0}”', bundle.name) : t('Import this plan')}</h3>
    <div className="muted small" style={{ marginBottom: 14 }}>
      {routineCount(bundle.routineCount)}
      {' · ' + exCount(bundle.exerciseCount)}
      {bundle.scheduledDays > 0
        ? ' · ' + tn('scheduled on {0} day', 'scheduled on {0} days', bundle.scheduledDays)
        : ''}
    </div>
    <div className="dim small" style={{ marginBottom: 14, lineHeight: 1.4 }}>{t('These are added as new routines. Nothing you already have is touched.')}</div>
    {bundle.dropped > 0 && <div className="small" style={{ color: 'var(--yellow)', marginBottom: 14, lineHeight: 1.4 }}>
      {t(bundle.dropped === 1
        ? '{0} exercise in the file isn’t in your library and was left out.'
        : '{0} exercises in the file aren’t in your library and were left out.', bundle.dropped)}
    </div>}
    {bundle.scheduledDays > 0 && <div className="row between" style={{ padding: '10px 2px', borderTop: '1px solid var(--sep)', borderBottom: '1px solid var(--sep)', marginBottom: 16, gap: 12 }}>
      <div><div className="tt" style={{ fontSize: 15 }}>{t('Use this weekly schedule')}</div><div className="small dim">{t('Replaces your current Mon–Sun assignments.')}</div></div>
      <Switch checked={schedule} onChange={setSchedule} />
    </div>}
    <Button variant="primary" onClick={apply}>{t('Add to my plan')}</Button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" onClick={close}>{t('Cancel')}</Button>
  </>
}
