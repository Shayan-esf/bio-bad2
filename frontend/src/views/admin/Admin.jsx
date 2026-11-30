import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useStore } from '@store/core/useStore.js'
import { useUI } from '@store/ui/useUI.js'
import { api } from '@shared/api/api.js'
import { Button } from '@shared/ui/controls.jsx'

import AdminSidebar, { ADMIN_NAV_ITEMS } from './AdminSidebar.jsx'
import AdminTopBar from './AdminTopBar.jsx'
import AdminOverviewTab from './tabs/AdminOverviewTab.jsx'
import AdminUsersTab from './tabs/AdminUsersTab.jsx'
import AdminInvitesTab from './tabs/AdminInvitesTab.jsx'
import AdminAiCoachTab from './tabs/AdminAiCoachTab.jsx'
import AdminVisionRulesTab from './tabs/AdminVisionRulesTab.jsx'
import AdminSubscriptionsTab from './tabs/AdminSubscriptionsTab.jsx'
import AdminAuditTab from './tabs/AdminAuditTab.jsx'
import AdminSystemTab from './tabs/AdminSystemTab.jsx'
import AdminCoachesTab from './tabs/AdminCoachesTab.jsx'
import AdminTraineesTab from './tabs/AdminTraineesTab.jsx'
import AdminGymOwnersTab from './tabs/AdminGymOwnersTab.jsx'
import AdminPlanBannersTab from './tabs/AdminPlanBannersTab.jsx'
import AdminAnalyticsTab from './tabs/AdminAnalyticsTab.jsx'
import AdminAnnouncementsTab from './tabs/AdminAnnouncementsTab.jsx'
import AdminChangelogTab from './tabs/AdminChangelogTab.jsx'
import AdminRemarketingTab from './tabs/AdminRemarketingTab.jsx'
import AdminBackupTab from './tabs/AdminBackupTab.jsx'
import AdminArticlesTab from './tabs/AdminArticlesTab.jsx'
import AdminExercisesTab from './tabs/AdminExercisesTab.jsx'
import AdminRoutinesTab from './tabs/AdminRoutinesTab.jsx'
import AdminProgramBankTab from './tabs/AdminProgramBankTab.jsx'
import AdminProgramBundlesTab from './tabs/AdminProgramBundlesTab.jsx'
import AdminThirtyDayChallengesTab from './tabs/AdminThirtyDayChallengesTab.jsx'
import AdminVideoCoursesTab from './tabs/AdminVideoCoursesTab.jsx'
import AdminSolarTab from './tabs/AdminSolarTab.jsx'
import AdminCouponsTab from './tabs/AdminCouponsTab.jsx'
import AdminShopTab from './tabs/AdminShopTab.jsx'
import AdminReferralsTab from './tabs/AdminReferralsTab.jsx'
import AdminInAppCardsTab from './tabs/AdminInAppCardsTab.jsx'
import AdminAuthMethodsTab from './tabs/AdminAuthMethodsTab.jsx'
import AdminAdminsTab from './tabs/AdminAdminsTab.jsx'

import '@app/styles/admin.css'
import { UserDetail } from './components/UserDetail.jsx'


export default function Admin() {
  const nav = useNavigate()
  const user = useStore(s => s.user)
  const openSheet = useUI(s => s.openSheet)

  const [users, setUsers] = useState(null)
  const [usersErr, setUsersErr] = useState(null)
  const [invites, setInvites] = useState(null)
  const [inviteOnly, setInviteOnly] = useState(false)
  const [serverInfo, setServerInfo] = useState(null)
  const [tick, setTick] = useState(0)
  const [searchParams] = useSearchParams()
  const requestedTab = searchParams.get('tab')
  const requestedPlacement = searchParams.get('placement')

  const [activeTab, setActiveTab] = useState(() => {
    const legacy = requestedTab === 'gyms_hero'
      ? 'plan_banners'
      : requestedTab === 'program_bank'
        ? 'diet_bank'
        : requestedTab
    if (legacy && (legacy === 'overview' || legacy === 'inapp_cards' || ADMIN_NAV_ITEMS.some(item => item.id === legacy))) {
      return legacy
    }
    return 'overview'
  })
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

  const handleRefresh = async () => {
    setIsRefreshing(true)
    try {
      await Promise.allSettled([loadUsers(), loadInvites(), loadHealth()])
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
    const iv = setInterval(() => {
      loadUsers()
      loadHealth()
    }, 15000)
    return () => clearInterval(iv)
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
        auditCount={0}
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
                  {users ? 'The last update failed' : 'Could not load the users'}
                </h2>
                <Button size="sm" icon="reset" onClick={loadUsers}>
                  Try again
                </Button>
              </div>
              <div className="adm-lead" style={{ marginBottom: 0 }}>
                {usersErr} {users ? 'The list below is the last one that loaded.' : 'It tries again every 15 seconds.'}
              </div>
            </div>
          )}

          {/* TAB 1: Overview */}
          <div style={{ display: activeTab === 'overview' ? 'block' : 'none' }}>
            <AdminOverviewTab
              users={users || []}
              liveUsers={liveUsers}
              activeCount={activeCount}
              disabledCount={disabledCount}
              invitesCount={(invites || []).filter(i => !i.usedBy).length}
              inviteOnly={inviteOnly}
              serverInfo={serverInfo}
              openUser={openUser}
              onNavigateTab={setActiveTab}
            />
          </div>

          {/* TAB: Analytics & Reports */}
          <div style={{ display: activeTab === 'analytics' ? 'block' : 'none' }}>
            <AdminAnalyticsTab
              users={users || []}
              liveUsers={liveUsers}
              activeCount={activeCount}
              disabledCount={disabledCount}
              serverInfo={serverInfo}
              openUser={openUser}
            />
          </div>

          {/* TAB 2: Users Management */}
          <div style={{ display: activeTab === 'users' ? 'block' : 'none' }}>
            <AdminUsersTab
              users={users || []}
              openUser={openUser}
              onRefresh={handleRefresh}
              isUserActive={isUserActive}
            />
          </div>

          {/* TAB: Coaches Management */}
          <div style={{ display: activeTab === 'coaches' ? 'block' : 'none' }}>
            <AdminCoachesTab />
          </div>

          {/* TAB: Solar service activation & oversight */}
          <div style={{ display: activeTab === 'solar' ? 'block' : 'none' }}>
            <AdminSolarTab />
          </div>

          {/* TAB: Trainees & Program Oversight */}
          <div style={{ display: activeTab === 'trainees' ? 'block' : 'none' }}>
            <AdminTraineesTab />
          </div>

          {/* TAB: Gym Facilities Management */}
          <div style={{ display: activeTab === 'gyms' ? 'block' : 'none' }}>
            <AdminGymOwnersTab />
          </div>

          {/* TAB: Banner sliders per page (plan, coaches, catalogue, partner gyms) */}
          <div style={{ display: activeTab === 'plan_banners' ? 'block' : 'none' }}>
            <AdminPlanBannersTab initialPlacement={bannerPlacement} />
          </div>

          {/* TAB: Exercise Catalog & Movement Bank */}
          <div style={{ display: activeTab === 'exercises' ? 'block' : 'none' }}>
            <AdminExercisesTab />
          </div>

          {/* TAB: Official System Routines & Workout Programs */}
          <div style={{ display: activeTab === 'routines' ? 'block' : 'none' }}>
            <AdminRoutinesTab />
          </div>

          {/* TAB: 360° Bundles (workout + diet + supplements) */}
          <div style={{ display: activeTab === 'bundles' ? 'block' : 'none' }}>
            <AdminProgramBundlesTab />
          </div>

          {/* TAB: Diet and Supplement banks — two nav entries, one desk */}
          <div style={{ display: activeTab === 'diet_bank' || activeTab === 'supplement_bank' ? 'block' : 'none' }}>
            {(activeTab === 'diet_bank' || activeTab === 'supplement_bank') && (
              <AdminProgramBankTab key={activeTab} kind={activeTab === 'diet_bank' ? 'diet' : 'supplement'} />
            )}
          </div>

          {/* TAB: 30-Day Challenge Catalog */}
          <div style={{ display: activeTab === 'thirty_day_challenges' ? 'block' : 'none' }}>
            <AdminThirtyDayChallengesTab />
          </div>

          {/* TAB: Video Courses */}
          <div style={{ display: activeTab === 'video_courses' ? 'block' : 'none' }}>
            <AdminVideoCoursesTab />
          </div>

          {/* TAB: Knowledge Base & Blog CMS */}
          <div style={{ display: activeTab === 'articles' ? 'block' : 'none' }}>
            <AdminArticlesTab />
          </div>

          {/* TAB: In-App Educational Cards (ReadinessBlogCard, Sleep, Nutrition, etc.) */}
          <div style={{ display: activeTab === 'inapp_cards' ? 'block' : 'none' }}>
            <AdminInAppCardsTab />
          </div>

          {/* TAB: Broadcast Announcements */}
          <div style={{ display: activeTab === 'announcements' ? 'block' : 'none' }}>
            <AdminAnnouncementsTab />
          </div>

          {/* TAB: Changelog & Release Notes */}
          <div style={{ display: activeTab === 'changelog' ? 'block' : 'none' }}>
            <AdminChangelogTab />
          </div>

          {/* TAB: Smart Remarketing & Auto Reminders */}
          <div style={{ display: activeTab === 'remarketing' ? 'block' : 'none' }}>
            <AdminRemarketingTab />
          </div>

          {/* TAB 3: Invite Codes */}
          <div style={{ display: activeTab === 'invites' ? 'block' : 'none' }}>
            <AdminInvitesTab
              invites={invites || []}
              inviteOnly={inviteOnly}
              reload={loadInvites}
            />
          </div>

          {/* TAB 4: AI Coach & Models */}
          <div style={{ display: activeTab === 'coach' ? 'block' : 'none' }}>
            <AdminAiCoachTab />
          </div>

          {/* TAB: Vision Biomechanics Rules & Pose Tracking */}
          <div style={{ display: activeTab === 'vision_rules' ? 'block' : 'none' }}>
            <AdminVisionRulesTab />
          </div>

          {/* TAB: Promotional Coupons & Discount Campaigns */}
          <div style={{ display: activeTab === 'coupons' ? 'block' : 'none' }}>
            <AdminCouponsTab />
          </div>

          {/* TAB: Shop Catalogue, Direct Sale & Orders */}
          <div style={{ display: activeTab === 'shop' ? 'block' : 'none' }}>
            <AdminShopTab />
          </div>

          {/* TAB 5: Subscriptions & Marketplace */}
          <div style={{ display: activeTab === 'subscriptions' ? 'block' : 'none' }}>
            <AdminSubscriptionsTab />
          </div>

          {/* TAB: Referral & Affiliates Program */}
          <div style={{ display: activeTab === 'referrals' ? 'block' : 'none' }}>
            <AdminReferralsTab />
          </div>

          {/* TAB: Admins & Role-Based Access Control (RBAC) */}
          <div style={{ display: activeTab === 'admins' ? 'block' : 'none' }}>
            <AdminAdminsTab />
          </div>

          {/* TAB: Authentication & Sign-in Methods */}
          <div style={{ display: activeTab === 'auth_methods' ? 'block' : 'none' }}>
            <AdminAuthMethodsTab />
          </div>

          {/* TAB: Backup & Storage */}
          <div style={{ display: activeTab === 'backup' ? 'block' : 'none' }}>
            <AdminBackupTab canRestore={isSuper} />
          </div>

          {/* TAB 6: Audit & Security Logs */}
          <div style={{ display: activeTab === 'audit' ? 'block' : 'none' }}>
            <AdminAuditTab tick={tick} />
          </div>

          {/* TAB 7: System Health & Diagnostics */}
          <div style={{ display: activeTab === 'system' ? 'block' : 'none' }}>
            <AdminSystemTab />
          </div>
        </main>
      </div>
    </div>
  )
}
