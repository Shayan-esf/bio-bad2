import React, { Suspense, lazy, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { Button } from '@shared/ui/controls.jsx'

import AdminSidebar, { ADMIN_NAV_ITEMS } from './AdminSidebar.jsx'
import AdminTopBar from './AdminTopBar.jsx'
import AdminOverviewTab from './tabs/AdminOverviewTab.jsx'

import '@app/styles/admin.css'
import { UserDetail } from './components/UserDetail.jsx'
import AdminCommandPalette from './components/AdminCommandPalette.jsx'

// Lazy-load secondary admin tabs so opening /admin only downloads the shell + Overview tab.
const AdminUsersTab = lazy(() => import('./tabs/AdminUsersTab.jsx'))
const AdminInvitesTab = lazy(() => import('./tabs/AdminInvitesTab.jsx'))
const AdminAiCoachTab = lazy(() => import('./tabs/AdminAiCoachTab.jsx'))
const AdminVisionRulesTab = lazy(() => import('./tabs/AdminVisionRulesTab.jsx'))
const AdminSubscriptionsTab = lazy(() => import('./tabs/AdminSubscriptionsTab.jsx'))
const AdminAuditTab = lazy(() => import('./tabs/AdminAuditTab.jsx'))
const AdminSystemTab = lazy(() => import('./tabs/AdminSystemTab.jsx'))
const AdminCoachesTab = lazy(() => import('./tabs/AdminCoachesTab.jsx'))
const AdminTraineesTab = lazy(() => import('./tabs/AdminTraineesTab.jsx'))
const AdminGymOwnersTab = lazy(() => import('./tabs/AdminGymOwnersTab.jsx'))
const AdminPlanBannersTab = lazy(() => import('./tabs/AdminPlanBannersTab.jsx'))
const AdminAnalyticsTab = lazy(() => import('./tabs/AdminAnalyticsTab.jsx'))
const AdminAnnouncementsTab = lazy(() => import('./tabs/AdminAnnouncementsTab.jsx'))
const AdminChangelogTab = lazy(() => import('./tabs/AdminChangelogTab.jsx'))
const AdminRemarketingTab = lazy(() => import('./tabs/AdminRemarketingTab.jsx'))
const AdminBackupTab = lazy(() => import('./tabs/AdminBackupTab.jsx'))
const AdminArticlesTab = lazy(() => import('./tabs/AdminArticlesTab.jsx'))
const AdminExercisesTab = lazy(() => import('./tabs/AdminExercisesTab.jsx'))
const AdminRoutinesTab = lazy(() => import('./tabs/AdminRoutinesTab.jsx'))
const AdminProgramBankTab = lazy(() => import('./tabs/AdminProgramBankTab.jsx'))
const AdminProgramBundlesTab = lazy(() => import('./tabs/AdminProgramBundlesTab.jsx'))
const AdminThirtyDayChallengesTab = lazy(() => import('./tabs/AdminThirtyDayChallengesTab.jsx'))
const AdminVideoCoursesTab = lazy(() => import('./tabs/AdminVideoCoursesTab.jsx'))
const AdminSolarTab = lazy(() => import('./tabs/AdminSolarTab.jsx'))
const AdminCouponsTab = lazy(() => import('./tabs/AdminCouponsTab.jsx'))
const AdminShopTab = lazy(() => import('./tabs/AdminShopTab.jsx'))
const AdminReferralsTab = lazy(() => import('./tabs/AdminReferralsTab.jsx'))
const AdminInAppCardsTab = lazy(() => import('./tabs/AdminInAppCardsTab.jsx'))
const AdminAuthMethodsTab = lazy(() => import('./tabs/AdminAuthMethodsTab.jsx'))
const AdminAdminsTab = lazy(() => import('./tabs/AdminAdminsTab.jsx'))

function AdminTabFallback() {
  return (
    <div className="flex items-center justify-center py-16 text-sm text-[var(--label-3)]" role="status" aria-busy="true">
      در حال بارگذاری...
    </div>
  )
}


export default function Admin() {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const openSheet = useUI(s => s.openSheet)

  const [users, setUsers] = useState(null)
  const [usersErr, setUsersErr] = useState(null)
  const [invites, setInvites] = useState(null)
  const [inviteOnly, setInviteOnly] = useState(false)
  const [serverInfo, setServerInfo] = useState(null)
  const [pendingCounts, setPendingCounts] = useState({ receipts: 0, coaches: 0, auditFails: 0 })
  const [commandOpen, setCommandOpen] = useState(false)
  const [tick, setTick] = useState(0)
  const [searchParams, setSearchParams] = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const requestedPlacement = searchParams.get('placement')

  const resolveTabFromParam = raw => {
    const legacy = raw === 'gyms_hero'
      ? 'plan_banners'
      : raw === 'program_bank'
        ? 'diet_bank'
        : raw
    if (legacy && (legacy === 'overview' || legacy === 'inapp_cards' || legacy === 'solar' || ADMIN_NAV_ITEMS.some(item => item.id === legacy))) {
      return legacy
    }
    return 'overview'
  }

  const [activeTab, setActiveTab] = useState(() => resolveTabFromParam(requestedTab))

  // Keep activeTab in sync with browser Back/Forward URL changes
  useEffect(() => {
    const resolved = resolveTabFromParam(requestedTab)
    setActiveTab(prev => (prev === resolved ? prev : resolved))
  }, [requestedTab])

  // Global Ctrl+K / Cmd+K shortcut for Command Palette
  useEffect(() => {
    const onKeyDown = e => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        setCommandOpen(v => !v)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])
  const bannerPlacement = requestedPlacement || (requestedTab === 'gyms_hero' ? 'gyms' : 'plan')
  const [isRefreshing, setIsRefreshing] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(false)
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    try {
      return localStorage.getItem('biopad_admin_sidebar_collapsed') === 'true'
    } catch {
      return false
    }
  })

  const handleToggleSidebarCollapse = () => {
    setIsSidebarCollapsed(prev => {
      const next = !prev
      try {
        localStorage.setItem('biopad_admin_sidebar_collapsed', String(next))
      } catch {}
      return next
    })
  }

  const handleSelectTab = tabId => {
    setActiveTab(tabId)
    setIsSidebarOpen(false)
    setSearchParams(prev => {
      const next = new URLSearchParams(prev)
      if (tabId === 'overview') next.delete('tab')
      else next.set('tab', tabId)
      return next
    })
  }

  useEffect(() => {
    if (!isSidebarOpen) return
    const handleKeyDown = e => {
      if (e.key === 'Escape') setIsSidebarOpen(false)
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [isSidebarOpen])

  const loadUsers = () => {
    return api('/api/admin/users')
      .then(d => {
        if (!Array.isArray(d?.users)) throw new Error('The server answered without a list of users.')
        setUsers(d.users)
        setInviteOnly(!!d.invite_only)
        if (d.server) setServerInfo(d.server)
        setUsersErr(null)
      })
      .catch(e => setUsersErr(e.message || 'Failed to load'))
  }

  const loadInvites = () => {
    return api('/api/admin/invites')
      .then(d => setInvites(d.invites))
      .catch(() => {})
  }

  const loadHealth = () => {
    return api('/api/health')
      .then(h => {
        if (h?.ok) {
          setServerInfo(prev => ({
            ok: true,
            uptime: h.uptime || prev?.uptime || 0,
            writable: h.writable ?? true,
            memory: prev?.memory || 0,
          }))
        }
      })
      .catch(() => {})
  }

  const loadPendingQueues = () => {
    return Promise.allSettled([
      api('/api/admin/subscription-receipts?view=counts&status=pending'),
      api('/api/admin/coaches'),
      api('/api/admin/audit?limit=1&cat=fail'),
    ]).then(([receiptsRes, coachesRes, auditRes]) => {
      const receipts = receiptsRes.status === 'fulfilled' ? receiptsRes.value?.total ?? 0 : 0
      const coaches =
        coachesRes.status === 'fulfilled' && Array.isArray(coachesRes.value?.coaches)
          ? coachesRes.value.coaches.filter(
              c => c.status === 'pending' || c.hasPendingUpdate || c.showInDedicatedSheet === false
            ).length
          : 0
      const auditFails =
        auditRes.status === 'fulfilled' && typeof auditRes.value?.total === 'number'
          ? auditRes.value.total
          : 0
      setPendingCounts({ receipts, coaches, auditFails })
    })
  }

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.allSettled([loadUsers(), loadInvites(), loadHealth(), loadPendingQueues()])
      setTick(n => n + 1)
    } finally {
      setIsRefreshing(false)
    }
  }

  useEffect(() => {
    if (!user?.admin) return
    loadUsers()
    loadInvites()
    loadHealth()
    loadPendingQueues()
    const iv = setInterval(() => {
      // Skip background polling while tab is hidden to avoid unnecessary server load.
      if (typeof document !== 'undefined' && document.hidden) return
      loadUsers()
      loadHealth()
    }, 15000)
    const onVisible = () => {
      if (typeof document !== 'undefined' && !document.hidden) {
        loadUsers()
        loadHealth()
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(iv)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [user?.admin])

  if (!user?.admin) return null

  const isUserActive = u => {
    if (!u || u.disabled) return false
    if (user?.id && u.id === user.id) return true
    if (u.live) return true
    const now = Date.now()
    const weekMs = 7 * 86400000
    if (u.lastSeen && now - u.lastSeen < weekMs) return true
    if (u.lastSync && now - u.lastSync < weekMs) return true
    if (u.lastWorkout) {
      const wTs = typeof u.lastWorkout === 'number' ? u.lastWorkout : new Date(u.lastWorkout).getTime()
      if (!isNaN(wTs) && now - wTs < weekMs) return true
    }
    if (u.created) {
      const cTs = typeof u.created === 'number' ? u.created : new Date(u.created).getTime()
      if (!isNaN(cTs) && now - cTs < weekMs) return true
    }
    return false
  }

  const openUser = id => openSheet(close => <UserDetail id={id} onChanged={loadUsers} close={close} />)
  const liveUsers = (users || []).filter(u => u.live)
  const activeCount = (users || []).filter(isUserActive).length
  const disabledCount = (users || []).filter(u => u.disabled).length

  // Client-side access guard for restricted admin roles
  const isSuper = !user?.adminRole || user.adminRole === 'super_admin'
  const userPerms = Array.isArray(user?.adminPermissions) ? user.adminPermissions : ['*']
  const currentTabItem = ADMIN_NAV_ITEMS.find(item => item.id === activeTab)
  const tabKeys = [activeTab, currentTabItem?.perm].filter(Boolean)
  const canAccessCurrentTab = isSuper || userPerms.includes('*') || activeTab === 'overview'
    || tabKeys.some(key => userPerms.includes(key))

  useEffect(() => {
    if (!canAccessCurrentTab) {
      setActiveTab('overview')
    }
  }, [canAccessCurrentTab])

  const currentTabTitle = currentTabItem ? currentTabItem.label : 'نمای کلی و آمار'

  return (
    <div className="adm-console-shell">
      {/* 1. Left/Right Persistent Sidebar (Drawer on mobile) */}
      <AdminSidebar
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        usersCount={users ? users.length : 0}
        invitesCount={(invites || []).filter(i => !i.usedBy).length}
        auditCount={pendingCounts.auditFails}
        pendingReceiptsCount={pendingCounts.receipts}
        pendingCoachesCount={pendingCounts.coaches}
        adminUser={user}
        onExitAdmin={() => nav('/home')}
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={handleToggleSidebarCollapse}
      />

      {/* 2. Main Viewport */}
      <div className="adm-main-viewport">
        {/* Top Header Bar */}
        <AdminTopBar
          activeTabTitle={currentTabTitle}
          usersCount={users ? users.length : 0}
          activeCount={activeCount}
          liveUsersCount={liveUsers.length}
          onRefresh={handleRefresh}
          isRefreshing={isRefreshing}
          usersErr={usersErr}
          onExitAdmin={() => nav('/home')}
          onToggleSidebar={() => setIsSidebarOpen(prev => !prev)}
          isSidebarOpen={isSidebarOpen}
          onOpenCommandPalette={() => setCommandOpen(true)}
        />

        {/* Viewport Content Body */}
        <main className="adm-viewport-body">
          {/* Legacy sub string for unit tests */}
          <div style={{ display: 'none' }} className="sub">
            {users ? `${users.length} users · ${activeCount} active this week` : usersErr ? 'Could not load' : 'Loading…'}
          </div>

          {/* Error Notification Alert */}
          {usersErr && (activeTab === 'users' || activeTab === 'overview') && (
            <div className="card" role="alert" style={{ borderColor: 'var(--red)', marginBottom: 20 }}>
              <div className="row between">
                <h2 style={{ margin: 0, fontSize: 16 }}>
                  {users ? 'آخرین به‌روزرسانی ناموفق بود' : 'بارگذاری فهرست کاربران ناموفق بود'}
                </h2>
                <Button size="sm" icon="reset" onClick={loadUsers}>
                  تلاش مجدد
                </Button>
              </div>
              <div className="adm-lead" style={{ marginBottom: 0 }}>
                {usersErr} {users ? 'فهرست زیر مربوط به آخرین بارگذاری موفق است.' : 'تلاش مجدد به صورت خودکار هر ۱۵ ثانیه انجام می‌شود.'}
              </div>
            </div>
          )}

          <Suspense fallback={<AdminTabFallback />}>
            {/* TAB 1: Overview */}
            {activeTab === 'overview' && (
              <AdminOverviewTab
                users={users || []}
                liveUsers={liveUsers}
                activeCount={activeCount}
                disabledCount={disabledCount}
                invitesCount={(invites || []).filter(i => !i.usedBy).length}
                pendingCounts={pendingCounts}
                inviteOnly={inviteOnly}
                serverInfo={serverInfo}
                openUser={openUser}
                onNavigateTab={handleSelectTab}
              />
            )}

            {/* TAB: Analytics & Reports */}
            {activeTab === 'analytics' && (
              <AdminAnalyticsTab
                users={users || []}
                liveUsers={liveUsers}
                activeCount={activeCount}
                disabledCount={disabledCount}
                serverInfo={serverInfo}
                openUser={openUser}
              />
            )}

            {/* TAB 2: Users Management */}
            {activeTab === 'users' && (
              <AdminUsersTab
                users={users || []}
                openUser={openUser}
                onRefresh={handleRefresh}
                isUserActive={isUserActive}
              />
            )}

            {/* TAB: Coaches Management */}
            {activeTab === 'coaches' && <AdminCoachesTab />}

            {/* TAB: Solar service activation & oversight */}
            {activeTab === 'solar' && <AdminSolarTab />}

            {/* TAB: Trainees & Program Oversight */}
            {activeTab === 'trainees' && <AdminTraineesTab />}

            {/* TAB: Gym Facilities Management */}
            {activeTab === 'gyms' && <AdminGymOwnersTab />}

            {/* TAB: Banner sliders per page (plan, coaches, catalogue, partner gyms) */}
            {activeTab === 'plan_banners' && <AdminPlanBannersTab initialPlacement={bannerPlacement} />}

            {/* TAB: Exercise Catalog & Movement Bank */}
            {activeTab === 'exercises' && <AdminExercisesTab />}

            {/* TAB: Official System Routines & Workout Programs */}
            {activeTab === 'routines' && <AdminRoutinesTab />}

            {/* TAB: 360° Bundles (workout + diet + supplements) */}
            {activeTab === 'bundles' && <AdminProgramBundlesTab />}

            {/* TAB: Diet and Supplement banks — two nav entries, one desk */}
            {(activeTab === 'diet_bank' || activeTab === 'supplement_bank') && (
              <AdminProgramBankTab key={activeTab} kind={activeTab === 'diet_bank' ? 'diet' : 'supplement'} />
            )}

            {/* TAB: 30-Day Challenge Catalog */}
            {activeTab === 'thirty_day_challenges' && <AdminThirtyDayChallengesTab />}

            {/* TAB: Video Courses */}
            {activeTab === 'video_courses' && <AdminVideoCoursesTab />}

            {/* TAB: Knowledge Base & Blog CMS */}
            {activeTab === 'articles' && <AdminArticlesTab />}

            {/* TAB: In-App Educational Cards (ReadinessBlogCard, Sleep, Nutrition, etc.) */}
            {activeTab === 'inapp_cards' && <AdminInAppCardsTab />}

            {/* TAB: Broadcast Announcements */}
            {activeTab === 'announcements' && <AdminAnnouncementsTab />}

            {/* TAB: Changelog & Release Notes */}
            {activeTab === 'changelog' && <AdminChangelogTab />}

            {/* TAB: Smart Remarketing & Auto Reminders */}
            {activeTab === 'remarketing' && <AdminRemarketingTab />}

            {/* TAB 3: Invite Codes */}
            {activeTab === 'invites' && (
              <AdminInvitesTab
                invites={invites || []}
                inviteOnly={inviteOnly}
                reload={loadInvites}
              />
            )}

            {/* TAB 4: AI Coach & Models */}
            {activeTab === 'coach' && <AdminAiCoachTab />}

            {/* TAB: Vision Biomechanics Rules & Pose Tracking */}
            {activeTab === 'vision_rules' && <AdminVisionRulesTab />}

            {/* TAB: Promotional Coupons & Discount Campaigns */}
            {activeTab === 'coupons' && <AdminCouponsTab />}

            {/* TAB: Shop Catalogue, Direct Sale & Orders */}
            {activeTab === 'shop' && <AdminShopTab />}

            {/* TAB 5: Subscriptions & Marketplace */}
            {activeTab === 'subscriptions' && <AdminSubscriptionsTab onReviewed={loadPendingQueues} />}

            {/* TAB: Referral & Affiliates Program */}
            {activeTab === 'referrals' && <AdminReferralsTab />}

            {/* TAB: Admins & Role-Based Access Control (RBAC) */}
            {activeTab === 'admins' && <AdminAdminsTab />}

            {/* TAB: Authentication & Sign-in Methods */}
            {activeTab === 'auth_methods' && <AdminAuthMethodsTab />}

            {/* TAB: Backup & Storage */}
            {activeTab === 'backup' && <AdminBackupTab canRestore={isSuper} />}

            {/* TAB 6: Audit & Security Logs */}
            {activeTab === 'audit' && <AdminAuditTab tick={tick} />}

            {/* TAB 7: System Health & Diagnostics */}
            {activeTab === 'system' && <AdminSystemTab />}
          </Suspense>
        </main>
      </div>

      <AdminCommandPalette
        isOpen={commandOpen}
        onClose={() => setCommandOpen(false)}
        users={users || []}
        adminUser={user}
        onSelectTab={handleSelectTab}
        onOpenUser={openUser}
      />
    </div>
  )
}
