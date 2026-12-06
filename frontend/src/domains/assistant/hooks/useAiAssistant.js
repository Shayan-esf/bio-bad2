import { useState, useEffect, useRef } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { useUI } from '@store/ui/useUI.js'
import { useStore } from '@store/core/useStore.js'
import { baseLang, getLang } from '@shared/lib/i18n/i18n.js'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import {
  sendAssistantStreamMessage,
  fetchAssistantStatus,
  loadSavedChatSessions,
  saveChatSessions,
} from '../lib/assistant-api.js'
import { AI_SHORTCUTS, PROMPT_SPECIALISTS } from '../lib/assistant-prompt-bank.js'
import {
  isDevOrAdmin,
  getActiveModel,
  setActiveModelId,
} from '../lib/ai-models-manager.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { allExercises, normalizeStr } from '@domains/exercises/lib/exercises.js'
import { defaultConfig } from '@domains/workout/lib/history/history.js'
import { fmtDate, SATURDAY, uid, todayISO, weekStartOf } from '@shared/lib/i18n/format.js'
import { withDayNote, dayNoteOf } from '@domains/workout/lib/day-notes.js'
import { extractUserBiometricContext } from '../lib/assistant-engine.js'
import { activeWorkoutLimit, workoutLimitProposal } from '../lib/workout-decisions.js'
import { quickSwapAlternatives, quickSwapContext } from '../lib/quick-swap.js'

const PINNED_ADVICE_KEY = 'biopod_pinned_ai_advice_v1'

export function useAiAssistant() {
  const nav = useNavigate()
  const loc = useLocation()
  const isFa = baseLang(getLang()) === 'fa'
  const toast = useUI(s => s.toast)

  // Floating Rest Timer & Active Workout integration
  const timer = useUI(s => s.timer)
  const startRest = useUI(s => s.startRest)
  const stopRest = useUI(s => s.stopRest)
  const adjustRest = useUI(s => s.adjustRest)
  const pauseRest = useUI(s => s.pauseRest)
  const resumeRest = useUI(s => s.resumeRest)

  const S = useStore(s => s.S)
  const activeWorkout = S?.active
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)

  // Chat State
  const [messages, setMessages] = useState([])
  const [inputText, setInputText] = useState('')
  const [quickSwap, setQuickSwap] = useState(null)
  const [workoutLimit, setWorkoutLimit] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [showHistorySheet, setShowHistorySheet] = useState(false)
  const [showLibrarySheet, setShowLibrarySheet] = useState(false)
  const [showComingSoonModal, setShowComingSoonModal] = useState(false)
  const [showEngineNotice, setShowEngineNotice] = useState(false)
  const [assistantStatus, setAssistantStatus] = useState(null)
  const [isBetaRestricted, setIsBetaRestricted] = useState(false)
  const [showBetaNoticeModal, setShowBetaNoticeModal] = useState(false)
  const [librarySearch, setLibrarySearch] = useState('')

  // Archive & History State
  const [chatSessions, setChatSessions] = useState(() => loadSavedChatSessions())
  const [currentSessionId, setCurrentSessionId] = useState(() => uid())
  const [copiedIndex, setCopiedIndex] = useState(null)
  const [feedbackState, setFeedbackState] = useState({})
  const [isSelectionMode, setIsSelectionMode] = useState(false)
  const [selectedSessionIds, setSelectedSessionIds] = useState([])
  const [savedRoutineIndices, setSavedRoutineIndices] = useState([])
  const [isOffline, setIsOffline] = useState(() => (typeof navigator !== 'undefined' ? !navigator.onLine : false))

  useEffect(() => {
    if (typeof window === 'undefined') return
    const handleOnline = () => {
      setIsOffline(false)
      toast(isFa ? 'اتصال اینترنت برقرار شد' : 'Back online')
    }
    const handleOffline = () => {
      setIsOffline(true)
    }
    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)
    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
    }
  }, [isFa, toast])

  // Pinned Advice Card at Top of View
  const [pinnedAdvice, setPinnedAdvice] = useState(() => {
    try {
      const raw = localStorage.getItem(PINNED_ADVICE_KEY)
      return raw ? JSON.parse(raw) : null
    } catch {
      return null
    }
  })

  // Developer / Admin Model Switcher State
  const isAdmin = isDevOrAdmin(user)
  const [activeModel, setActiveModel] = useState(() => getActiveModel())
  const [showModelDropdown, setShowModelDropdown] = useState(false)
  const modelDropdownRef = useRef(null)

  const scrollRef = useRef(null)
  const inputRef = useRef(null)
  const activeTurnRef = useRef(null)
  const followMessagesRef = useRef(true)
  const openedQueryRef = useRef(null)

  // Keyboard offset tracking for iOS/Mobile virtual keyboards
  const [keyboardOffset, setKeyboardOffset] = useState(0)

  useEffect(() => {
    if (typeof window === 'undefined' || !window.visualViewport) return
    const handleViewportResize = () => {
      const vv = window.visualViewport
      const offset = window.innerHeight - vv.height - vv.offsetTop
      setKeyboardOffset(offset > 50 ? offset : 0)
    }
    window.visualViewport.addEventListener('resize', handleViewportResize)
    window.visualViewport.addEventListener('scroll', handleViewportResize)
    return () => {
      window.visualViewport?.removeEventListener('resize', handleViewportResize)
      window.visualViewport?.removeEventListener('scroll', handleViewportResize)
    }
  }, [])

  // Evaluate Beta Mode status & access rights
  useEffect(() => {
    let active = true
    fetchAssistantStatus().then(st => {
      if (!active) return
      setAssistantStatus(st)
      if (st?.betaMode && !st.hasBetaAccess && !isAdmin) {
        setIsBetaRestricted(true)
      } else {
        setIsBetaRestricted(false)
      }
    }).catch(() => {})
    return () => { active = false }
  }, [isAdmin])

  useEffect(() => {
    saveChatSessions(chatSessions)
  }, [chatSessions])

  useEffect(() => () => {
    activeTurnRef.current?.controller.abort()
    activeTurnRef.current = null
    openedQueryRef.current = null
  }, [])

  const handleChatScroll = event => {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget
    followMessagesRef.current = scrollHeight - scrollTop - clientHeight < 64
  }

  useEffect(() => {
    const scroller = scrollRef.current
    if (scroller && followMessagesRef.current) {
      scroller.scrollTop = scroller.scrollHeight
    }
  }, [messages, isLoading])

  // Click outside to close admin model dropdown
  useEffect(() => {
    const handleClickOutside = e => {
      if (modelDropdownRef.current && !modelDropdownRef.current.contains(e.target)) {
        setShowModelDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const formatDigits = val => (isFa ? toPersianDigits(val) : val)

  const handleTogglePinAdvice = text => {
    if (pinnedAdvice?.text === text) {
      setPinnedAdvice(null)
      try { localStorage.removeItem(PINNED_ADVICE_KEY) } catch {}
      toast(isFa ? 'نکته از پین خارج شد' : 'Unpinned')
    } else {
      const item = { text, date: todayISO() }
      setPinnedAdvice(item)
      try { localStorage.setItem(PINNED_ADVICE_KEY, JSON.stringify(item)) } catch {}
      toast(isFa ? 'نکته به بالای صفحه پین شد' : 'Pinned to top')
    }
  }

  // Save full advice directly to Today's Daily Notes
  const handleSaveToDayNote = text => {
    const today = todayISO()
    const appendText = `\n\n📌 نکته دستیار هوش مصنوعی (${new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}):\n${text}`
    update(s => {
      const existing = dayNoteOf(s, today) || ''
      if (existing.includes(text)) return
      const nextText = existing ? existing.trim() + appendText : appendText.trim()
      const updatedS = withDayNote(s, today, nextText)
      Object.assign(s, updatedS)
    })
    toast(isFa ? 'نکته در یادداشت روزانه امروز ذخیره شد' : 'Saved to daily note')
  }

  const isMessageSavedInNote = text => {
    const today = todayISO()
    const note = dayNoteOf(S, today) || ''
    return !!text && note.includes(text)
  }

  // Save generated routine into routines bank
  const handleSaveAsRoutine = (exerciseList, messageId) => {
    if (!Array.isArray(exerciseList) || exerciseList.length === 0 || savedRoutineIndices.includes(messageId)) return
    update(s => {
      if (!Array.isArray(s.routines)) s.routines = []
      const routineName = isFa ? `برنامه هوشمند (${toPersianDigits(s.routines.length + 1)})` : `AI Routine ${s.routines.length + 1}`
      const newRoutine = {
        id: uid(),
        name: routineName,
        created: todayISO(),
          ex: exerciseList.map(e => e.id || e.ex?.id).filter(Boolean).map(id => ({ ...defaultConfig(id), id }))
      }
      s.routines.unshift(newRoutine)
    })
    setSavedRoutineIndices(prev => [...prev, messageId])
    toast(isFa ? 'برنامه پیشنهادی با موفقیت در روتین‌ها ذخیره شد' : 'Saved to routines')
  }

  const handleSelectModel = modelId => {
    setActiveModelId(modelId)
    setActiveModel(getActiveModel())
    setShowModelDropdown(false)
    toast(isFa ? `مدل هوش مصنوعی تغییر کرد` : `Model switched`)
  }

  const finishTurn = (turn, status, content = turn.content, structured = null) => {
    if (activeTurnRef.current !== turn) return
    activeTurnRef.current = null
    const finalMessages = [...turn.history, { ...turn.answer, status, content, structured }]
    setMessages(finalMessages)
    setIsLoading(false)
    const firstQuestion = finalMessages.find(message => message.role === 'user').content
    const title = firstQuestion.length > 36 ? firstQuestion.slice(0, 36) + '…' : firstQuestion
    setChatSessions(sessions => [
      { id: turn.sessionId, title, date: todayISO(), messages: finalMessages },
      ...sessions.filter(session => session.id !== turn.sessionId),
    ].slice(0, 20))
  }

  const attachDataContext = (result, question) => {
    if (!result || typeof result !== 'object') return result
    if (result.shieldBlocked || ['saved-plan', 'workout-data'].includes(result.provider)) return result
    const q = String(question || '').toLowerCase()
    const context = extractUserBiometricContext()
    const requested = [
      { terms: ['خواب', 'sleep'], available: context.sleepHours != null },
      { terms: ['ضربان', 'قلب', 'hrv', 'heart'], available: context.restingHr != null || context.hrv != null },
      { terms: ['آمادگی', 'ریکاوری', 'readiness', 'recovery'], available: context.battery != null },
      { terms: ['تمرین', 'ورزش', 'workout', 'training'], available: !!(context.activeWorkout || context.recentWorkouts?.length) },
    ].find(item => item.terms.some(term => q.includes(term)))
    if (!requested) return result
    if (!requested.available) {
      return { ...result, dataStatus: 'missing' }
    }
    return {
      ...result,
      dataSource: result.dataSource || 'داده‌های ثبت‌شده در BioPad',
      dataStatus: result.dataUpdatedAt || result.lastUpdated ? 'current' : 'freshness-unknown',
    }
  }

  const handleStop = () => {
    const turn = activeTurnRef.current
    if (!turn) return
    turn.controller.abort()
    finishTurn(turn, 'stopped')
  }

  function postSwapMessage(content, structured, userText) {
    followMessagesRef.current = true
    setMessages(previous => [
      ...previous,
      ...(userText ? [{ id: uid(), role: 'user', content: userText, timestamp: Date.now() }] : []),
      { id: uid(), role: 'assistant', content, timestamp: Date.now(), status: 'complete', structured },
    ])
  }

  function confirmSwapTarget(target, activeKey, userText) {
    setQuickSwap({ target, activeKey, options: [] })
    const program = target.routineName ? (isFa ? ` از «${target.routineName}»` : ` from “${target.routineName}”`) : ''
    postSwapMessage(isFa ? `برای «${target.name}»${program} جایگزین می‌خوای؟`
      : `Find an alternative for “${target.name}”${program}?`, undefined, userText)
  }

  function startQuickSwap(userText = isFa ? 'تعویض درجا' : 'Quick exercise swap') {
    if (activeTurnRef.current) return
    if (isBetaRestricted) {
      setShowBetaNoticeModal(true)
      return
    }
    setWorkoutLimit(null)
    const { current, options, activeKey } = quickSwapContext(useStore.getState().S, todayISO())
    if (current) {
      confirmSwapTarget(current, activeKey, userText)
      return
    }
    setQuickSwap({ target: null, options, activeKey })
    postSwapMessage(options.length
      ? (isFa ? 'تمرین فعالی نداریم. کدوم حرکت از برنامهٔ امروز رو می‌خوای عوض کنی؟' : 'Which exercise from today’s plan do you want to swap?')
      : (isFa ? 'حرکت فعلی مشخص نیست. اسم دقیق حرکتی که می‌خوای عوض کنی رو بفرست.' : 'Enter the exact name of the exercise you want to swap.'),
    undefined, userText)
  }

  function resolveQuickSwap(confirmed) {
    if (!confirmed) {
      setQuickSwap(null)
      return
    }
    if (!quickSwap?.target) return
    const state = useStore.getState().S
    if (quickSwap.activeKey && quickSwap.activeKey !== quickSwapContext(state, todayISO()).activeKey) {
      startQuickSwap(isFa ? 'بررسی دوبارهٔ حرکت فعلی' : 'Check the current exercise again')
      return
    }
    const { exercise, name } = quickSwap.target
    const alternatives = quickSwapAlternatives(state, exercise, 3)
    setQuickSwap(null)
    const confirmation = isFa ? '\u0628\u0644\u0647\u060c \u062c\u0627\u06cc\u06af\u0632\u06cc\u0646 \u067e\u06cc\u0634\u0646\u0647\u0627\u062f \u0628\u062f\u0647' : 'Yes, suggest a replacement'
    if (alternatives.length === 0) {
      postSwapMessage(isFa ? `\u0628\u0631\u0627\u06cc \u00ab${name}\u00bb \u0628\u0627 \u062a\u062c\u0647\u06cc\u0632\u0627\u062a \u0645\u0648\u062c\u0648\u062f \u06af\u0632\u06cc\u0646\u0647\u0654 \u0646\u0632\u062f\u06cc\u06a9\u06cc \u067e\u06cc\u062f\u0627 \u0646\u06a9\u0631\u062f\u0645.`
        : `I could not find a close catalogue match for "${name}" with the equipment checked.`, undefined, confirmation)
      return
    }
    const active = state.active
    const index = active?.cur ?? 0
    const entry = active?.entries?.[index]
    const swap = quickSwap.activeKey && active?.id && entry?.id === exercise.id
      ? { workoutId: active.id, index, sourceId: exercise.id, sourceName: name, ...(entry.occurrenceId ? { occurrenceId: entry.occurrenceId } : {}) } : null
    const alternativeNames = alternatives.map(alternative => exerciseNameFor(alternative) || alternative.n)
    const intro = isFa
      ? `\u0628\u0631\u0627\u06cc \u00ab${name}\u00bb ${alternatives.length} \u06af\u0632\u06cc\u0646\u0647\u0654 \u062c\u0627\u06cc\u06af\u0632\u06cc\u0646 \u0647\u0645\u200c\u0639\u0636\u0644\u0647 \u0628\u0627 \u0627\u0644\u06af\u0648\u06cc \u062d\u0631\u06a9\u062a\u06cc \u0645\u0634\u0627\u0628\u0647 \u067e\u06cc\u062f\u0627 \u06a9\u0631\u062f\u0645: ${alternativeNames.join('\u060c ')}.`
      : `Here are ${alternatives.length} options for "${name}" that target the same muscle with a similar movement pattern: ${alternativeNames.join(", ")}.`
    postSwapMessage(intro, {
      dataSource: isFa ? '\u0641\u0647\u0631\u0633\u062a \u062a\u0645\u0631\u06cc\u0646 BioPad' : 'BioPad exercise catalogue',
      provider: 'workout-data',
      suggestions: [AI_SHORTCUTS.find(shortcut => shortcut.id === 'workout_plan').prompt],
      exercises: alternatives.map((alternative, optionIndex) => ({
        id: alternative.id,
        name: alternativeNames[optionIndex],
        ex: alternative,
        swap,
      })),
    }, confirmation)
  }

  const handleSend = async (overridePrompt = null, retry = false) => {
    if (activeTurnRef.current) return
    const lastMessage = messages.at(-1)
    const question = retry ? messages.at(-2) : null
    if (retry && (!['failed', 'stopped', 'unavailable'].includes(lastMessage?.status) || question?.role !== 'user')) return
    const text = (retry ? question.content : (overridePrompt ?? inputText)).trim()
    if (!text) return

    if (!retry && text === 'برای یکی از حرکات امروز جایگزین می‌خواهم') {
      if (overridePrompt === null) {
        setInputText('')
        resetTextareaHeight()
      }
      startQuickSwap(text)
      return
    }

    if (isBetaRestricted) {
      setShowBetaNoticeModal(true)
      return
    }

    if (!retry && quickSwap && overridePrompt === null) {
      setInputText('')
      resetTextareaHeight()
      if (/^(بله|آره|اره|تأیید|تایید|yes|confirm)(?:[،,]?\s+(?:جایگزین\s+)?(?:پیشنهاد بده|بگو|please))?[.!؟]?$/i.test(text) && quickSwap.target) {
        resolveQuickSwap(true)
      } else if (/^(نه|خیر|لغو|no|cancel)[.!؟]?$/i.test(text)) {
        resolveQuickSwap(false)
      } else {
        const exact = normalizeStr(text)
        const matches = allExercises(useStore.getState().S).filter(ex =>
          ex.id === text || [ex.n, exerciseNameFor(ex)].some(name => name && normalizeStr(name) === exact))
        if (matches.length === 1) confirmSwapTarget({
          exercise: matches[0], name: exerciseNameFor(matches[0]) || matches[0].n,
        }, null, text)
        else postSwapMessage(isFa ? 'اسم دقیق حرکت یا شناسهٔ آن را بفرست، یا از گزینه‌های پایین استفاده کن.'
          : 'Enter the exact exercise name or ID, or use the options below.', undefined, text)
      }
      return
    }

    if (quickSwap) setQuickSwap(null)
    if (!retry && overridePrompt === null) {
      setInputText('')
      resetTextareaHeight()
    }

    const history = retry
      ? messages.slice(0, -1)
      : [...messages, { id: uid(), role: 'user', content: text, timestamp: Date.now() }]
    const proposal = !retry && workoutLimitProposal(text, todayISO(), isFa && S?.weekStart !== 0 ? SATURDAY : weekStartOf(S))
    if (proposal) {
      setWorkoutLimit(proposal)
      setMessages([...history, { id: uid(), role: 'assistant', timestamp: Date.now(), status: 'complete',
        content: isFa
          ? `سقف ${proposal.minutes} دقیقه تا ${fmtDate(proposal.until)} را تأیید کن تا در پیشنهاد تمرین در نظر بگیرم.`
          : `Confirm a ${proposal.minutes}-minute limit through ${fmtDate(proposal.until)} for your workout suggestions.`,
      }])
      return
    }
    setWorkoutLimit(null)
    const turn = {
      sessionId: currentSessionId,
      controller: new AbortController(),
      history,
      answer: { id: uid(), role: 'assistant', timestamp: Date.now() },
      content: '',
    }
    activeTurnRef.current = turn
    followMessagesRef.current = true
    setMessages(history)
    setIsLoading(true)

    try {
      const result = await sendAssistantStreamMessage({
        messages: history.filter(message => message.role === 'user' || !message.status || message.status === 'complete'),
        activeWorkout,
        S,
        signal: turn.controller.signal,
        onChunk: chunk => {
          if (activeTurnRef.current !== turn) return
          turn.content += chunk
          setMessages([...history, { ...turn.answer, content: turn.content, status: 'streaming' }])
        },
      })
      const content = (result?.reply || '').trim()
      if (['system-error-admin', 'service-unavailable-user', 'offline-error-admin', 'offline-user-notice'].includes(result?.provider) || result?.isUnhandled) {
        finishTurn(turn, 'unavailable', '')
      } else if (content) {
        finishTurn(turn, 'complete', content, attachDataContext(result, text))
      } else {
        finishTurn(turn, 'failed')
      }
    } catch (err) {
      if (activeTurnRef.current !== turn) return
      if (err.betaRestricted) {
        setIsBetaRestricted(true)
        setShowBetaNoticeModal(true)
      }
      const status = err.betaRestricted ? 'restricted'
        : err.code === 'GUEST_AI_DISABLED' ? 'signin'
        : err.status === 429 ? 'quota' : 'failed'
      finishTurn(turn, status)
    }
  }

  useEffect(() => {
    const contextualQuestion = loc.state?.assistantQuestion
    const initialQuery = contextualQuestion || new URLSearchParams(loc.search).get('q')
    if (!initialQuery) {
      openedQueryRef.current = null
      return
    }
    if (openedQueryRef.current === loc.key) return
    if (messages.length > 0) {
      if (contextualQuestion) setInputText(contextualQuestion)
      return
    }
    let cancelled = false
    queueMicrotask(() => {
      if (cancelled) return
      openedQueryRef.current = loc.key
      handleSend(initialQuery)
    })
    return () => { cancelled = true }
    // This entry point runs on navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loc.key, loc.search])

  const startNewChat = () => {
    setQuickSwap(null)
    setWorkoutLimit(null)
    handleStop()
    followMessagesRef.current = true
    setMessages([])
    setCurrentSessionId(uid())
    setShowHistorySheet(false)
    setInputText('')
    resetTextareaHeight()
  }

  const selectSession = session => {
    setShowHistorySheet(false)
    if (session.id === currentSessionId) return
    setQuickSwap(null)
    setWorkoutLimit(null)
    handleStop()
    followMessagesRef.current = true
    setCurrentSessionId(session.id)
    setMessages(session.messages || [])
    setInputText('')
    resetTextareaHeight()
  }

  const toggleSelectSession = id => {
    setSelectedSessionIds(prev =>
      prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]
    )
  }

  const handleSelectAll = () => {
    if (selectedSessionIds.length === chatSessions.length) {
      setSelectedSessionIds([])
    } else {
      setSelectedSessionIds(chatSessions.map(s => s.id))
    }
  }

  const handleDeleteSelected = () => {
    if (selectedSessionIds.length === 0) return
    const remaining = chatSessions.filter(s => !selectedSessionIds.includes(s.id))
    if (selectedSessionIds.includes(currentSessionId)) startNewChat()
    setChatSessions(remaining)
    setSelectedSessionIds([])
    setIsSelectionMode(false)
    toast(isFa ? 'جلسات انتخابی پاک شدند' : 'Selected chats deleted')
  }

  const copyToClipboard = async (text, messageId) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedIndex(messageId)
      setTimeout(() => setCopiedIndex(current => current === messageId ? null : current), 2000)
      toast(isFa ? 'پاسخ کپی شد.' : 'Answer copied.')
    } catch {
      toast(isFa ? 'کپی انجام نشد. می‌توانید متن را انتخاب و کپی کنید.' : 'Could not copy. You can select and copy the text.')
    }
  }

  const toggleFeedback = (idx, type) => {
    const next = feedbackState[idx] === type ? null : type
    setFeedbackState(prev => ({
      ...prev,
      [idx]: next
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
        })
      }).catch(() => {})
    }
  }

  const handleAiAction = (action, messageId, fallbackText = '') => {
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

  const togglePinSession = sessionId => {
    setChatSessions(prev => {
      const next = prev.map(s => (s.id === sessionId ? { ...s, pinned: !s.pinned } : s))
      saveChatSessions(next)
      return next
    })
  }

  const handleOfflineTool = kind => {
    if (kind === 'timer_60') {
      startRest(60)
      toast(isFa ? 'تایمر استراحت ۶۰ ثانیه شروع شد' : '60s rest timer started')
      return
    }
    if (kind === 'timer_90') {
      startRest(90)
      toast(isFa ? 'تایمر استراحت ۹۰ ثانیه شروع شد' : '90s rest timer started')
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
          { id: uid(), role: 'assistant', text: reply, structured: { provider: 'offline-local' }, time: new Date().toLocaleTimeString(isFa ? 'fa-IR' : 'en-US', { hour: '2-digit', minute: '2-digit' }) }
        ])
        setInputText('')
      } else {
        setInputText(isFa ? '80x8' : '80x8')
        toast(isFa ? 'وزنه و تکرار را مثل 80x8 بنویسید و دوباره روی ۱RM بزنید' : 'Type weight×reps like 80x8 and tap 1RM again')
      }
    }
  }

  const handleTextareaChange = e => {
    setInputText(e.target.value)
    // Auto-grow textarea height
    e.target.style.height = 'auto'
    e.target.style.height = `${Math.min(e.target.scrollHeight, 140)}px`
  }

  const resetTextareaHeight = () => {
    if (inputRef.current) {
      inputRef.current.style.height = 'auto'
    }
  }

  const filteredSpecialists = PROMPT_SPECIALISTS.map(cat => {
    if (!librarySearch) return cat
    const q = librarySearch.toLowerCase()
    const matchingPrompts = cat.prompts.filter(
      p =>
        (p.titleFa || p.title || '').toLowerCase().includes(q) ||
        (p.promptFa || p.question || '').toLowerCase().includes(q)
    )
    return { ...cat, prompts: matchingPrompts }
  }).filter(cat => cat.prompts.length > 0)

  const totalSpecialistPromptsCount = PROMPT_SPECIALISTS.reduce((acc, cat) => acc + cat.prompts.length, 0)

  // Current In-Gym Exercise Context
  const sessionWorkout = activeWorkout
  const isLiveWorkout = !!sessionWorkout && !sessionWorkout.editingWorkoutId
  const currentEntry = isLiveWorkout ? sessionWorkout.entries?.[sessionWorkout.cur ?? 0] : null
  const currentEx = currentEntry && allExercises(S).find(ex => ex.id === currentEntry.id)
  const currentExName = currentEx ? exerciseNameFor(currentEx) : null

  // Fast In-Gym Contextual Suggestions
  const liveWorkoutShortcuts = [
    {
      id: 'swaps_now',
      icon: 'swap',
      badge: 'تعویض فوری',
      titleFa: 'حرکت جایگزین فوری',
      descFa: 'دمبل و دستگاه آزاد هم‌عضله',
      promptFa: currentExName ? `دستگاه ${currentExName} در باشگاه اشغال است، جایگزین سریع با دمبل یا هالتر پیشنهاد بده.` : 'دستگاه فعلی اشغال است، حرکت جایگزین پیشنهاد بده.'
    },
    {
      id: 'form_cue',
      icon: 'bolt',
      badge: 'نکات فرم',
      titleFa: 'نکات تنفس و فرم اجرا',
      descFa: 'ریتم تنفس و زاویه مفاصل',
      promptFa: currentExName ? `بهترین ریتم تنفس و نکات طلایی فرم برای اجرای ${currentExName} چیست؟` : 'نکات ریتم تنفس و فرم اجرای حرکت فعلی را بگو.'
    },
    {
      id: 'joint_pain',
      icon: 'shield',
      badge: 'ضد آسیب',
      titleFa: 'احساس درد یا ناراحتی در مفصل',
      descFa: 'اصلاح زاویه حرکت و ایمنی',
      promptFa: currentExName ? `حین زدن ${currentExName} در مفاصل احساس درد دارم، علت و تعدیل زاویه را توضیح بده.` : 'حین زدن حرکت در مفصل احساس درد دارم، علت چیست؟'
    },
    {
      id: 'drop_set',
      icon: 'flame',
      badge: 'ست آخر',
      titleFa: 'راهنمای ست دراپ یا کاهش وزن',
      descFa: 'تخلیه فیبر عضلانی و پمپاژ',
      promptFa: 'چطور ست آخر حرکت را به روش دراپ‌ست با حداکثر پمپاژ عضلانی اجرا کنم؟'
    }
  ]

  const primaryShortcuts = ['exercise_swap', 'workout_plan', 'calorie_report', 'current_program_analysis'].map(id => {
    const sc = AI_SHORTCUTS.find(shortcut => shortcut.id === id)
    return {
      ...sc,
      titleFa: sc.label,
      descFa: sc.desc,
      promptFa: sc.prompt,
    }
  })

  // The release notice shown in place of a reply while the engine isn't finished.
  const engineFeatures = [
    {
      icon: 'sparkles',
      title: 'تحلیل برنامه تمرینی و روند پیشرفت',
      desc: 'مقایسهٔ حجم ست‌ها، وزنهٔ هر حرکت و روند پیشرفت شما در هفته‌های اخیر.',
    },
    {
      icon: 'utensils',
      title: 'راهنمای تغذیه هم‌راستا با کالری روز',
      desc: 'بررسی وعده‌های ثبت‌شده، پروتئین روزانه و پیشنهاد جانشین برای باقی روز.',
    },
    {
      icon: 'shield',
      title: 'نکات فرم و پیشگیری از آسیب',
      desc: 'ریتم تنفس، زاویهٔ مفاصل و حرکت جایگزین وقتی دستگاه باشگاه اشغال است.',
    },
    {
      icon: 'clock',
      title: 'همگام با تایمر استراحت و یادداشت روز',
      desc: 'پاسخ کوتاه وسط ست، ذخیرهٔ نکته در یادداشت روز و پین آن بالای صفحه.',
    },
  ]

  // Live Biometric Snapshot & Proactive Coaching Cards
  const liveBiometrics = (() => {
    try {
      const bio = extractUserBiometricContext(S) || {}
      const workouts = Array.isArray(S?.workouts) ? S.workouts : []
      let daysSinceLastWorkout = null
      let lastWorkoutTitle = null
      if (workouts.length > 0) {
        const sorted = [...workouts]
          .filter(w => w?.date || w?.ts)
          .sort((a, b) => (Date.parse(b.date || '') || b.ts || 0) - (Date.parse(a.date || '') || a.ts || 0))
        if (sorted.length > 0) {
          const latestMs = Date.parse(sorted[0].date || '') || sorted[0].ts
          if (Number.isFinite(latestMs)) {
            daysSinceLastWorkout = Math.max(0, Math.floor((Date.now() - latestMs) / 86400000))
          }
          lastWorkoutTitle = sorted[0].name || sorted[0].title || null
        }
      }
      return {
        battery: bio.battery ?? null,
        sleepHours: bio.sleepHours ?? null,
        stress: bio.stress ?? null,
        hrv: bio.hrv ?? null,
        steps: bio.steps ?? null,
        daysSinceLastWorkout,
        lastWorkoutTitle,
      }
    } catch {
      return { battery: null, sleepHours: null, stress: null, hrv: null, steps: null, daysSinceLastWorkout: null, lastWorkoutTitle: null }
    }
  })()

  const proactiveCards = (() => {
    const cards = []
    if (liveBiometrics.battery !== null && liveBiometrics.battery < 50) {
      cards.push({
        id: 'proactive_low_battery',
        tone: 'amber',
        title: isFa ? `آمادگی امروز پایین است (${formatDigits(liveBiometrics.battery)}٪)` : `Low readiness today (${liveBiometrics.battery}%)`,
        subtitle: isFa ? 'می‌خوای تمرین امروز رو سبک‌تر و ایمن‌تر بچینم؟' : 'Want me to dial back today’s training volume?',
        prompt: isFa ? `باتری ریکاوری من امروز ${liveBiometrics.battery} درصد است. چطور تمرین امروز را سبک‌تر و بهینه تنظیم کنم؟` : `My readiness is ${liveBiometrics.battery}% today. How should I adjust my workout?`,
      })
    } else if (liveBiometrics.sleepHours !== null && liveBiometrics.sleepHours < 6.5) {
      cards.push({
        id: 'proactive_low_sleep',
        tone: 'indigo',
        title: isFa ? `خواب دیشب کوتاه بود (${formatDigits(liveBiometrics.sleepHours)} ساعت)` : `Short sleep last night (${liveBiometrics.sleepHours}h)`,
        subtitle: isFa ? 'تنظیم شدت تمرین و پنجره کافئین برای امروز' : 'Adjust training intensity and caffeine timing',
        prompt: isFa ? `دیشب فقط ${liveBiometrics.sleepHours} ساعت خوابیدم. امروز با چه شدتی تمرین کنم و کافئین چطور مصرف کنم؟` : `I only slept ${liveBiometrics.sleepHours}h last night. How should I adjust training and caffeine today?`,
      })
    }
    if (liveBiometrics.stress !== null && Number(liveBiometrics.stress) >= 4) {
      cards.push({
        id: 'proactive_high_stress',
        tone: 'rose',
        title: isFa ? `استرس امروز بالا ثبت شده (${formatDigits(liveBiometrics.stress)} از ۵)` : `High stress logged today (${liveBiometrics.stress}/5)`,
        subtitle: isFa ? 'پیشنهاد تمرین کم‌فشار CNS و ریکاوری عصبی' : 'CNS-friendly workout & stress recovery plan',
        prompt: isFa ? `سطح استرس من امروز ${liveBiometrics.stress} از ۵ است. چطور تمرین و ریکاوری امروز را تنظیم کنم که به سیستم عصبی فشار نیاید؟` : `My stress today is ${liveBiometrics.stress}/5. How should I adapt today's training and recovery to protect my CNS?`,
      })
    }
    if (liveBiometrics.daysSinceLastWorkout !== null && liveBiometrics.daysSinceLastWorkout >= 4) {
      cards.push({
        id: 'proactive_comeback',
        tone: 'emerald',
        title: isFa ? `${formatDigits(liveBiometrics.daysSinceLastWorkout)} روز از آخرین تمرین گذشته` : `${liveBiometrics.daysSinceLastWorkout} days since last workout`,
        subtitle: isFa ? 'برنامه بازگشت بدون کوفتگی شدید (DOMS)' : 'Low-DOMS return-to-training session',
        prompt: isFa ? `${liveBiometrics.daysSinceLastWorkout} روز است تمرین نکرده‌ام. یک جلسه بازگشت هوشمند با حجم کنترل‌شده و بدون کوفتگی شدید برایم بچین.` : `It has been ${liveBiometrics.daysSinceLastWorkout} days since my last workout. Build a smart low-DOMS comeback session.`,
      })
    }
    return cards.slice(0, 2)
  })()

  const weeklyBrief = (() => {
    const workouts = Array.isArray(S?.workouts) ? S.workouts : []
    const now = Date.now()
    const recent = workouts.filter(w => {
      const ms = Date.parse(w?.date || '') || w?.ts
      return Number.isFinite(ms) && now - ms >= 0 && now - ms <= 7 * 86400000
    })
    if (recent.length === 0) return null
    let totalSets = 0
    for (const w of recent) {
      const exs = Array.isArray(w?.exercises) ? w.exercises : []
      for (const ex of exs) {
        const sets = Array.isArray(ex?.sets) ? ex.sets : []
        totalSets += sets.filter(s => s && s.done !== false && (Number(s.reps) > 0 || Number(s.w) > 0)).length
      }
    }
    return {
      sessions: recent.length,
      totalSets,
      prompt: isFa
        ? `گزارش هفتگی مربی برای من بساز: در ۷ روز اخیر ${recent.length} جلسه تمرین (${totalSets} ست کاری) ثبت کرده‌ام. نقاط قوت، ریسک خستگی و تمرکز هفته آینده‌ام را دقیق بگو.`
        : `Give me my weekly coach brief: I logged ${recent.length} sessions (${totalSets} working sets) in the last 7 days. Summarize strengths, fatigue risk, and next week's focus.`,
    }
  })()

  return {
    nav,
    isFa,
    toast,
    timer,
    startRest,
    stopRest,
    adjustRest,
    pauseRest,
    resumeRest,
    activeWorkout,
    messages,
    inputText,
    quickSwap,
    resolveQuickSwap,
    pickQuickSwapTarget: target => confirmSwapTarget(target, quickSwap?.activeKey),
    handleShortcut: preset => ['exercise_swap', 'swaps_now'].includes(preset.id)
      ? startQuickSwap() : handleSend(preset.promptFa || preset.prompt),
    workoutLimit,
    resolveWorkoutLimit: confirmed => {
      if (confirmed && workoutLimit?.until >= todayISO()) {
        update(state => {
          const existing = activeWorkoutLimit(state, todayISO())
          state.assistantWorkoutLimit = { ...workoutLimit, from: existing?.from || workoutLimit.from }
        })
        toast(isFa ? 'سقف زمانی تمرین ذخیره شد' : 'Workout time limit saved')
      }
      setWorkoutLimit(null)
    },
    isLoading,
    showHistorySheet,
    setShowHistorySheet,
    showLibrarySheet,
    setShowLibrarySheet,
    showComingSoonModal,
    setShowComingSoonModal,
    showEngineNotice,
    setShowEngineNotice,
    assistantStatus,
    isBetaRestricted,
    showBetaNoticeModal,
    setShowBetaNoticeModal,
    engineFeatures,
    librarySearch,
    setLibrarySearch,
    chatSessions,
    currentSessionId,
    copiedIndex,
    feedbackState,
    isSelectionMode,
    setIsSelectionMode,
    selectedSessionIds,
    setSelectedSessionIds,
    savedRoutineIndices,
    pinnedAdvice,
    setPinnedAdvice,
    handleTogglePinAdvice,
    isAdmin,
    activeModel,
    showModelDropdown,
    setShowModelDropdown,
    modelDropdownRef,
    scrollRef,
    handleChatScroll,
    inputRef,
    keyboardOffset,
    formatDigits,
    handleSaveToDayNote,
    isMessageSavedInNote,
    handleSaveAsRoutine,
    handleSelectModel,
    handleStop,
    handleSend,
    startNewChat,
    selectSession,
    toggleSelectSession,
    handleSelectAll,
    handleDeleteSelected,
    copyToClipboard,
    toggleFeedback,
    handleAiAction,
    togglePinSession,
    handleOfflineTool,
    isOffline,
    setInputText,
    handleTextareaChange,
    filteredSpecialists,
    totalSpecialistPromptsCount,
    isLiveWorkout,
    currentExName,
    primaryShortcuts,
    liveWorkoutShortcuts,
    liveBiometrics,
    proactiveCards,
    weeklyBrief,
  }
}
