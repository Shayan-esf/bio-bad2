import React, { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { todayISO } from '@shared/lib/i18n/format.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import PageHeader from '@shared/ui/PageHeader.jsx'
import { ShareCardStudio, useShareCard } from '@shared/ui/share/index.js'
import {
  TemptationsDashboard,
  TemptationsInfoDialog,
  createTemptationLog,
  calcSavedCalories,
} from '@domains/nutrition/index.js'

export default function TemptationsView() {
  const nav = useNavigate()
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const toast = useUI(s => s.toast)

  const todayIso = todayISO()
  const logs = useMemo(() => S?.temptations?.logs || [], [S?.temptations?.logs])
  const [showInfoDialog, setShowInfoDialog] = useState(false)
  const share = useShareCard()

  const buildTemptationsShareCard = () => {
    const resisted = logs.filter(l => l.itemId !== 'no_refusal')
    const totalPoints = resisted.reduce((sum, l) => sum + (Number(l.points) || 0), 0)
    const savedKcal = calcSavedCalories(resisted)
    const todayCount = resisted.filter(l => l.date === todayIso).length
    return {
      kind: 'temptations',
      scope: 'temptations',
      statKey: 'temptations',
      isFa: true,
      themeId: 'emerald',
      eyebrow: 'خوشمزه‌های وسوسه‌انگیز',
      title: 'کارنامهٔ کنترل وسوسه',
      subtitle: 'انتخاب‌های آگاهانه و صرفه‌جویی کالری',
      hero: {
        label: 'مقاومت موفق ثبت‌شده',
        value: toPersianDigits(resisted.length),
        unit: 'مورد',
        caption: `${toPersianDigits(totalPoints)} امتیاز انضباط غذایی`,
        trend: resisted.length > 0 ? 'up' : 'flat',
      },
      metrics: [
        { label: 'امتیاز کل', value: toPersianDigits(totalPoints), sub: 'امتیاز', tone: 'accent' },
        { label: 'کالری صرفه‌جویی', value: toPersianDigits(Math.round(savedKcal)), sub: 'کیلوکالری', tone: 'success' },
        { label: 'امروز', value: toPersianDigits(todayCount), sub: 'مورد', tone: 'accent2' },
      ],
      quote: 'هر بار که آگاهانه «نه» می‌گویی، عادت سالم‌تری می‌سازی.',
      hashtags: ['#کنترل_وسوسه', '#تغذیه_آگاهانه', '#بیوپاد'],
    }
  }

  const handleAddLog = (itemId, triggerId = null) => {
    const newLog = createTemptationLog(itemId, todayIso, Date.now(), { triggerId })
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

  const handleDeleteLog = logId => {
    const nextLogs = logs.filter(item => item.id !== logId)
    update(draft => {
      if (!draft.temptations) {
        draft.temptations = { logs: [] }
      }
      draft.temptations.logs = nextLogs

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
    toast?.('مورد ثبت‌شده حذف شد')
  }

  return (
    <div className="narrow pb-24 relative isolate min-h-screen" dir="rtl">
      <PageHeader
        title="مدیریت وسوسه"
        subtitle="کنترل وسوسه‌های غذایی"
        icon="shieldCheck"
        iconColor="emerald"
        iconSize="lg"
        heroImage="hero-temptations.webp"
        backTo="/nutrition-care"
        onInfo={() => setShowInfoDialog(true)}
        infoTitle="راهنمای مدیریت وسوسه‌های غذایی"
        onShare={() => share.open(buildTemptationsShareCard())}
        shareTitle="اشتراک‌گذاری کارنامه کنترل وسوسه"
      />

      <TemptationsDashboard
        logs={logs}
        todayIso={todayIso}
        onAddLog={handleAddLog}
        onDeleteLog={handleDeleteLog}
        onOpenUTurn={() => nav('/diet-plan?tab=tools')}
      />

      <TemptationsInfoDialog
        isOpen={showInfoDialog}
        onClose={() => setShowInfoDialog(false)}
      />

      <ShareCardStudio {...share.studioProps} />
    </div>
  )
}
