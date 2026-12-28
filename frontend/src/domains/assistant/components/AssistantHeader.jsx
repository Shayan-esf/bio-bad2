import { t } from '@shared/lib/i18n/i18n.js'
import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { AI_MODELS_CATALOG } from '../lib/ai-models-manager.js'

export default function AssistantHeader({
  nav,
  isFa,
  messages,
  startNewChat,
  setIsSelectionMode,
  setSelectedSessionIds,
  setShowHistorySheet,
  onOpenMemory,
  isAdmin,
  betaMode,
  modelDropdownRef,
  showModelDropdown,
  setShowModelDropdown,
  activeModel,
  handleSelectModel,
}) {
  const handleBack = () => {
    // The close button on the empty assistant landing screen returns to Today.
    if (messages.length === 0) {
      nav('/home', { replace: true })
      return
    }

    // Back from an active conversation returns to the assistant landing screen.
    startNewChat()
    nav('/assistant', { replace: true })
  }

  return (
    <header
      className="relative z-30 w-full shrink-0 border-b border-white/25 dark:border-white/[0.08] backdrop-blur-xl bg-white/65 dark:bg-[#09090b]/60 shadow-2xs"
      style={{ paddingTop: 'var(--sat, 0px)' }}
    >
      <div className="w-full px-2.5 sm:px-5 lg:px-6 pt-2.5 pb-2 flex items-center justify-between gap-1.5 sm:gap-2">
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          {/* History / Archive Button */}
          <button
            type="button"
            onClick={() => {
              setIsSelectionMode(false)
              setSelectedSessionIds([])
              setShowHistorySheet(true)
            }}
            className="relative w-9 h-9 shrink-0 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] flex items-center justify-center text-[var(--label)] transition-all cursor-pointer active:scale-95"
            title={t("Chat history")}
          >
            <Icon name="history" style={{ fontSize: 21 }} />
          </button>

          {/* Assistant Memory Preferences Button */}
          {typeof onOpenMemory === 'function' && (
            <button
              type="button"
              onClick={onOpenMemory}
              className="relative w-9 h-9 shrink-0 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] flex items-center justify-center text-[var(--label)] transition-all cursor-pointer active:scale-95"
              title={isFa ? 'حافظه و ترجیحات دستیار' : 'Assistant memory'}
              aria-label={isFa ? 'حافظه و ترجیحات دستیار' : 'Assistant memory'}
            >
              <Icon name="sparkles" style={{ fontSize: 17 }} />
            </button>
          )}

          {/* New Chat Button */}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={startNewChat}
              className="w-9 h-9 shrink-0 rounded-xl border border-blue-500/20 bg-blue-500/[0.06] hover:bg-blue-500/15 text-blue-600 dark:text-blue-400 flex items-center justify-center transition-all cursor-pointer active:scale-95"
              aria-label="New chat"
            >
              <Icon name="plus" style={{ fontSize: 16 }} />
            </button>
          )}
        </div>

        {/* Center: Branding & Active Model Switcher */}
        <div className="relative min-w-0 flex-1 flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 sm:gap-2" ref={modelDropdownRef}>
          <div className="min-w-0 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shrink-0" />
            <h1 className="whitespace-nowrap text-[13px] sm:text-[14px] font-black text-[var(--label)] tracking-tight">
              {t("BioPad Assistant")}
            </h1>
            {betaMode && (
              <span className="shrink-0 text-[9px] sm:text-[9.5px] px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/30">
                {t("Beta")}
              </span>
            )}
          </div>

          {/* Model Selector Pill (Interactive for Admin, Informative for Athlete) */}
          <button
            type="button"
            onClick={() => isAdmin && setShowModelDropdown(v => !v)}
            className={`min-h-7 max-w-[140px] sm:max-w-none shrink-0 flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[10.5px] font-mono font-bold transition-all ${
              isAdmin
                ? 'bg-blue-500/15 hover:bg-blue-500/25 text-blue-700 dark:text-blue-300 border border-blue-500/30 cursor-pointer shadow-2xs'
              : 'hidden'
            }`}
            title={isAdmin ? (t("Switch AI Model (Admin)")) : undefined}
          >
            <span className="truncate">{activeModel?.displayName || activeModel?.nameFa || activeModel?.name || 'دیپ‌سیک V4'}</span>
            {isAdmin && <Icon name="chevronDown" style={{ fontSize: 9 }} className="shrink-0" />}
          </button>

          {/* Admin Model Picker Dropdown Menu */}
          {isAdmin && showModelDropdown && (
            <div className="absolute top-full mt-2 end-0 z-50 w-64 rounded-2xl bg-white dark:bg-[#181924] border border-black/[0.08] dark:border-white/[0.12] p-1.5 shadow-xl animate-slide-up text-start">
              <div className="px-2.5 py-1.5 text-[10.5px] font-extrabold text-[var(--label-3)] uppercase tracking-wider border-b border-black/[0.04] dark:border-white/[0.06]">
                {t("Select AI Model (Admin)")}
              </div>
              <div className="py-1 space-y-0.5">
                {AI_MODELS_CATALOG.map(m => {
                  const isSel = m.id === activeModel.id
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => handleSelectModel(m.id)}
                      className={`w-full p-2 rounded-xl flex items-center justify-between text-start transition-colors cursor-pointer ${
                        isSel
                          ? 'bg-blue-500/15 text-blue-700 dark:text-blue-300 font-black'
                          : 'hover:bg-black/[0.04] dark:hover:bg-white/[0.06] text-[var(--label)]'
                      }`}
                    >
                      <div className="min-w-0 pr-1">
                        <div className="text-[12px] font-bold truncate">{m.displayName}</div>
                        <div className="text-[9.5px] text-[var(--label-3)] truncate font-mono mt-0.5">{m.descriptionFa}</div>
                      </div>
                      {isSel && <Icon name="check" style={{ fontSize: 13 }} className="text-blue-600 shrink-0" />}
                    </button>
                  )
                })}
              </div>
            </div>
          )}
        </div>

        {/* Back navigation */}
        <button
          type="button"
          onClick={handleBack}
          className="w-9 h-9 shrink-0 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] flex items-center justify-center text-[var(--label)] transition-all cursor-pointer active:scale-95"
          title={t("Back")}
        >
          <Icon name={messages.length > 0 ? (isFa ? 'arrowLeft' : 'arrowRight') : 'xmark'} style={{ fontSize: 17 }} />
        </button>
      </div>
    </header>
  )
}
