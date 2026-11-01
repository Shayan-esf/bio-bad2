import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AssistantComposer({
  keyboardOffset,
  isFa,
  setShowLibrarySheet,
  inputRef,
  inputText,
  handleTextareaChange,
  handleSend,
  isLoading,
  handleStop,
}) {
  return (
    <footer
      className="fixed left-0 right-0 z-40 max-w-2xl mx-auto px-4 pb-2 pt-2 pointer-events-none bg-gradient-to-t from-[#f5f7fb] via-[#f5f7fb]/95 to-transparent dark:from-[#09090b] dark:via-[#09090b]/95 transition-[bottom] duration-150 ease-out"
      style={{
        bottom: keyboardOffset > 0 ? `${keyboardOffset}px` : 'calc(68px + var(--sab, 0px))',
      }}
    >
      <div className="pointer-events-auto">
        <div
          dir={isFa ? 'rtl' : 'ltr'}
          className="relative flex items-end gap-2 p-1.5 px-2 rounded-[22px] border border-black/[0.08] dark:border-white/[0.12] bg-white/95 dark:bg-[#181924]/95 backdrop-blur-xl shadow-lg shadow-black/[0.04] dark:shadow-black/40 focus-within:border-purple-500/50 transition-all"
        >
          <button
            type="button"
            onClick={() => setShowLibrarySheet(true)}
            className="w-9 h-9 rounded-xl text-[var(--label-3)] hover:text-purple-600 hover:bg-purple-500/10 transition-all flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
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
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSend()
              }
            }}
            placeholder={isFa ? 'پیام خود را بنویسید...' : 'Type your question...'}
            className="flex-1 max-h-32 py-2 px-1 text-[13.5px] bg-transparent text-[var(--label)] placeholder:text-[var(--label-3)] border-0 focus:outline-none resize-none leading-relaxed font-medium"
            dir={isFa ? 'rtl' : 'ltr'}
          />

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
              disabled={!inputText.trim()}
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer active:scale-90 ${
                inputText.trim()
                  ? 'bg-purple-600 hover:bg-purple-700 text-white shadow-md shadow-purple-600/30'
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
