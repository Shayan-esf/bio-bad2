import React, { useState, useMemo } from 'react'
import Icon from '@shared/ui/Icon.jsx'

const HISTORY_TAGS = [
  { id: 'all', fa: 'همه', en: 'All', cls: 'bg-black/[0.05] dark:bg-white/[0.08] text-[var(--label-2)]' },
  { id: 'pinned', fa: 'پین‌شده', en: 'Pinned', cls: 'bg-amber-500/15 text-amber-700 dark:text-amber-300' },
  { id: 'workout', fa: 'تمرین', en: 'Workout', cls: 'bg-blue-500/15 text-blue-700 dark:text-blue-300' },
  { id: 'sleep', fa: 'خواب', en: 'Sleep', cls: 'bg-indigo-500/15 text-indigo-700 dark:text-indigo-300' },
  { id: 'nutrition', fa: 'تغذیه', en: 'Nutrition', cls: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' },
  { id: 'injury', fa: 'آسیب', en: 'Injury', cls: 'bg-rose-500/15 text-rose-700 dark:text-rose-300' },
]

function detectSessionTag(sess) {
  const sample = [
    sess?.title || '',
    ...(Array.isArray(sess?.messages) ? sess.messages.slice(0, 4).map(m => m?.text || '') : [])
  ].join(' ').toLowerCase()

  if (/(درد|آسیب|مصدوم|زانو|کمر|دیسک|شانه|مچ|injury|pain|sore|knee|shoulder)/i.test(sample)) return 'injury'
  if (/(خواب|ریکاوری|استرس|باتری|خستگی|hrv|sleep|recovery|stress|fatigue)/i.test(sample)) return 'sleep'
  if (/(کالری|پروتئین|غذا|رژیم|کربوهیدرات|آب|کافئین|مکمل|nutrition|calorie|protein|diet|caffeine)/i.test(sample)) return 'nutrition'
  if (/(تمرین|ست|تکرار|برنامه|روتین|پرس|اسکوات|ددلیفت|وزنه|1rm|workout|routine|set|rep|bench|squat)/i.test(sample)) return 'workout'
  return 'workout'
}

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
  togglePinSession,
  currentSessionId,
  startNewChat,
}) {
  const [searchQuery, setSearchQuery] = useState('')
  const [activeTag, setActiveTag] = useState('all')

  const filteredSessions = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    const tagged = (chatSessions || []).map(sess => ({
      ...sess,
      _tag: sess.tag || detectSessionTag(sess),
    }))
    const matched = tagged.filter(sess => {
      if (activeTag === 'pinned' && !sess.pinned) return false
      if (activeTag !== 'all' && activeTag !== 'pinned' && sess._tag !== activeTag) return false
      if (!q) return true
      if ((sess.title || '').toLowerCase().includes(q)) return true
      return Array.isArray(sess.messages) && sess.messages.some(m => (m?.text || '').toLowerCase().includes(q))
    })
    return matched.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0))
  }, [chatSessions, searchQuery, activeTag])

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
              <span className="px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 font-mono text-[11px] font-black">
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
                    ? 'bg-blue-600 text-white'
                    : 'text-blue-600 dark:text-blue-400 hover:bg-blue-500/10'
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
          <div className="py-2.5 px-3 my-2 rounded-2xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-between gap-2 animate-fade-in">
            <button
              type="button"
              onClick={handleSelectAll}
              className="text-[12px] font-black text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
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

        {/* Search & Tag Filter Bar */}
        {chatSessions.length > 0 && (
          <div className="pt-2.5 pb-1.5 space-y-2 border-b border-black/[0.05] dark:border-white/[0.06]">
            <div className="relative">
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder={isFa ? 'جستجو در گفتگوها...' : 'Search conversations...'}
                className="w-full py-2 px-3 rounded-xl bg-black/[0.04] dark:bg-white/[0.06] text-[12.5px] font-medium text-[var(--label)] placeholder:text-[var(--label-3)] border border-transparent focus:border-blue-500/40 focus:outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute top-1/2 -translate-y-1/2 end-2.5 text-[var(--label-3)] hover:text-[var(--label)] cursor-pointer"
                >
                  <Icon name="xmark" style={{ fontSize: 12 }} />
                </button>
              )}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              {HISTORY_TAGS.map(tag => (
                <button
                  key={tag.id}
                  type="button"
                  onClick={() => setActiveTag(tag.id)}
                  className={`shrink-0 px-2.5 py-1 rounded-full text-[11px] font-black transition-all cursor-pointer ${
                    activeTag === tag.id
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : 'bg-black/[0.04] dark:bg-white/[0.06] text-[var(--label-2)] hover:bg-black/[0.08]'
                  }`}
                >
                  {isFa ? tag.fa : tag.en}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Sessions List */}
        <div className="flex-1 overflow-y-auto py-2 space-y-1.5 max-h-[55vh]">
          {filteredSessions.length === 0 ? (
            <div className="py-12 text-center text-[var(--label-3)]">
              <Icon name="chat" style={{ fontSize: 32 }} className="mx-auto mb-2 opacity-40" />
              <p className="text-[13px] font-bold">
                {chatSessions.length === 0
                  ? (isFa ? 'هنوز گفتگویی ثبت نشده است' : 'No chat history yet')
                  : (isFa ? 'گفتگویی با این فیلتر پیدا نشد' : 'No matching conversations')}
              </p>
            </div>
          ) : (
            filteredSessions.map(sess => {
              const isSelected = selectedSessionIds.includes(sess.id)
              const isCurrent = currentSessionId === sess.id
              const tagMeta = HISTORY_TAGS.find(t => t.id === sess._tag) || HISTORY_TAGS[2]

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
                  className={`w-full p-3 rounded-2xl flex items-center justify-between gap-2 text-start transition-all cursor-pointer border ${
                    isCurrent && !isSelectionMode
                      ? 'bg-blue-500/15 border-blue-500/30'
                      : isSelected
                      ? 'bg-blue-500/10 border-blue-500/40'
                      : sess.pinned
                      ? 'bg-amber-500/[0.07] border-amber-500/20 hover:bg-amber-500/[0.12]'
                      : 'hover:bg-black/[0.03] dark:hover:bg-white/[0.04] border-transparent'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0 pr-1">
                    {isSelectionMode && (
                      <div className={`w-5 h-5 rounded-lg border flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-blue-600 border-blue-600 text-white'
                          : 'border-black/20 dark:border-white/20'
                      }`}>
                        {isSelected && <Icon name="check" style={{ fontSize: 11 }} />}
                      </div>
                    )}
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-black text-[var(--label)] truncate">
                          {sess.title || (isFa ? 'گفتگوی بیوپاد' : 'BioPad Chat')}
                        </span>
                        <span className={`px-1.5 py-0.5 rounded-md text-[9.5px] font-black shrink-0 ${tagMeta.cls}`}>
                          {isFa ? tagMeta.fa : tagMeta.en}
                        </span>
                      </div>
                      <div className="text-[11px] text-[var(--label-3)] font-mono mt-0.5">
                        {sess.date} • {formatDigits(sess.messagesCount || sess.messages?.length || 0)} {isFa ? 'پیام' : 'messages'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    {!isSelectionMode && typeof togglePinSession === 'function' && (
                      <button
                        type="button"
                        onClick={e => {
                          e.stopPropagation()
                          togglePinSession(sess.id)
                        }}
                        title={isFa ? (sess.pinned ? 'برداشتن پین' : 'پین کردن گفتگو') : (sess.pinned ? 'Unpin' : 'Pin chat')}
                        className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
                          sess.pinned
                            ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                            : 'text-[var(--label-3)] hover:text-amber-600 hover:bg-amber-500/10'
                        }`}
                      >
                        <Icon name="pin" style={{ fontSize: 12 }} />
                      </button>
                    )}
                    {!isSelectionMode && isCurrent && (
                      <span className="text-[10px] font-black text-purple-600 dark:text-purple-400 bg-purple-500/20 px-2 py-0.5 rounded-full shrink-0">
                        {isFa ? 'در حال گفتگو' : 'Active'}
                      </span>
                    )}
                  </div>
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
