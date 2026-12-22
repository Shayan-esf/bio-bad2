import { t } from '@shared/lib/i18n/i18n.js'

export async function copyAssistantMessage({ text, messageId, setCopiedIndex, toast }) {
  try {
    await navigator.clipboard.writeText(text)
    setCopiedIndex(messageId)
    setTimeout(() => setCopiedIndex(current => (current === messageId ? null : current)), 2000)
    toast(t("Answer copied."))
  } catch {
    toast(t("Could not copy. You can select and copy the text."))
  }
}

export function postAssistantFeedback({ idx, type, feedbackState, setFeedbackState, messages }) {
  const next = feedbackState[idx] === type ? null : type
  setFeedbackState(prev => ({
    ...prev,
    [idx]: next,
  }))
  if (next === 'up' || next === 'down') {
    const msg = messages.find((m, i) => (m.id ?? i) === idx) || messages[idx]
    const msgIndex = messages.indexOf(msg)
    const prevUser = msgIndex > 0 ? messages.slice(0, msgIndex).reverse().find(m => m.role === 'user') : null
    fetch('/api/assistant/feedback', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        rating: next,
        messageId: String(idx),
        prompt: prevUser?.text || '',
        reply: msg?.text || '',
        provider: msg?.structured?.provider || '',
      }),
    }).catch(() => {})
  }
}

export function toggleSessionSelection(prev, id) {
  return prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
}

export function computeAllSelectedIds(selectedSessionIds, chatSessions) {
  return selectedSessionIds.length === chatSessions.length
    ? []
    : chatSessions.map(s => s.id)
}

export function deleteSelectedSessions({
  selectedSessionIds,
  chatSessions,
  currentSessionId,
  startNewChat,
  setChatSessions,
  setSelectedSessionIds,
  setIsSelectionMode,
  toast,
}) {
  if (selectedSessionIds.length === 0) return
  const remaining = chatSessions.filter(s => !selectedSessionIds.includes(s.id))
  if (selectedSessionIds.includes(currentSessionId)) startNewChat()
  setChatSessions(remaining)
  setSelectedSessionIds([])
  setIsSelectionMode(false)
  toast(t("Selected chats deleted"))
}
