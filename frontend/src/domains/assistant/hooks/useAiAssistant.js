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
    setFeedbackState(prev => ({
      ...prev,
      [idx]: prev[idx] === type ? null : type
    }))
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
    handleTextareaChange,
    filteredSpecialists,
    totalSpecialistPromptsCount,
    isLiveWorkout,
    currentExName,
    primaryShortcuts,
    liveWorkoutShortcuts,
  }
}
