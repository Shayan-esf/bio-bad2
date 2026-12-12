import React, { useEffect, useState } from 'react'
import { dailyIds, loadWidgetAnatomy } from '../lib/blue-widgets.js'
import { renderWidgetPng } from '../lib/widget-renderer.js'
import { WIDGET_CATALOG } from '../lib/widget-snapshot.js'

export default function WidgetShowcase({ snap, isFa, onPin }) {
  const [dark, setDark] = useState(false)
  const [, refresh] = useState(0)
  useEffect(() => { let active = true; loadWidgetAnatomy().then(() => { if (active) refresh(n => n + 1) }); return () => { active = false } }, [])
  return <div className="rounded-3xl bg-blue-100 p-4 dark:bg-blue-950">
    <button className="mb-3 rounded-full bg-blue-600 px-4 py-2 text-sm text-white" onClick={() => setDark(!dark)}>
      {isFa ? (dark ? 'نمای روشن' : 'نمای تیره') : (dark ? 'Light' : 'Dark')}
    </button>
    <div className="grid grid-cols-5 items-center gap-2">
      {dailyIds.map(id => {
        const item = WIDGET_CATALOG.find(x => x.id === id)
        return <button key={id} className={id === 'today' ? 'col-span-2' : id === 'water' ? 'col-span-3' : 'col-span-5'} onClick={() => onPin(item)}>
          <img className="w-full" src={renderWidgetPng(id, snap, dark)} alt={isFa ? item.titleFa : item.titleEn} />
        </button>
      })}
    </div>
  </div>
}
