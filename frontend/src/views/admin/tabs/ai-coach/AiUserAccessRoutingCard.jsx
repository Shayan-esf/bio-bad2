import React, { useState } from 'react'
import Icon from '@shared/ui/Icon.jsx'
import { toPersianDigits } from '@shared/lib/i18n/persian-date.js'
import { PROVIDER_METAS } from './ai-provider-metas.js'

const AVAILABLE_PROVIDERS = [
  { id: 'gemini', nameFa: 'گوگل جمینای (Gemini)', color: '#0284c7' },
  { id: 'gonka', nameFa: 'گون‌کا (Gonka Supabase)', color: '#06b6d4' },
  { id: 'thk', nameFa: 'توکن‌هاربر (TokenHarbor)', color: '#8b5cf6' },
  { id: 'openai', nameFa: 'اوپن‌ای‌آی (ChatGPT)', color: '#10b981' },
  { id: 'anthropic', nameFa: 'آنتروپیک کلود (Claude)', color: '#d97706' },
  { id: 'deepseek', nameFa: 'دیپ‌سیک (DeepSeek)', color: '#6366f1' },
]

export default function AiUserAccessRoutingCard({
  planTiers = [],
  userAccessRules = {},
  updateBetaMode,
  updateTierProvider,
  addSpecialUser,
  removeSpecialUser,
  updateSpecialUser,
}) {
  const [newUserId, setNewUserId] = useState('')
  const [newProvider, setNewProvider] = useState('gonka')
  const [newCap, setNewCap] = useState(500)
  const [newMaxTokens, setNewMaxTokens] = useState(4096)
  const [newNote, setNewNote] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)

  const isBetaMode = userAccessRules?.betaMode !== undefined ? !!userAccessRules.betaMode : true

  const tierProviders = userAccessRules?.tierProviders || {
    basic: 'gemini',
    plus: 'thk',
    premium: 'gonka',
  }

  const specialUsers = Array.isArray(userAccessRules?.specialUsers)
    ? userAccessRules.specialUsers
    : []

  const handleAddSubmit = (e) => {
    if (e) e.preventDefault()
    if (!newUserId.trim()) return

    if (addSpecialUser) {
      addSpecialUser({
        userId: newUserId.trim(),
        provider: newProvider,
        dailyMessageCap: Number(newCap) || 500,
        maxTokens: Number(newMaxTokens) || 4096,
        model: PROVIDER_METAS[newProvider]?.defaultModel || 'deepseek-ai/DeepSeek-V4-Flash-0731',
        note: newNote.trim(),
      })
    }

    setNewUserId('')
    setNewCap(500)
    setNewNote('')
    setIsFormOpen(false)
  }

  return (
    <div className="rounded-2xl border border-slate-200/80 dark:border-white/10 bg-white/70 dark:bg-slate-900/70 backdrop-blur-xl p-5 sm:p-6 shadow-sm space-y-6 transition-all">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 dark:border-white/5 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-blue-600 flex items-center justify-center text-white shadow-md shadow-cyan-500/20 shrink-0">
            <Icon name="users" size={20} />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              مسیریابی هوشمند و تفکیک ارائه‌دهنده
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-cyan-100 dark:bg-cyan-900/40 text-cyan-700 dark:text-cyan-300 border border-cyan-200 dark:border-cyan-800/50">
                Tier & Whitelist Routing
              </span>
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              تخصیص موتور هوش مصنوعی به سطوح اشتراک و اعطای سهمیه و ارائه‌دهنده ویژه به کاربران خاص
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="btn-toggle-add-form"
          onClick={() => setIsFormOpen(!isFormOpen)}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 border border-cyan-200 dark:border-cyan-800/40 hover:bg-cyan-100 dark:hover:bg-cyan-900/50 active:scale-95 transition-all cursor-pointer self-start sm:self-auto"
        >
          <Icon name={isFormOpen ? 'chevron-up' : 'plus'} size={15} />
          <span>{isFormOpen ? 'بستن فرم' : 'افزودن کاربر ویژه'}</span>
        </button>
      </div>

      {/* Beta Mode Access Control Banner */}
      <div
        data-testid="beta-mode-banner"
        className={`p-4 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
          isBetaMode
            ? 'bg-amber-500/10 border-amber-500/30 text-amber-900 dark:text-amber-200'
            : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-900 dark:text-emerald-200'
        }`}
      >
        <div className="flex items-center gap-3">
          <div
            className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
              isBetaMode
                ? 'bg-amber-500/20 text-amber-600 dark:text-amber-400'
                : 'bg-emerald-500/20 text-emerald-600 dark:text-emerald-400'
            }`}
          >
            <Icon name={isBetaMode ? 'lock' : 'unlock'} size={18} />
          </div>
          <div>
            <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
              <span>حالت بتا دستیار هوشمند</span>
              <span
                className={`text-[10px] px-2 py-0.5 rounded-full font-semibold border ${
                  isBetaMode
                    ? 'bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-300 dark:border-amber-800'
                    : 'bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800'
                }`}
              >
                {isBetaMode ? 'دسترسی عمومی محدود (فقط ادمین و لیست سفید)' : 'دسترسی عمومی آزاد (بر اساس سهمیه پلن)'}
              </span>
            </div>
            <p className="text-[11px] opacity-80 mt-0.5">
              {isBetaMode
                ? 'در حالت بتا، فقط مدیران سیستم و کاربران مشخص‌شده در جدول زیر امکان ارسال پیام به دستیار را دارند.'
                : 'دستیار برای تمام کاربران فعال است و بر اساس سهمیه پلن اشتراک آن‌ها عمل می‌کند.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          data-testid="btn-toggle-beta-mode"
          onClick={() => updateBetaMode && updateBetaMode(!isBetaMode)}
          className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5 shrink-0 ${
            isBetaMode
              ? 'bg-amber-600 hover:bg-amber-500 text-white shadow-sm shadow-amber-600/30'
              : 'bg-slate-200 dark:bg-slate-800 hover:bg-slate-300 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200'
          }`}
        >
          <Icon name={isBetaMode ? 'shield-check' : 'circle'} size={14} />
          <span>{isBetaMode ? 'حالت بتا فعال است' : 'فعال‌سازی حالت بتا'}</span>
        </button>
      </div>

      {/* Part 1: Tier Provider Mapping */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Icon name="layers" size={15} className="text-cyan-500" />
            <span>تخصیص ارائه‌دهنده به سطوح اشتراک عمومی</span>
          </h4>
          <span className="text-[11px] text-slate-400">
            کاربران عادی بر اساس سطح پلن به این موتورها وصل می‌شوند
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {planTiers.map((tier) => {
            const currentProv = tierProviders[tier.id] || (tier.id === 'premium' ? 'gonka' : tier.id === 'plus' ? 'thk' : 'gemini')
            const provMeta = PROVIDER_METAS[currentProv] || {}

            return (
              <div
                key={tier.id}
                className="rounded-xl border border-slate-200/70 dark:border-white/10 bg-slate-50/50 dark:bg-slate-800/40 p-3.5 space-y-2.5 transition-all hover:border-cyan-400/50 dark:hover:border-cyan-500/30"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                    {tier.titleFa}
                  </span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-slate-200/70 dark:bg-slate-700/60 text-slate-600 dark:text-slate-300">
                    {tier.badgeFa}
                  </span>
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 dark:text-slate-400 mb-1 block">
                    موتور پاسخ‌دهی:
                  </label>
                  <select
                    data-testid={`tier-provider-${tier.id}`}
                    value={currentProv}
                    onChange={(e) => updateTierProvider && updateTierProvider(tier.id, e.target.value)}
                    className="w-full text-xs rounded-lg border border-slate-200 dark:border-white/15 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
                  >
                    {AVAILABLE_PROVIDERS.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.nameFa}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 pt-1 text-[11px] text-slate-500 dark:text-slate-400">
                  <span
                    className="w-2 h-2 rounded-full shrink-0"
                    style={{ backgroundColor: provMeta.color || '#06b6d4' }}
                  />
                  <span className="truncate">{provMeta.nameFa || currentProv}</span>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Part 2: Form to Add New Special User (collapsible or toggleable) */}
      {isFormOpen && (
        <form
          onSubmit={handleAddSubmit}
          className="rounded-xl border border-cyan-200/80 dark:border-cyan-800/40 bg-cyan-50/40 dark:bg-cyan-950/20 p-4 space-y-4 animate-fadeIn"
        >
          <div className="flex items-center justify-between">
            <h5 className="text-xs font-bold text-cyan-900 dark:text-cyan-200 flex items-center gap-1.5">
              <Icon name="user-plus" size={15} />
              <span>افزودن کاربر ویژه با سهمیه اختصاصی</span>
            </h5>
            <span className="text-[11px] text-cyan-600 dark:text-cyan-400">
              اعطای دسترسی مستقیم به API گون‌کا یا سایر موتورها
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                شناسه یا نام کاربری:
              </label>
              <input
                type="text"
                data-testid="new-special-user-id"
                placeholder="مثلاً: shayan"
                value={newUserId}
                onChange={(e) => setNewUserId(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                موتور هوش مصنوعی:
              </label>
              <select
                data-testid="new-special-user-provider"
                value={newProvider}
                onChange={(e) => setNewProvider(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              >
                {AVAILABLE_PROVIDERS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nameFa}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                سقف پیام روزانه:
              </label>
              <input
                type="number"
                data-testid="new-special-user-cap"
                min="0"
                step="50"
                value={newCap}
                onChange={(e) => setNewCap(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
                حداکثر توکن در پاسخ:
              </label>
              <input
                type="number"
                min="512"
                step="512"
                value={newMaxTokens}
                onChange={(e) => setNewMaxTokens(e.target.value)}
                className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold text-slate-700 dark:text-slate-300 mb-1 block">
              یادداشت / توضیح دسترسی:
            </label>
            <input
              type="text"
              placeholder="مثال: دسترسی به دستیار هوشمند با مدل اختصاصی شایان"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              className="w-full text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 px-2.5 py-1.5 focus:outline-none focus:ring-1 focus:ring-cyan-500"
            />
          </div>

          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-200/50 dark:hover:bg-slate-800 cursor-pointer"
            >
              انصراف
            </button>
            <button
              type="submit"
              data-testid="btn-add-special-user"
              className="px-4 py-1.5 rounded-lg text-xs font-semibold bg-cyan-600 hover:bg-cyan-700 text-white shadow-sm active:scale-95 transition-all cursor-pointer"
            >
              افزودن کاربر به لیست سفید
            </button>
          </div>
        </form>
      )}

      {/* Part 3: Special Users Whitelist Table */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center gap-2">
            <Icon name="shield-check" size={15} className="text-emerald-500" />
            <span>کاربران ویژه با سهمیه اختصاصی (Whitelist)</span>
            <span className="text-[11px] font-semibold px-2 py-0.2 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
              {toPersianDigits(specialUsers.length)} کاربر
            </span>
          </h4>
        </div>

        {specialUsers.length === 0 ? (
          <div className="text-center py-6 border border-dashed border-slate-200 dark:border-white/10 rounded-xl text-xs text-slate-400">
            کاربر ویژه‌ای تعریف نشده است. برای تعریف سقف‌های سفارشی دکمه «افزودن کاربر ویژه» را بزنید.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200/70 dark:border-white/10">
            <table className="w-full text-right text-xs">
              <thead className="bg-slate-50/80 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200/70 dark:border-white/10">
                <tr>
                  <th className="py-2.5 px-3">کاربر / شناسه</th>
                  <th className="py-2.5 px-3">موتور متصل</th>
                  <th className="py-2.5 px-3">سقف پیام روزانه</th>
                  <th className="py-2.5 px-3">حداکثر توکن</th>
                  <th className="py-2.5 px-3">توضیح</th>
                  <th className="py-2.5 px-3 text-center">عملیات</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-white/5 bg-white/50 dark:bg-slate-900/30">
                {specialUsers.map((user) => {
                  const provMeta = PROVIDER_METAS[user.provider] || {}
                  return (
                    <tr key={user.userId} className="hover:bg-cyan-50/30 dark:hover:bg-cyan-950/10 transition-colors">
                      <td className="py-2.5 px-3 font-bold text-slate-800 dark:text-slate-100">
                        <div className="flex items-center gap-1.5">
                          <span className="w-2 h-2 rounded-full bg-cyan-500" />
                          <span>{user.userId}</span>
                          {user.userId === 'shayan' && (
                            <span className="text-[10px] font-medium px-1.5 py-0.2 rounded bg-cyan-100 dark:bg-cyan-900/50 text-cyan-700 dark:text-cyan-300">
                              توسعه‌دهنده
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="py-2.5 px-3">
                        <div className="flex items-center gap-1.5">
                          <span
                            className="w-2 h-2 rounded-full shrink-0"
                            style={{ backgroundColor: provMeta.color || '#06b6d4' }}
                          />
                          <span className="font-medium text-slate-700 dark:text-slate-300">
                            {provMeta.nameFa || user.provider}
                          </span>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-semibold text-slate-800 dark:text-slate-200">
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            min="0"
                            step="10"
                            value={user.dailyMessageCap ?? 500}
                            onChange={(e) => updateSpecialUser && updateSpecialUser(user.userId, 'dailyMessageCap', e.target.value)}
                            className="w-20 text-xs px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100"
                          />
                          <span className="text-[11px] text-slate-400">پیام</span>
                          <span className="text-[10px] text-slate-400 font-mono">({toPersianDigits(user.dailyMessageCap ?? 500)})</span>
                        </div>
                      </td>

                      <td className="py-2.5 px-3 font-mono text-slate-600 dark:text-slate-400">
                        {toPersianDigits(user.maxTokens || 4096)}
                      </td>

                      <td className="py-2.5 px-3 text-slate-500 dark:text-slate-400 max-w-[200px] truncate">
                        {user.note || '—'}
                      </td>

                      <td className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          data-testid={`btn-remove-user-${user.userId}`}
                          onClick={() => removeSpecialUser && removeSpecialUser(user.userId)}
                          className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 active:scale-95 transition-all cursor-pointer"
                          title="حذف کاربر ویژه"
                        >
                          <Icon name="trash" size={15} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
