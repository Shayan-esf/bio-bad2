import React from 'react'
import Icon from '@shared/ui/Icon.jsx'

export default function AssistantHistorySheet({
  show,
  onClose,
  isSelectionMode,
  setIsSelectionMode,
  selectedSessionIds,
  setSelectedSessionIds,
  handleSelectAll,
  chatSessions,
  formatDigits,
  isFa,
  handleDeleteSelected,
  selectSession,
  toggleSelectSession,
  currentSessionId,
  startNewChat,
}) {
  if (!show) return null

  return (
    <div className="fixed inset-0 z-[100] flex flex-col justify-end bg-black/65 backdrop-blur-md animate-fade-in">
      <div
        className="w-full max-w-xl mx-auto max-h-[85vh] bg-white dark:bg-[#151621] rounded-t-[32px] p-4 flex flex-col shadow-2xl border-t border-black/10 dark:border-white/10 animate-slide-up"
        dir={isFa ? 'rtl' : 'ltr'}
      >
        {/* Handle Bar */}
        <div className="w-12 h-1 rounded-full bg-black/15 dark:bg-white/20 mx-auto mb-3" />

        <div className="flex items-center justify-between pb-3 border-b border-black/[0.06] dark:border-white/[0.08]">
          <div className="flex items-center gap-2">
            <h3 className="text-[15px] font-black text-[var(--label)]">
              {isFa ? 'تاریخچه گفتگوهای ورزشی' : 'Chat History'}
            </h3>
            {chatSessions.length > 0 && (
              <span className="px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-600 dark:text-purple-400 font-mono text-[11px] font-black">
                {formatDigits(chatSessions.length)}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {chatSessions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setIsSelectionMode(v => !v)
                  setSelectedSessionIds([])
                }}
                className={`text-[12px] font-black px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                  isSelectionMode
                    ? 'bg-purple-600 text-white'
                    : 'text-purple-600 dark:text-purple-400 hover:bg-purple-500/10'
                }`}
              >
                {isSelectionMode ? (isFa ? 'لغو انتخاب' : 'Cancel') : (isFa ? 'انتخاب و حذف' : 'Select')}
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              className="w-8 h-8 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] flex items-center justify-center text-[var(--label-2)] hover:text-[var(--label)] transition-colors cursor-pointer"
            >
              <Icon name="xmark" style={{ fontSize: 14 }} />
            </button>
          </div>
        </div>

        {/* Multi-Selection Control Bar */}
        {isSelectionMode && chatSessions.length > 0 && (
          <div className="py-2.5 px-3 my-2 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-between gap-2 animate-fade-in">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-[12px] font-black text-purple-600 dark:text-purple-400 hover:underline cursor-pointer"
            >
              {selectedSessionIds.length === chatSessions.length
                ? (isFa ? 'لغو انتخاب همه' : 'Deselect all')
                : (isFa ? 'انتخاب همه جلسات' : 'Select all')}
            </button>

            <button
              type="button"
              disabled={selectedSessionIds.length === 0}
              onClick={handleDeleteSelected}
              className={`px-3 py-1 rounded-xl text-[11.5px] font-black flex items-center gap-1 transition-all cursor-pointer ${
                selectedSessionIds.length > 0
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-xs'
                  : 'bg-black/5 dark:bg-white/5 text-[var(--label-3)] opacity-40 cursor-default'
              }`}
            >
              <Icon name="trash" style={{ fontSize: 11 }} />
              <span>{isFa ? `حذف (${formatDigits(selectedSessionIds.length)})` : `Delete (${selectedSessionIds.length})`}</span>
            </button>
          </div>
        )}

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto py-2 space-y-1.5 max-h-[55vh]">
          {chatSessions.length === 0 ? (
            <div className="py-12 text-center text-[var(--label-3)]">
              <Icon name="chat" style={{ fontSize: 32 }} className="mx-auto mb-2 opacity-40" />
              <p className="text-[13px] font-bold">{isFa ? 'هنوز گفتگویی ثبت نشده است' : 'No chat history yet'}</p>
            </div>
          ) : (
            chatSessions.map(sess => {
              const isSelected = selectedSessionIds.includes(sess.id)
              const isCurrent = currentSessionId === sess.id

              return (
                <div
                  key={sess.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => {
                    if (isSelectionMode) toggleSelectSession(sess.id)
                    else {
                      selectSession(sess)
                      onClose()
                    }
                  }}
                  className={`w-full p-3 rounded-2xl flex items-center justify-between text-start transition-all cursor-pointer border ${
                    isCurrent && !isSelectionMode
                      ? 'bg-purple-500/15 border-purple-500/30'
                      : isSelected
                      ? 'bg-purple-500/10 border-purple-500/40'
                      : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04] border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-1">
                    {isSelectionMode && (
                      <div className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-purple-600 border-purple-600 text-white'
                          : 'border-black/20 dark:border-white/20'
                      }`}>
                        {isSelected && <Icon name="check" style={{ fontSize: 11 }} />}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="text-[13px] font-black text-[var(--label)] truncate">
                        {sess.title || (isFa ? 'گفتگوی بیوپاد' : 'BioPad Chat')}
                      </div>
                      <div className="text-[11px] text-[var(--label-3)] font-mono mt-0.5">
                        {sess.date} • {formatDigits(sess.messagesCount || sess.messages?.length || 0)} {isFa ? 'پیام' : 'messages'}
                      </div>
                    </div>
                  </div>

                  {!isSelectionMode && isCurrent && (
                    <span className="text-[10px] font-black text-purple-600 dark:text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded-full shrink-0">
                      {isFa ? 'در حال گفتگو' : 'Active'}
                    </span>
                  )}
                </div>
              )
            })
          )}
        </div>

        {/* Start Fresh Chat Action */}
        <div className="pt-3 border-t border-black/[0.06] dark:border-white/[0.08]">
          <button
            type="button"
            onClick={() => {
              startNewChat()
              onClose()
            }}
            className="w-full py-3 rounded-2xl bg-purple-600 hover:bg-purple-700 text-white font-black text-[13px] flex items-center justify-center gap-1.5 transition-all shadow-md shadow-purple-600/25 active:scale-[0.99] cursor-pointer"
          >
            <Icon name="plus" style={{ fontSize: 13 }} />
            <span>{isFa ? 'شروع گفتگوی تازه و جدید' : 'Start Fresh Chat'}</span>
          </button>
        </div>
      </div>
    </div>
  )
}
