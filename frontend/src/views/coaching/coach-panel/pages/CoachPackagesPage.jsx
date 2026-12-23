import { useCallback, useEffect, useState } from 'react'
import { api } from '@shared/api/api.js'
import { resolveCoachPackageConfig } from '@domains/coaching/lib/coach-packages.js'
import { openCoachProPaymentSheet } from './CoachProPaymentModal.jsx'
import PendingRequestBanner from './PendingRequestBanner.jsx'
import { ActiveStatusCard, FestivalBanner, SectionHeading, formatToman } from './CoachPackagesStatus.jsx'
import { FreePlanCard, ProPlanCard } from './CoachPlanCards.jsx'
import { DedicatedAppCta, FeatureMatrix, InvoicesTable } from './CoachPackagesDetails.jsx'

export default function CoachPackagesPage({ ct }) {
  const { toast } = ct || {}
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [pendingRequest, setPendingRequest] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const [subRes, reqRes] = await Promise.all([
        api('/api/coach/my-subscription'),
        api('/api/coach/subscription/my-request').catch(() => null),
      ])
      if (subRes?.ok) setData(subRes)
      if (reqRes?.ok) setPendingRequest(reqRes.request || null)
    } catch {
      /* noop */
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => { load() }, [load])

  const config = resolveCoachPackageConfig(data?.config)
  const sub = data?.subscription || null

  const handleUpgrade = useCallback((cycle = 'monthly') => {
    if (pendingRequest?.status === 'pending') {
      toast?.('در حال حاضر یک درخواست در انتظار تایید برای شما ثبت شده است')
      return
    }
    openCoachProPaymentSheet({
      config,
      defaultCycle: cycle,
      onSuccess: newReq => {
        setPendingRequest(newReq)
        load()
      },
    })
  }, [config, load, pendingRequest, toast])

  const handleCancelRequest = useCallback(async () => {
    if (!pendingRequest?.id) return
    try {
      const res = await api('/api/coach/subscription/cancel-request', {
        method: 'POST',
        body: JSON.stringify({ requestId: pendingRequest.id }),
      })
      if (res?.ok) {
        toast?.('درخواست با موفقیت لغو شد')
        setPendingRequest(null)
        await load()
      } else {
        toast?.(res?.error || 'خطا در لغو درخواست')
      }
    } catch {
      toast?.('خطا در ارتباط با سرور')
    }
  }, [load, pendingRequest, toast])

  if (loading) {
    return (
      <div dir="rtl" className="flex flex-col gap-3">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="h-24 animate-pulse rounded-2xl bg-[var(--surface-2)]" />
        ))}
      </div>
    )
  }

  return (
    <div dir="rtl" className="flex flex-col gap-5">
      <FestivalBanner festival={config?.festival} />

      <PendingRequestBanner request={pendingRequest} onCancel={handleCancelRequest} formatToman={formatToman} />

      <ActiveStatusCard
        subscription={sub}
        config={config}
        traineeCount={data?.traineeCount ?? 0}
        onUpgrade={() => handleUpgrade('monthly')}
      />

      <div className="flex flex-col gap-3">
        <SectionHeading icon="creditCard" title="انتخاب پلن" hint="رایگان شروع کن، هر وقت خواستی ارتقا بده" />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <FreePlanCard config={config} onSelectPro={() => handleUpgrade('monthly')} />
          <ProPlanCard config={config} onUpgrade={handleUpgrade} />
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <SectionHeading icon="layout" title="ابزار و دسترسیها" hint="هر پلن چه امکاناتی دارد" />
        <FeatureMatrix config={config} />
      </div>

      <div className="flex flex-col gap-3">
        <SectionHeading icon="documentText" title="تاریخچه مالی" hint="فاکتورها و ارسالهای شما" />
        <InvoicesTable
          invoices={sub?.invoices || []}
          sendsHistory={sub?.sendsHistory || []}
        />
      </div>

      <DedicatedAppCta />
    </div>
  )
}
