import React from 'react'
import { Link } from 'react-router-dom'
import PageHeader from '@shared/ui/PageHeader.jsx'
import Icon from '@shared/ui/Icon.jsx'
import { useStore } from '@store/core/useStore.js'
import { isCoachUser } from '@domains/coaching/lib/trainer/trainer.js'
import { CoachShopConsole } from '@domains/shop/index.js'

export default function CoachShopView() {
  const user = useStore(s => s.user)
  const isCoach = isCoachUser(user)

  if (!isCoach) {
    return (
      <div className="narrow pb-24 text-start" dir="rtl">
        <PageHeader title="فروشگاه من" icon="shoppingBag" iconColor="emerald" backTo="/shop" />
        <div className="mx-4 rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-6 text-center shadow-xs">
          <Icon name="personCircle" size={38} className="mx-auto mb-2 text-[var(--label-3)]" />
          <h3 className="text-[13px] font-black text-[var(--label)]">این بخش مخصوص مربیان است</h3>
          <p className="mt-1 text-[11px] font-medium leading-relaxed text-[var(--label-3)]">
            برای ثبت کالا و مدیریت سفارش‌های فروش، باید حساب مربی فعال داشته باشید.
          </p>
          <Link
            to="/shop"
            className="mt-3 inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-4 py-2 text-[11.5px] font-black text-white"
          >
            <Icon name="chevronRight" size={13} />
            <span>بازگشت به فروشگاه</span>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="narrow pb-24 text-start" dir="rtl">
      <PageHeader
        title="فروشگاه من"
        subtitle="ثبت کالا، مدیریت سفارش‌ها و پیگیری فروش"
        icon="shoppingBag"
        iconColor="emerald"
        backTo="/shop"
      />
      <div className="px-4">
        <CoachShopConsole coachId={user?.coachId || ''} />
      </div>
    </div>
  )
}