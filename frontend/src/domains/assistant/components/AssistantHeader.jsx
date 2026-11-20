import React from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { AI_MODELS_CATALOG } from '../lib/ai-models-manager.js'

export default function AssistantHeader({
  nav,
  isFa,
  formatDigits,
  chatSessions,
  messages,
  startNewChat,
  setIsSelectionMode,
  setSelectedSessionIds,
  setShowHistorySheet,
  isAdmin,
  betaMode,
  modelDropdownRef,
  showModelDropdown,
  setShowModelDropdown,
  activeModel,
  handleSelectModel,
}) {
  return (
    <header
      className="fixed top-0 left-0 right-0 z-30 w-full border-b border-black/[0.04] dark:border-white/[0.06] backdrop-blur-md bg-white/90 dark:bg-[#09090b]/90 shadow-2xs"
      style={{ paddingTop: 'var(--sat, 0px)' }}
    >
      <div className="max-w-2xl mx-auto px-4 pt-3 pb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {/* History / Archive Button */}
          <button
            type="button"
            onClick={() => {
              setIsSelectionMode(false)
              setSelectedSessionIds([])
              setShowHistorySheet(true)
            }}
            className="relative w-9 h-9 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] flex items-center justify-center text-[var(--label)] transition-all cursor-pointer active:scale-95"
            title={isFa ? 'تاریخچه گفتگوها' : 'Chat history'}
          >
            <Icon name="history" style={{ fontSize: 16 }} />
            {chatSessions.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-blue-600 text-white font-mono text-[9px] font-black flex items-center justify-center border-2 border-white dark:border-[#09090b]">
                {formatDigits(chatSessions.length)}
              </span>
            )}
          </button>

          {/* New Chat Button */}
          {messages.length > 0 && (
            <button
              type="button"
              onClick={startNewChat}
              className="px-2.5 py-1.5 rounded-xl bg-blue-500/10 hover:bg-blue-500/20 text-blue-600 dark:text-blue-400 font-extrabold text-[11.5px] flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
            >
              <Icon name="plus" style={{ fontSize: 12 }} />
              <span>{isFa ? 'گفتگوی جدید' : 'New chat'}</span>
            </button>
          )}
        </div>

        {/* Center: Branding & Active Model Switcher */}
        <div className="relative flex items-center gap-1.5" ref={modelDropdownRef}>
          <div className="flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <h1 className="text-[14px] font-black text-[var(--label)] tracking-tight">
              {isFa ? 'دستیار ورزشی' : 'BioPad Coach'}
            </h1>
            {betaMode && (
              <span className="text-[9.5px] px-1.5 py-0.2 rounded-md bg-amber-500/15 text-amber-700 dark:text-amber-300 font-bold border border-amber-500/30">
                {isFa ? 'بتا' : 'Beta'}
              </span>
            )}
          </div>

          {/* Model Selector Pill (Interactive for Admin, Informative for Athlete) */}
          <button
            type="button"
            onClick={() => isAdmin && setShowModelDropdown(v => !v)}
            className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-[10.5px] font-mono font-bold transition-all ${
              isAdmin
                ? 'bg-blue-500/15 hover:bg-blue-500/25 text-blue-700 dark:text-blue-300 border border-blue-500/30 cursor-pointer shadow-2xs'
                : 'bg-black/[0.04] dark:bg-white/[0.06] text-[var(--label-2)] cursor-default'
            }`}
            title={isAdmin ? (isFa ? 'تغییر مدل هوش مصنوعی (دسترسی ادمین)' : 'Switch AI Model (Admin)') : undefined}
          >
            <span>{activeModel?.displayName || activeModel?.nameFa || activeModel?.name || 'دیپ‌سیک V4'}</span>
            {isAdmin && <Icon name="chevronDown" style={{ fontSize: 9 }} />}
          </button>

          {/* Admin Model Picker Dropdown Menu */}
          {isAdmin && showModelDropdown && (
            <div className="absolute top-full mt-2 end-0 z-50 w-64 rounded-2xl bg-white dark:bg-[#181924] border border-black/[0.08] dark:border-white/[0.12] p-1.5 shadow-xl animate-slide-up text-start">
              <div className="px-2.5 py-1.5 text-[10.5px] font-extrabold text-[var(--label-3)] uppercase tracking-wider border-b border-black/[0.04] dark:border-white/[0.06]">
                {isFa ? 'انتخاب مدل پردازشی (ادمین)' : 'Select AI Model (Admin)'}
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
          onClick={() => nav(-1)}
          className="w-9 h-9 rounded-xl bg-black/[0.04] hover:bg-black/[0.08] dark:bg-white/[0.06] dark:hover:bg-white/[0.12] flex items-center justify-center text-[var(--label)] transition-all cursor-pointer active:scale-95"
          title={isFa ? 'بازگشت' : 'Back'}
        >
          <Icon name="xmark" style={{ fontSize: 17 }} />
        </button>
      </div>
    </header>
  )
}
