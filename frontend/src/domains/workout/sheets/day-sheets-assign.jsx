import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { exCount, DAYN } from '@shared/lib/i18n/format.js'
import { t, getLang, baseLang } from '@shared/lib/i18n/i18n.js'
import Icon from '@shared/ui/Icon.jsx'
import { Button } from '@shared/ui/controls.jsx'
import { glyphOf } from '@app/lib/glyphs.js'
import { tappable } from '@shared/hooks/use-sheet-keyboard.js'

const update = (...a) => useStore.getState().update(...a)
const ui = () => useUI.getState()

export function DayAssign({ day, close }) {
  const st = useStore(s => s.S)
  const week = st?.week || {}
  const routines = Array.isArray(st?.routines) ? st.routines : []
  const cur = [].concat(week[day] || [])
  const toggle = id => update(s => {
    s.week = s.week || {}
    const ids = [].concat(s.week[day] || [])
    const willAdd = !ids.includes(id)
    if (willAdd) {
      Object.keys(s.week).forEach(d => {
        if (Number(d) !== Number(day)) {
          const remaining = [].concat(s.week[d] || []).filter(x => x !== id)
          if (remaining.length) s.week[d] = remaining
          else delete s.week[d]
        }
      })
      s.week[day] = [id]
    } else {
      delete s.week[day]
    }
    if (s.dayPlan) {
      Object.entries(s.dayPlan).forEach(([dIso, val]) => {
        if (val === id) {
          delete s.dayPlan[dIso]
        }
      })
    }
  })
  const rest = () => {
    update(s => {
      s.week = s.week || {}
      delete s.week[day]
    })
    close()
  }
  return <>
    <h3 style={{ marginBottom: 2 }}>{t(DAYN[day])}</h3>
    <div className="muted small" style={{ marginBottom: 10 }}>
      {baseLang(getLang()) === 'fa'
        ? 'یک روتین یا روز استراحت را برای این روز انتخاب کنید.'
        : 'Pick one routine or rest day for this weekday.'}
    </div>
    <div className="list menu-list">
      <div className="item menu-item" {...tappable(rest)}><span className="lrow-i" style={{ background: 'var(--surface-3)' }}><Icon name="batteryCharging" /></span><div className="grow"><div className="tt">{t('Rest day')}</div></div><span className={'menu-on' + (!cur.length ? ' is-on' : '')}><Icon name="check" /></span></div>
      {routines.map(r => {
        const on = cur.includes(r.id)
        const count = (r?.ex || r?.exercises || []).length
        return <div key={r.id} className="item menu-item" aria-pressed={on} {...tappable(() => toggle(r.id))}>
          <span className="lrow-i"><Icon name={glyphOf(r.emoji)} /></span>
          <div className="grow"><div className="tt">{r.name}</div><div className="ss">{exCount(count)}</div></div>
          <span className={'menu-on' + (on ? ' is-on' : '')}><Icon name="check" /></span>
        </div>
      })}
    </div>
    <div style={{ height: 12 }} />
    <Button variant="primary" onClick={close}>{t('Done')}</Button>
  </>
}

export const dayAssignSheet = day => ui().openSheet(close => <DayAssign day={day} close={close} />)
