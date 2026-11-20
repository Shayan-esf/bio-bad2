import { useCallback, useMemo, useRef, useState } from 'react'
import { api } from '@shared/api/api.js'
import { useUI } from '@store/ui/useUI.js'
import { buildPayload, completenessOf, initialDraft } from './coach-editor-model.js'

export function useCoachEditor({ coach, close, onSaved }) {
  const toast = useUI(s => s.toast)
  const [draft, setDraft] = useState(() => initialDraft(coach))
  const [section, setSection] = useState('identity')
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState(null)
  const [askClose, setAskClose] = useState(false)
  const baseline = useRef(JSON.stringify(buildPayload(initialDraft(coach))))

  // One setter factory instead of forty useStates: the reused coach tab bodies each want a
  // plain (value) => void, and every field still lives in the same draft the payload is built from.
  const set = useCallback(key => value => {
    setDraft(current => ({
      ...current,
      [key]: typeof value === 'function' ? value(current[key]) : value,
    }))
  }, [])

  const patch = useCallback(values => setDraft(current => ({ ...current, ...values })), [])

  const payload = useMemo(() => buildPayload(draft), [draft])
  const dirty = useMemo(() => JSON.stringify(payload) !== baseline.current, [payload])
  const completeness = useMemo(() => completenessOf(draft), [draft])

  const save = async () => {
    if (!String(draft.name).trim()) {
      setSection('identity')
      toast('نام مربی الزامی است.')
      return false
    }
    try {
      setSaving(true)
      const res = await api('/api/admin/coaches/save', {
        method: 'POST',
        body: JSON.stringify(payload),
      })
      const saved = res?.coach
      if (saved?.id && !draft.id) set('id')(saved.id)
      baseline.current = JSON.stringify(buildPayload(saved ? { ...draft, id: saved.id } : draft))
      setSavedAt(Date.now())
      setAskClose(false)
      toast(coach?.id ? 'پروفایل مربی بروزرسانی شد.' : 'مربی جدید با پروفایل کامل ثبت شد.')
      onSaved?.()
      return true
    } catch (err) {
      toast(err.message || 'خطا در ذخیره پروفایل مربی')
      return false
    } finally {
      setSaving(false)
    }
  }

  const requestClose = () => {
    if (dirty) setAskClose(true)
    else close()
  }

  const saveAndClose = async () => {
    if (await save()) close()
  }

  return {
    draft,
    setDraft,
    set,
    patch,
    section,
    setSection,
    completeness,
    dirty,
    saving,
    savedAt,
    askClose,
    setAskClose,
    save,
    saveAndClose,
    requestClose,
    close,
    toast,
    isEditing: Boolean(coach?.id),
  }
}