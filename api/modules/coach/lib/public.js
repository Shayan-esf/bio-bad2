/* What the public coach pages may show, and the two list normalizers that keep a gallery and a
   certificate set inside their limits. Moved out of server.js unchanged. */

export function createCoachPublic({
  text
}) {
  const COACH_GALLERY_MAX = 8;
  const COACH_CERTIFICATES_MAX = 6;

  function normalizeCoachUrl(value) {
    const url = text(value).trim().slice(0, 600);
    return /^(https?:\/\/|\/(?!\/))/i.test(url) ? url : '';
  }

  function normalizeCoachGallery(input) {
    const list = Array.isArray(input) ? input : input ? [input] : [];
    const out = [];
    const seen = new Set();
    for (const item of list) {
      const raw = typeof item === 'string' ? { url: item } : item && typeof item === 'object' ? item : {};
      const url = normalizeCoachUrl(raw.url);
      if (!url || seen.has(url)) continue;
      seen.add(url);
      const caption = text(raw.caption).trim().slice(0, 120);
      out.push(caption ? { url, caption } : { url });
      if (out.length >= COACH_GALLERY_MAX) break;
    }
    return out;
  }

  function normalizeCoachCertificates(input) {
    const list = Array.isArray(input) ? input : input ? [input] : [];
    const out = [];
    const seen = new Set();
    for (const item of list) {
      const raw = typeof item === 'string' ? { title: item } : item && typeof item === 'object' ? item : {};
      const title = text(raw.title || raw.name).trim().slice(0, 120);
      if (!title) continue;
      const issuer = text(raw.issuer).trim().slice(0, 80);
      const year = text(raw.year).trim().slice(0, 20);
      const url = normalizeCoachUrl(raw.url || raw.link);
      const key = `${title}|${issuer}`;
      if (seen.has(key)) continue;
      seen.add(key);
      out.push({ title, ...(issuer ? { issuer } : {}), ...(year ? { year } : {}), ...(url ? { url } : {}) });
      if (out.length >= COACH_CERTIFICATES_MAX) break;
    }
    return out;
  }

  // What the public (list and profile pages) may see of a coach. Commercial internals such as
  // commissionPct stay behind the admin endpoints, along with the raw record.
  function publicCoach(c) {
    return {
      id: c.id,
      name: c.name,
      specialty: c.specialty || 'بدنسازی و تناسب اندام',
      phone: c.phone || '',
      email: c.email || '',
      photoUrl: c.photoUrl || c.avatarUrl || '',
      cardPhotoUrl: c.cardPhotoUrl || '',
      status: c.status || 'verified',
      activeTrainees: c.activeTrainees || 0,
      maxCapacity: c.maxCapacity || 20,
      classesCount: Number(c.classesCount) || 0,
      experienceYears: Number(c.experienceYears) || 0,
      joinDate: c.joinDate || '',
      bio: c.bio || '',
      category: c.category || 'crossfit',
      instagram: c.instagram || '',
      telegram: c.telegram || '',
      whatsapp: c.whatsapp || '',
      bale: c.bale || '',
      location: c.location || '',
      tiktok: c.tiktok || '',
      sessionPrice: c.sessionPrice || 350000,
      monthlyPackagePrice: c.monthlyPackagePrice || 1200000,
      vipPackagePrice: c.vipPackagePrice || 2400000,
      services: Array.isArray(c.services) ? c.services : [],
      // A missing key means "never set" so the client can fall back to its demo gallery. An
      // explicitly empty array is a coach/admin clearing the gallery, and is honoured as such.
      ...(Array.isArray(c.gallery) ? { gallery: normalizeCoachGallery(c.gallery) } : {}),
      ...(Array.isArray(c.certificates) ? { certificates: normalizeCoachCertificates(c.certificates) } : {}),
      honors: Array.isArray(c.honors) ? c.honors : [],
      aboutStructured: c.aboutStructured || null,
      caseStudies: Array.isArray(c.caseStudies) ? c.caseStudies : [],
      careerTimeline: Array.isArray(c.careerTimeline) ? c.careerTimeline : [],
      gymClasses: Array.isArray(c.gymClasses) ? c.gymClasses : [],
      onlineTrainees: Number(c.onlineTrainees) || 0,
      virtualUsersCount: Number(c.virtualUsersCount) || 0,
      hasPendingUpdate: Boolean(c.hasPendingUpdate),
      packages: c.packages || [
        { id: 'single_session', title: 'جلسه تمرینی خصوصی (آنلاین/حضوری)', price: c.sessionPrice || 350000, period: 'هر جلسه', desc: 'آنالیز فرم حرکات و اجرای مشترک تمرین زیر نظر مربی' },
        { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: c.monthlyPackagePrice || 1200000, period: 'ماهانه', desc: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان و اصلاح مداوم' },
        { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: c.vipPackagePrice || 2400000, period: 'ماهانه', desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم' },
      ],
      showInDedicatedSheet: c.showInDedicatedSheet !== false,
      featured: Boolean(c.featured),
      solarEnabled: Boolean(c.solarEnabled),
      solarPublic: Boolean(c.solarPublic),
      features: c.features && typeof c.features === 'object' ? c.features : {},
    };
  }

  return {
    COACH_CERTIFICATES_MAX, COACH_GALLERY_MAX, normalizeCoachCertificates, normalizeCoachGallery, publicCoach
  };
}
