// Moved verbatim out of src/app/sheets.jsx (P4). Workout import from another app, from a sports watch and from Hevy.
import { useRef, useState } from 'react'
import { useStore } from '@store/core/useStore.js'
import { fmtDate, fmtDateRange } from '@shared/lib/i18n/format.js'
import { effortOf } from '@domains/workout/lib/history/history.js'
import { baseLang, getLang, t, tn } from '@shared/lib/i18n/i18n.js'
import { Button, TextField } from '@shared/ui/controls.jsx'
import { freshImportWorkouts, parseImport, mergeImport } from '@domains/workout/lib/import/import-csv.js'
import { importHevyData, HevyApiError, HEVY_DEV_SETTINGS, mergeHevyRoutines, parseHevyExport } from '@domains/workout/lib/import/import-hevy.js'
import { parseSportsWatchFile, sportsWatchSessionToWorkout } from '@domains/workout/lib/import/sports-watch-parser.js'
import { SportsWatchImportSheet } from '@domains/workout/sheets/SportsWatchImportSheet.jsx'
import { normalizeMeasurementEntry } from '@domains/workout/lib/history/measurements.js'
import { useUI } from '@store/ui/useUI.js'

const S = () => useStore.getState().S
const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()
const toast = m => ui().toast(m)

export const effortLine = (effort, n, scale) => effort === 'none'
  ? tn('{0} set brings an {1} with it. Switch on Effort per set in Settings to see it.', '{0} sets bring an {1} with them. Switch on Effort per set in Settings to see it.', n, scale)
  : tn('{0} set brings an {1} with it.', '{0} sets bring an {1} with them.', n, scale)

export function ImportSummary({ parsed, close }) {
  const st = useStore(s => s.S)
  const isBW = parsed.kind === 'bodyweight'
  const have = isBW
    ? parsed.bodyweight.filter(b => st.bodyweight.some(x => x.d === b.d)).length
    : parsed.workouts.length - freshImportWorkouts(st.workouts, parsed).length
  const fresh = (isBW ? parsed.bodyweight.length : parsed.workouts.length) - have

  const doImport = () => {
    let res
    update(s => { res = mergeImport(s, parsed) })
    close()
    toast(isBW
      ? tn('{0} weigh-in imported', '{0} weigh-ins imported', res.added)
      : tn('{0} workout imported', '{0} workouts imported', res.added))
  }

  return <>
    <h3>{parsed.source ? t('Import from {0}', parsed.source) : t('Import history')}</h3>
    <div className="muted small" style={{ marginBottom: 12 }}>
      {fmtDateRange(parsed.from, parsed.to, true)}
    </div>

    <div className="tiles" style={{ textAlign: 'start' }}>
      {isBW ? <>
        <div className="tile"><div className="l">{t('Weigh-ins')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.bodyweight.length}</div></div>
        <div className="tile"><div className="l">{t('New')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{fresh}</div></div>
      </> : <>
        <div className="tile"><div className="l">{t('Workouts')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.workouts.length}</div></div>
        <div className="tile"><div className="l">{t('Sets')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.sets}</div></div>
        <div className="tile"><div className="l">{t('Exercises matched')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.matched}</div></div>
        <div className="tile"><div className="l">{t('Added as your own')}</div><div className="v" style={{ fontSize: '1.1rem' }}>{parsed.created}</div></div>
      </>}
    </div>

    {parsed.mixedUnits ? <div className="small" style={{ color: 'var(--yellow)', marginBottom: 10 }}>
      {t('The file mixes kg and lb, so each set is converted to {0}.', st.unit)}
    </div> : parsed.converted ? <div className="small" style={{ color: 'var(--yellow)', marginBottom: 10 }}>
      {t('The file is in {0} and your profile is in {1}, so weights get converted.', parsed.fileUnit, st.unit)}
    </div> : null}
    {!isBW && !parsed.fileUnit && !parsed.mixedUnits && <div className="small dim" style={{ marginBottom: 10 }}>
      {t('The file doesn’t say which unit it uses, so numbers are imported as they are.')}
    </div>}
    {have > 0 && <div className="small dim" style={{ marginBottom: 10 }}>
      {t('{0} days already have data here and will be left alone.', have)}
    </div>}
    {/* The file rated its sets. Say so: the column is off by default, so the ratings would
        otherwise arrive invisibly and look like they had been dropped. */}
    {!isBW && (parsed.rirSets + parsed.rpeSets) > 0 && <div className="small dim" style={{ marginBottom: 10 }}>
      {effortLine(effortOf(st), parsed.rirSets || parsed.rpeSets, parsed.rirSets ? 'RIR' : 'RPE')}
    </div>}
    {/* Rows the parser could not use (no date or name, nothing measured, impossible numbers)
        are left out; say how many, so a short history does not look like a lost one. */}
    {!isBW && parsed.skipped > 0 && <div className="small dim" style={{ marginBottom: 10 }}>
      {tn('{0} row skipped (couldn’t read it)', '{0} rows skipped (couldn’t read them)', parsed.skipped)}
    </div>}
    {!isBW && parsed.unmatchedNames.length > 0 && <>
      <h4 className="sec">{t('Not in the library, so they’re added as your own exercises')}</h4>
      <div className="mchips" style={{ marginBottom: 12 }}>
        {parsed.unmatchedNames.slice(0, 12).map(n => <span key={n} className="mchip capitalize">{n}</span>)}
        {parsed.unmatchedNames.length > 12 && <span className="mchip">+{parsed.unmatchedNames.length - 12}</span>}
      </div>
    </>}

    <Button variant="primary" onClick={doImport} disabled={!fresh}>
      {fresh ? t('Import') : t('Nothing new to import')}
    </Button>
    <div style={{ height: 8 }} />
    <Button variant="ghost" className="dim" onClick={close}>{t('Cancel')}</Button>
  </>
}

export function importFromApp(file, onDone) {
  const rd = new FileReader()
  rd.onload = () => {
    let parsed
    try { parsed = parseImport(String(rd.result), { unit: S().unit, customEx: S().customEx }) }
    catch (e) { toast(t('Could not read that file')); return }
    if (parsed.error === 'empty') { toast(t('That file is empty')); return }
    if (parsed.error) { toast(t("We don't recognise that file's columns. Check the docs for supported apps.")); return }
    if (parsed.kind === 'bodyweight' ? !parsed.bodyweight.length : !parsed.workouts.length) {
      toast(t('Nothing to import from that file')); return
    }
    ui().openSheet(close => <ImportSummary parsed={parsed} close={close} />)
    onDone && onDone()
  }
  rd.onerror = () => toast(t('Could not read that file'))
  rd.readAsText(file)
}

export function importSportsWatchFile(file, onDone) {
  if (!file) return
  const isFit = file.name?.toLowerCase().endsWith('.fit')
  const rd = new FileReader()

  rd.onload = () => {
    let session
    try {
      session = parseSportsWatchFile(rd.result, { fileName: file.name })
    } catch (e) {
      toast(t('Could not read that sports watch file'))
      return
    }

    if (!session || (!session.durationSeconds && !session.samplesCount)) {
      toast(t('Nothing to import from that file'))
      return
    }

    ui().openSheet(close => (
      <SportsWatchImportSheet
        session={session}
        close={close}
        onConfirm={() => {
          const workout = sportsWatchSessionToWorkout(session, S().unit)
          update(s => {
            s.workouts = [workout, ...(s.workouts || [])].sort((a, b) => (a.d > b.d ? -1 : 1))
          })
          close()
          toast(
            S().lang === 'fa'
              ? `تمرین با موفقیت درون‌ریزی شد (${session.distanceMeters ? (session.distanceMeters / 1000).toFixed(1) + ' کیلومتر / ' : ''}${Math.round(session.durationSeconds / 60)} دقیقه)`
              : t('Sports watch workout imported successfully')
          )
          onDone && onDone()
        }}
      />
    ))
  }

  rd.onerror = () => toast(t('Could not read that file'))

  if (isFit) {
    rd.readAsArrayBuffer(file)
  } else {
    rd.readAsText(file)
  }
}

export function importFromHevy() {
  ui().openSheet(close => <HevyImportSheet close={close} />)
}

export function hevyProgressLabel(p) {
  if (!p) return t('Fetching from Hevy…')
  if (p.stage === 'templates') return t('Fetching exercises… ({0}/{1})', p.page, p.pageCount)
  if (p.stage === 'workouts') return t('Fetching workouts… ({0}/{1})', p.page, p.pageCount)
  if (p.stage === 'routines') return t('Fetching routines… ({0}/{1})', p.page, p.pageCount)
  if (p.stage === 'body') return t('Fetching weigh-ins… ({0}/{1})', p.page, p.pageCount)
  if (p.stage === 'parse') return t('Matching exercises…')
  return t('Fetching from Hevy…')
}

export function HevyImportSheet({ close }) {
  const st = useStore(s => s.S)
  const isFa = baseLang(getLang()) === 'fa'
  const copy = (fa, en) => isFa ? fa : en
  const fmt = new Intl.NumberFormat(isFa ? 'fa-IR' : 'en').format
  const [mode, setMode] = useState('csv')
  const [apiKey, setApiKey] = useState('')
  const [busy, setBusy] = useState(false)
  const [progress, setProgress] = useState(null)
  const [payload, setPayload] = useState(null)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)
  const [selected, setSelected] = useState({ workouts: true, routines: true, bodyweight: true, measurements: true })
  const [excludedSessions, setExcludedSessions] = useState(new Set())
  const [previewLimit, setPreviewLimit] = useState(20)
  const inputRef = useRef(null)

  async function readFiles(files) {
    if (!files.length) return
    setBusy(true)
    setError('')
    const data = {}
    const problems = []
    const fileNames = []
    try {
      for (const file of files) {
        try {
          const parsed = parseHevyExport(await file.text(), { unit: st.unit, customEx: st.customEx })
          if (parsed.error) {
            problems.push(file.name)
            continue
          }
          if (parsed.kind === 'workouts') {
            if (data.workouts) { problems.push(file.name); continue }
            data.workouts = parsed
          } else {
            if (data.bodyweight) { problems.push(file.name); continue }
            data.bodyweight = parsed.bodyweight
            data.measurements = parsed.measurements
            data.skippedMeasurements = parsed.skipped
          }
          fileNames.push(file.name)
        } catch { problems.push(file.name) }
      }
      if (problems.length) setError(copy('فایل خوانده نشد یا نوع آن تکراری است: ', 'Unreadable, unsupported, or repeated file type: ') + problems.join('، '))
      if (fileNames.length) setPayload({ ...data, fileNames })
    } finally { setBusy(false) }
  }

  async function fetchAccount() {
    if (!apiKey.trim() || busy) return
    setError('')
    setBusy(true)
    try {
      setPayload(await importHevyData(apiKey.trim(), { unit: st.unit, customEx: st.customEx, onProgress: setProgress }))
    } catch (e) {
      setError(e instanceof HevyApiError && e.message === 'auth'
        ? copy('کلید Hevy پذیرفته نشد. کلید جدید را از تنظیمات Hevy Pro بگیرید.', 'Hevy refused this key. Check your Hevy Pro developer settings.')
        : e instanceof HevyApiError && e.message === 'rate-limit'
          ? copy('سقف درخواست‌های Hevy پر شده. کمی بعد دوباره تلاش کنید.', 'Hevy rate-limited the request. Try again later.')
          : copy('دریافت داده از Hevy ممکن نشد. دوباره تلاش کنید یا فایل CSV را انتخاب کنید.', 'Could not load Hevy data. Retry or use a CSV export.'))
    } finally {
      setApiKey('')
      setBusy(false)
      setProgress(null)
    }
  }

  const w = payload?.workouts
  const r = payload?.routines
  const b = payload?.bodyweight
  const m = payload?.measurements || []
  const freshRoutines = (state, routines) => routines.filter(item => !item.hevyId || !state.routines?.some(old => old.hevyId === item.hevyId))
  const freshMeasurements = state => m.filter(item => !state.measurements?.some(old => old.d === item.d))
  const freshW = w ? freshImportWorkouts(st.workouts, w) : []
  const pickedWorkouts = freshW.filter(session => !excludedSessions.has(session.id))
  const stats = [
    ['workouts', copy('جلسات تمرینی', 'Workouts'), w?.workouts.length || 0, freshW.length],
    ['routines', copy('روتین‌ها', 'Routines'), r?.routines.length || 0, r ? freshRoutines(st, r.routines).length : 0],
    ['bodyweight', copy('وزن بدن', 'Weigh-ins'), b?.bodyweight.length || 0, b?.bodyweight.filter(item => !st.bodyweight.some(old => old.d === item.d)).length || 0],
    ['measurements', copy('اندازه‌های بدن', 'Body measurements'), m.length, freshMeasurements(st).length],
  ]
  const canImport = stats.some(([key, , , count]) => selected[key] && (key === 'workouts' ? pickedWorkouts.length : count) > 0)

  function doImport() {
    if (!canImport || result) return
    const counts = {}
    update(s => {
      if (selected.workouts && w) counts.workouts = mergeImport(s, { ...w, workouts: pickedWorkouts }).added
      if (selected.routines && r) {
        const routines = freshRoutines(s, r.routines)
        const used = new Set(routines.flatMap(routine => routine.ex.map(entry => entry.id)))
        counts.routines = mergeHevyRoutines(s, { routines, customEx: r.customEx.filter(exercise => used.has(exercise.id)) }).added
      }
      if (selected.bodyweight && b) counts.bodyweight = mergeImport(s, b).added
      if (selected.measurements && m.length) {
        const fresh = freshMeasurements(s).map(entry => normalizeMeasurementEntry(entry, s.customMeasurements || []))
        s.measurements = [...(s.measurements || []), ...fresh].sort((a, b) => a.d.localeCompare(b.d))
        counts.measurements = fresh.length
      }
    })
    setResult(counts)
  }

  const unmatched = [...new Set([
    ...(selected.workouts ? w?.unmatchedNames || [] : []),
    ...(selected.routines ? r?.unmatchedNames || [] : []),
  ])].sort()
  const dates = [w?.from, w?.to, b?.from, b?.to, ...m.map(item => item.d)].filter(Boolean).sort()

  return <div className="space-y-3">
    <h3 className="m-0">{copy('انتقال داده از Hevy', 'Import from Hevy')}</h3>
    {error && <p className="m-0 text-sm" role="alert">{error}</p>}
    {result ? <>
      <p role="status">{Object.values(result).some(Boolean) ? copy('انتقال انجام شد.', 'Import complete.') : copy('مورد جدیدی برای انتقال نبود.', 'Nothing new to import.')}</p>
      {stats.filter(([key]) => result[key] != null).map(([key, label]) => <div className="row between" key={key}><span>{label}</span><strong>{fmt(result[key])}</strong></div>)}
      <Button variant="primary" onClick={close}>{copy('تمام', 'Done')}</Button>
    </> : payload ? <>
      <p className="muted small m-0">{copy('پیش‌نمایش انتقال', 'Import preview')}{dates.length ? ' · ' + fmtDateRange(dates[0], dates.at(-1), true) : ''}</p>
      {payload.fileNames?.length > 0 && <p dir="auto" className="muted small m-0 break-all">{payload.fileNames.join(' · ')}</p>}
      {stats.filter(([, , total]) => total > 0).map(([key, label, total, fresh]) => <label key={key} className="row between rounded-xl bg-[var(--surface-2)] p-3">
        <span><strong>{label}</strong><small className="block muted">{fmt(fresh)} {copy('جدید', 'new')} · {fmt(total - fresh)} {copy('از قبل ثبت‌شده', 'already recorded')}</small></span>
        <input type="checkbox" checked={selected[key]} disabled={!fresh} onChange={event => {
          const checked = event.target.checked
          setSelected(previous => ({ ...previous, [key]: checked }))
        }} />
      </label>)}
      {selected.workouts && !!freshW.length && <details>
        <summary className="cursor-pointer text-sm">{copy('انتخاب جلسه‌ها', 'Choose sessions')} · {fmt(pickedWorkouts.length)} / {fmt(freshW.length)}</summary>
        <ul className="m-0 list-none p-0 text-sm">{freshW.slice(-previewLimit).reverse().map(session => (
          <li key={session.id}><label className="row between gap-2 py-2">
            <span>{session.name} · {fmtDate(session.d, true)}</span>
            <input type="checkbox" checked={!excludedSessions.has(session.id)} onChange={event => {
              const checked = event.target.checked
              setExcludedSessions(previous => {
                const next = new Set(previous)
                if (checked) next.delete(session.id)
                else next.add(session.id)
                return next
              })
            }} />
          </label></li>
        ))}</ul>
        {freshW.length > previewLimit && <Button variant="ghost" onClick={() => setPreviewLimit(limit => limit + 20)}>{copy('جلسه‌های بیشتر', 'More sessions')}</Button>}
      </details>}
      {!!w?.sets && <p className="muted small m-0">{fmt(w.sets)} {copy('ست در فایل', 'sets in source')} · {fmt(w.matched)} {copy('حرکت تطبیق‌یافته', 'matched exercises')}</p>}
      {((w?.skipped || 0) + (payload.skippedMeasurements || 0)) > 0 && <p className="muted small m-0">{fmt((w?.skipped || 0) + (payload.skippedMeasurements || 0))} {copy('ردیف ناقص یا نامعتبر کنار گذاشته شد.', 'invalid or incomplete rows were skipped.')}</p>}
      {(w?.converted || b?.converted || r?.converted) && <p className="muted small m-0">{copy('وزنه‌ها به واحد پروفایل تبدیل می‌شوند.', 'Weights are converted to your profile unit.')}</p>}
      {selected.workouts && (w?.rirSets || w?.rpeSets) > 0 && <p className="muted small m-0">{effortLine(effortOf(st), w.rirSets || w.rpeSets, w.rirSets ? 'RIR' : 'RPE')}</p>}
      {!!unmatched.length && <details>
        <summary className="cursor-pointer text-sm">{fmt(unmatched.length)} {copy('حرکت به‌صورت شخصی اضافه می‌شود', 'exercises will be added as custom')}</summary>
        <ul className="text-sm">{unmatched.map(name => <li key={name}>{name}</li>)}</ul>
      </details>}
      <Button variant="primary" onClick={doImport} disabled={!canImport}>{canImport ? copy('تأیید و انتقال', 'Confirm import') : copy('مورد جدیدی برای انتقال نیست', 'Nothing new to import')}</Button>
      <Button variant="ghost" onClick={() => {
        setPayload(null)
        setError('')
        setExcludedSessions(new Set())
        setPreviewLimit(20)
      }}>{copy('بازگشت', 'Back')}</Button>
    </> : <>
      <div className="grid grid-cols-2 gap-2" role="group" aria-label={copy('روش انتقال', 'Import method')}>
        {[['csv', copy('فایل CSV', 'CSV export')], ['api', copy('حساب Hevy Pro', 'Hevy Pro account')]].map(([key, label]) => <button key={key} type="button" className={'btn ' + (mode === key ? 'primary' : '')} aria-pressed={mode === key} disabled={busy} onClick={() => { setMode(key); setApiKey(''); setError('') }}>{label}</button>)}
      </div>
      {mode === 'csv' ? <>
        <p className="muted small m-0">{copy('در Hevy وارد پروفایل، تنظیمات، Export & Import Data و سپس Export Data شوید. خروجی تمرین‌ها یا اندازه‌گیری‌ها را انتخاب کنید.', 'In Hevy, open Profile, Settings, Export & Import Data, then Export Data. Export workouts or measurements.')}</p>
        <p className="muted small m-0">{copy('می‌توانید هر دو فایل CSV را هم‌زمان انتخاب کنید. فایل‌ها روی همین دستگاه خوانده می‌شوند.', 'You can select both CSV files together. Files are read on this device.')}</p>
        <input ref={inputRef} type="file" accept=".csv,text/csv" multiple hidden onChange={event => {
          const files = Array.from(event.currentTarget.files || [])
          event.currentTarget.value = ''
          readFiles(files)
        }} />
        <Button variant="primary" disabled={busy} onClick={() => inputRef.current?.click()}>{busy ? copy('در حال بررسی فایل…', 'Reading files…') : copy('انتخاب فایل‌های Hevy', 'Choose Hevy files')}</Button>
      </> : <>
        <p className="muted small m-0">{copy('با کلید Hevy Pro، تمرین‌ها، روتین‌ها و وزن را بگیرید. کلید ذخیره نمی‌شود.', 'Fetch workouts, routines, and weight with a Hevy Pro API key. The key is not stored.')}</p>
        <label className="small" htmlFor="hevy-import-key">{copy('کلید API', 'API key')}</label>
        <TextField id="hevy-import-key" type="password" dir="ltr" autoComplete="off" spellCheck={false} value={apiKey} disabled={busy} onChange={e => setApiKey(e.target.value)} />
        <a href={HEVY_DEV_SETTINGS} target="_blank" rel="noopener noreferrer">{copy('دریافت کلید از تنظیمات Hevy', 'Get a key from Hevy settings')}</a>
        {busy && <p className="muted small m-0" role="status">{hevyProgressLabel(progress)}</p>}
        <Button variant="primary" disabled={busy || !apiKey.trim()} onClick={fetchAccount}>{copy('دریافت و پیش‌نمایش', 'Fetch preview')}</Button>
      </>}
      <Button variant="ghost" onClick={close} disabled={busy}>{t('Cancel')}</Button>
    </>}
  </div>
}
