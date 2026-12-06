import React, { useState, useRef } from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AssistantComposer({
  isFa,
  setShowLibrarySheet,
  inputRef,
  inputText,
  handleTextareaChange,
  handleSend,
  isLoading,
  handleStop,
  onVoiceTranscript,
}) {
  const [isListening, setIsListening] = useState(false)
  const recognitionRef = useRef(null)

  const toggleVoiceInput = () => {
    const SpeechRec = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition)
    if (!SpeechRec) return
    if (isListening && recognitionRef.current) {
      recognitionRef.current.stop()
      setIsListening(false)
      return
    }
    try {
      const rec = new SpeechRec()
      rec.lang = isFa ? 'fa-IR' : 'en-US'
      rec.interimResults = false
      rec.maxAlternatives = 1
      rec.onresult = e => {
        const transcript = e.results?.[0]?.[0]?.transcript?.trim()
        if (transcript && typeof onVoiceTranscript === 'function') {
          onVoiceTranscript(transcript)
        }
      }
      rec.onerror = () => setIsListening(false)
      rec.onend = () => setIsListening(false)
      recognitionRef.current = rec
      setIsListening(true)
      rec.start()
    } catch {
      setIsListening(false)
    }
  }

  const supportsVoice = typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
  return (
    <footer
      className="relative z-20 mx-auto w-full max-w-4xl shrink-0 px-4 pb-5 pt-2"
    >
      <div className="pointer-events-auto">
        <div
          dir={isFa ? 'rtl' : 'ltr'}
          className="relative flex items-end gap-2 p-1.5 px-2 rounded-[22px] border border-black/[0.08] dark:border-white/[0.12] bg-white/95 dark:bg-[#181924]/95 backdrop-blur-xl shadow-lg shadow-black/[0.04] dark:shadow-black/40 focus-within:border-blue-500/50 transition-all"
        >
          <button
            type="button"
            onClick={() => setShowLibrarySheet(true)}
            className="w-9 h-9 rounded-xl text-[var(--label-3)] hover:text-blue-600 hover:bg-blue-500/10 transition-all flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
            title={isFa ? 'بانک پرامپت‌های تخصصی' : 'Prompt library'}
          >
            <Icon name="sparkles" style={{ fontSize: 16 }} />
          </button>

          <textarea
            ref={inputRef}
            rows={1}
            value={inputText}
            onChange={handleTextareaChange}
            onKeyDown={e => {
              if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing && e.keyCode !== 229) {
                e.preventDefault()
                handleSend()
              }
            }}
            aria-label={isFa ? 'پیام شما' : 'Your message'}
            placeholder={isFa ? 'پیام خود را بنویسید...' : 'Type your question...'}
            className="min-w-0 flex-1 max-h-32 py-2 px-1 text-[13.5px] bg-transparent text-[var(--label)] placeholder:text-[var(--label-3)] border-0 focus:outline-none resize-none leading-relaxed font-medium"
            dir={isFa ? 'rtl' : 'ltr'}
          />

          {supportsVoice && !isLoading && (
            <button
              type="button"
              onClick={toggleVoiceInput}
              aria-label={isFa ? 'ورودی صوتی' : 'Voice input'}
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-95 ${
                isListening
                  ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-500/30'
                  : 'text-[var(--label-3)] hover:text-blue-600 hover:bg-blue-500/10'
              }`}
              title={isFa ? (isListening ? 'توقف ضبط صدا' : 'تایپ صوتی') : (isListening ? 'Stop voice' : 'Voice input')}
            >
              <Icon name="mic" style={{ fontSize: 15 }} />
            </button>
          )}

          {isLoading ? (
            <button
              type="button"
              onClick={handleStop}
              className="w-9 h-9 rounded-xl bg-rose-500 hover:bg-rose-600 text-white flex items-center justify-center shrink-0 shadow-md shadow-rose-500/30 transition-all cursor-pointer active:scale-90"
              title={isFa ? 'توقف تولید پاسخ' : 'Stop generating'}
            >
              <Icon name="stop" style={{ fontSize: 13 }} />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => handleSend()}
              aria-label={isFa ? 'ارسال پیام' : 'Send message'}
              disabled={!inputText.trim()}
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
                inputText.trim()
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-md shadow-blue-600/30'
                  : 'text-[var(--label-3)] opacity-40 cursor-default'
              }`}
            >
              <Icon name="arrowUp" style={{ fontSize: 16 }} />
            </button>
          )}
        </div>
      </div>
    </footer>
  )
}
