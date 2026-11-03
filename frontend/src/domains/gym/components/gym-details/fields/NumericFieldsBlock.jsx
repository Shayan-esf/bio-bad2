import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { Block } from '../GymDetailsPrimitives.jsx'
import { TONES } from '@data/admin/admin-labels.js'
import { NUMERIC_FIELDS } from './gym-detail-constants.js'

export default function NumericFieldsBlock({ values, patch }) {
  return (
    <Block
      icon="chartBar"
      title="جزئیات و آمار باشگاه"
      hint="همین مقادیر در کارت و پروفایل عمومی باشگاه نمایش داده می‌شود."
    >
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {NUMERIC_FIELDS.map(field => (
          <div key={field.key}>
            <label className="flex items-center gap-1.5 text-[10.5px] font-bold text-[var(--label-2)] mb-1">
              <span className={`w-5 h-5 rounded-md flex items-center justify-center ${TONES[field.tone]}`}>
                <Icon name={field.icon} size={10} />
              </span>
              {field.label}
            </label>
            <input
              type="number"
              inputMode="decimal"
              min={field.min}
              max={field.max}
              step={field.step}
              value={values[field.key] ?? ''}
              onChange={e => patch({ [field.key]: e.target.value })}
              placeholder={field.placeholder}
              className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface)] text-xs text-[var(--label)] outline-none ltr-text focus:border-blue-500/50 transition-colors"
            />
          </div>
        ))}
      </div>
    </Block>
  )
}