import React, { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import {
  TemptationsDashboard,
  createTemptationLog,
} from '@domains/nutrition/index.js'

export default function TemptationsView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const todayIso = todayISO()
  const logs = useMemo(() => S?.temptations?.logs || [], [S?.temptations?.logs])

  const handleAddLog = itemId => {
    const newLog = createTemptationLog(itemId, todayIso)
    const nextLogs = [newLog, ...logs]

    update(draft => {
      if (!draft.temptations) {
        draft.temptations = { logs: [] }
      }
      draft.temptations.logs = nextLogs

      // Ensure data is also mirrored for trainee dossier resolution
      const uid = draft.user?.id || draft.profile?.id
      if (uid) {
        if (!draft.traineeTemptations) draft.traineeTemptations = {}
        draft.traineeTemptations[uid] = nextLogs
        if (draft.trainer?.trainees) {
          const t = draft.trainer.trainees.find(item => item.id === uid || item.userId === uid)
          if (t) {
            t.temptations = { logs: nextLogs }
          }
        }
      }
    })

    if (itemId === 'no_refusal') {
      toast?.('ثبت وضعیت روزانه انجام شد (بدون دریافت امتیاز)')
    } else {
      toast?.(`مقاومت در برابر وسوسه با موفقیت ثبت شد (+${toPersianDigits(newLog.points)} امتیاز)`)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50/50 pb-20 dark:bg-slate-950">
      <PageHeader
        title="خوشمزه‌های وسوسه‌انگیز"
        subtitle="کمک به مدیریت انتخاب‌های غذایی وسوسه‌انگیز"
        onBack={() => nav(-1)}
      />

      <div className="pt-2">
        <TemptationsDashboard
          logs={logs}
          todayIso={todayIso}
          onAddLog={handleAddLog}
        />
      </div>
    </div>
  )
}
