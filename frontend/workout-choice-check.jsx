import React from 'react'
import { createRoot } from 'react-dom/client'
import './src/app/styles/index.css'
import Modals from './src/app/components/Modals.jsx'
import { dayOverrideSheet } from './src/domains/workout/sheets/day-sheets.jsx'
import { openRestReasonSheet } from './src/domains/today/features/workout-hero/components/RestReasonSheet.jsx'
import HeroHeader from './src/domains/today/features/workout-hero/components/HeroHeader.jsx'
import { useStore } from './src/store/core/useStore.js'
import { setLang } from './src/shared/lib/i18n/i18n.js'
import { todayISO } from './src/shared/lib/i18n/format.js'

await setLang('fa')
const date = todayISO()
const original = useStore.getState().S
useStore.setState({ S: { ...original, week: {}, dayPlan: {}, dayNotes: {}, workouts: [], queue: null,
  routines: Array.from({ length: 14 }, (_, i) => ({
    id: 'r' + i, name: i === 0 ? 'روز اول: سینه، پشت بازو، سرشانه و هوازی با وزنه‌های آزاد' : 'تمرین شماره ' + (i + 1),
    ex: Array.from({ length: 13 }, () => ({ id: 'ex1' })),
  })), } })
createRoot(document.getElementById('root')).render(<>
  <HeroHeader isFa iconName="batteryCharging" tone="slate" />
  <button id="routines" onClick={() => dayOverrideSheet(date, id => { document.body.dataset.picked = id })}>Routine picker</button>
  <button id="rest" onClick={() => openRestReasonSheet(date)}>Rest reason</button>
  <Modals />
</>)
