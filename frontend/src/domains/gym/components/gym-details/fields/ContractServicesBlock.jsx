import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Block } from '../GymDetailsPrimitives.jsx'
import { CONTRACT_SERVICES_CATALOG } from '@data/admin/admin-labels.js'

export default function ContractServicesBlock({ currentContractServices, toggleContractService }) {
  return (
    <Block
      icon="shieldCheck"
      title="مواد و خدمات تحت پوشش قرارداد بیوپاد"
      hint="خدماتی که باشگاه با بیوپاد قرارداد بسته و برای اعضا، مربیان یا مدیریت فعال است."
      tone="blue"
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {CONTRACT_SERVICES_CATALOG.map(svc => {
          const covered = currentContractServices.includes(svc.id)
          return (
            <button
              key={svc.id}
              type="button"
              onClick={() => toggleContractService(svc.id)}
              aria-pressed={covered}
              className={`p-3 rounded-2xl border text-start flex items-start gap-2.5 cursor-pointer transition-all ${
                covered
                  ? 'border-blue-500/40 bg-blue-500/10 shadow-xs'
                  : 'border-[var(--sep)] bg-[var(--surface-2)] opacity-70 hover:opacity-100'
              }`}
            >
              <span className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                covered ? 'bg-blue-600 text-white shadow-xs' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
              }`}>
                <Icon name={svc.icon} size={15} />
              </span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-black text-[var(--label)]">{svc.title}</span>
                  <span className={`text-[8.5px] font-black px-1.5 py-0.5 rounded-md ${
                    covered ? 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400' : 'bg-[var(--surface-3)] text-[var(--label-3)]'
                  }`}>
                    {covered ? 'تحت پوشش' : 'غیرفعال'}
                  </span>
                </div>
                <div className="text-[10px] text-[var(--label-3)] font-medium mt-0.5">{svc.desc}</div>
              </div>
            </button>
          )
        })}
      </div>
    </Block>
  )
}