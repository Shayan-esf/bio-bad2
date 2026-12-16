import React, { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { isoOf } from '@shared/lib/i18n/format.js'
import { fastingWindow } from '@domains/nutrition/lib/fasting/fasting.js'
import { buildWidgetSnapshot, WIDGET_CATALOG, fmtWidgetNum } from './lib/widget-snapshot.js'
import { dailyIds } from './lib/blue-widgets.js'
import { renderWidgetPng } from './lib/widget-renderer.js'
import './preview.css'

const slots = { breakfast: 'صبحانه', lunch: 'ناهار', dinner: 'شام', snack: 'میان‌وعده' }
function sample(empty = false) {
  const day = isoOf(new Date())
  return {
    routines: [{ id: 'a', name: 'جلسه اول: سینه، پشت بازو' }],
    dayPlan: empty ? {} : { [day]: 'a' },
    fasting: { protocol: '16_8', isFasting: !empty, startTime: empty ? null : Date.now()-38520000 },
    calories: {
      waterGlassesByDate: { [day]: empty ? 0 : 5 },
      days: { [day]: empty ? {} : {
        breakfast: [{ kcal: 420, protein: 25, carbs: 48, fat: 12 }],
        lunch: [{ kcal: 650, protein: 42, carbs: 70, fat: 20 }],
        snack: [{ kcal: 180, protein: 8, carbs: 22, fat: 6 }],
      } },
    },
  }
}

function FastImage({ state, snap, dark }) {
  const [now, tick] = useState(Date.now)
  useEffect(() => {
    const timer = setInterval(() => tick(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const fasting = { ...fastingWindow(state, now), nowMs: now }
  return <img alt="فستینگ" src={renderWidgetPng('fasting', { ...snap, fasting, livePreview: true }, dark)} />
}

function Preview() {
  const [dark, setDark] = useState(false)
  const [state, set] = useState(() => sample())
  const [panel, show] = useState(null)
  const [message, say] = useState('')
  const [widgetStyle, setStyle] = useState(() => new URLSearchParams(location.search).get('style') === 'classic' ? 'classic' : 'pixel')
  useEffect(() => {
    let date = isoOf(new Date())
    const rollover = () => {
      const next = isoOf(new Date())
      if (date === next) return
      date = next
      set(sample())
      show(null)
      say('')
    }
    const timer = setInterval(rollover, 15000)
    document.addEventListener('visibilitychange', rollover)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', rollover)
    }
  }, [])
  const snap = buildWidgetSnapshot({ ...state, widgetStyle })
  const { day, today, fasting } = snap
  const cal = state.calories
  const logs = cal.days[day] || {}
  function act(id) {
    if (id === 'water' || id === 'bottle') {
      const glasses = snap.water.glasses + (id === 'bottle' ? 2 : 1)
      set({ ...state, calories: { ...cal, waterGlassesByDate: { [day]: glasses } } })
      say(fmtWidgetNum(glasses*250)+' میلی‌لیتر آب ثبت شده')
    } else if (id === 'today' && !today.active && !today.done) {
      set({ ...state, active: { name: today.planned ? state.routines[0].name : 'تمرین آزاد' } })
      say('تمرین شروع شد. برای پایان، دوباره لمس کن.')
    } else show(id)
  }
  function submit(e) {
    e.preventDefault()
    if (panel === 'today') {
      set({ ...state, active: null, workouts: [{ d: day, name: state.active.name }] })
      say('تمرین امروز ثبت شد')
    } else if (panel === 'fasting') {
      set({ ...state, fasting: { ...state.fasting, startTime: Date.now(), isFasting: fasting.phase !== 'fast' } })
      say(fasting.phase === 'fast' ? 'پنجره تغذیه شروع شد' : 'ناشتایی شروع شد')
    } else {
      const data = new FormData(e.currentTarget)
      const slot = data.get('slot')
      const kcal = Number(data.get('kcal'))
      const next = { ...logs, [slot]: [...(logs[slot] || []), { kcal }] }
      set({ ...state, calories: { ...cal, days: { [day]: next } } })
      say(fmtWidgetNum(kcal)+' کالری به '+slots[slot]+' اضافه شد')
    }
    show(null)
  }
  return <main className={dark ? 'dark' : ''}>
    <section>
      <header><b dir="ltr">BIOPAD</b><button onClick={() => setDark(!dark)}>{dark ? '☀ روشن' : '☾ تیره'}</button></header>
      <h1>ویجت‌های بیوپاد</h1>
      <p>برای امتحان کردن، روی هر ویجت بزن. داده‌ها آزمایشی‌اند.</p>
      <div className="styles" role="group" aria-label="طرح ویجت">
        {['pixel', 'classic'].map(style => <button key={style} aria-pressed={widgetStyle === style}
          onClick={() => setStyle(style)}>{style === 'pixel' ? 'پیکسل سفید' : 'کلاسیک'}</button>)}
      </div>
      <div className="board">
        {dailyIds.map(id => id === 'water' ? <div key={id} className="water">
          <img src={renderWidgetPng(id,snap,dark)} alt={'آب امروز '+fmtWidgetNum(snap.water.valueMl)+' میلی‌لیتر'} />
          <button aria-label="ثبت یک لیوان ۲۵۰ میلی‌لیتر" onClick={()=>act('water')} />
          <button aria-label="ثبت یک بطری ۵۰۰ میلی‌لیتر" onClick={()=>act('bottle')} />
        </div> : <button key={id} className={id==='today'?'small':'wide'}
          aria-label={id==='today' ? [today.sessionLabel,today.title,today.active?'ادامه تمرین':today.done?'مرور جلسه':'شروع تمرین'].filter(Boolean).join('، ') : WIDGET_CATALOG.find(x=>x.id===id).titleFa} onClick={() => act(id)}>
          {id==='fasting' ? <FastImage state={state.fasting} snap={snap} dark={dark} /> :
            <img src={renderWidgetPng(id,snap,dark)} alt="" />}
        </button>)}
      </div>
      <footer>
        <button onClick={() => {set(sample()); say('')}}>بازنشانی نمونه</button>
        <button onClick={() => {set(sample(true)); say('')}}>روز خالی</button>
      </footer>
      <output key={message}>{message}</output>
    </section>
    {panel && <dialog ref={el=>{if(el && !el.open) el.showModal()}} onCancel={()=>show(null)}>
      <form onSubmit={submit}>
        <h2>{panel==='today'?today.title:panel==='fasting'?'فستینگ متناوب':panel==='kcal'?'کالری‌شمار':'ثبت سریع غذا'}</h2>
        {panel==='today'? <p>{today.done?'تمرین امروز ثبت شده است.':'تمرین در جریان است.'}</p>
          : panel==='kcal'? <p>کالری مصرف‌شده {fmtWidgetNum(snap.kcal.value)} از {fmtWidgetNum(snap.kcal.goal)} است. با لمس ویجت روی گوشی، صفحه کالری‌شمار باز می‌شود.</p> : panel==='fasting'? <p>پروتکل {fasting.protocol.shortFa} · {fasting.phase==='fast'?'در حال ناشتایی':fasting.phase==='eat'?'پنجره تغذیه':'آماده شروع'}</p>
          : <><label>وعده<select name="slot" defaultValue={Object.keys(slots).find(k=>!logs[k]?.length)||'snack'}>
            {Object.entries(slots).map(([id,name])=><option key={id} value={id}>{name}</option>)}
          </select></label><label>کالری<input name="kcal" type="number" min="1" max="9999" defaultValue="350" required /></label></>}
        {panel !== 'kcal' && !(panel==='today' && today.done) && <button className="primary">{panel==='today'?'پایان تمرین':panel==='fasting'?fasting.phase==='fast'?'پایان ناشتایی و شروع تغذیه':'شروع ناشتایی':'ثبت غذا'}</button>}
        <button type="button" onClick={()=>show(null)}>بستن</button>
      </form>
    </dialog>}
  </main>
}

Promise.all([700,900].map(weight=>document.fonts.load(weight+' 24px IRANYekanXFaNum')))
  .finally(()=>createRoot(document.getElementById('root')).render(<Preview />))
