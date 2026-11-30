/* Identity: who counts as an admin, what a role template grants, and the public shape of a
   user. Moved out of server.js unchanged; the entry point hands the three to the routers that
   gate on them. */

export function createIdentity({
  ADMIN_UIDS
}) {
  const isAdmin = user => !!user && (user.admin === true || ADMIN_UIDS.includes(user.id));

  const ADMIN_ROLE_TEMPLATES = {
    super_admin: {
      id: 'super_admin',
      titleFa: 'مدیر کل سیستم (دسترسی نامحدود)',
      titleEn: 'Super Admin',
      badge: 'Super Admin',
      color: '#ef4444',
      description: 'دسترسی کامل و بدون محدودیت به تمام بخش‌ها، تنظیمات سرور، دیتابیس و مدیریت ادمین‌ها',
      permissions: ['*'],
      canEdit: true,
      canDelete: true,
      canManageAdmins: true,
    },
    content_manager: {
      id: 'content_manager',
      titleFa: 'مدیر محتوا، حرکات و برنامه‌ها',
      titleEn: 'Content Manager',
      badge: 'Content Manager',
      color: '#0284c7',
      description: 'مدیریت بانک و کاتالوگ حرکات، برنامه‌های تمرینی، مقالات علمی و بنرهای اطلاع‌رسانی',
      permissions: ['overview', 'exercises', 'routines', 'bundles', 'program_bank', 'articles', 'thirty_day_challenges', 'video_courses', 'announcements', 'changelog', 'shop'],
      canEdit: true,
      canDelete: false,
      canManageAdmins: false,
    },
    community_manager: {
      id: 'community_manager',
      titleFa: 'مدیر کاربران، مربیان و اعضا',
      titleEn: 'Community Manager',
      badge: 'User Manager',
      color: '#10b981',
      description: 'مشاهده و مدیریت کاربران عادی، مربیان، باشگاه‌ها، کدهای دعوت و وضعیت اشتراک‌ها',
      permissions: ['overview', 'users', 'coaches', 'gyms', 'invites', 'subscriptions'],
      canEdit: true,
      canDelete: false,
      canManageAdmins: false,
    },
    marketing_manager: {
      id: 'marketing_manager',
      titleFa: 'مدیر بازاریابی، تخفیف‌ها و رشد',
      titleEn: 'Marketing Manager',
      badge: 'Marketing Manager',
      color: '#f59e0b',
      description: 'ساخت و رهگیری کدهای تخفیف و جشنواره، ریمارکتینگ، پلن‌های اشتراک و آنالیز آمار',
      permissions: ['overview', 'analytics', 'coupons', 'remarketing', 'subscriptions', 'announcements', 'shop'],
      canEdit: true,
      canDelete: false,
      canManageAdmins: false,
    },
    support_auditor: {
      id: 'support_auditor',
      titleFa: 'ناظر و بازرس سیستم (فقط‌خواندنی)',
      titleEn: 'Support Auditor',
      badge: 'Auditor',
      color: '#8b5cf6',
      description: 'مشاهده لاگ‌های امنیتی، سلامت سرور، آمار و اطلاعات کاربران بدون امکان تغییر داده‌ها',
      permissions: ['overview', 'analytics', 'users', 'audit', 'system'],
      canEdit: false,
      canDelete: false,
      canManageAdmins: false,
    },
    custom: {
      id: 'custom',
      titleFa: 'سطح دسترسی سفارشی',
      titleEn: 'Custom Role',
      badge: 'Custom',
      color: '#64748b',
      description: 'انتخاب دستی و مستقل تک‌تک بخش‌ها و مجوزهای عملیاتی ویرایش و حذف',
      permissions: [],
      canEdit: true,
      canDelete: false,
      canManageAdmins: false,
    },
  };
  function hasAdminPermission(user, requiredSection = null, action = 'view') {
    if (!user || !isAdmin(user)) return false;
    // Super admin has unrestricted access to everything
    const isSuper = user.adminRole === 'super_admin' || ADMIN_UIDS.includes(user.id) || (!user.adminRole && user.admin === true);
    if (isSuper) return true;

    // Operational permission checks
    if (action === 'manage_admins') return false; // Only super admins can manage other admins
    if (action === 'delete' && user.canDelete === false) return false;
    if (action === 'edit' && user.canEdit === false) return false;

    // Section / tab checks
    if (!requiredSection) return true;
    const perms = Array.isArray(user.adminPermissions) ? user.adminPermissions : [];
    if (requiredSection === 'changelog' && perms.includes('announcements')) return true;
    // Bundles are composed from the program desk; an operator trusted with the packs can build them.
    if (requiredSection === 'bundles' && perms.includes('routines')) return true;
    return perms.includes('*') || perms.includes(requiredSection);
  }

  const publicUser = u => ({
    id: u.id,
    name: u.name,
    // When the profile was made. The app uses it to keep announcements (the changelog popup) away
    // from someone who has only just registered. Left out of a record from before it was kept.
    ...(u.created ? { created: u.created } : {}),
    phone: u.phone || null,
    email: u.email || null,
    // Coach access is account metadata, not a public coach-directory profile. Keep it in the
    // authenticated user's payload so the app can show the coach's own panel after login.
    role: u.role || (u.isCoach ? 'coach' : 'user'),
    isCoach: !!u.isCoach || u.role === 'coach' || u.role === 'trainer',
    coachId: u.coachId || null,
    tier: u.tier || null,
    subscriptionTier: u.subscriptionTier || null,
    admin: isAdmin(u),
    adminRole: u.adminRole || (isAdmin(u) ? 'super_admin' : null),
    adminPermissions: u.adminPermissions || (isAdmin(u) ? ['*'] : []),
    canEdit: u.canEdit ?? true,
    canDelete: u.canDelete ?? (u.adminRole === 'super_admin' || !u.adminRole),
    badge: u.badge || null,
    referralCode: u.referralCode || null,
    referralDiscountAvailable: !!u.referralDiscountAvailable,
    referralTokens: u.referralTokens || 0,
  });

  return {
    isAdmin, ADMIN_ROLE_TEMPLATES, hasAdminPermission, publicUser
  };
}
