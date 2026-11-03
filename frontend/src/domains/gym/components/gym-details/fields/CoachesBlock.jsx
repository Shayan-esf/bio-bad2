import React from 'react'
import { Block } from '../GymDetailsPrimitives.jsx'

export default function CoachesBlock({ values, patch }) {
  return (
    <Block icon="personCircle" title="مربیان مستقر" hint="هر نام در یک خط؛ در پروفایل به‌عنوان مربی تأییدشده نمایش داده می‌شود.">
      <textarea
        value={values.coaches || ''}
        onChange={e => patch({ coaches: e.target.value })}
        rows={3}
        placeholder={'مربی علی امینی\nمربی مریم رضایی'}
        className="w-full px-3 py-2 rounded-xl border border-[var(--sep)] bg-[var(--surface-2)] text-xs text-[var(--label)] outline-none resize-none focus:border-blue-500/50 transition-colors"
      />
    </Block>
  )
}