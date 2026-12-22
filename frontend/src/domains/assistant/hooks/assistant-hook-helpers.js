import { t } from '@shared/lib/i18n/i18n.js'
import { uid, todayISO } from '@shared/lib/i18n/format.js'

export function filterSpecialistsByQuery(specialists, librarySearch) {
  if (!librarySearch) return specialists
  const q = librarySearch.toLowerCase()
  return specialists
    .map(cat => ({
      ...cat,
      prompts: cat.prompts.filter(
        p =>
          (p.titleFa || p.title || '').toLowerCase().includes(q) ||
          (p.promptFa || p.question || '').toLowerCase().includes(q)
      ),
    }))
    .filter(cat => cat.prompts.length > 0)
}

export function runAiAction({
  action,
  messageId,
  fallbackText,
  isFa,
  formatDigits,
  startRest,
  toast,
  handleSaveToDayNote,
  update,
  startQuickSwap,
}) {
  if (!action?.type) return
  if (action.type === 'start_rest') {
    const sec = Math.max(15, Math.min(600, Number(action.value) || 90))
    if (typeof startRest === 'function') startRest(sec)
    toast(isFa ? `تایمر استراحت ${formatDigits(sec)} ثانیه شروع شد` : `Rest timer started (${sec}s)`)
    return
  }
  if (action.type === 'save_note') {
    handleSaveToDayNote(action.value || fallbackText, messageId)
    return
  }
  if (action.type === 'log_water') {
    const ml = Math.max(50, Math.min(2000, Number(action.value) || 250))
    const iso = todayISO()
    update(state => {
      state.waterLogs = state.waterLogs || {}
      state.waterLogs[iso] = (Number(state.waterLogs[iso]) || 0) + ml
    })
    toast(isFa ? `${formatDigits(ml)} میلی‌لیتر آب ثبت شد` : `Logged ${ml} ml water`)
    return
  }
  if (action.type === 'log_caffeine') {
    const mg = Math.max(10, Math.min(600, Number(action.value) || 100))
    update(state => {
      state.caffeineLogs = Array.isArray(state.caffeineLogs) ? state.caffeineLogs : []
      state.caffeineLogs.push({ id: uid(), mg, ts: Date.now(), date: todayISO(), source: 'assistant' })
    })
    toast(isFa ? `${formatDigits(mg)} میلی‌گرم کافئین ثبت شد` : `Logged ${mg} mg caffeine`)
    return
  }
  if (action.type === 'swap_exercise') {
    startQuickSwap()
  }
}

export function runOfflineTool({
  kind,
  inputText,
  isFa,
  formatDigits,
  startRest,
  toast,
  startQuickSwap,
  setMessages,
  setInputText,
}) {
  if (kind === 'timer_60') {
    startRest(60)
    toast(t("60s rest timer started"))
    return
  }
  if (kind === 'timer_90') {
    startRest(90)
    toast(t("90s rest timer started"))
    return
  }
  if (kind === 'quick_swap') {
    startQuickSwap()
    return
  }
  if (kind === 'calc_1rm') {
    const m = inputText.match(/(\d+(?:\.\d+)?)\s*[x×*]\s*(\d+)/i)
    if (m) {
      const w = Number(m[1])
      const r = Number(m[2])
      const oneRm = Math.round(w * (1 + r / 30))
      const nextLoad = +(w * 1.025).toFixed(1)
      const reply = isFa
        ? `محاسبه آفلاین ۱RM (فرمول Epley) برای ${formatDigits(w)} کیلو × ${formatDigits(r)} تکرار:\n• ۱RM تخمینی: **${formatDigits(oneRm)} کیلوگرم**\n• پیشنهاد پیشرفت دوگانه (+۲.۵٪): **${formatDigits(nextLoad)} کیلوگرم**`
        : `Offline 1RM estimate (Epley) for ${w} kg × ${r} reps:\n• Estimated 1RM: **${oneRm} kg**\n• +2.5% overload target: **${nextLoad} kg**`
      setMessages(prev => [
        ...prev,
        { id: uid(), role: 'assistant', text: reply, structured: { provider: 'offline-local' }, time: new Date().toLocaleTimeString(isFa ? 'fa-IR' : 'en-US', { hour: '2-digit', minute: '2-digit' }) },
      ])
      setInputText('')
    } else {
      setInputText('80x8')
      toast(t("Type weight×reps like 80x8 and tap 1RM again"))
    }
  }
}
