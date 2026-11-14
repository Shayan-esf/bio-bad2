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
  clearSavedChatSessions,
} from '../lib/assistant-api.js'
import { AI_SHORTCUTS, PROMPT_SPECIALISTS } from '../lib/assistant-prompt-bank.js'
import {
  isDevOrAdmin,
  getActiveModel,
  setActiveModelId,
} from '../lib/ai-models-manager.js'
import { exerciseNameFor } from '@shared/lib/i18n/i18n.js'
import { resolveExerciseFromCatalogue } from '../lib/assistant-engine.js'
import {
  findExerciseInText,
  getPersonalizedExerciseStats,
} from '../lib/assistant-exercise-matcher.js'
import { uid, todayISO } from '@shared/lib/i18n/format.js'
import { withDayNote, dayNoteOf } from '@domains/workout/lib/day-notes.js'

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

  const activeWorkout = useStore(s => s.activeWorkout)
  const S = useStore(s => s.S)
  const update = useStore(s => s.update)
  const user = useStore(s => s.user)

  // Chat State
  const [messages, setMessages] = useState([])
  const [inputText, setInputText] = useState('')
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
  const [pinnedNoteIndices, setPinnedNoteIndices] = useState([])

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
  const scrollEndRef = useRef(null)
  const inputRef = useRef(null)
  const abortCtrlRef = useRef(null)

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

  // Auto-scroll on new stream chunk
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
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

  // If query parameter "?q=" was passed from another screen (e.g. exercise view), prefill and send
  useEffect(() => {
    const params = new URLSearchParams(loc.search)
    const initialQuery = params.get('q')
    if (initialQuery && messages.length === 0) {
      handleSend(initialQuery)
    }
  }, [loc.search])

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
    const existing = dayNoteOf(S, today) || ''
    const appendText = `\n\n📌 نکته دستیار هوش مصنوعی (${new Date().toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' })}):\n${text}`
    const nextText = existing ? `${existing.trim()}${appendText}` : appendText.trim()

    update(s => {
      const updatedS = withDayNote(s, today, nextText)
      Object.assign(s, updatedS)
    })
    toast(isFa ? 'نکته در یادداشت روزانه امروز ذخیره شد' : 'Saved to daily note')
  }

  const isMessageSavedInNote = text => {
    const today = todayISO()
    const note = dayNoteOf(S, today) || ''
    return note.includes(text.slice(0, 30))
  }

  // Save generated routine into routines bank
  const handleSaveAsRoutine = (exerciseList, msgIdx) => {
    if (!Array.isArray(exerciseList) || exerciseList.length === 0) return
    update(s => {
      if (!Array.isArray(s.routines)) s.routines = []
      const routineName = isFa ? `برنامه هوشمند (${toPersianDigits(s.routines.length + 1)})` : `AI Routine ${s.routines.length + 1}`
      const newRoutine = {
        id: uid(),
        name: routineName,
        created: todayISO(),
        exercises: exerciseList.map(e => ({
          id: e.id || e.ex?.id,
          sets: 3,
          reps: 10
        }))
      }
      s.routines.unshift(newRoutine)
    })
    setSavedRoutineIndices(prev => [...prev, msgIdx])
    toast(isFa ? 'برنامه پیشنهادی با موفقیت در روتین‌ها ذخیره شد' : 'Saved to routines')
  }

  const handleSelectModel = modelId => {
    setActiveModelId(modelId)
    setActiveModel(getActiveModel())
    setShowModelDropdown(false)
    toast(isFa ? `مدل هوش مصنوعی تغییر کرد` : `Model switched`)
  }

  const handleStop = () => {
    if (abortCtrlRef.current) {
      abortCtrlRef.current.abort()
      setIsLoading(false)
      toast(isFa ? 'پاسخ متوقف شد' : 'Stopped')
    }
  }

  const handleSend = async (overridePrompt = null) => {
    const text = (overridePrompt || inputText).trim()
    if (!text || isLoading) return

    if (isBetaRestricted) {
      setShowBetaNoticeModal(true)
      return
    }

    setInputText('')

    const userMsg = { id: uid(), role: 'user', content: text, timestamp: Date.now() }
    const updatedMessages = [...messages, userMsg]
    setMessages(updatedMessages)
    setIsLoading(true)

    const assistantMsgId = uid()
    let currentAssistantContent = ''

    abortCtrlRef.current = new AbortController()

    try {
      await sendAssistantStreamMessage({
        messages: updatedMessages,
        activeWorkout,
        S,
        signal: abortCtrlRef.current.signal,
        onChunk: chunk => {
          currentAssistantContent += chunk
          setMessages(prev => {
            const hasTemp = prev.some(m => m.id === assistantMsgId)
            if (hasTemp) {
              return prev.map(m =>
                m.id === assistantMsgId ? { ...m, content: currentAssistantContent } : m
              )
            }
            return [...prev, { id: assistantMsgId, role: 'assistant', content: currentAssistantContent, timestamp: Date.now() }]
          })
        },
        onComplete: fullStructuredResponse => {
          setIsLoading(false)
          setMessages(prev =>
            prev.map(m =>
              m.id === assistantMsgId
                ? {
                    ...m,
                    content: fullStructuredResponse.text || currentAssistantContent,
                    structured: fullStructuredResponse.structured
                  }
                : m
            )
          )

          // Persist current session state
          const updatedFinalMessages = [
            ...updatedMessages,
            {
              id: assistantMsgId,
              role: 'assistant',
              content: fullStructuredResponse.text || currentAssistantContent,
              structured: fullStructuredResponse.structured,
              timestamp: Date.now()
            }
          ]

          setChatSessions(prevSessions => {
            const existingIdx = prevSessions.findIndex(s => s.id === currentSessionId)
            const firstUserMsg = updatedFinalMessages.find(m => m.role === 'user')?.content || 'گفتگوی بیوپاد'
            const sessionTitle = firstUserMsg.length > 36 ? `${firstUserMsg.slice(0, 36)}...` : firstUserMsg

            let nextSessions
            if (existingIdx >= 0) {
              nextSessions = prevSessions.map((s, idx) =>
                idx === existingIdx
                  ? { ...s, messages: updatedFinalMessages, title: sessionTitle, date: todayISO() }
                  : s
              )
            } else {
              nextSessions = [
                {
                  id: currentSessionId,
                  title: sessionTitle,
                  date: todayISO(),
                  messages: updatedFinalMessages
                },
                ...prevSessions
              ]
            }
            saveChatSessions(nextSessions)
            return nextSessions
          })
        },
        onError: err => {
          setIsLoading(false)
          if (err.name === 'AbortError') return
          if (err.betaRestricted) {
            setIsBetaRestricted(true)
            setShowBetaNoticeModal(true)
            return
          }
          toast(err.message || (isFa ? 'خطا در ارتباط با دستیار هوشمند' : 'Error communicating with assistant'))
        }
      })
    } catch (err) {
      setIsLoading(false)
      if (err.name !== 'AbortError') {
        if (err.betaRestricted) {
          setIsBetaRestricted(true)
          setShowBetaNoticeModal(true)
          return
        }
        toast(err.message || (isFa ? 'خطا در ارتباط با دستیار' : 'Assistant connection error'))
      }
    }
  }

  const startNewChat = () => {
    setMessages([])
    setCurrentSessionId(uid())
    setShowHistorySheet(false)
    setInputText('')
  }

  const selectSession = session => {
    setCurrentSessionId(session.id)
    setMessages(session.messages || [])
    setShowHistorySheet(false)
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
    setChatSessions(remaining)
    saveChatSessions(remaining)
    if (selectedSessionIds.includes(currentSessionId)) {
      startNewChat()
    }
    setSelectedSessionIds([])
    setIsSelectionMode(false)
    toast(isFa ? 'جلسات انتخابی پاک شدند' : 'Selected chats deleted')
  }

  const copyToClipboard = (text, idx) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text)
      setCopiedIndex(idx)
      setTimeout(() => setCopiedIndex(null), 2000)
      toast(isFa ? 'متن پاسخ کپی شد' : 'Copied to clipboard')
    }
  }

  const toggleFeedback = (idx, type) => {
    setFeedbackState(prev => ({
      ...prev,
      [idx]: prev[idx] === type ? null : type
    }))
    toast(isFa ? 'از بازخورد شما متشکریم' : 'Thank you for your feedback')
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
  const isLiveWorkout = !!activeWorkout
  const currentEx = activeWorkout?.exercises?.[activeWorkout.exerciseIndex || 0]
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

  const primaryShortcuts = AI_SHORTCUTS.slice(0, 4).map(sc => ({
    ...sc,
    titleFa: sc.label,
    descFa: sc.desc,
    promptFa: sc.prompt,
  }))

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
    pinnedNoteIndices,
    pinnedAdvice,
    setPinnedAdvice,
    handleTogglePinAdvice,
    isAdmin,
    activeModel,
    showModelDropdown,
    setShowModelDropdown,
    modelDropdownRef,
    scrollRef,
    scrollEndRef,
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
    resetTextareaHeight,
    filteredSpecialists,
    totalSpecialistPromptsCount,
    isLiveWorkout,
    currentExName,
    primaryShortcuts,
    liveWorkoutShortcuts,
  }
}
