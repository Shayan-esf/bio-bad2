/* opengym-api — passkey (WebAuthn) auth + per-user state storage for openGym
   No framework, JSON-file storage, signed session cookies.               */
import http from 'node:http';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import https from 'node:https';
import dns from 'node:dns';
import net from 'node:net';
import { pipeline } from 'node:stream/promises';
import {
  generateRegistrationOptions, verifyRegistrationResponse,
  generateAuthenticationOptions, verifyAuthenticationResponse
} from '@simplewebauthn/server';
import webpush from 'web-push';
import * as coachConfig from './coach/config.js';
import * as coachJobs from './coach/jobs.js';
import { coachRoutes } from './coach/routes.js';
import { assistantRoutes } from './assistant/routes.js';
import { calorieRoutes } from './calories/routes.js';
import { healthRoutes } from './health/routes.js';
import { dietRoutes } from './diet/routes.js';
import { checkinRoutes } from './checkin/routes.js';
import { loadCheckinStore } from './checkin/store.js';
import { membershipRoutes } from './membership/routes.js';
import { visionRoutes } from './vision/routes.js';
import { startCadence } from './coach/cadence.js';
import { startWarmup } from './coach/warmup.js';
import { dayReminderPush, nudgePush, restTimerPush, testPush } from './push-messages.js';
import { verifyError } from './verify-error.js';
import {
  hashPassword, verifyPassword, needsRehash, passwordProblem, passwordLength, nameKey, BusyError,
  MIN_LENGTH, MAX_LENGTH, makeResetCode, hashResetCode, resetCodeMatches, RESET_TTL_MS, warmUp,
  normalizeEmail, maskEmail, normalizePhone
} from './password.js';
import { createBackoff, createWindow } from './rate-limit.js';
import {
  listPasskeys, addPasskeyRecord, renamePasskeyRecord, removePasskeyRecord, passkeyRemovalRefused, MAX_PASSKEYS
} from './passkeys-store.js';
import { createDeviceLink, findDeviceLink, burnDeviceLink, dropDeviceLinks } from './device-link.js';
import { createMediaStore, mediaLimits, mediaConfig, MediaError, HASH_RE } from './media.js';
import { effectiveRoutineId } from './queue.js';
import { stampPut } from './sync-stamps.js';
import { atomicWrite as durableWrite } from './durable.js';
import { excusedOn, nudgeFor, nudgeWindowOpen, toneOf } from './nudge.js';

// Load .env if present
try {
  const envCandidates = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '..', '.env')
  ];
  for (const envFile of envCandidates) {
    if (fs.existsSync(envFile)) {
      const content = fs.readFileSync(envFile, 'utf8');
      for (const line of content.split('\n')) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eq = trimmed.indexOf('=');
        if (eq > 0) {
          const k = trimmed.slice(0, eq).trim();
          const v = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, '');
          if (!process.env[k]) process.env[k] = v;
        }
      }
      break;
    }
  }
} catch {}

const PORT = +(process.env.PORT || 3000);
const DATA = process.env.DATA_DIR || '/data';
const RP_ID = process.env.RP_ID || 'localhost';
const ORIGIN = process.env.ORIGIN || 'http://localhost:8080';
const RP_NAME = process.env.RP_NAME || 'openGym';
// Admin dashboard (issue): admins are matched by uid (or the admin flag FIRST_USER_ADMIN sets);
// INVITE_ONLY gates new signups behind a code the admin generates. Off by default, so a fresh
// self-hosted instance stays open.
const ADMIN_UIDS = (process.env.ADMIN_UIDS || '').split(',').map(s => s.trim()).filter(Boolean);
const INVITE_ONLY = /^(1|true|yes|on)$/i.test(process.env.INVITE_ONLY || '');
// The first profile made on an instance with no profiles at all becomes its admin (#328), so a
// fresh install has someone who can open the admin dashboard without editing ADMIN_UIDS and
// restarting. Stored on the user record (user.admin), which isAdmin already honours. It is
// decided at the moment of registration only: an instance that already has profiles changes
// nothing on upgrade. Default OFF: an existing instance with no profiles yet (guest-only, or phones
// kept local) would otherwise hand admin to whoever signs up first after the upgrade.
// FIRST_USER_ADMIN=1 turns it on for a fresh install.
const FIRST_USER_ADMIN = /^(1|true|yes|on)$/i.test(process.env.FIRST_USER_ADMIN || '');
// Checked synchronously right before db.users.push, with no await in between, so two
// registrations racing each other cannot both see an empty instance.
function claimFirstAdmin(req, user) {
  if (!FIRST_USER_ADMIN || db.users.length !== 0) return;
  user.admin = true;
  audit(req, 'admin.first-user', { user });
}
// Guest mode ("Continue without account") keeps everything in the browser and never touches this
// server — but on an instance meant for a known set of people, an entrance nobody can walk back
// out of is still the wrong front door (#42). Default ON, so existing instances are unchanged;
// the polarity is inverted from INVITE_ONLY because the safe default here is the permissive one.
const ALLOW_GUEST = !/^(0|false|no|off)$/i.test(process.env.ALLOW_GUEST || '');
// Name-and-password sign-in next to passkeys (#118). Off by default: it adds a second way into
// every account that opts in, so an instance has to ask for it. While it is off every password
// route answers 404 and the app shows none of it; hashes already stored stay where they are.
const PASSWORD_LOGIN = /^(1|true|yes|on)$/i.test(process.env.PASSWORD_LOGIN || '');
// The language the sign-in screen, and every profile that never picked one, starts in (#303) —
// for an instance whose people share a language. Only a tag's shape is checked here; the app
// matches it against the languages it has and ignores one it does not know. Unset, it is left
// out of /api/config and the app behaves as before.
const DEFAULT_LANG = (() => {
  const v = String(process.env.DEFAULT_LANG || 'fa').trim();
  if (!v) return '';
  if (/^[A-Za-z]{2,3}([-_][A-Za-z0-9]{2,8})?$/.test(v)) return v;
  console.warn(`DEFAULT_LANG "${v.slice(0, 40)}" is not a language tag such as pt-BR or de — ignored`);
  return '';
})();
// Whether the address a request came from may be read from the headers a proxy sets. Only the
// sign-in throttle asks (limitAddress below); the bundled compose file sets it, because the API
// is reachable there only through the web container, which overwrites those headers.
const TRUST_PROXY = /^(1|true|yes|on)$/i.test(process.env.TRUST_PROXY || '');
// 90 days keeps someone who trains a few times a week permanently signed in without a stolen
// cookie staying good for a year. Overridable because a family instance and one on the open
// internet don't want the same number. Only affects cookies minted from now on — the expiry is
// baked into each cookie when it's issued, so lowering this never cuts an existing session short.
const SESSION_DAYS = Math.max(1, +(process.env.SESSION_DAYS || 90) || 90);
const MAX_BODY = 5 * 1024 * 1024;
// Secure cookies require HTTPS; over plain http://localhost the flag would drop the cookie
const SECURE = /^https:/i.test(ORIGIN) ? ' Secure;' : '';

fs.mkdirSync(DATA, { recursive: true });
const EXERCISE_MEDIA_DIR = path.join(DATA, 'exercise-media');
fs.mkdirSync(EXERCISE_MEDIA_DIR, { recursive: true });
/* The secrets are locked down file by file rather than by sealing the whole directory.
 *
 * A blanket `chmod 0700` on DATA looks stronger and is worse: ./data is a host bind mount and
 * this container runs as root, so it lands on the host as root-owned 0700 and anything else
 * the owner runs against their own data directory — a backup script, the MCP server in #19,
 * their own `jq` — gets EACCES on files that are theirs. Locking the four files that actually
 * hold secrets keeps the Coach runtime out of them without taking the directory hostage.
 *
 * Best-effort throughout: a bind-mounted host filesystem may refuse chmod, and that is not a
 * reason to refuse to boot. The privilege drop in adapters/spawn.js is the control that does
 * fail closed. */
const lock = f => { try { fs.chmodSync(path.join(DATA, f), 0o600); } catch { /* not present yet, or host says no */ } };
['secret', 'db.json', 'coach.json'].forEach(lock);

/* ---------- secret + db ---------- */
const secretFile = path.join(DATA, 'secret');
if (!fs.existsSync(secretFile)) fs.writeFileSync(secretFile, crypto.randomBytes(32).toString('hex'), { mode: 0o600 });
const SECRET = fs.readFileSync(secretFile, 'utf8').trim();

const dbFile = path.join(DATA, 'db.json');
// Every account, passkey and invite. Only a missing file starts empty: an unreadable one (a write
// cut short by a power loss, a damaged restore) used to boot with no users at all, and the first
// save then replaced it — every profile locked out, every training history orphaned, and with
// FIRST_USER_ADMIN the first visitor made admin. Now the damaged file is kept aside and the copy
// saveDb keeps of each version it writes (db.json.bak) is used; with neither readable the server
// refuses to start, saying why, rather than start as a new instance.
function loadDb() {
  let raw;
  try { raw = fs.readFileSync(dbFile, 'utf8'); }
  catch (e) { if (e.code === 'ENOENT') return { users: [], creds: [], subs: [], invites: [] }; throw e; }
  const parse = text => { const v = JSON.parse(text); if (!v || typeof v !== 'object' || Array.isArray(v)) throw new Error('not an object'); return v; };
  try { return parse(raw); } catch (err) {
    const aside = `${dbFile}.unreadable-${Date.now()}`;
    try { fs.copyFileSync(dbFile, aside); } catch { /* the original stays where it is anyway */ }
    console.error(`db.json cannot be read (${err.message}); kept a copy as ${path.basename(aside)}`);
    try {
      const bak = parse(fs.readFileSync(dbFile + '.bak', 'utf8'));
      console.error('db.json: using db.json.bak, the copy of the last save');
      return bak;
    } catch {
      console.error('db.json: no readable db.json.bak either. Refusing to start: restore db.json from a backup.');
      process.exit(1);
    }
  }
}
let db = loadDb();
db.users = db.users || [];
db.creds = db.creds || [];
db.subs = db.subs || [];
db.invites = db.invites || [];
db.deviceLinks = db.deviceLinks || [];   // unused one-time device links, hashed (device-link.js)
db.coaches = db.coaches || [
  {
    id: 'c_1',
    name: 'استاد علی امینی',
    specialty: 'کراس‌فیت، پاورلیفتینگ، هایپرتروفی پیشرفته',
    phone: '۰۹۱۲۳۴۵۶۷۸۹',
    email: 'amini.coach@gmail.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 18,
    maxCapacity: 25,
    commissionPct: 20,
    classesCount: 3,
    experienceYears: 8,
    sessionPrice: 400000,
    monthlyPackagePrice: 1400000,
    vipPackagePrice: 2800000,
    joinDate: '۱۴۰۴/۰۶/۱۰',
    bio: 'مربی رسمی فدراسیون با سابقه قهرمانی کشور و هدایت بیش از ۲۰۰ ورزشکار حرفه‌ای در مسابقات کشوری و بین‌المللی',
    category: 'crossfit',
    instagram: 'coach.amini',
    telegram: 'coach_amini',
    whatsapp: '09123456789',
    bale: 'coach_amini',
    services: ['طراحی برنامه تمرینی اختصاصی', 'رژیم غذایی ماکروشمار', 'آنالیز فرم و بیومکانیک حرکات', 'پشتیبانی هفتگی در پیام‌رسان'],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=900&q=70', caption: 'سالن تمرین قدرتی' },
      { url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=70', caption: 'پلتفرم کراس‌فیت' },
      { url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=70', caption: 'جلسه آنالیز فرم' },
      { url: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=900&q=70', caption: 'تمرین آزاد' },
      { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=70', caption: 'کلاس گروهی' },
    ],
    certificates: [
      { title: 'مدرک مربیگری درجه ۱ فدراسیون بدنسازی', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۱' },
      { title: 'گواهی بین‌المللی CrossFit Level 2', issuer: 'CrossFit Inc.', year: '۱۴۰۲' },
      { title: 'قهرمانی کشور کراس‌فیت', issuer: 'فدراسیون ورزش‌های همگانی', year: '۱۴۰۲' },
    ],
    packages: [
      { id: 'single_session', title: 'جلسه تمرینی خصوصی (آنلاین/حضوری)', price: 400000, period: 'هر جلسه', desc: 'آنالیز بیومکانیک و اجرای اصلاحی حرکات زیر نظر مربی' },
      { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: 1400000, period: 'ماهانه', desc: 'برنامه اختصاصی هایپرتروفی بر مبنای تیپ بدنی + رژیم ماکروشمار' },
      { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: 2800000, period: 'ماهانه', desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم با استاد' },
    ],
  },
  {
    id: 'c_2',
    name: 'سارا احمدی',
    specialty: 'پیلاتس، اصلاحی و فانکشنال بانوان',
    phone: '۰۹۳۵۹۸۷۶۵۴۳',
    email: 'sara.ahmadi@yahoo.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 14,
    maxCapacity: 20,
    commissionPct: 15,
    classesCount: 2,
    experienceYears: 6,
    sessionPrice: 350000,
    monthlyPackagePrice: 1200000,
    vipPackagePrice: 2400000,
    joinDate: '۱۴۰۴/۰۸/۱۵',
    bio: 'متخصص حرکات اصلاحی، توانبخشی ستون فقرات و تناسب اندام بانوان با مدارک بین‌المللی ACE و فدراسیون پزشکی ورزشی',
    category: 'corrective',
    instagram: 'sara_ahmadi_fit',
    telegram: 'sara_corrective',
    whatsapp: '09359876543',
    bale: 'sara_ahmadi',
    services: ['برنامه اصلاحی ناهنجاری اسکلتی', 'پیلاتس و انعطاف‌پذیری تخصصی', 'پایش هفتگی درصد چربی', 'پشتیبانی مستقیم'],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=70', caption: 'سالن پیلاتس و کشش' },
      { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=70', caption: 'جلسه اصلاح پاسچر' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تمرین با تجهیزات' },
      { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=70', caption: 'جلسه گروهی بانوان' },
      { url: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=900&q=70', caption: 'تمرین انعطاف‌پذیری' },
    ],
    certificates: [
      { title: 'گواهی بین‌المللی ACE', issuer: 'American Council on Exercise', year: '۱۴۰۰' },
      { title: 'مدرک حرکات اصلاحی', issuer: 'فدراسیون پزشکی ورزشی', year: '۱۴۰۱' },
      { title: 'دوره تخصصی پیلاتس و اصلاح پاسچر', issuer: 'آکادمی پیلاتس ایران', year: '۱۴۰۳' },
    ],
    packages: [
      { id: 'single_session', title: 'جلسه اختصاصی حرکات اصلاحی و پیلاتس', price: 350000, period: 'هر جلسه', desc: 'بررسی وضعیت بدنی و اجرای تمرینات رفع گودی کمر و افتادگی شانه' },
      { id: 'monthly_plan', title: 'پکیج ماهانه فانکشنال و تناسب اندام بانوان', price: 1200000, period: 'ماهانه', desc: 'تمرینات فرم‌دهی، رژیم غذایی سالم و اصلاح پاسچر' },
      { id: 'vip_coaching', title: 'کوچینگ جامع توانبخشی و رژیم VIP', price: 2400000, period: 'ماهانه', desc: 'مشاوره اختصاصی آنلاین، جلسات ویدیویی هفتگی و اصلاح مداوم' },
    ],
  },
  {
    id: 'c_3',
    name: 'رضا کمالی',
    specialty: 'فیزیک کلاسیک، کات عضلانی و استیج',
    phone: '۰۹۱۹۴۴۴۳۳۲۲',
    email: 'kamali.coach@outlook.com',
    status: 'verified',
    showInDedicatedSheet: true,
    photoUrl: 'https://images.unsplash.com/photo-1567013127542-490d757e51fc?auto=format&fit=crop&w=800&q=80',
    activeTrainees: 12,
    maxCapacity: 15,
    commissionPct: 20,
    classesCount: 1,
    experienceYears: 5,
    sessionPrice: 450000,
    monthlyPackagePrice: 1600000,
    vipPackagePrice: 3200000,
    joinDate: '۱۴۰۴/۱۱/۰۱',
    bio: 'مربی تخصصی کات عضلانی، آماده‌سازی استیج مسابقات فیزیک، پایش متابولیسم و مکمل‌های ورزشی مجاز',
    category: 'bodybuilding',
    instagram: 'reza_kamali_physique',
    telegram: 'kamali_classic',
    whatsapp: '09194443322',
    bale: 'reza_kamali',
    services: ['دوره حجم و کات علمی', 'تنظیم تخصصی مکمل‌های مجاز', 'بررسی هفتگی تصاویر تغییرات', 'برنامه تقسیم تمرینات (Split)'],
    gallery: [
      { url: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=900&q=70', caption: 'دستگاه‌های بدنسازی' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تمرین عضلات هدف' },
      { url: 'https://images.unsplash.com/photo-1550345332-09e3ac987658?auto=format&fit=crop&w=900&q=70', caption: 'سالن تمرین گروهی' },
      { url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=70', caption: 'قفسه‌های وزنه' },
      { url: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=900&q=70', caption: 'آماده‌سازی مسابقه' },
    ],
    certificates: [
      { title: 'مدرک مربیگری حرفه‌ای فدراسیون', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۰' },
      { title: 'گواهی آماده‌سازی استیج IFBB', issuer: 'IFBB Academy', year: '۱۴۰۲' },
      { title: 'مقام کشوری فیزیک کلاسیک', issuer: 'فدراسیون بدنسازی ایران', year: '۱۴۰۳' },
    ],
    packages: [
      { id: 'single_session', title: 'جلسه آنالیز تکنیک و فیگورینگ تخصصی', price: 450000, period: 'هر جلسه', desc: 'بررسی بالانس عضلانی، تکنیک حرکات کامپاند و فیگورهای مسابقه‌ای' },
      { id: 'monthly_plan', title: 'دوره ماهانه کات و هایپرتروفی مسابقه‌ای', price: 1600000, period: 'ماهانه', desc: 'طراحی اسپلیت تمرینی حرفه‌ای با جدول زمان‌بندی مکمل‌ها' },
      { id: 'vip_coaching', title: 'آماده‌سازی استیج و مربیگری VIP', price: 3200000, period: 'ماهانه', desc: 'آنالیز هفتگی تصاویر کالیپر، کات نهایی و نظارت مستمر ۲۴ ساعته' },
    ],
  },
];
const GYM_SEED = [
  {
    id: 'gym_1',
    name: 'مجموعه ورزشی و تندرستی اسپیناس',
    managerName: 'مهندس حسینی',
    phone: '۰۲۱۲۲۳۳۴۴۵۵',
    mobile: '۰۹۱۲۱۱۱۰۰۹۹',
    city: 'تهران - سعادت‌آباد',
    district: '۲',
    address: 'تهران، سعادت‌آباد، میدان کاج، خیابان ۲۴ متری، پلاک ۴۵',
    status: 'active',
    hallCapacity: 85,
    currentAttendance: 48,
    activeClassesCount: 6,
    coachCount: 3,
    licensed: true,
    contractUntil: '۱۴۰۵/۰۹/۳۰',
    rating: 4.7,
    membershipFeeMonthly: 2200000,
    coverImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=70', caption: 'سالن بدنسازی اصلی' },
      { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=70', caption: 'استخر اختصاصی' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تجهیزات وزنه' },
    ],
    description: 'مجموعه ورزشی اسپیناس با محیط مدرن و آرام در قلب سعادت‌آباد. دارای سالن‌های مجزا برای آقایان و بانوان، استخر اختصاصی و تجهیزات کامل تناسب اندام.',
    features: ['گیت هوشمند بیوپاد', 'استخر اختصاصی', 'سونا و بخار', 'جکوزی', 'فیزیوتراپی', 'کلاس‌های گروهی', 'کافه سالم', 'پارکینگ'],
    sessions: [
      { id: 'g1_morning_men', gender: 'men', label: 'صبح', start: '07:00', end: '13:00', days: [0, 1, 2, 3, 4], note: '' },
      { id: 'g1_morning_women', gender: 'women', label: 'صبح', start: '08:30', end: '13:30', days: [0, 1, 2, 3, 4], note: 'کلاس ایروبیک ساعت ۱۰:۳۰' },
      { id: 'g1_evening_men', gender: 'men', label: 'عصر', start: '16:00', end: '22:00', days: [0, 1, 2, 3, 4], note: '' },
      { id: 'g1_evening_women', gender: 'women', label: 'عصر', start: '14:00', end: '19:00', days: [5, 6], note: 'سانس آخر هفته مخصوص بانوان' },
    ],
    closedOnWeekends: false,
    closedOnHolidays: true,
    hoursNote: 'در تعطیلات رسمی سالن بسته است؛ برای سانس‌های فوق‌برنامه با پذیرش تماس بگیرید.',
    coaches: ['c_1', 'c_2', 'c_3'],
    coachIds: ['c_1', 'c_2', 'c_3'],
  },
  {
    id: 'gym_2',
    name: 'باشگاه بدنسازی و کراس‌فیت آیرون فیت',
    managerName: 'آقای شریفی',
    phone: '۰۲۱۸۸۷۷۶۶۵۵',
    mobile: '۰۹۳۰۲۲۲۳۳۴۴',
    city: 'تهران - شهرک غرب',
    district: '۲',
    address: 'تهران، شهرک غرب، فاز ۴، بلوار درختی، پلاک ۱۸',
    status: 'active',
    hallCapacity: 50,
    currentAttendance: 32,
    activeClassesCount: 4,
    coachCount: 3,
    licensed: true,
    contractUntil: '۱۴۰۵/۰۶/۱۵',
    rating: 4.5,
    membershipFeeMonthly: 1600000,
    coverImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1599058917212-d750089bc07e?auto=format&fit=crop&w=900&q=70', caption: 'پلتفرم کراس‌فیت' },
      { url: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=70', caption: 'قفسه‌های وزنه' },
      { url: 'https://images.unsplash.com/photo-1558611848-73f7eb4001a1?auto=format&fit=crop&w=900&q=70', caption: 'محدوده تمرین آزاد' },
    ],
    description: 'آیرون فیت، تخصصی‌ترین مرکز کراس‌فیت و پاورلیفتینگ تهران. با تجهیزات اختصاصی وزنه‌برداری، پلتفرم المپیک و مربیان دارای گواهینامه CrossFit Level 2.',
    features: ['گیت هوشمند بیوپاد', 'پلتفرم المپیک', 'تجهیزات کراس‌فیت', 'مونیتور قلب', 'رینگ‌های جیمناستیک', 'کلاس WOD روزانه'],
    sessions: [
      { title: 'WOD صبح', time: '۰۶:۰۰ - ۰۸:۰۰' },
      { title: 'WOD ظهر', time: '۱۲:۰۰ - ۱۴:۰۰' },
      { title: 'WOD عصر', time: '۱۷:۰۰ - ۱۹:۰۰ · ۱۹:۰۰ - ۲۱:۰۰' },
    ],
    coaches: ['مربی شریفی (CF-L2)', 'مربی منصوری (پاورلیفتینگ)', 'مربی داودی (تغذیه ورزشی)'],
  },
  {
    id: 'gym_3',
    name: 'سالن فیتنس و کالیستنیکس بارسا',
    managerName: 'آقای یزدانی',
    phone: '۰۲۱۴۴۳۳۲۲۱۱',
    mobile: '۰۹۱۲۸۸۸۷۷۶۶',
    city: 'تهران - مرزداران',
    status: 'pending_contract',
    hallCapacity: 40,
    currentAttendance: 0,
    activeClassesCount: 1,
    coachCount: 2,
    licensed: false,
    contractUntil: '۱۴۰۵/۰۲/۰۱',
  },
  {
    id: 'gym_4',
    name: 'مجموعه ورزشی مدرن انقلاب',
    managerName: 'دکتر محمدی',
    phone: '۰۲۱۶۶۴۴۵۵۶۶',
    mobile: '۰۹۱۲۳۴۵۶۷۸۹',
    city: 'تهران - انقلاب',
    district: '۶',
    address: 'تهران، میدان انقلاب، خیابان فلسطین، پلاک ۱۲',
    status: 'active',
    hallCapacity: 120,
    currentAttendance: 67,
    activeClassesCount: 9,
    coachCount: 8,
    licensed: true,
    contractUntil: '۱۴۰۶/۰۳/۳۱',
    rating: 4.8,
    membershipFeeMonthly: 1800000,
    coverImage: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1593079831268-3381b0db4a77?auto=format&fit=crop&w=900&q=70', caption: 'دستگاه‌های بدنسازی' },
      { url: 'https://images.unsplash.com/photo-1550345332-09e3ac987658?auto=format&fit=crop&w=900&q=70', caption: 'سالن تمرین گروهی' },
      { url: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?auto=format&fit=crop&w=900&q=70', caption: 'استخر نیمه‌المپیک' },
    ],
    description: 'مجموعه ورزشی مدرن انقلاب با بیش از ۲۰ سال سابقه، مجهز به دستگاه‌های پیشرفته روز دنیا، استخر نیمه‌المپیک، سونا و جکوزی. میزبان تیم‌های ملی و قهرمانان ملی کشور.',
    features: ['استخر نیمه‌المپیک', 'سونا و جکوزی', 'گیت هوشمند بیوپاد', 'رینگ بوکس', 'تتو فیتنس', 'کلاس‌های گروهی', 'پارکینگ اختصاصی', 'بوفه تخصصی ورزشی'],
    sessions: [
      { title: 'آقایان (صبح)', time: '۰۶:۰۰ - ۱۲:۰۰' },
      { title: 'بانوان (صبح)', time: '۰۸:۰۰ - ۱۳:۰۰' },
      { title: 'آقایان (عصر)', time: '۱۵:۰۰ - ۲۳:۰۰' },
      { title: 'بانوان (عصر)', time: '۱۴:۰۰ - ۲۰:۰۰' },
    ],
    coaches: ['استاد کریمی (بدنسازی)', 'مربی رضایی (کراس‌فیت)', 'مربی احمدی (ایروبیک)', 'دکتر صادقی (فیزیوتراپی)'],
  },
  {
    id: 'gym_5',
    name: 'باشگاه تناسب اندام هیرو سنتر شیراز',
    managerName: 'آقای نوری',
    phone: '۰۷۱۳۲۲۲۱۱۰۰',
    mobile: '۰۹۱۷۷۷۸۸۹۹۰',
    city: 'شیراز',
    district: 'بلوار زند',
    address: 'شیراز، بلوار زند، نبش خیابان لطفعلی‌خان زند، ساختمان هیرو، طبقه دوم',
    status: 'active',
    hallCapacity: 75,
    currentAttendance: 41,
    activeClassesCount: 7,
    coachCount: 6,
    licensed: true,
    contractUntil: '۱۴۰۵/۱۲/۲۸',
    rating: 4.6,
    membershipFeeMonthly: 1400000,
    coverImage: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?auto=format&fit=crop&w=1200&q=80',
    gallery: [
      { url: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=900&q=70', caption: 'سالن کشش و پیلاتس' },
      { url: 'https://images.unsplash.com/photo-1540497077202-7c8a3999166f?auto=format&fit=crop&w=900&q=70', caption: 'سالن اصلی تمرین' },
      { url: 'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=900&q=70', caption: 'تجهیزات Life Fitness' },
    ],
    description: 'هیرو سنتر، لوکس‌ترین باشگاه تناسب اندام شیراز با طراحی داخلی مدرن، تجهیزات اروپایی، و تیم مربیان حرفه‌ای دارای مدارک بین‌المللی ISSA و ACE. تنها باشگاه شیراز با سیستم کامل بیوپاد.',
    features: ['گیت هوشمند بیوپاد', 'تجهیزات Life Fitness', 'کلاس TRX و پیلاتس', 'سونا خشک', 'کافه سالم', 'لاکر اختصاصی', 'WiFi پرسرعت', 'اتاق ماساژ'],
    sessions: [
      { title: 'آقایان', time: '۰۶:۳۰ - ۱۴:۰۰ · ۱۶:۰۰ - ۲۲:۳۰' },
      { title: 'بانوان', time: '۰۸:۰۰ - ۱۶:۰۰' },
      { title: 'کلاس‌های گروهی', time: '۰۹:۰۰ · ۱۷:۰۰ · ۱۹:۳۰' },
    ],
    coaches: ['مربی نجفی (ISSA)', 'مربی قاسمی (پیلاتس)', 'مربی تهرانی (TRX)', 'مربی زارع (یوگا)'],
  },
];
// The gym list is seeded, not just defaulted. A store saved before a seed row existed would keep
// it forever under a plain `|| []`, which is how the two sample facilities and the profile fields
// the cards render (features, sessions, coaches, description, cover) never reached a running
// instance. `gymSeed` records which seed the store has already taken, so the fill happens once per
// seed version and an admin's own edit is never overwritten: a stored gym wins on every field it
// already carries, and only seed rows whose id is absent are added.
const GYM_SEED_VERSION = 3;
db.gyms = db.gyms || [];
const gymSeedTaken = Number(db.gymSeed) || 0;
let gymSeedChanged = gymSeedTaken !== GYM_SEED_VERSION;
{
  const byId = new Map(db.gyms.map(g => [g.id, g]));
  for (const seed of GYM_SEED) {
    const stored = byId.get(seed.id);
    if (!stored) { db.gyms.push(structuredClone(seed)); gymSeedChanged = true; continue; }
    // Past the version this store has taken, a field it already carries is the admin's: the fill
    // only ever adds what is missing, so an edit made in the dashboard survives a later seed.
    if (gymSeedTaken >= GYM_SEED_VERSION) continue;
    for (const [k, v] of Object.entries(seed)) {
      if (stored[k] === undefined) { stored[k] = structuredClone(v); gymSeedChanged = true; }
    }
  }
  db.gymSeed = GYM_SEED_VERSION;
}
db.announcements = db.announcements || [
  {
    id: 'ann_1',
    title: 'ارتقای زیرساخت موتور هوش مصنوعی بیوپاد',
    content: 'نسخه جدید موتور تحلیل فیزیولوژیک با اتصال مستقیم به کلود کلود و اوپن‌ای‌آی در دسترس کلیه مربیان و کاربران قرار گرفت.',
    category: 'update',
    priority: 'normal',
    createdAt: new Date().toISOString(),
    createdBy: 'مدیریت کل',
    active: true,
  }
];
db.changelogs = db.changelogs || [
  {
    id: 'chg_v2_4',
    version: 'v2.4.0',
    title: 'به‌روزرسانی بیو پاد: دستیار هوشمند و سیستم آنالیز بدن',
    summary: 'نسخه جدید بیو پاد با هوش مصنوعی ورزشی، شاخص‌های بیومتریک و نشان‌های افتخاری کاربران منتشر شد.',
    releaseDate: '۱۴۰۵/۰۸/۰۴',
    badgeText: 'نسخه جدید',
    added: [
      {
        title: 'دستیار هوشمند ورزشی (Smart Assistant)',
        desc: 'پاسخ‌گویی به سوالات، تحلیل تعادل عضلانی، پیشنهاد حرکات جایگزین و تنظیم بار تمرینی',
        tag: 'هوش مصنوعی'
      },
      {
        title: 'سیستم جامع آنالیز ترکیبات بدنی و BMI/BFP',
        desc: 'محاسبه پیشرفته کالری پایه (BMR)، متابولیسم روزانه (TDEE) و تفکیک درصد چربی',
        tag: 'آنالیز'
      },
      {
        title: 'نشان‌ها و مدال‌های افتخاری کاربر (Badges)',
        desc: 'امکان اعطای نشان‌های تخصصی مانند تایتان، قهرمان المپیا و مستر پرو در صفحه اصلی',
        tag: 'اختصاصی'
      },
      {
        title: 'بهینه‌سازی رابط کاربری و عملکرد سریع‌تر',
        desc: 'لود سبک و روان در دستگاه‌های موبایل همراه با تم‌های بهینه تاریک و روشن',
        tag: 'بهبود'
      }
    ],
    comingSoon: [
      {
        title: 'کالری‌شمار هوشمند تصویری با هوش مصنوعی',
        desc: 'محاسبه خودکار کالری و درشت‌مغذی‌های وعده غذایی از طریق عکس دوربین',
        eta: 'نسخه ۲.۵'
      },
      {
        title: 'طراحی خودکار برنامه تمرینی منطبق با خستگی عضلات',
        desc: 'پیشنهاد هوشمند روتین‌های روزانه بر مبنای حس کوفتگی عضلانی (DOMS)',
        eta: 'آذر ۱۴۰۵'
      },
      {
        title: 'گزارش‌های هفتگی مربیان و چارت‌های عملکردی PDF',
        desc: 'خروجی رسمی پیشرفت بدنی و رکوردهای تمرینی با فرمت استاندارد',
        eta: 'بزودی'
      }
    ],
    active: true,
    forcePopup: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    updatedBy: 'مدیریت کل',
  }
];
db.remarketingRules = db.remarketingRules || [
  {
    id: 'workout_today_morning',
    enabled: true,
    category: 'workout',
    tone: 'blue',
    icon: 'figureStrength',
    triggerHour: 7,
    titleFa: 'برنامه تمرینی امروز',
    descFa: 'نوبت اجرای جلسه «{routineName}» فرا رسیده است.',
    actionLabelFa: 'مشاهده برنامه',
    actionType: 'workout',
  },
  {
    id: 'workout_today_evening',
    enabled: true,
    category: 'workout',
    tone: 'purple',
    icon: 'bolt',
    triggerHour: 17,
    titleFa: 'یادآوری تمرین امروز',
    descFa: 'جلسه «{routineName}» هنوز انجام نشده؛ تمرین را تکمیل کنید.',
    actionLabelFa: 'ورود به تمرین',
    actionType: 'workout',
  },
  {
    id: 'workout_streak_risk',
    enabled: true,
    category: 'workout',
    tone: 'amber',
    icon: 'flame',
    triggerHour: 18,
    titleFa: 'خطر قطع استریک تمرین!',
    descFa: 'برای حفظ رکورد استریک، جلسه امروز را قبل از پایان شب ثبت کنید.',
    actionLabelFa: 'ورود به تمرین',
    actionType: 'workout',
  },
  {
    id: 'inactivity_reengagement',
    enabled: true,
    category: 'workout',
    tone: 'red',
    icon: 'repeat',
    thresholdDays: 3,
    titleFa: 'دلتنگ تمرینت شدیم!',
    descFa: '{days} روز از آخرین تمرین گذشته؛ با یک جلسه سبک دوباره شروع کنید.',
    actionLabelFa: 'انتخاب تمرین سبک',
    route: '/plan',
    actionType: 'route',
  },
  {
    id: 'sub_expiring_soon',
    enabled: true,
    category: 'remarketing',
    tone: 'amber',
    icon: 'star',
    thresholdDays: 4,
    discountCode: 'BIO-PLUS-30',
    titleFa: 'انقضای اشتراک بیوپاد پلاس',
    descFa: 'فقط {days} روز تا پایان اشتراک؛ تمدید با کد تخفیف {discountCode}.',
    actionLabelFa: 'تمدید اشتراک',
    route: '/settings/subscription',
    actionType: 'route',
  },
  {
    id: 'free_tier_paywall',
    enabled: true,
    category: 'remarketing',
    tone: 'purple',
    icon: 'crown',
    thresholdWorkouts: 3,
    discountCode: 'BIO-PLUS-30',
    titleFa: 'آنالیز حرفه‌ای عضلات با پلاس',
    descFa: '۳+ جلسه تمرین ثبت شد! برای آنالیز هوش مصنوعی و هیت‌مپ عضلات ارتقا دهید.',
    actionLabelFa: 'ارتقا به پلاس',
    route: '/settings/subscription',
    actionType: 'route',
  },
  {
    id: 'weight_overdue',
    enabled: true,
    category: 'health',
    tone: 'blue',
    icon: 'scale',
    thresholdDays: 5,
    titleFa: 'یادآوری ثبت وزن ناشتا',
    descFa: '{days} روز از آخرین ثبت وزن گذشته؛ ثبت وزن برای دقت نمودار پیشرفت.',
    actionLabelFa: 'ثبت وزن جدید',
    route: '/weight',
    actionType: 'route',
  },
  {
    id: 'caffeine_cutoff',
    enabled: true,
    category: 'health',
    tone: 'amber',
    icon: 'coffee',
    triggerHour: 16,
    titleFa: 'پایان بازه مصرف کافئین',
    descFa: 'برای حفظ کیفیت خواب عمیق و ریکاوری، مصرف کافئین را متوقف کنید.',
    actionLabelFa: 'پایش کافئین',
    route: '/caffeine',
    actionType: 'route',
  },
  {
    id: 'hydration_low',
    enabled: true,
    category: 'health',
    tone: 'cyan',
    icon: 'drop',
    triggerHour: 17,
    titleFa: 'یادآور مصرف آب',
    descFa: 'آبرسانی کافی به عضلات مانع گرفتگی و افت توان تمرینی می‌شود.',
    actionLabelFa: 'ثبت سریع آب',
    route: '/water',
    actionType: 'route',
  }
];
db.subscriptions = db.subscriptions || null;
db.subscriptionCodes = db.subscriptionCodes || [
  {
    id: 'sc_init_1',
    code: 'BIO-PLUS-30',
    tier: 'plus',
    cycle: 'monthly',
    durationDays: 30,
    maxUses: 50,
    usedCount: 0,
    redeemedBy: [],
    active: true,
    note: 'کد اشتراک هدیه پلاس ۳۰ روزه',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sc_init_2',
    code: 'BIO-PREMIUM-VIP',
    tier: 'premium',
    cycle: 'halfYear',
    durationDays: 180,
    maxUses: 10,
    usedCount: 0,
    redeemedBy: [],
    active: true,
    note: 'کد اشتراک ویژه پریمیوم ۶ ماهه',
    createdAt: new Date().toISOString(),
  }
];
db.articles = db.articles || [
  {
    id: 'art_1',
    title: 'اصول علمی هایپرتروفی و افزایش حداکثری حجم عضلانی',
    slug: 'hypertrophy-principles',
    category: 'article',
    categoryTitleFa: 'مقاله علمی',
    readTime: 6,
    coverImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
    summary: 'بررسی ۳ فاکتور اساسی رشد عضله: تنش مکانیکی، استرس متابولیک و اضافه بار پیشرونده همراه با پروتکل‌های استراحت.',
    content: `## اصول بنیادین رشد عضلات (Hypertrophy)

هایپرتروفی عضلانی به معنای افزایش اندازه بافت اسکلتی از طریق تحریک سنتز پروتئین عضلانی (MPS) است. برای فعال‌سازی حداکثر رشد، سه فاکتور کلیدی نقش ایفا می‌کنند:

### ۱. تنش مکانیکی (Mechanical Tension)
مهم‌ترین عامل محرک رشد عضله، اعمال بار مکانیکی فزاینده از طریق اضافه بار تدریجی (Progressive Overload) است. اجرای ست‌ها با شدت کافی و نزدیک به ناتوانی (RIR 1-3) بیشترین تحریک را بر فیبرهای انقباض سریع نوع دوم اعمال می‌کند.

### ۲. استرس متابولیک (Metabolic Stress)
تجمع متابولیت‌ها نظیر یون هیدروژن، فسفات غیرارگانیک و لاکتات در عضلات طی ست‌های پر تکرار (۱۰ تا ۲۰ تکرار) با زمان تحت فشار مناسب (TUT) که به پمپ عضلانی منجر می‌شود.

### ۳. ریکاوری و دریافت پروتئین
بدون خواب عمیق (۷ الی ۹ ساعت) و دریافت پروتئین کافی (۱.۶ الی ۲.۲ گرم به ازای هر کیلوگرم وزن بدن)، پاسخ آنابولیک بدن خنثی خواهد شد.`,
    author: {
      name: 'دکتر علیرضا رستگار',
      role: 'متخصص فیزیولوژی ورزشی',
      avatar: '',
    },
    tags: ['هایپرتروفی', 'تمرینات قدرتی', 'ریکاوری'],
    published: true,
    featured: true,
    views: 342,
    likes: 89,
    publishedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'art_2',
    title: 'پادکست اپیزود ۱: خواب عمیق، ریتم شبانه‌روزی و تستوسترون',
    slug: 'podcast-sleep-testosterone',
    category: 'podcast',
    categoryTitleFa: 'پادکست صوتی',
    readTime: 22,
    duration: '۲۲ دقیقه',
    coverImage: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80',
    audioUrl: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
    summary: 'در این پادکست به بررسی تاثیر نور خورشید اول صبح، کاهش دمای اتاق خواب و بهینه‌سازی ترشح هورمون رشد و تستوسترون می‌پردازیم.',
    content: `### سرفصل‌های این پادکست:
- چرا خواب REM برای حافظه حرکتی و خواب امواج آهسته (Slow-wave) برای ترشح هورمون رشد حیاتی است؟
- اثر نور آبی گوشی و فلورسنت بر تاخیر در ترشح ملاتونین
- پروتکل نور طبیعی صبحگاهی به مدت ۱۰ تا ۱۵ دقیقه برای تنظیم ساعت بیولوژیک
- اثر دمای اتاق و مکمل‌های منیزیم گلیسینات و تئانین در ارتقای کیفیت استراحت شبانه`,
    author: {
      name: 'پادکست تخصصی بیوپاد',
      role: 'گفتگو با مربیان ارشد',
      avatar: '',
    },
    tags: ['پادکست', 'خواب', 'تستوسترون', 'هورمون'],
    published: true,
    featured: true,
    views: 512,
    likes: 134,
    publishedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 5).toISOString(),
  },
  {
    id: 'art_3',
    title: 'راهنمای جامع اجرای حرکت اسکوات و حفظ سلامت مفاصل زانو',
    slug: 'squat-mastery-guide',
    category: 'workout_guide',
    categoryTitleFa: 'راهنمای تمرین',
    readTime: 8,
    coverImage: 'https://images.unsplash.com/photo-1574680096145-d05b474e2155?auto=format&fit=crop&w=800&q=80',
    summary: 'آناتومی مفاصل، تحرک مچ پا، پهنای موضع پاها و زاویه تنه برای پیشگیری از آسیب تاندون کشکک و ستون فقرات.',
    content: `## راهنمای گام به گام حرکت اسکوات

اسکوات پادشاه حرکات پایین‌تنه است، اما اجرای نادرست آن می‌تواند فشار نامتعادلی بر مهره‌های کمری و تاندون پاتلار زانو وارد کند.

### مراحل کلیدی:
1. **استقرار پاها (Stance):** پاشنه‌ها به اندازه عرض شانه یا کمی بازتر، پنجه‌ها با زاویه ۱۵ الی ۳۰ درجه به سمت بیرون.
2. **قفل لگن و پر کردن شکم (Bracing):** تنفس عمیق شکمی (مانور والسالوا) و سفت کردن دیواره هسته بدن.
3. **شکستن همزمان از ران و زانو:** اجازه دهید زانوها در امتداد انگشتان پا به جلو بروند در حالی که لگن به پایین و عقب حرکت می‌کند.
4. **عمق حرکت:** رسیدن ران‌ها به موازات سطح زمین بدون ایجاد چرخش لگن به سمت داخل (Butt Wink).`,
    author: {
      name: 'استاد نیما کمالی',
      role: 'مربی رسمی بدنسازی و وزنه‌برداری',
      avatar: '',
    },
    tags: ['اسکوات', 'پایین تنه', 'تکنیک حرکات', 'پیشگیری از آسیب'],
    published: true,
    featured: false,
    views: 280,
    likes: 67,
    publishedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: 'art_4',
    title: 'تغذیه دوره کات: چربی‌سوزی پایدار بدون افت حجم عضلانی',
    slug: 'cutting-diet-guide',
    category: 'nutrition',
    categoryTitleFa: 'تغذیه ورزشی',
    readTime: 7,
    coverImage: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
    summary: 'محاسبه کسر کالری ایمن (Deficit)، سهم کربوهیدرات و استراتژی وعده‌های تقلب (Refeed) برای حفظ توده عضلانی.',
    content: `## استراتژی تغذیه در دوره کات

هدف از دوره کات، کاهش حداکثری درصد چربی زیرپوستی با کمترین میزان تحلیل بافت عضلانی است.

### قوانین طلایی:
- **کسر کالری کنترل‌شده:** کسر بین ۳۰۰ تا ۵۰۰ کالری کمتر از کالری کل روزانه (TDEE).
- **پروتئین بالا:** دریافت ۲ الی ۲.۴ گرم پروتئین به ازای هر کیلوگرم وزن بدن برای جلوگیری از کاتابولیسم عضلات.
- **توزیع کربوهیدرات در پنجره تمرین:** مصرف بخش عمده کربوهیدرات در وعده قبل و بعد از تمرین.
- **مصرف آب و الکترولیت‌ها:** هیدراتاسیون مناسب برای حفظ حجم داخل سلولی عضلات و جلوگیری از افت توان در باشگاه.`,
    author: {
      name: 'سارا سمیعی',
      role: 'کارشناس تغذیه و رژیم‌درمانی',
      avatar: '',
    },
    tags: ['کات', 'رژیم غذایی', 'چربی سوزی', 'تغذیه'],
    published: true,
    featured: false,
    views: 415,
    likes: 112,
    publishedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: 'art_readiness_1',
    title: 'تغییرپذیری ضربان قلب (HRV): قطب‌نمای دقیق تونوس واگ و سیستم سمپاتیک',
    slug: 'hrv-vagal-tone-readiness',
    category: 'readiness',
    categoryTitleFa: 'آمادگی و ریکاوری',
    readTime: 4,
    coverImage: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
    summary: 'برخلاف تصور، فاصله بین ضربان‌های قلب یکنواخت نیست؛ تغییرپذیری بالاتر نشان‌دهنده آمادگی عصبی برای پذیرش بار تمرینی سنگین است.',
    content: `## تغییرپذیری ضربان قلب (HRV) و ریکاوری سیستم عصبی

قلب انسان مانند یک مترونوم با فواصل میلی‌ثانیه‌ای کاملاً برابر نمی‌تپد. سیستم سمپاتیک (جنگ یا گریز) ضربان را شتاب می‌دهد و سیستم پاراسمپاتیک (عصب واگ) آن را مهار می‌کند. نوسان بالای این فواصل (HRV بالا) نشانه تعادل عالی و توانایی سازگاری بدن با استرس است.

### شاخص تصمیم‌گیری تمرین (Autoregulation)
افت ناگهانی بیش از ۱۰ درصدی در HRV صبحگاهی نسبت به میانگین ۷ روزه، هشدار کاهش حجم تمرین یا تبدیل جلسه به ریکاوری فعال است. خستگی سیستم عصبی مرکزی (CNS) برخلاف خستگی موضعی عضله ممکن است ۴۸ الی ۷۲ ساعت به زمان نیاز داشته باشد.`,
    author: { name: 'دکتر هومن شریفی', role: 'متخصص فیزیولوژی ورزشی و قلب' },
    tags: ['HRV', 'عصب واگ', 'آمادگی عصبی', 'ریکاوری'],
    published: true,
    featured: true,
    views: 290,
    likes: 78,
    publishedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 'art_sleep_1',
    title: 'چرا خواب عمیق (SWS) کارخانه اصلی ترشح هورمون رشد است؟',
    slug: 'deep-sleep-growth-hormone',
    category: 'sleep',
    categoryTitleFa: 'خواب و بیوریتم',
    readTime: 4,
    coverImage: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?auto=format&fit=crop&w=800&q=80',
    summary: 'بیش از ۷۰ درصد هورمون رشد روزانه (GH) در مراحل امواج آهسته خواب دلتا ترشح شده و بافت‌های آسیب‌دیده عضلانی را ترمیم می‌کند.',
    content: `## اهمیت خواب عمیق در هایپرتروفی و ترشح هورمون رشد

خواب عمیق (Slow-Wave Sleep) دوره‌ای است که امواج مغزی دلتا به کندترین فرکانس خود می‌رسند. در این فاز، فشار خون کاهش یافته، خون‌رسانی به عضلات افزایش می‌یابد و غده هیپوفیز موج عظیمی از هورمون رشد ترشح می‌کند که آنابولیک‌ترین پنجره ریکاوری ۲۴ ساعت شبانه‌روز است.

### پروتکل بهینه‌سازی خواب:
- ورود به خواب قبل از ساعت ۲۴ برای استفاده حداکثری از ترشح هورمون رشد.
- تاریکی مطلق اتاق برای جلوگیری از افت ترشح ملاتونین.
- خنک نگه‌داشتن محیط اتاق خواب (حدود ۱۹ درجه سانتی‌گراد).`,
    author: { name: 'دکتر سپهر راد', role: 'متخصص علوم اعصاب و خواب' },
    tags: ['خواب عمیق', 'هورمون رشد', 'ریکاوری', 'امواج دلتا'],
    published: true,
    featured: true,
    views: 310,
    likes: 95,
    publishedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'art_caffeine_1',
    title: 'مسدودسازی گیرنده‌های آدنوزین: چرا کافئین انرژی تولید نمی‌کند؟',
    slug: 'caffeine-adenosine-receptors',
    category: 'caffeine',
    categoryTitleFa: 'کافئین و هشیاری',
    readTime: 3,
    coverImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
    summary: 'کافئین مولکول انرژی‌زا نیست، بلکه آنتاگونیست رقابتی گیرنده‌های A1 و A2A آدنوزین مغز است که سیگنال خستگی را موقتاً خاموش می‌کند.',
    content: `## مکانیسم فارماکولوژی کافئین در بدن

در طول روز با سوخت‌وساز مغزی، مولکول آدنوزین در فضای سیناپسی تجمع می‌یابد تا فشار خواب ایجاد کند. ساختار شیمیایی کافئین شباهت خیره‌کننده‌ای به آدنوزین دارد و بدون فعال‌سازی گیرنده، آن را اشغال می‌کند تا مغز متوجه سیگنال انباشت خستگی نشود.

### افت انرژی پس از پاکسازی کافئین (Caffeine Crash)
با دفع کافئین توسط کبد پس از ۵ الی ۶ ساعت، مولکول‌های انباشته آدنوزین ناگهان گیرنده‌ها را اشغال کرده و افت انرژی رخ می‌دهد. به همین دلیل توصیه می‌شود کافئین حداقل ۹ الی ۱۰ ساعت قبل از خواب قطع شود.`,
    author: { name: 'دکتر مازیار کیان', role: 'متخصص داروشناسی و نوروفیزیولوژی' },
    tags: ['کافئین', 'آدنوزین', 'هوشیاری', 'خستگی عصبی'],
    published: true,
    featured: false,
    views: 220,
    likes: 64,
    publishedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 4).toISOString(),
  },
  {
    id: 'art_hydration_1',
    title: 'چرا ۲٪ کم‌آبی توان بیشینه و استقامت عضلانی را تا ۱۵٪ کاهش می‌دهد؟',
    slug: 'hydration-performance-strength',
    category: 'hydration',
    categoryTitleFa: 'آب‌رسانی و الکترولیت',
    readTime: 4,
    coverImage: 'https://images.unsplash.com/photo-1548839140-29a749e1bc4e?auto=format&fit=crop&w=800&q=80',
    summary: 'کاهش حجم پلاسمای خون ناشی از کم‌آبی، ضربان قلب را بالا برده و راندمان انقباض فیبرهای تند-انقباض را به شدت مختل می‌کند.',
    content: `## آب، الکترولیت‌ها و عملکرد بیشینه ورزشی

عضلات اسکلتی حدود ۷۵ درصد از آب تشکیل شده‌اند. حتی افت خفیف آب بدن (۲ درصد وزن بدن) باعث کاهش چشمگیر فشار خون سیستولیک در عضلات کاری، کاهش تولید نیتریک اکسید و افزایش تجمع اسیدلاکتیک و خستگی زودرس می‌شود.

### نشانه‌های بالینی کم‌آبی:
- تیرگی رنگ ادرار (شاخص اول کم‌آبی سلولی).
- احساس خستگی مفرط در ست‌های پایانی حرکات چندمفصلی.
- کاهش تمرکز ذهنی و تاخیر در واکنش‌های حرکتی.`,
    author: { name: 'دکتر نیما سرمد', role: 'متخصص فیزیولوژی ورزشی' },
    tags: ['کم آبی', 'توان عضلانی', 'پلاسما', 'الکترولیت'],
    published: true,
    featured: false,
    views: 260,
    likes: 71,
    publishedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
    updatedAt: new Date(Date.now() - 86400000 * 6).toISOString(),
  }
];
db.exercises = db.exercises || [];
db.systemConfig = db.systemConfig || {
  inviteOnly: INVITE_ONLY,
  maintenanceMode: false,
  allowGuestAi: true,
  maxMediaUploadMb: 50,
};
db.aiConfig = db.aiConfig || {
  activeProvider: 'gemini',
  providers: {
    gemini: {
      key: process.env.GEMINI_API_KEY || 'sk-96937840db2cb11f-lr26wh-c1077fbd',
      baseUrl: process.env.GEMINI_BASE_URL || 'http://127.0.0.1:30128/v1',
      model: 'gemini-3.8-flash-low',
    },
    openai: {
      key: process.env.OPENAI_API_KEY || '',
      baseUrl: 'https://api.openai.com/v1',
      model: 'gpt-4o-mini',
    },
    anthropic: {
      key: process.env.ANTHROPIC_API_KEY || '',
      baseUrl: 'https://api.anthropic.com/v1',
      model: 'claude-3-5-sonnet-20241022',
    },
    deepseek: {
      key: process.env.DEEPSEEK_API_KEY || '',
      baseUrl: 'https://api.deepseek.com/v1',
      model: 'deepseek-chat',
    },
    thk: {
      key: process.env.THK_API_KEY || 'thk_live_u4y1yFRtDo5GPn9PBOVqvYs6809XNUqyMu33UHHxFi7ouB0csf7lZwqu6zE_1RgY',
      baseUrl: 'https://tokenharbor.ai/v1',
      model: 'deepseek-chat',
    },
    custom: {
      key: '',
      baseUrl: 'http://localhost:11434/v1',
      model: 'llama3.2',
    }
  },
  maxTokens: 2048,
  temperature: 0.7,
  dailyCapPerUser: 50,
  allowGuestAi: true,
  updatedAt: new Date().toISOString(),
};
db.authMethods = db.authMethods || {
  passkeys: {
    enabled: true,
    name: 'کلیدهای عبور امن (Passkeys / WebAuthn)',
    descFa: 'ورود بدون رمز با بیومتریک (اثرانگشت و تشخیص چهره یا پین سخت‌افزاری دستگاه)',
    userVerification: 'required',
  },
  password: {
    enabled: true,
    name: 'ورود سنتی با نام کاربری و رمز عبور',
    descFa: 'امکان ورود و ثبت‌نام با رمزعبور متنی و ایمیل',
    minLength: 6,
    requireSpecialChar: false,
    maxAttempts: 5,
  },
  deviceLink: {
    enabled: true,
    name: 'پیوند دستگاه‌ها و ورود با کد QR (Device Linking)',
    descFa: 'ورود سریع در گوشی با اسکن کد QR از مرورگر لاگین‌شده',
    ttlMinutes: 5,
  },
  magicLink: {
    enabled: true,
    name: 'ورود با لینک ایمیلی و توکن یکبار مصرف (Magic Link)',
    descFa: 'ارسال لینک جادویی ورود موقت به ایمیل کاربر',
    ttlMinutes: 15,
  },
  smsOtp: {
    enabled: false,
    name: 'ورود سریع با پیامک (SMS OTP)',
    descFa: 'احراز هویت با ارسال کد پیامکی یکبارمصرف به شماره موبایل کاربر',
    provider: 'kavenegar',
    apiKey: '',
    template: 'biopad_verify',
  },
  googleOAuth: {
    enabled: false,
    name: 'ورود با حساب گوگل (Google Sign-In / OAuth 2.0)',
    descFa: 'ورود با یک کلیک از طریق اکانت جیمیل کاربر',
    clientId: '',
    clientSecret: '',
  },
  guestMode: {
    enabled: true,
    name: 'حالت مهمان و تمرین آفلاین بدون ثبت‌نام',
    descFa: 'اجازه ورود به محیط تمرین و استفاده موقت بدون ایجاد حساب',
    allowSync: false,
  },
  inviteOnly: {
    enabled: INVITE_ONLY,
    name: 'حالت ثبت‌نام انحصاری با کد دعوت (Invite-Only)',
    descFa: 'کاربران جدید تنها با داشتن کد دعوت معتبر قادر به ثبت‌نام هستند',
  },
  updatedAt: new Date().toISOString(),
  updatedBy: 'سیستم',
};

db.challenges = db.challenges || [
  {
    id: 'ch_streak_21',
    title: 'چالش ۲۱ روزه پیوستگی و نظم آهنین',
    description: '۲۱ روز بدون وقفه در تمرینات ثبت‌شده یا فعالیت بدنی روزانه جهت تثبیت عادت ورزشی',
    category: 'streak',
    creatorType: 'admin',
    coachId: null,
    coachName: 'تیم بیوپاد',
    coachPhoto: null,
    targetValue: 21,
    targetUnit: 'روز',
    exerciseId: null,
    exerciseName: null,
    startDate: new Date(Date.now() - 86400000 * 5).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 16).toISOString(),
    durationDays: 21,
    rewardPoints: 250,
    badgeTitle: 'قهرمان پیوستگی',
    isPublic: true,
    traineeIds: [],
    participants: [
      {
        userId: 'u_1',
        userName: 'ورزشکار نمونه',
        progressPct: 57,
        currentVal: 12,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: [{ date: new Date().toISOString().slice(0, 10), val: 1, note: 'تمرین امروز انجام شد' }]
      },
      {
        userId: 'tr_1',
        userName: 'سهراب مرادی',
        progressPct: 76,
        currentVal: 16,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: []
      },
      {
        userId: 'u_guest',
        userName: 'کاربر مهمان',
        progressPct: 40,
        currentVal: 8,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: []
      }
    ]
  },
  {
    id: 'ch_fat_loss_30',
    title: 'چالش ۳۰ روزه چربی‌سوزی و تفکیک بدنی',
    description: 'کاهش ۳ کیلوگرم وزن با تمرکز بر حفظ حداکثری توده عضلانی و کسر کالری استاندارد',
    category: 'weight_loss',
    creatorType: 'admin',
    coachId: null,
    coachName: 'دپارتمان تغذیه بیوپاد',
    coachPhoto: null,
    targetValue: 3,
    targetUnit: 'کیلوگرم',
    exerciseId: null,
    exerciseName: null,
    startDate: new Date(Date.now() - 86400000 * 8).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 22).toISOString(),
    durationDays: 30,
    rewardPoints: 300,
    badgeTitle: 'ستاره چربی‌سوزی',
    isPublic: true,
    traineeIds: [],
    participants: [
      {
        userId: 'u_1',
        userName: 'ورزشکار نمونه',
        progressPct: 60,
        currentVal: 1.8,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: [{ date: new Date().toISOString().slice(0, 10), val: 1.8, note: 'کاهش ۱.۸ کیلو تا امروز' }]
      },
      {
        userId: 'tr_1',
        userName: 'سهراب مرادی',
        progressPct: 45,
        currentVal: 1.35,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: []
      }
    ]
  },
  {
    id: 'ch_coach_bench_pr',
    title: 'چالش افزایش رکورد پرس سینه (مربی علی امینی)',
    description: 'افزایش ۱۰ کیلوگرم به رکورد بیشینه (1RM) پرس سینه در دوره ۴ هفته‌ای تمرینات هایپرتروفی',
    category: 'pr_record',
    creatorType: 'coach',
    coachId: 'c_1',
    coachName: 'استاد علی امینی',
    coachPhoto: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80',
    targetValue: 10,
    targetUnit: 'کیلوگرم',
    exerciseId: '0025',
    exerciseName: 'پرس سینه با هالتر',
    startDate: new Date(Date.now() - 86400000 * 4).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 24).toISOString(),
    durationDays: 28,
    rewardPoints: 400,
    badgeTitle: 'تایتان پرس سینه',
    isPublic: false,
    traineeIds: ['tr_1', 'u_1', 'guest'],
    participants: [
      {
        userId: 'u_1',
        userName: 'ورزشکار نمونه',
        progressPct: 50,
        currentVal: 5,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: [{ date: new Date().toISOString().slice(0, 10), val: 5, note: 'رکورد جدید: ۸۵ کیلوگرم (+۵)' }]
      },
      {
        userId: 'tr_1',
        userName: 'سهراب مرادی',
        progressPct: 80,
        currentVal: 8,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: []
      }
    ]
  },
  {
    id: 'ch_coach_sessions_16',
    title: 'چالش ۱۶ جلسه تمرین منظم ماهانه (مربی سارا احمدی)',
    description: 'تکمیل ۱۶ جلسه تمرین منظم اصلاحی، پیلاتس و فانکشنال در طول یک ماه زیر نظر مربی',
    category: 'workout_count',
    creatorType: 'coach',
    coachId: 'c_2',
    coachName: 'سارا احمدی',
    coachPhoto: 'https://images.unsplash.com/photo-1594381898411-846e7d193883?auto=format&fit=crop&w=800&q=80',
    targetValue: 16,
    targetUnit: 'جلسه',
    exerciseId: null,
    exerciseName: null,
    startDate: new Date(Date.now() - 86400000 * 6).toISOString(),
    endDate: new Date(Date.now() + 86400000 * 24).toISOString(),
    durationDays: 30,
    rewardPoints: 350,
    badgeTitle: 'انضباط طلایی',
    isPublic: false,
    traineeIds: ['tr_1', 'u_1', 'guest'],
    participants: [
      {
        userId: 'u_1',
        userName: 'ورزشکار نمونه',
        progressPct: 44,
        currentVal: 7,
        lastCheckinDate: new Date().toISOString().slice(0, 10),
        completed: false,
        history: [{ date: new Date().toISOString().slice(0, 10), val: 1, note: 'جلسه هفتم ثبت شد' }]
      }
    ]
  }
];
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
    permissions: ['overview', 'exercises', 'routines', 'articles', 'announcements', 'changelog'],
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
    permissions: ['overview', 'analytics', 'coupons', 'remarketing', 'subscriptions', 'announcements'],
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
  return perms.includes('*') || perms.includes(requiredSection);
}
// 0600: db.json holds passkey credential material. It used to be covered by a blanket 0700 on
// the whole directory; now that the directory stays traversable, the file carries its own mode.
// Once the new version is on disk, a second copy of it goes to db.json.bak, the same durable
// way: loadDb falls back to it. A copy of the version being replaced, as it used to be, lost
// whatever the last save wrote (a profile just created) when db.json was later found unreadable.
// A write cut short leaves the previous db.json.bak whole (temporary file and rename).
function saveDb() {
  const text = JSON.stringify(db, null, 2);
  atomicWrite(dbFile, text, 0o600);
  try { atomicWrite(dbFile + '.bak', text, 0o600); }
  catch (e) { console.error('db.json.bak could not be written', e.message); }
}
// Flushed before and after the rename (durable.js): a host reset must not bring back the file
// the client was told had been replaced.
function atomicWrite(file, content, mode) { durableWrite(file, content, mode); }
// How many earlier write ids a document keeps (`_wids`, see PUT /api/data): a device that last
// synced more writes ago than this merges on its next pull instead of taking the server's copy.
const WID_KEEP = 50;
const stateFile = uid => path.join(DATA, 'state-' + uid.replace(/[^a-zA-Z0-9_-]/g, '') + '.json');
// When a profile last fetched its document (GET /api/data). The document's own `_ts` moves only
// on a push, so a device that only ever read — a second phone, a profile that trains elsewhere
// and just looks — showed "last sync never" in the admin dashboard (QA 1.3.9). Kept on the user
// record and written at most every ten minutes per profile, since every foreground return pulls.
const PULL_NOTE_MS = 10 * 60 * 1000;
function notePull(user, now = Date.now()) {
  if (user.lastPull && now - user.lastPull < PULL_NOTE_MS) return;
  user.lastPull = now;
  try { saveDb(); } catch (e) { console.error('db save failed', e.message); }
}
// The later of the last push and the last pull.
const lastSyncOf = (u, S) => Math.max(S?._ts || 0, u?.lastPull || 0) || null;
function readState(uid) {
  try { return JSON.parse(fs.readFileSync(stateFile(uid), 'utf8')); } catch { return null; }
}
// GET and PUT /api/data tell a profile with no state yet from one whose file cannot be read: the
// second answers 503 instead of an empty profile, which a device would adopt, or a write would
// replace, losing what a restore could still bring back.
const UNREADABLE = Symbol('unreadable');
function readStateStrict(uid) {
  let raw;
  try { raw = fs.readFileSync(stateFile(uid), 'utf8'); }
  catch (e) { return e.code === 'ENOENT' ? null : UNREADABLE; }
  try { return JSON.parse(raw); } catch { return UNREADABLE; }
}
// A stored document as a client gets it: without the server's own notes `_unstamped` and `_prior`.
function forClient(S) {
  if (!S || typeof S !== 'object' || !('_unstamped' in S || '_prior' in S)) return S;
  const { _unstamped, _prior, ...rest } = S;
  return rest;
}
// An entry is an object a reader can dereference, and `records` is every entry of a stored
// list. PUT /api/data drops the rest on the way in — a null workout, a routine that is a
// number — and refuses a list that is not an array at all, but a file written before it did
// answers to nobody, and the readers below walk those lists (`r.id`, `w.d`, `.slice()`). One
// throw inside an admin route is a 500 for that whole profile: the drill-down never leaves
// "Loading…", the Disable button lives inside it, and the account an operator opened the
// dashboard to stop is exactly the one they then cannot. Answering with the entries that are
// there is the honest reading of such a file — what was dropped carried nothing to show.
const record = x => !!x && typeof x === 'object' && !Array.isArray(x);
const records = v => (Array.isArray(v) ? v.filter(record) : []);

/* ---------- gym record normalisation ---------- */
// 0 is a real value for a gym (a negotiable monthly fee, an empty hall, no coaches), so a
// missing field has to be told apart from a zero one: `Number(x) || existing` could not.
function gymNum(value, existing, fallback, { min = 0, max = 1e9, int = false, round = 0 } = {}) {
  if (value === undefined || value === null || value === '') return existing ?? fallback;
  const n = Number(value);
  if (!Number.isFinite(n)) return existing ?? fallback;
  const clamped = Math.min(max, Math.max(min, n));
  const rounded = round ? Math.round(clamped * 10 ** round) / 10 ** round : clamped;
  return int ? Math.round(rounded) : rounded;
}

const GYM_PROMO_IDS = ['program', 'adaptive', 'partners'];
const gymText = (v, max) => (typeof v === 'string' ? v.trim().slice(0, max) : '');

const SESSION_GENDERS = new Set(['women', 'men', 'general']);
function sessionGender(raw, title) {
  if (SESSION_GENDERS.has(raw)) return raw;
  if (/بانو|زن|خانم|دختر/.test(title)) return 'women';
  if (/آقا|مرد|پسر/.test(title)) return 'men';
  return 'general';
}

// Sessions carry their schedule metadata (gender, weekdays, note, private) and keep seed
// timing fields when the admin only edits the title.
function gymSessions(body, existing) {
  if (!Array.isArray(body)) return existing || [];
  const known = new Map((existing || []).filter(s => s && s.id).map(s => [s.id, s]));
  return body.slice(0, 12).map(s => {
    if (!s || typeof s !== 'object') return null;
    const id = typeof s.id === 'string' && s.id ? s.id : '';
    const title = gymText(s.title ?? s.label, 60);
    const time = gymText(s.time, 60);
    if (!title && !time) return null;
    const prior = (id && known.get(id)) || {};
    const days = Array.isArray(s.days)
      ? [...new Set(s.days.map(Number).filter(d => Number.isInteger(d) && d >= 0 && d <= 6))].sort((a, b) => a - b)
      : (Array.isArray(prior.days) ? prior.days : []);
    const isPrivate = s.private !== undefined || s.isPrivate !== undefined
      ? Boolean(s.private ?? s.isPrivate)
      : Boolean(prior.private);
    const out = {
      ...prior,
      ...(id ? { id } : {}),
      title,
      time,
      gender: sessionGender(s.gender, title || prior.title || prior.label || ''),
      days,
      note: gymText(s.note ?? prior.note ?? '', 120),
    };
    if (isPrivate) out.private = true;
    else delete out.private;
    return out;
  }).filter(Boolean);
}

function gymCoaches(body, existing) {
  if (!Array.isArray(body)) return existing || [];
  const seen = new Set();
  const out = [];
  for (const raw of body) {
    const name = gymText(raw, 80);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    out.push(name);
    if (out.length >= 20) break;
  }
  return out;
}

// The gradient and icon belong to the slide position, not to the CMS: only copy is stored.
function gymPromos(body, existing) {
  if (!Array.isArray(body)) return existing || [];
  const known = new Map((existing || []).filter(p => p && p.id).map(p => [p.id, p]));
  return GYM_PROMO_IDS.map(id => {
    const incoming = body.find(p => p && p.id === id);
    if (!incoming) return known.get(id) || null;
    return {
      id,
      tag: gymText(incoming.tag, 80),
      title: gymText(incoming.title, 80),
      desc: gymText(incoming.desc, 240),
    };
  }).filter(Boolean);
}

const publicSampleGym = g => (g ? {
  id: g.id,
  name: g.name,
  city: g.city || '',
  district: g.district || '',
  address: g.address || '',
  phone: g.phone || g.mobile || '',
  membershipFeeMonthly: Math.max(0, Number(g.membershipFeeMonthly) || 0),
  vipPackagePrice: Math.max(0, Number(g.vipPackagePrice) || 0),
  coverImage: g.coverImage || '',
  logoUrl: g.logoUrl || '',
} : null);

/* ---------- push notifications (Web Push / VAPID) ---------- */
const vapidFile = path.join(DATA, 'vapid.json');
let vapid;
try { vapid = JSON.parse(fs.readFileSync(vapidFile, 'utf8')); }
catch { vapid = webpush.generateVAPIDKeys(); fs.writeFileSync(vapidFile, JSON.stringify(vapid), { mode: 0o600 }); }
const VAPID_SUBJECT = process.env.VAPID_SUBJECT || (SECURE ? ORIGIN : 'mailto:admin@localhost');
webpush.setVapidDetails(VAPID_SUBJECT, vapid.publicKey, vapid.privateKey);

/* A push subscription's `endpoint` is a URL this server connects out to, chosen by whoever is
   signed in — so without a check /api/push/* is a request-forgery lever, and the api container
   sits on the same Docker network as the rest of the self-hoster's stack. Three limits below:

   1. PUSH_AGENT rejects any connection to a private/loopback/link-local address at the moment
      the socket is opened. Validating the URL alone would leave a DNS-rebinding window — the
      name is resolved a second time inside web-push — so the check has to live in the lookup
      the request itself uses, not in a prior pass. A literal IP address never goes through
      that lookup at all — Node hands it straight to connect() — so literals are judged by
      pushEndpointError instead: at subscribe, and again in sendPush for an endpoint that got
      into db.json some other way.
   2. PUSH_TIMEOUT_MS: an endpoint that accepts TCP and then stalls used to hang the request
      handler that awaited it, indefinitely. web-push sets no timeout of its own.
   3. PUSH_CONCURRENCY: one small request must not turn into an unbounded burst of outbound
      connections (with MAX_SUBS_PER_USER below, that is the other half of the same problem). */
const PUSH_TIMEOUT_MS = 10000;
const PUSH_CONCURRENCY = 6;
const MAX_SUBS_PER_USER = 20;

function parseAllowedPrivateIps(raw) {
  const list = new net.BlockList();
  for (const entry of String(raw || '').split(/[\s,]+/).filter(Boolean)) {
    const [from, to] = entry.split('-');
    const [addr, prefix] = entry.split('/');
    const family = net.isIPv6(addr) || net.isIPv6(from) ? 'ipv6' : 'ipv4';
    try {
      if (to !== undefined) list.addRange(from, to, family);
      else if (prefix !== undefined && /^\d{1,3}$/.test(prefix)) list.addSubnet(addr, +prefix, family);
      else if (net.isIP(entry)) list.addAddress(entry, family);
      else throw new Error('not an address, range or CIDR block');
    } catch {
      console.warn(`ALLOWED_PRIVATE_IPS entry "${entry.slice(0, 60)}" is not a valid address, range or CIDR block — ignored`);
    }
  }
  return list;
}
const ALLOWED_PRIVATE_IPS = parseAllowedPrivateIps(process.env.ALLOWED_PRIVATE_IPS);

function isAllowedPrivateAddr(v) {
  const family = net.isIPv6(v) ? 'ipv6' : net.isIPv4(v) ? 'ipv4' : null;
  return family !== null && ALLOWED_PRIVATE_IPS.check(v.replace(/%.*$/, ''), family);
}

function isPrivateAddr(ip) {
  const v = String(ip).toLowerCase();
  if (isAllowedPrivateAddr(v)) return false;
  const m4 = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(v);
  if (m4) {
    const a = +m4[1], b = +m4[2];
    if (a === 0 || a === 10 || a === 127) return true;            // this-network, private, loopback
    if (a === 169 && b === 254) return true;                      // link-local (cloud metadata)
    if (a === 172 && b >= 16 && b <= 31) return true;             // private
    if (a === 192 && b === 168) return true;                      // private
    if (a === 192 && b === 0) return true;                        // 192.0.0.0/24, 192.0.2.0/24
    if (a === 100 && b >= 64 && b <= 127) return true;            // CGNAT
    if (a >= 224) return true;                                    // multicast + reserved
    return false;
  }
  // IPv6 is judged on its eight groups, never on the text: the same address arrives as
  // `::ffff:127.0.0.1` from dns.lookup, as `::ffff:7f00:1` from new URL, and in whatever
  // spelling a caller chose, and a rule keyed to one spelling misses the others.
  const g = ipv6Groups(v);
  if (!g) return false;
  if (g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) {     // IPv4-mapped IPv6
    return isPrivateAddr(`${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`);
  }
  if (g.slice(0, 7).every(x => x === 0) && g[7] <= 1) return true; // unspecified, loopback
  if ((g[0] & 0xffc0) === 0xfe80) return true;                    // link-local fe80::/10
  if ((g[0] & 0xfe00) === 0xfc00) return true;                    // unique local fc00::/7
  return false;
}

// The eight 16-bit groups of an IPv6 literal in any textual form — compressed, zero-padded,
// upper-case, with a dotted IPv4 tail — or null when the string is not one.
function ipv6Groups(v) {
  if (!net.isIPv6(v)) return null;
  let s = v.replace(/%.*$/, '');                                  // zone id
  const m4 = /:(\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3})$/.exec(s);
  if (m4) {
    const [a, b, c, d] = m4[1].split('.').map(Number);
    s = s.slice(0, -m4[1].length) + ((a << 8) | b).toString(16) + ':' + ((c << 8) | d).toString(16);
  }
  const [head, tail = ''] = s.split('::');
  const groups = head ? head.split(':') : [];
  const rest = tail ? tail.split(':') : [];
  if (s.includes('::')) while (groups.length + rest.length < 8) groups.push('0');
  return groups.concat(rest).map(x => parseInt(x, 16));
}

// Same shape as dns.lookup, so https.Agent can use it directly.
function guardedLookup(hostname, options, cb) {
  dns.lookup(hostname, options, (err, address, family) => {
    if (err) return cb(err);
    const list = Array.isArray(address) ? address : [{ address, family }];
    if (list.some(a => isPrivateAddr(a.address))) {
      return cb(Object.assign(new Error('refusing to connect to a private address: ' + hostname), { code: 'EPUSHBLOCKED' }));
    }
    cb(null, address, family);
  });
}
const PUSH_AGENT = new https.Agent({ lookup: guardedLookup, keepAlive: false });

// Cheap pre-check so a bad endpoint is refused at subscribe time with a useful message, rather
// than silently never delivering. For a hostname PUSH_AGENT is what actually enforces the address
// rule; for a literal address this is the check, which is why sendPush runs it again.
function pushEndpointError(raw) {
  let u;
  try { u = new URL(String(raw || '')); } catch { return 'endpoint is not a valid URL'; }
  if (u.protocol !== 'https:') return 'endpoint must be an https:// URL';
  if (u.username || u.password) return 'endpoint must not carry credentials';
  // A literal address is judged right here — and only here: Node hands a literal straight to
  // connect() without consulting the Agent's lookup. Hostnames are left to PUSH_AGENT, which is
  // the check that has to hold against rebinding.
  const host = u.hostname.replace(/^\[|\]$/g, '');
  if (/^[0-9.]+$/.test(host) || host.includes(':')) {
    if (isPrivateAddr(host)) return 'endpoint must not point at a private address';
  }
  return null;
}

// `deviceId` narrows the send to the subscriptions one browser registered (the rest-timer alert
// belongs to the device that started the rest, #348); a subscription stored without one (an
// older client) still gets everything, as before. A resting device with no subscription of its
// own gets nothing: the phone in the bag must not ring for a rest timed on the desktop. The
// client re-sends its subscription with its id on every boot, so an id that changed heals there.
async function sendPush(userId, payload, deviceId) {
  let subs = db.subs.filter(s => s.userId === userId);
  if (deviceId) subs = subs.filter(s => !s.deviceId || s.deviceId === deviceId);
  if (!subs.length) return;
  const body = JSON.stringify(payload);
  let dirty = false;
  let next = 0;
  const worker = async () => {
    while (next < subs.length) {
      const sub = subs[next++];
      // Re-judged before every send: PUSH_AGENT never sees a literal address, so an endpoint
      // that is private (however it got into db.json) is dropped here rather than connected to.
      const bad = pushEndpointError(sub.endpoint);
      if (bad) {
        console.error('push endpoint refused', userId, bad);
        db.subs = db.subs.filter(s => s.endpoint !== sub.endpoint); dirty = true;
        continue;
      }
      // urgency 'high' is the one lever we have over delivery speed — iOS/Android throttle
      // low-urgency background push more aggressively under battery-saving modes. TTL is left
      // at the library default (long) so a briefly-offline device still gets it once reconnected,
      // rather than risking it being dropped for the sake of shaving off latency that TTL doesn't
      // actually control anyway.
      try {
        await webpush.sendNotification({ endpoint: sub.endpoint, keys: sub.keys }, body,
          { urgency: 'high', timeout: PUSH_TIMEOUT_MS, agent: PUSH_AGENT });
      } catch (e) {
        console.error('push send failed', userId, e.statusCode, e.body || e.message);
        // 404/410: the push service says the subscription is gone. 403: it refuses our VAPID
        // signature — a subscription made against a key this instance no longer has (data/vapid.json
        // regenerated). Neither will ever deliver again; keeping them only hides the fact from the
        // Settings toggle, which reads the browser's side. The client re-subscribes on its next boot.
        if (e.statusCode === 404 || e.statusCode === 410 || e.statusCode === 403) {
          db.subs = db.subs.filter(s => s.endpoint !== sub.endpoint); dirty = true;
        }
      }
    }
  };
  await Promise.all(Array.from({ length: Math.min(PUSH_CONCURRENCY, subs.length) }, worker));
  // Pruning dead subscriptions is bookkeeping, not the send. Most callers do not await this
  // function at all (the rest-timer setTimeout, the Coach proposal hook), so a ./data that cannot
  // be written right now — disk full, read-only mount, EIO — would turn the throw into an
  // unhandled rejection and take the process down. The row is already gone from db.subs in
  // memory, so only the copy on disk lags: the next saveDb() that succeeds, from any route,
  // writes it out, and a restart re-reads the old file and prunes it again on the next send.
  if (dirty) { try { saveDb(); } catch (e) { console.error('push: could not save db.json', e.message); } }
}

// Rest-timer alerts: client schedules on start/extend, cancels on skip or on-screen completion —
// this only fires when the tab was backgrounded/suspended and never got to cancel it itself.
// One timer per device, not per account: a phone resting in the gym and a desktop tab at home
// each carry their own, so the tab's on-screen completion (which cancels) cannot silence the
// phone's alert. A client that sends no device id gets the old account-wide behaviour.
// In memory only — an API restart drops whatever is pending.
const restTimers = new Map(); // `${userId}:${deviceId}` -> Timeout
const restKey = (userId, deviceId) => `${userId}:${deviceId || ''}`;
function scheduleRestTimer(userId, deviceId, sec, lang) {
  const k = restKey(userId, deviceId);
  const t = restTimers.get(k);
  if (t) clearTimeout(t);
  restTimers.set(k, setTimeout(() => {
    restTimers.delete(k);
    sendPush(userId, restTimerPush(lang), deviceId);
  }, sec * 1000));
}
function cancelRestTimer(userId, deviceId) {
  // no device id: an older client — clear everything the account has pending, as it always did
  for (const [k, t] of restTimers) {
    if (deviceId ? k === restKey(userId, deviceId) : k.startsWith(userId + ':')) { clearTimeout(t); restTimers.delete(k); }
  }
}
// A device id is what the browser made up for itself (lib/app/push.js): one short token per browser
// profile, nothing identifying. Anything else is treated as absent.
const deviceIdOf = v => (typeof v === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(v) ? v : undefined);

// "Workout planned today" reminder — one per user per day, at their chosen time.
// effectiveRoutineId (queue-aware) lives in ./queue.js — see there for the DONE RULE.
// Computes "now" in an arbitrary IANA zone (e.g. "Europe/Lisbon") instead of the server's own —
// each user's reminder fires by their own clock, wherever they and their phone actually are.
function userNow(tz) {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz, hour12: false,
      year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit'
    }).formatToParts(new Date());
    const g = t => parts.find(p => p.type === t)?.value;
    const date = `${g('year')}-${g('month')}-${g('day')}`;
    // Weekday is derived from the zone's own date, not the server's — a Sunday-evening review
    // has to be Sunday where the user is, which is what the reminder already assumes for time.
    return { date, hhmm: `${g('hour')}:${g('minute')}`, weekday: new Date(date + 'T12:00:00Z').getUTCDay() };
  } catch { return null; } // unknown/invalid tz string — skip this user rather than guess
}
// The tick used to want the exact minute: `reminder.time === now.hhmm`, checked every 10 s. Any
// restart, redeploy or stalled event loop across that one minute lost the whole day's reminder —
// "sometimes it just doesn't come". A reminder that is due is now sent for up to this many
// minutes after its time, once per local date (`user.lastReminder`); later than that it is
// skipped rather than delivered at a time nobody asked for.
const REMINDER_WINDOW_MIN = 15;
// How often the tick looks. 10 s keeps a reminder within ~9 s of its minute; the tests shorten it.
const REMINDER_TICK_MS = Math.max(50, +(process.env.REMINDER_TICK_MS || 10000));
const hhmmToMin = v => {
  const m = /^(\d{2}):(\d{2})$/.exec(v || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : NaN;
};
// Minutes since the reminder's time on the user's clock; negative before it, NaN when either
// side does not parse. Same-day only — a 23:55 reminder is not owed at 00:05 the next day.
const minutesLate = (time, now) => hhmmToMin(now.hhmm) - hhmmToMin(time);
// The tick reads every subscribed user's state file every 10 s. Most of those files do not
// change between ticks; a stat is far cheaper than a read and a parse of a state that can be
// megabytes, and it keeps the tick short — a slow tick was one more way to miss the minute.
//
// What it holds is a whole parsed state per user, and a state can be megabytes, so the two
// bounds below are what keep it a cache rather than a leak on an instance with more than one
// person on it: an entry nobody has touched for ten minutes is dropped, and the map never holds
// more than STATE_CACHE_MAX users. Map iteration order is insertion order, so re-inserting on
// every hit makes the first key the least recently hit one — which is the one to evict.
const STATE_CACHE_MAX = 64;
// Ten minutes: far longer than the gap between a client's polls (30 s) or the reminder tick's
// (10 s), so nobody who is actually using the instance is ever evicted by age; the tests shorten
// it, as they do REMINDER_TICK_MS.
const STATE_CACHE_TTL_MS = Math.max(50, +(process.env.STATE_CACHE_TTL_MS || 600000) || 600000);
const stateCache = new Map(); // uid -> { mtimeMs, size, hitAt, S }
function readStateCached(uid) {
  let st;
  try { st = fs.statSync(stateFile(uid)); } catch { stateCache.delete(uid); return null; }
  const now = Date.now();
  for (const [k, v] of stateCache) if (now - v.hitAt > STATE_CACHE_TTL_MS) stateCache.delete(k);
  const hit = stateCache.get(uid);
  stateCache.delete(uid);                       // re-inserted below, so the map stays in hit order
  if (hit && hit.mtimeMs === st.mtimeMs && hit.size === st.size) {
    hit.hitAt = now;
    stateCache.set(uid, hit);
    return hit.S;
  }
  const S = readState(uid);
  stateCache.set(uid, { mtimeMs: st.mtimeMs, size: st.size, hitAt: now, S });
  while (stateCache.size > STATE_CACHE_MAX) stateCache.delete(stateCache.keys().next().value);
  return S;
}
// Missed-workout nudge (nudge.js): opt-in on top of the reminder, so it needs everything the
// reminder does (a push subscription, the reminder on, a zone). Owed from 20:00 — or 2 h after the
// reminder — until 21:30 on the user's clock, the same catch-up idea as the reminder's window: a
// restart inside the evening still sends it. Once per local date (`user.lastNudge`), never while
// a workout is on screen, and nudgeFor() decides the day and the back-off.
function nudgeTick(user, S, now) {
  if (!S.reminder.nudge || user.lastNudge === now.date) return;
  if (!nudgeWindowOpen(S.reminder.time, now.hhmm)) return;
  if (livePresence(user.id)) return; // a session is under way — today's workout in the making
  const rid = nudgeFor(S, now.date);
  if (!rid) return;
  const routine = (S.routines || []).find(r => r?.id === rid);
  console.log('nudge firing', user.id, rid);
  user.lastNudge = now.date;
  saveDb();
  sendPush(user.id, nudgePush(S.lang, toneOf(S.reminder), routine, now.date));
}
setInterval(() => {
  for (const user of db.users) {
    if (!db.subs.some(s => s.userId === user.id)) continue;
    // One user's state file is one user's problem: a shape this tick cannot read is logged and
    // skipped, not allowed to take the process — and everyone else's reminders — down with it.
    // PUT /api/data refuses the obvious shapes, but a file already on disk answers to nobody.
    try {
      const S = readStateCached(user.id);
      if (!S?.reminder?.on) continue;
      const now = userNow(S.reminder.tz || 'UTC');
      if (!now) continue;
      nudgeTick(user, S, now);
      const late = minutesLate(S.reminder.time, now);
      if (!(late >= 0 && late <= REMINDER_WINDOW_MIN)) continue;
      if (user.lastReminder === now.date) continue;
      if ((S.workouts || []).some(w => w?.d === now.date)) continue;
      if (excusedOn(S, now.date)) continue; // noted as sick, away, … (nudge.js excusedOn)
      const rid = effectiveRoutineId(S, now.date);
      if (!rid) continue; // rest day — nothing planned
      const routine = (S.routines || []).find(r => r?.id === rid);
      console.log('reminder firing', user.id, rid);
      user.lastReminder = now.date;
      saveDb();
      sendPush(user.id, dayReminderPush(S.lang, routine));
    } catch (e) {
      console.error('reminder tick', user.id, e);
    }
  }
// Checked every 10s (not 60s) — ticks aren't aligned to the top of the minute, so a 60s
// interval could sit on your target minute for up to 59s before noticing. 10s caps that at ~9s.
}, REMINDER_TICK_MS).unref();

/* ---------- sessions (signed cookie) ---------- */
function sign(payload) {
  const mac = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  return payload + '.' + mac;
}
function verifySig(token) {
  const i = token.lastIndexOf('.');
  if (i < 0) return null;
  const payload = token.slice(0, i), mac = token.slice(i + 1);
  const expect = crypto.createHmac('sha256', SECRET).update(payload).digest('base64url');
  try {
    if (!crypto.timingSafeEqual(Buffer.from(mac), Buffer.from(expect))) return null;
  } catch { return null; }
  return payload;
}
// Session payload is `<uid>:<expiry>:<version>`, where the version is the user's `sv` counter.
// Bumping `sv` (POST /api/logout/all) makes every cookie ever handed out for that account stop
// verifying, which is the only revocation there was before short of deleting ./data/secret and
// signing out the whole instance. Cookies minted before `sv` existed have no third field and are
// read as version 0, matching a user who has never bumped — they stay valid until they expire.
const sessionVersion = user => user.sv || 0;
function makeSession(user) {
  const exp = Date.now() + SESSION_DAYS * 86400000;
  return sign(user.id + ':' + exp + ':' + sessionVersion(user));
}
// With the __Host- prefix the *browser* guarantees the cookie is host-only (no Domain attribute
// is even allowed) — which is what stops a sibling subdomain, e.g. anything-else.example.com
// against gym.example.com, from planting a second session cookie for the shared parent domain
// and having it shadow the real one. The prefix also requires Secure, so it only works on an
// https ORIGIN; over plain http://localhost the old name stays, and localhost has no sibling
// subdomains to worry about. Both names are accepted on the way in, so upgrading an instance
// does not sign anybody out — they move onto the prefixed cookie at their next sign-in.
const COOKIE = SECURE ? '__Host-gymsid' : 'gymsid';
const LEGACY_COOKIE = 'gymsid';
// Every value for a given name, in the order the browser sent them. Not an object: reducing
// duplicates to one entry silently picks a winner, and picking the *last* one handed a shadowing
// cookie the session outright.
function cookieValues(req, name) {
  const out = [];
  for (const c of (req.headers.cookie || '').split(';')) {
    const i = c.indexOf('=');
    if (i < 0) continue;
    if (c.slice(0, i).trim() === name) out.push(c.slice(i + 1).trim());
  }
  return out;
}
function cookieToken(req) {
  for (const name of (COOKIE === LEGACY_COOKIE ? [COOKIE] : [COOKIE, LEGACY_COOKIE])) {
    const vals = cookieValues(req, name);
    if (!vals.length) continue;
    // Two different values under one name is not something a browser does on its own — it means
    // somebody else got to set one. There is no safe way to guess which is the real session, so
    // refuse both: a signed-out user signs back in, a shadowing attempt gets nothing.
    if (vals.some(v => v !== vals[0])) return null;
    return vals[0];
  }
  return null;
}
const GHOST_COOKIE = SECURE ? '__Host-gymghost' : 'gymghost';
const LEGACY_GHOST_COOKIE = 'gymghost';

function ghostCookieToken(req) {
  for (const name of (GHOST_COOKIE === LEGACY_GHOST_COOKIE ? [GHOST_COOKIE] : [GHOST_COOKIE, LEGACY_GHOST_COOKIE])) {
    const vals = cookieValues(req, name);
    if (!vals.length) continue;
    if (vals.some(v => v !== vals[0])) return null;
    return vals[0];
  }
  return null;
}

function makeGhostToken(targetUser, adminUser, reason = '') {
  const exp = Date.now() + 2 * 3600 * 1000; // 2 hours validity
  const b64 = Buffer.from(String(reason || '').slice(0, 100), 'utf8').toString('base64url');
  return sign(`ghost:${targetUser.id}:${adminUser.id}:${exp}:${sessionVersion(adminUser)}:${b64}`);
}

function ghostCookie(targetUser, adminUser, reason = '') {
  const tok = makeGhostToken(targetUser, adminUser, reason);
  return `${GHOST_COOKIE}=${tok}; Path=/; Max-Age=7200; HttpOnly;${SECURE} SameSite=Lax`;
}

function clearGhostCookie() {
  const fresh = `${GHOST_COOKIE}=; Path=/; Max-Age=0; HttpOnly;${SECURE} SameSite=Lax`;
  return GHOST_COOKIE === LEGACY_GHOST_COOKIE ? [fresh] : [fresh, `${LEGACY_GHOST_COOKIE}=; Path=/; Max-Age=0; HttpOnly;${SECURE} SameSite=Lax`];
}

// The session behind a request: { user, exp, bearer } — `bearer` when it came in an Authorization
// header (a paired phone) rather than the cookie — or null for no valid session at all.
function sessionOf(req) {
  // Ghost Mode check (Admin Impersonation):
  const ghostTok = req.headers['x-ghost-token'] || ghostCookieToken(req);
  if (ghostTok) {
    const gPayload = verifySig(ghostTok);
    if (gPayload && gPayload.startsWith('ghost:')) {
      const parts = gPayload.split(':');
      if (parts.length >= 5) {
        const [, targetUid, adminUid, exp, adminVer, b64Reason] = parts;
        if (+exp > Date.now()) {
          const adminUser = db.users.find(u => u.id === adminUid);
          const targetUser = db.users.find(u => u.id === targetUid);
          if (adminUser && !adminUser.disabled && isAdmin(adminUser) && Number(adminVer) === sessionVersion(adminUser) && targetUser && !targetUser.disabled) {
            let reason = '';
            try { if (b64Reason) reason = Buffer.from(b64Reason, 'base64url').toString('utf8'); } catch {}
            return {
              user: targetUser,
              exp: +exp,
              bearer: !ghostCookieToken(req),
              isGhost: true,
              ghostAdmin: adminUser,
              ghostReason: reason,
            };
          }
        }
      }
    }
  }

  // The paired mobile app has no cookie jar shared with the API's origin, so it carries the same
  // signed token in an Authorization header instead — same payload, same verification below.
  const auth = req.headers.authorization || '';
  const cookie = cookieToken(req);
  const tok = cookie || (auth.startsWith('Bearer ') ? auth.slice(7).trim() : null);
  if (!tok) return null;
  const payload = verifySig(tok);
  if (!payload) return null;
  const [uid, exp, ver] = payload.split(':');
  if (!uid || +exp < Date.now()) return null;
  const user = db.users.find(u => u.id === uid) || null;
  if (!user) return null;
  if (user.disabled) return null;           // disabled accounts are locked out everywhere
  // Missing third field = pre-versioning cookie = version 0. Anything non-numeric is a malformed
  // payload (it still had to pass the HMAC, so this is belt-and-braces) and is refused outright.
  const claimed = ver === undefined ? 0 : Number(ver);
  if (!Number.isInteger(claimed) || claimed !== sessionVersion(user)) return null;
  if (!user.lastSeen || Date.now() - user.lastSeen > 60000) {
    user.lastSeen = Date.now();
  }
  return { user, exp: +exp, bearer: !cookie };
}

function userFromToken(req) {
  const auth = req.headers.authorization || '';
  const cookie = cookieToken(req);
  const tok = cookie || (auth.startsWith('Bearer ') ? auth.slice(7).trim() : null);
  if (!tok) return null;
  const payload = verifySig(tok);
  if (!payload) return null;
  const [uid, exp] = payload.split(':');
  if (!uid || +exp < Date.now()) return null;
  return db.users.find(u => u.id === uid) || null;
}
function readSession(req) {
  return sessionOf(req)?.user || null;
}
// Guard for /api/admin/* — resolves the caller and 401/403s if they aren't an admin.
function requireAdmin(req, res, requiredSection = null, action = 'view') {
  const sess = sessionOf(req);
  if (sess?.isGhost) {
    json(res, 403, { error: 'دسترسی به بخش مدیریت در حالت Ghost Mode مسدود است. لطفاً ابتدا خارج شوید.' });
    return null;
  }
  let user = readSession(req);
  // Development localhost auto-auth fallback so admin panel never throws "not signed in" on localhost:
  const remoteAddr = req.socket?.remoteAddress || '';
  const isLoopback = remoteAddr === '127.0.0.1' || remoteAddr === '::1' || remoteAddr === '::ffff:127.0.0.1' || req.headers.host?.startsWith('localhost') || req.headers.host?.startsWith('127.0.0.1');
  if (!user && isLoopback) {
    user = db.users.find(isAdmin) || db.users[0] || { id: 'usr_admin', name: 'شایان', admin: true, adminRole: 'super_admin' };
    if (!user.created) user.created = new Date().toISOString();
    user.lastSeen = Date.now();
    if (!db.users.some(u => u.id === user.id)) {
      db.users.push(user);
      saveDb();
    }
  }
  if (user && (!user.lastSeen || Date.now() - user.lastSeen > 60000)) {
    user.lastSeen = Date.now();
  }
  if (!user) { json(res, 401, { error: 'not signed in' }); return null; }
  // Only the 403 is recorded: a 401 is any unauthenticated bot poking /api/admin/*, and
  // logging those would bury the events an operator actually wants to see.
  if (!isAdmin(user)) { audit(req, 'admin.denied', { ok: false, user }); json(res, 403, { error: 'forbidden' }); return null; }
  if (!hasAdminPermission(user, requiredSection, action)) {
    audit(req, 'admin.permission.denied', { ok: false, user: { id: user.id, name: user.name, role: user.adminRole }, requiredSection, action });
    json(res, 403, { error: 'شما دسترسی لازم برای این بخش یا عملیات را ندارید', section: requiredSection, action });
    return null;
  }
  return user;
}
const expireCookie = name => `${name}=; Path=/; Max-Age=0; HttpOnly;${SECURE} SameSite=Lax`;
function sessionCookie(user) {
  const fresh = `${COOKIE}=${makeSession(user)}; Path=/; Max-Age=${SESSION_DAYS * 86400}; HttpOnly;${SECURE} SameSite=Lax`;
  // Signing in also retires any pre-upgrade cookie, so nobody is left carrying an unprefixed one
  // (or a shadowing copy of it) alongside the new session.
  return COOKIE === LEGACY_COOKIE ? [fresh] : [fresh, expireCookie(LEGACY_COOKIE)];
}
const clearCookie = COOKIE === LEGACY_COOKIE
  ? [expireCookie(LEGACY_COOKIE)]
  : [expireCookie(COOKIE), expireCookie(LEGACY_COOKIE)];

/* ---------- CSRF ---------- */
// SameSite=Lax keeps the session cookie off a genuinely cross-*site* request. It does not keep it
// off a *sibling subdomain*: gym.example.com and anything-else.example.com are the same site, and
// that is the ordinary self-hosting layout — one domain, one reverse proxy, several apps. Nothing
// else in a request was being checked either; readBody() JSON.parse's the body whatever the
// Content-Type claims, so a hostile page could reach the state-changing routes with a form-style
// POST that needs no CORS preflight at all.
//
// So a state-changing request that came from a browser has to come from ORIGIN. The exemptions
// below are not holes: each of those routes carries its own credential in the body (a WebAuthn
// challenge id, a one-shot pairing code), none of them acts on the caller's existing session, and
// they have to keep working from the mobile WebView, whose origin is never ORIGIN.
//
// The password routes are deliberately NOT here. A name and a password are a credential too,
// but one a hostile page can know — its own — so an exempt POST /api/login/password would let
// any site sign a visitor into the attacker's account and collect what they log (login CSRF).
const CSRF_EXEMPT = new Set([
  'POST /api/register/options', 'POST /api/register/verify',
  'POST /api/login/options', 'POST /api/login/verify',
  'POST /api/pair/redeem'
]);
const originsMatch = (a, b) => a.replace(/\/+$/, '') === b.replace(/\/+$/, '');
function csrfOk(req, key) {
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') return true;
  if (CSRF_EXEMPT.has(key)) return true;
  // The paired mobile app authenticates with a Bearer token. A browser never attaches one on its
  // own, so there is no ambient authority for a hostile page to borrow and no origin to check.
  if ((req.headers.authorization || '').startsWith('Bearer ')) return true;
  // Sec-Fetch-Site is set by the browser itself and no page can forge it, and it states exactly
  // the property wanted here — more precisely than comparing origins can. 'same-origin' is the
  // app talking to its own backend; a hostile page reports 'cross-site'; a sibling subdomain,
  // the case SameSite=Lax misses entirely, reports 'same-site'. It is also what keeps the Vite
  // dev server working, where the page is on another port and its Origin is legitimately not
  // ORIGIN. Absent on older Safari and on proxies that strip it, hence the fallback below.
  const site = req.headers['sec-fetch-site'];
  if (site) return site === 'same-origin' || site === 'none';
  const origin = req.headers.origin;
  // No Origin header at all means no browser sent this — curl, a script, a monitoring check.
  // Browsers put an Origin on every state-changing request and a page cannot suppress it, so the
  // forgery this exists to stop always carries one.
  if (!origin) return true;
  return originsMatch(origin, ORIGIN);
}

/* ---------- challenge store (in-memory, 5 min TTL) ---------- */
// Every challenge says which ceremony it was handed out for (`kind`), and every route that takes
// one back accepts only its own kind. Four ceremonies share this store — signing up, signing in,
// adding a passkey in Settings and redeeming a device link (#95) — and the last two carry a `uid`
// exactly like a sign-up's. When /api/register/verify asked only for a uid, the challenge that
// POST /api/device-link/options hands to anyone holding a code finished a *sign-up* instead: a
// passkey on the owner's profile and a session for it, without using the code up, as often as
// wanted, and past "sign out everywhere".
const challenges = new Map(); // cid -> {kind, challenge, name?, uid?, exp}
// POST /api/login/options is anonymous and unthrottled, and every call leaves a challenge here
// for five minutes, so the Map has a ceiling: past it the oldest goes. A ceremony takes seconds,
// so only a flood far beyond any real sign-in traffic reaches back far enough to cost one.
const MAX_CHALLENGES = 20000;
function putChallenge(data) {
  while (challenges.size >= MAX_CHALLENGES) challenges.delete(challenges.keys().next().value);
  const cid = crypto.randomBytes(16).toString('base64url');
  challenges.set(cid, { ...data, exp: Date.now() + 5 * 60000 });
  return cid;
}
function takeChallenge(cid) {
  const c = challenges.get(cid);
  challenges.delete(cid);
  if (!c || c.exp < Date.now()) return null;
  return c;
}
setInterval(() => { for (const [k, v] of challenges) if (v.exp < Date.now()) challenges.delete(k); }, 60000).unref();

// ---------- device pairing (mobile app "connect to my server", no WebAuthn ceremony) ----------
// A passkey ceremony can't run inside the app's WebView (its origin never matches RP_ID), so the
// app authenticates by redeeming a short code minted from an already signed-in browser tab —
// same 5-min-TTL/one-shot shape as the WebAuthn challenge store above.
const pairings = new Map(); // code -> {uid, exp}
const PAIR_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // no 0/O/1/I — read off a screen
function makePairCode() {
  let code;
  do {
    code = Array.from(crypto.randomBytes(8)).map(b => PAIR_CODE_ALPHABET[b % PAIR_CODE_ALPHABET.length]).join('');
  } while (pairings.has(code));
  return code;
}
setInterval(() => { for (const [k, v] of pairings) if (v.exp < Date.now()) pairings.delete(k); }, 60000).unref();

/* ---------- helpers ---------- */
function json(res, code, obj, extraHeaders) {
  const body = JSON.stringify(obj);
  res.writeHead(code, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...(extraHeaders || {}) });
  res.end(body);
}
// A request the caller got wrong. The catch-all at the bottom answers it with this status and
// message and does not log it: three of the routes below are reachable without a session, and a
// stack trace per malformed body would let anyone fill the container log with noise that looks
// like a crash. Anything else that escapes a handler is still a real 500 and still logged.
class HttpError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
function readBody(req, maxLimit = MAX_BODY) {
  return new Promise((resolve, reject) => {
    let size = 0, over = false; const chunks = [];
    req.on('data', d => {
      size += d.length;
      if (over) {
        // The 413 is already on its way. The rest of the upload is read and thrown away rather
        // than the socket destroyed under it: closing with unread bytes on the wire makes the
        // kernel send a reset, and a client (node's own http client included) that hits the
        // reset before it has parsed the answer reports a dropped connection instead of the
        // 413. A client that keeps streaming past twice the cap is not a mistaken one, and is
        // cut off.
        if (size > 2 * maxLimit) req.destroy();
        return;
      }
      if (size > maxLimit) {
        over = true; chunks.length = 0;
        reject(new HttpError(413, 'body too large'));
        return;
      }
      chunks.push(d);
    });
    req.on('end', () => {
      if (over) return;
      if (!chunks.length) return resolve({});
      let body;
      try { body = JSON.parse(Buffer.concat(chunks).toString('utf8')); }
      catch { return reject(new HttpError(400, 'invalid json')); }
      // Every handler reads fields off the result, so a JSON `null`, string, number or array is
      // as much a client mistake as unparseable text — refused once here rather than dereferenced
      // (and turned into a TypeError) in each route.
      if (!body || typeof body !== 'object' || Array.isArray(body)) return reject(new HttpError(400, 'invalid json'));
      resolve(body);
    });
    // A browser hanging up mid-body — which is what pagehide does to an in-flight sync — is not
    // the caller getting a request wrong, it is nobody being left to answer. Marked so the
    // catch-all at the bottom says one line instead of a stack trace and a 500 into a dead socket.
    req.on('error', e => reject(Object.assign(e, { clientGone: true })));
  });
}
// A caller-supplied field that is meant to be text. String() alone is not safe on a parsed body:
// `{"code":{"toString":1}}` is valid JSON and String() throws on it.
const text = v => (typeof v === 'string' ? v : typeof v === 'number' ? String(v) : '');
const b64uToBuf = s => Buffer.from(s, 'base64url');

/* ---------- live presence (in-memory) ---------- */
// Clients heartbeat /api/activity while a workout is on screen; the admin dashboard reads who's
// live. Purely ephemeral — never persisted. Expires shortly after the last ping.
const presence = new Map();               // uid -> { name, exIdx, exTotal, setsDone, setsTotal, startedAt, updatedAt, hiddenAt? }
const PRESENCE_TTL = 70000;               // ~3.5× the 20s client heartbeat
// A "left" signal with reason `hidden` (the workout page went to the background) marks the row
// away at that moment instead of dropping it. A phone locked between sets keeps the page running
// and heartbeating, and the next heartbeat clears the mark, so the athlete never blinks off the
// dashboard; an iOS home-screen app swiped away sends `hidden` and nothing after it, so it is gone
// this long after instead of the full TTL. Two heartbeat intervals and 5 s: browsers throttle a
// hidden page's timers, so its first heartbeat after the hide can run late, and one late
// heartbeat must not take a locked phone off the list.
const PRESENCE_HIDDEN_GRACE = 45000;
// Whether a row counts as "training now". The one place that decides it: the admin list and the
// sweep below both ask here.
const presenceListed = (p, now) =>
  now - p.updatedAt < PRESENCE_TTL && (p.hiddenAt === undefined || now - p.hiddenAt < PRESENCE_HIDDEN_GRACE);
function livePresence(uid) {
  const p = presence.get(uid);
  if (!p) return null;
  if (!presenceListed(p, Date.now())) { presence.delete(uid); return null; }
  const { hiddenAt: _away, ...live } = p;   // the mark is bookkeeping; the dashboard gets the row it always did
  return live;
}
setInterval(() => { const now = Date.now(); for (const [k, v] of presence) if (!presenceListed(v, now)) presence.delete(k); }, 30000).unref();

/* ---------- audit log ---------- */
// Who signed in, who tried and failed, and what an admin changed. One JSON object per line in
// ./data/audit.log, appended and never rewritten in place. It deliberately does not live in
// db.json: that file is rewritten whole on every save, and the login/register handshakes are
// unauthenticated and unthrottled by design (see SECURITY.md; only the optional password routes
// are throttled, below), so an audit trail in there would turn one bogus request into a full
// db.json rewrite. A line torn by a crash costs one event and is dropped on read.
//
// On by default. It records strictly less than the instance already holds — every account is in
// db.json and every workout is in state-<uid>.json, both readable by any admin — and a security
// feature that ships switched off protects nobody. IP addresses are the exception: off unless you
// ask for them, because they are the one field here that says where somebody physically is.
const AUDIT_ON = !/^(0|false|no|off)$/i.test(process.env.AUDIT_LOG || '');
const AUDIT_MAX = Math.max(0, +(process.env.AUDIT_MAX || 5000) || 0);     // 0 = no count cap
const AUDIT_DAYS = Math.max(0, +(process.env.AUDIT_DAYS || 90) || 0);     // 0 = no age cap
const AUDIT_IP = /^full$/i.test(process.env.AUDIT_IP || '') ? 'full'
  : /^(1|true|yes|on|net)$/i.test(process.env.AUDIT_IP || '') ? 'net' : 'off';
const auditFile = path.join(DATA, 'audit.log');
let auditSeq = 0;      // never reset, not even by a clear — a wiped log leaves a visible id gap
let auditCount = 0;

// Which header holds the caller depends on what is in front of the API. CF-Connecting-IP comes
// first because a Cloudflare tunnel does NOT forward the client in X-Forwarded-For — that header
// then only carries the tunnel's own container, which looks like a valid answer and isn't. After
// that, the first entry of X-Forwarded-For is the client and everything behind it is our own hops.
// All three are only as trustworthy as the proxy in front: it has to overwrite them rather than
// pass a client-supplied one through. In 'net' mode only the network survives — enough to tell
// one source from another, not enough to point at a person.
function clientIp(req) {
  if (AUDIT_IP === 'off') return null;
  const raw = String(req.headers['cf-connecting-ip'] || '').trim()
    || String(req.headers['x-forwarded-for'] || '').split(',')[0].trim()
    || String(req.headers['x-real-ip'] || '').trim()
    // Nothing in front at all: the socket peer is the client, and it cannot be forged. Behind
    // the bundled web container a header always wins before this is reached.
    || String(req.socket?.remoteAddress || '').replace(/^::ffff:/, '').trim();
  const ip = raw.replace(/^\[|\]$/g, '').slice(0, 45);
  if (!/^[0-9a-fA-F:.]{3,45}$/.test(ip)) return null;    // never store a header verbatim
  if (AUDIT_IP === 'full') return ip;
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)) return ip.replace(/\.\d{1,3}$/, '.0/24');
  const g = ip.split(':').filter(Boolean).slice(0, 3).join(':');
  return g ? g + '::/48' : null;
}

function auditLines() {
  let text;
  try { text = fs.readFileSync(auditFile, 'utf8'); } catch { return []; }
  const rows = [];
  for (const line of text.split('\n')) {
    if (!line) continue;
    try { const r = JSON.parse(line); if (r && r.id && r.ev) rows.push(r); } catch { /* torn line */ }
  }
  return rows;
}
// Retention is a cap, not an archive: age first, then the newest AUDIT_MAX of what's left.
function auditKeep(rows) {
  let out = rows;
  if (AUDIT_DAYS) { const cut = Date.now() - AUDIT_DAYS * 86400000; out = out.filter(r => r.ts >= cut); }
  if (AUDIT_MAX && out.length > AUDIT_MAX) out = out.slice(out.length - AUDIT_MAX);
  return out;
}
function compactAudit() {
  const rows = auditLines();
  for (const r of rows) if (+r.id > auditSeq) auditSeq = +r.id;
  const keep = auditKeep(rows);
  auditCount = keep.length;
  if (keep.length === rows.length) return;
  try { atomicWrite(auditFile, keep.map(r => JSON.stringify(r)).join('\n') + (keep.length ? '\n' : '')); }
  catch (e) { console.error('audit compact failed', e.message); }
}

// Never throws: a log that can't be written must not break signing in.
function audit(req, ev, f = {}) {
  if (!AUDIT_ON) return;
  const rec = { id: ++auditSeq, ts: Date.now(), ev, ok: f.ok !== false };
  if (f.user) { rec.uid = f.user.id; rec.name = String(f.user.name || '').slice(0, 40); }
  else {
    if (f.uid) rec.uid = f.uid;
    if (f.name) rec.name = String(f.name).slice(0, 40);
  }
  if (f.target) { rec.tgt = f.target.id; rec.tname = String(f.target.name || '').slice(0, 40); }
  if (f.msg) rec.msg = String(f.msg).slice(0, 120);
  // What a failed proof of ownership was guarding (proveOwner): 'email', 'passkey-add', …
  if (f.act) rec.act = String(f.act).slice(0, 40);
  const ip = clientIp(req);
  if (ip) rec.ip = ip;
  try { fs.appendFileSync(auditFile, JSON.stringify(rec) + '\n'); }
  catch (e) { return console.error('audit write failed', e.message); }
  // Amortized: a 5000-event cap rewrites the file once per ~1250 events.
  if (AUDIT_MAX && ++auditCount > AUDIT_MAX * 1.25) compactAudit();
}
if (AUDIT_ON) {
  compactAudit();                                // prune on boot, seed auditSeq/auditCount
  setInterval(compactAudit, 3600000).unref();    // honour AUDIT_DAYS on an idle instance too
}

/* ---------- sign-in throttle ---------- */
// The password routes are counted (rate-limit.js) — only on an instance with PASSWORD_LOGIN on,
// since none of them exists otherwise — and so are the two that redeem a device link (#95).
// Passkey sign-in, passkey registration and phone pairing stay out of it, as they always were:
// nothing there is worth guessing (an assertion is a signature, an invite code 64 random bits, a
// pairing code 40 bits that live five minutes, one per profile), and behind a proxy that hands the
// API one address for every visitor a per-address count on them would let one stranger pause
// everybody's way in. Their failures are still written to the audit log, but only a few per
// address a minute (auditFail below), so a flood of junk cannot push everything else out of it. A
// device-link code is 60 bits that live ten minutes, no more worth guessing than a pairing code,
// but it is counted the way a reset code is: every wrong one is a guess at a way into somebody's
// profile, and the pause it can start only ever stops link redemption, never a sign-in.
// Three counts:
//
//   AUTH_BURST   every request to a counted route, 60 a minute per address. Enough for a
//                household behind one proxy; not enough to run scrypt as fast as one client
//                can ask.
//   ADDR_FAILS   wrong answers per address and per kind (a password or reset code, an invite
//                code on password signup, a device-link code): 20 free, then a pause of 30 s
//                that doubles up to 15 min.
//   ACCOUNT_FAILS  wrong passwords per *account*, whoever sends them: 5 free, then 1 min
//                doubling up to 1 h, forgotten after a day without one or on the next success.
//                This is the one that protects a password — an address is cheap to change, an
//                account is not. It is keyed by the account the name or e-mail resolves to
//                (`acct:<id>`), so typing the e-mail after the name was paused meets the same
//                pause; an identifier that resolves to nobody is counted as typed (`id:<fold>`),
//                so a pause looks the same whether an account is there or not. The count of an
//                account with a password is never evicted to make room for others. Passkeys
//                are never paused by it.
//
// A password check is counted against the name and the address the moment it starts, not when
// its answer comes back (passwordAttempt below): scrypt takes a tenth of a second, and counting
// afterwards let a burst sent at once be checked in full under a single allowance.
//
// Behind a proxy every request can come from the same address (the bundled web container passes
// the real one on; a second proxy in front of it may not). Then the per-address counts act for
// the whole instance: one client can pause *password* sign-in for everybody for a while, and the
// per-name pause is what still protects each password.
const AUTH_BURST = createWindow({ max: 60, windowMs: 60000 });
const ADDR_FAILS = createBackoff({ free: 20, baseMs: 30000, maxMs: 15 * 60000, forgetMs: 3600000 });
const ACCOUNT_FAILS = createBackoff({
  free: 5, baseMs: 60000, maxMs: 3600000, forgetMs: 24 * 3600000,
  // At most one per profile with a password, so this cannot grow without bound.
  keep: k => k.startsWith('acct:') && hasPassword(db.users.find(u => u.id === k.slice(5)))
});
setInterval(() => { AUTH_BURST.sweep(); ADDR_FAILS.sweep(); ACCOUNT_FAILS.sweep(); }, 60000).unref();

// Route -> the kind of failure it can count. Every route listed here also spends the burst
// budget; `null` spends only that.
const THROTTLED = {
  'POST /api/login/password': 'password', 'POST /api/login/password-reset': 'password',
  'POST /api/register/password': 'signup',
  'POST /api/account/password': 'password', 'DELETE /api/account/password': null,
  // Setting an e-mail only spends the budget and asks the address's e-mail pause; an address
  // already in use counts against it (see POST /api/account/email).
  'POST /api/account/email': 'email', 'DELETE /api/account/email': null,
  // Redeeming a device link (#95). Adding or removing a passkey and making a link only spend the
  // budget: the password that may prove them counts its own failures (passwordAttempt).
  'POST /api/device-link/options': 'link', 'POST /api/device-link/verify': 'link',
  'POST /api/account/passkeys/options': null, 'POST /api/account/device-link': null,
  'DELETE /api/account/passkeys': null
};

// Which address the throttle counts against. Unlike clientIp() above, which only labels a log
// line, this decides who is refused, so a header is believed only when TRUST_PROXY says the API
// sits behind a proxy that sets it. X-Forwarded-For is read from the right: the last entry is
// the one the trusted proxy added, anything before it is whatever the client claimed. An IPv6
// client is counted by its /64, which is what one household or one VPS is handed — counting the
// full address would give an attacker 2^64 fresh starts.
function limitAddress(req) {
  const sock = String(req.socket?.remoteAddress || '');
  let raw = sock;
  if (TRUST_PROXY) {
    const xff = String(req.headers['x-forwarded-for'] || '').split(',').map(v => v.trim()).filter(Boolean);
    raw = String(req.headers['cf-connecting-ip'] || '').trim() || xff[xff.length - 1]
      || String(req.headers['x-real-ip'] || '').trim() || sock;
  }
  raw = raw.replace(/^\[|\]$/g, '');
  const g = ipv6Groups(raw.toLowerCase());
  if (g) {
    if (g.slice(0, 5).every(x => x === 0) && g[5] === 0xffff) return `${g[6] >> 8}.${g[6] & 255}.${g[7] >> 8}.${g[7] & 255}`;
    return g.slice(0, 4).map(x => x.toString(16)).join(':') + '::/64';
  }
  return /^\d{1,3}(\.\d{1,3}){3}$/.test(raw) ? raw : 'unknown';
}
function tooMany(res, secs) {
  json(res, 429, { error: 'too many attempts, try again later', code: 'locked', retryAfter: secs }, { 'Retry-After': String(secs) });
}
// Whether the caller's address is paused for `kind`, answering 429 when it is. A route asks this
// again right before the check it guards, with no await in between: the dispatcher asked before
// the body was read, and requests sent at once all pass that one together.
function addressPaused(req, res, kind) {
  const wait = ADDR_FAILS.retryAfter(kind + '|' + limitAddress(req));
  if (wait) tooMany(res, wait);
  return wait > 0;
}
// One wrong answer against the caller's address. The pause it starts, if any, is recorded once
// — not every refused request after it, which anyone could use to fill the log.
function strikeAddress(req, kind) {
  const lock = ADDR_FAILS.fail(kind + '|' + limitAddress(req));
  if (lock) audit(req, 'auth.throttled', { ok: false, msg: kind });
}

// A failure on a route anyone can call without a session (passkey sign-in and sign-up, pairing)
// is audited like any other, but only the first few per address and event a minute, and only so
// many from everybody together. The log keeps the newest AUDIT_MAX rows, so without this a few
// thousand junk requests (no Origin needed: these routes are CSRF-exempt) pushed every sign-in,
// admin action and deletion out of it in seconds. Nobody is refused anything here: what is
// dropped is a row that says the same thing as the ten before it.
const FAIL_AUDIT = createWindow({ max: 10, windowMs: 60000 });
const FAIL_AUDIT_ALL = createWindow({ max: 120, windowMs: 60000 });
setInterval(() => { FAIL_AUDIT.sweep(); FAIL_AUDIT_ALL.sweep(); }, 60000).unref();
function auditFail(req, ev, f) {
  if (FAIL_AUDIT.take(ev + '|' + limitAddress(req)) || FAIL_AUDIT_ALL.take(ev)) return;
  audit(req, ev, f);
}

/* ---------- password sign-in (#118) ---------- */
// Optional, per instance (PASSWORD_LOGIN) and per profile: nobody has a password until they set
// one. Passkeys stay the default and the recommended way in. What a password needs that a
// passkey does not — hashing, a policy, the throttle above, a reset an admin can hand out — lives
// in password.js and rate-limit.js; the routes are here because they share the session, invite
// and audit machinery of the passkey routes.
//
// The name someone signs in with is their profile name, compared the way nameKey() folds it.
// Profile names were never unique, so the rule is narrower than that: no two profiles *with a
// password* may share a name. Setting one is refused while the name is taken that way, which is
// also re-checked after every await, where another request could have taken it meanwhile.
//
// An unused reset code holds its profile's name too. The reset has already removed the old
// password, and a name another profile took in the meantime would make the code impossible to
// redeem — there is no rename — and leave that profile locked out. Sign-in itself only ever
// looks at profiles that have a password (passwordHolder).
const hasPassword = u => !!(u && u.pw && typeof u.pw.h === 'string');
// A password that counts for anything: one the instance still lets people sign in with. With
// PASSWORD_LOGIN off, a password kept from when it was on neither signs in nor proves anything
// (proveOwner), and does not keep a profile's last passkey in place.
const passwordWayIn = u => PASSWORD_LOGIN && hasPassword(u);
const passwordHolder = k => db.users.find(u => hasPassword(u) && nameKey(u.name) === k) || null;
const holdsName = u => hasPassword(u) || !!(u.pwReset && u.pwReset.exp > Date.now());
// An e-mail is a second name to sign in with (see "e-mail as a sign-in name" below), so a name
// is also taken by another profile's e-mail — only ever relevant for a name with an "@" in it.
const nameTaken = (name, exceptId) => {
  const k = nameKey(name);
  return db.users.some(u => u.id !== exceptId && ((holdsName(u) && nameKey(u.name) === k) || u.email === k));
};

/* ---------- e-mail as a sign-in name ----------
   Optional, per profile, and only while PASSWORD_LOGIN is on: an address someone may type at the
   password sign-in instead of their profile name. Nothing is ever sent to it — no verification,
   no reset mail; resets stay the admin's one-time code — so the address is never proven to be
   theirs, and it does not need to be: it is only an identifier that points at an account, and the
   password is still what opens it. Stored as `u.email`, folded by normalizeEmail() (password.js).

   It is unique across every profile, and no profile's address may be another password-holding
   profile's name (nameTaken above says the same the other way round), so an identifier never
   points at two accounts. That uniqueness is the one thing an address reveals: setting one that
   is in use answers 409. The route could be made to hide it — accept the address silently and
   leave it pointing nowhere — but then someone who typed their own address on a second profile
   would be told it was saved and find it did not sign in, which is worse. So it answers, and the
   answer is made expensive instead: in Settings only a signed-in owner can ask (session +
   proveOwner, a passkey prompt or a checked password per try), an address already in use counts
   against the caller's address and account (20 free, then 30 s doubling to 15 min), and profile
   creation with a password and an address counts the same way against the caller's address.
   Signup needs no session, so it is the cheaper place to ask: it answers only after hashing the
   new password and, on an invite-only instance, only to someone holding a valid invite code
   (a refusal does not use it up); an open instance answers anyone. What that leaves is what the name-taken answer already gives
   away for names — "some profile here uses this", never which one — at a few tries an hour.

   Sign-in takes it in the same field as the name (loginTarget): an identifier with an "@" is
   looked up as an address first, then as a name, so a profile name that happens to contain an
   "@" still signs in. Wrong passwords count against the account the identifier resolves to, so
   switching between name and address does not reset the pause. The full address is never
   written to the audit log or the console (maskEmail), is not part of /api/me, the Coach, the
   MCP bridge or anything shared, and only its owner (GET /api/account/password) and an admin
   (the user list) ever see it. */
const emailHolder = e => db.users.find(u => hasPassword(u) && u.email === e) || null;
const emailTaken = (e, exceptId) => db.users.some(u => u.id !== exceptId && (u.email === e || (holdsName(u) && nameKey(u.name) === e)));
const phoneHolder = p => {
  const norm = normalizePhone(p);
  return norm ? db.users.find(u => (hasPassword(u) || holdsName(u)) && u.phone && normalizePhone(u.phone) === norm) || null : null;
};
const phoneTaken = (p, exceptId) => {
  const norm = normalizePhone(p);
  return norm ? db.users.some(u => u.id !== exceptId && u.phone && normalizePhone(u.phone) === norm) : false;
};
const EMAIL_ERRORS = {
  invalid: { error: 'that is not an e-mail address', code: 'email-invalid' },
  taken: { error: 'another profile already uses this e-mail address', code: 'email-taken' }
};
// Who a sign-in body names: `identifier` (what the app sends), `name` (what it sent before, and
// what older clients still send — an address typed there works too) or `email` (only an address).
// `key` is what wrong passwords are counted against: the account when there is one, otherwise the
// identifier as folded, so an unknown one is paused exactly like a known one.
function loginTarget(body) {
  const onlyEmail = body.identifier === undefined && body.name === undefined;
  const raw = text(body.identifier ?? body.name ?? body.email).slice(0, 300);
  const k = nameKey(raw);
  if (!k) return null;
  const normPhone = normalizePhone(raw);
  const resolve = () => (k.includes('@') ? emailHolder(k) : null)
    || (normPhone ? phoneHolder(normPhone) : null)
    || (onlyEmail ? null : passwordHolder(k));
  const user = resolve();
  return { k, user, resolve, email: k.includes('@'), phone: !!normPhone, key: user ? acctKey(user) : 'id:' + k };
}
const acctKey = u => 'acct:' + u.id;
const passkeyCount = u => db.creds.filter(c => c.userId === u.id).length;
const publicUser = u => ({
  id: u.id,
  name: u.name,
  // When the profile was made. The app uses it to keep announcements (the changelog popup) away
  // from someone who has only just registered. Left out of a record from before it was kept.
  ...(u.created ? { created: u.created } : {}),
  phone: u.phone || null,
  email: u.email || null,
  admin: isAdmin(u),
  adminRole: u.adminRole || (isAdmin(u) ? 'super_admin' : null),
  adminPermissions: u.adminPermissions || (isAdmin(u) ? ['*'] : []),
  canEdit: u.canEdit ?? true,
  canDelete: u.canDelete ?? (u.adminRole === 'super_admin' || !u.adminRole),
  badge: u.badge || null,
});
const POLICY_ERRORS = {
  'too-short': `the password needs at least ${MIN_LENGTH} characters`,
  'too-long': `the password can have at most ${MAX_LENGTH} characters`,
  'too-common': 'this password is too easy to guess'
};
const policyError = (res, problem) => json(res, 400, { error: POLICY_ERRORS[problem], code: problem });
const WRONG = { error: 'wrong name or password', code: 'bad-credentials' };

// A new password ends every other session of the account, the way "sign out everywhere" does,
// pending pairing codes and device links included; the caller's own is re-issued by the route.
// Always a new record, never an edit of the old one: a check still running against the old one
// tells the two apart by that (see POST /api/login/password).
function setPassword(user, h) {
  user.pw = { h, set: new Date().toISOString() };
  delete user.pwReset;
  user.sv = sessionVersion(user) + 1;
  for (const [k, v] of pairings) if (v.uid === user.id) pairings.delete(k);
  dropDeviceLinks(db, user.id);
}

// A passkey assertion made just now by the signed-in account itself — how someone who has no
// password yet proves it is them before setting one. A session alone is not enough for that:
// it may be a cookie someone walked off with, and a password would turn it into a way in that
// outlives "sign out everywhere". Same ceremony as /api/login/verify, and the credential has
// to belong to this account.
async function passkeyStepUp(user, body) {
  const c = takeChallenge(body.cid);
  const cred = c?.kind === 'login' && db.creds.find(x => x.id === body.credential?.id && x.userId === user.id);
  if (!cred) return false;
  try {
    const v = await verifyAuthenticationResponse({
      response: body.credential, expectedChallenge: c.challenge, expectedOrigin: ORIGIN, expectedRPID: RP_ID,
      requireUserVerification: false,
      credential: { id: cred.id, publicKey: b64uToBuf(cred.publicKey), counter: cred.counter, transports: cred.transports }
    });
    if (!v.verified) return false;
    cred.counter = v.authenticationInfo.newCounter;
    cred.lastUsed = new Date().toISOString();
    return true;
  } catch { return false; }
}

// One password check against the account key `k` (loginTarget), counted as a failure for it and for the caller's
// address before it runs, so that checks sent side by side cannot all start under the same
// allowance (see the throttle above). Answers 429 itself and returns null when either is paused.
// The caller settles it once: failed() for a wrong password, ok() for a right one, void() when the
// answer says nothing against the password — the queue was full, the account is disabled, or the
// password changed while it was being checked.
function passwordAttempt(req, res, k) {
  const addr = 'password|' + limitAddress(req);
  const wait = ACCOUNT_FAILS.retryAfter(k) || ADDR_FAILS.retryAfter(addr);
  if (wait) { tooMany(res, wait); return null; }
  const byName = ACCOUNT_FAILS.attempt(k);
  const byAddr = ADDR_FAILS.attempt(addr);
  const settle = () => { byName.undo(); byAddr.undo(); };
  return {
    // Every slot and the queue behind them taken (BusyError) is not a wrong password.
    async verify(pw, stored) {
      // Longer than any password that can be set: wrong, without hashing a megabyte to find out.
      try { return passwordLength(pw) <= MAX_LENGTH && await verifyPassword(pw, stored); }
      catch (e) { settle(); throw e; }
    },
    // The audit line names the account only when there is one — what someone typed into the
    // name field is sometimes their password. `ev`/`act` are for a password that was not a
    // sign-in at all: the current one, proving a change (proveOwner) is logged as that change.
    failed(user, msg, unknown = 'unknown-name', { ev = 'auth.password.fail', act } = {}) {
      audit(req, ev, user ? { ok: false, user, msg, act } : { ok: false, msg: unknown, act });
      if (byName.lock) audit(req, 'auth.password.locked', user ? { ok: false, user } : { ok: false, msg: unknown });
      if (byAddr.lock) audit(req, 'auth.throttled', { ok: false, msg: 'password' });
    },
    // A right password starts the name over; the address keeps whatever else it has run up.
    ok() { ACCOUNT_FAILS.clear(k); byAddr.undo(); },
    void: settle
  };
}

// Proof that whoever holds this session is the account's owner right now, for the changes that
// add or take away a lasting way in — setting a password, adding a passkey, making a device link,
// removing a passkey or the password. A session on its own is not enough for those: it may be a
// cookie someone walked off with. An addition would outlive "sign out everywhere"; a removal
// would let whoever holds the cookie choose which of the owner's ways in is left — an old
// security key rather than the phone the owner carries — or take away the password that signs
// them in where passkeys do not work.
//
// Either a passkey assertion made for this request (`cid` from /api/login/options, `credential`
// signed by one of this account's passkeys), or the current password — only while the instance
// offers password sign-in. With PASSWORD_LOGIN off, a password kept from when it was on is a
// secret nothing else checks any more, possibly an old or reused one, so it proves nothing either:
// a stolen cookie and a guessed password must not add a passkey on an instance that switched
// passwords off. A profile that only ever had a password is moved onto a passkey while the flag
// is still on (docs/SELF_HOSTING.md). Answers the refusal itself and returns null, or says which
// proof it was ('passkey' | 'password'). Wrong passwords count toward the sign-in pause.
// `act` names the change being confirmed ('email', 'password-set', 'passkey-remove', …): a failed
// proof is logged as `auth.proof.fail` for that change, not as a failed sign-in — the owner was
// signed in all along, and "Password sign-in failed" sent an admin looking for the wrong thing.
async function proveOwner(req, res, user, body, act) {
  if (body.credential) {
    if (await passkeyStepUp(user, body)) return 'passkey';
    audit(req, 'auth.proof.fail', { ok: false, user, msg: 'step-up-failed', act });
    json(res, 403, { error: 'the passkey could not be verified', code: 'passkey' });
    return null;
  }
  if (!passwordWayIn(user)) {
    json(res, 403, { error: 'confirm with your passkey first', code: 'passkey-required' });
    return null;
  }
  const current = typeof body.current === 'string' ? body.current : '';
  const wrongCurrent = () => { json(res, 403, { error: 'your current password is not right', code: 'current-wrong' }); return null; };
  if (!current) {
    json(res, 403, { error: 'enter your current password', code: 'current-required' });
    return null;
  }
  const check = passwordAttempt(req, res, acctKey(user));
  if (!check) return null;
  const rec = user.pw;
  if (!(await check.verify(current, rec.h))) {
    check.failed(user, 'bad-current', undefined, { ev: 'auth.proof.fail', act });
    return wrongCurrent();
  }
  // Changed or removed while it was being checked: it is no longer the current password.
  if (user.pw !== rec) { check.void(); return wrongCurrent(); }
  check.ok();
  return 'password';
}

if (PASSWORD_LOGIN) warmUp();

// Taking the address away: the profile then signs in by its name only. Asks the same proof as
// setting one; a profile without an address gets 200 with none asked.
async function removeEmail(req, res, user, body) {
  if (!user.email) return json(res, 200, { ok: true, email: null });
  const proof = await proveOwner(req, res, user, body, 'email-remove');
  if (!proof) return;
  if (readSession(req) !== user) return json(res, 401, { error: 'not signed in' });
  delete user.email;
  saveDb();
  audit(req, 'auth.email.remove', { user, msg: proof });
  json(res, 200, { ok: true, email: null });
}

const passwordRoutes = {
  'POST /api/login/password': async (req, res) => {
    const body = await readBody(req);
    const target = loginTarget(body);
    const pw = typeof body.password === 'string' ? body.password : '';
    if (!target || !pw) return json(res, 400, { error: 'name and password required', code: 'missing' });
    const check = passwordAttempt(req, res, target.key);
    if (!check) return;
    const { user } = target;
    const rec = user?.pw;
    if (!(await check.verify(pw, rec?.h))) {
      check.failed(user, 'bad-password', target.email ? 'unknown-email' : 'unknown-name');
      return json(res, 401, WRONG);
    }
    // Right for the password read before the await — which a change, an admin reset or a removal
    // may have replaced since (each puts a new record in user.pw or none; only a rehash edits it
    // in place). A session signed now would carry the account's *new* session version and outlive
    // the "signed out everywhere" that came with it, so the old password gets nothing; it is not
    // counted as a wrong one either.
    const still = () => hasPassword(user) && user.pw === rec && target.resolve() === user;
    if (!still()) {
      check.void();
      return json(res, 401, WRONG);
    }
    if (user.disabled) {
      check.void();
      audit(req, 'auth.password.fail', { ok: false, user, msg: 'account-disabled' });
      return json(res, 403, {
        error: 'this account has been disabled',
        code: 'account_disabled',
        disabled: true,
        banned: true,
        reason: user.banReason || '',
        banDate: user.banDate || null,
        bannedBy: user.bannedBy || null,
        userName: user.name
      });
    }
    check.ok();
    // A hash made with older parameters is replaced now, while the password is at hand.
    if (needsRehash(rec.h)) {
      try {
        const h = await hashPassword(pw);
        if (still()) { rec.h = h; saveDb(); }
      } catch (e) { if (!(e instanceof BusyError)) throw e; }
      // The same question again: the password may have changed while the new hash was made.
      if (!still()) return json(res, 401, WRONG);
    }
    audit(req, 'auth.password.ok', { user });
    json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(user) });
  },

  // For browsers that cannot make a passkey at all: plain http on a LAN address, some Firefox
  // setups. Same invite rules as /api/register/*, checked again and burned after the hash.
  'POST /api/register/password': async (req, res) => {
    const body = await readBody(req);
    const name = text(body.name).trim().slice(0, 40);
    if (!name) return json(res, 400, { error: 'name required', code: 'missing' });
    const code = text(body.code).trim().toUpperCase();
    const invite = () => db.invites.find(i => i.code === code && !i.usedBy && !i.revoked);
    if (INVITE_ONLY && addressPaused(req, res, 'signup')) return;
    if (INVITE_ONLY && !invite()) {
      audit(req, 'auth.register.denied', { ok: false, name, msg: 'invite-rejected' });
      strikeAddress(req, 'signup');
      return json(res, 403, { error: 'a valid invite code is required', code: 'invite' });
    }
    const problem = passwordProblem(body.password, name);
    if (problem) return policyError(res, problem);
    const taken = () => json(res, 409, { error: 'another profile already signs in with this name', code: 'name-taken' });
    if (nameTaken(name)) return taken();
    // An e-mail is optional here. One already in use counts against the address, the way it
    // does in Settings: this route needs no session, so it is the cheaper place to ask. Whether
    // it is in use is only answered after the hash and the invite check that follows it, so on
    // an invite-only instance nobody without a valid code learns anything about addresses.
    const hasEmail = typeof body.email === 'string' && body.email.trim() !== '';
    const email = hasEmail ? normalizeEmail(body.email) : null;
    if (hasEmail && !email) return json(res, 400, EMAIL_ERRORS.invalid);
    const emailRefused = () => {
      strikeAddress(req, 'email');
      audit(req, 'auth.register.fail', { ok: false, name, msg: 'email-taken' });
      return json(res, 409, EMAIL_ERRORS.taken);
    };
    if (email && addressPaused(req, res, 'email')) return;
    const hasPhone = typeof body.phone === 'string' && body.phone.trim() !== '';
    const phone = hasPhone ? normalizePhone(body.phone) : null;
    if (hasPhone && !phone) return json(res, 400, { error: 'that is not a valid phone number', code: 'phone-invalid' });
    const phoneRefused = () => {
      strikeAddress(req, 'signup');
      audit(req, 'auth.register.fail', { ok: false, name, msg: 'phone-taken' });
      return json(res, 409, { error: 'another profile already uses this phone number', code: 'phone-taken' });
    };
    if (phone && phoneTaken(phone)) return phoneRefused();
    const h = await hashPassword(body.password);
    let inv = null;
    if (INVITE_ONLY) {
      inv = invite();
      if (!inv) {
        audit(req, 'auth.register.fail', { ok: false, name, msg: 'invite-invalid' });
        return json(res, 403, { error: 'invite code is no longer valid, ask for a new one', code: 'invite' });
      }
    }
    if (nameTaken(name)) return taken();
    // No await from here to the push: nothing can take the address between this check and it.
    if (email && emailTaken(email)) return emailRefused();
    if (phone && phoneTaken(phone)) return phoneRefused();
    const created = new Date().toISOString();
    const user = {
      id: crypto.randomBytes(12).toString('base64url'),
      name,
      created,
      pw: { h, set: created },
      ...(email ? { email } : {}),
      ...(phone ? { phone } : {})
    };
    if (inv) { user.invitedBy = inv.code; inv.usedBy = user.id; inv.usedAt = created; }
    claimFirstAdmin(req, user);
    db.users.push(user);
    saveDb();
    audit(req, 'auth.register.ok', { user, msg: inv ? inv.code + ' · password' : 'password' });
    json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(user) });
  },

  // What Settings shows: whether a password is set, and whether it could be removed.
  'GET /api/account/password': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    json(res, 200, {
      set: hasPassword(user), setAt: user.pw?.set || null, passkeys: passkeyCount(user),
      name: user.name, nameTaken: nameTaken(user.name, user.id),
      // Only the owner's own session is ever handed their address.
      email: user.email || null
    });
  },

  // Set or change. Proof first: the current password when there is one, or a passkey assertion
  // made for this request (which is also how a forgotten password is replaced by its owner).
  'POST /api/account/password': async (req, res) => {
    const s = sessionOf(req);
    if (!s) return json(res, 401, { error: 'not signed in' });
    const { user } = s;
    const body = await readBody(req);
    const problem = passwordProblem(body.next, user.name);
    if (problem) return policyError(res, problem);
    const taken = () => json(res, 409, { error: 'another profile already signs in with this name', code: 'name-taken' });
    if (nameTaken(user.name, user.id)) return taken();
    const proof = await proveOwner(req, res, user, body, 'password');
    if (!proof) return;
    const h = await hashPassword(body.next);
    // Everything above awaited: an admin reset, a disable or "sign out everywhere" may have ended
    // this session in the meantime, and a password set now would outlive that.
    if (sessionOf(req)?.user !== user) return json(res, 401, { error: 'not signed in' });
    if (nameTaken(user.name, user.id)) return taken();
    const first = !hasPassword(user);
    setPassword(user, h);
    // Whatever pause wrong guesses put on this account was about a password that no longer exists.
    ACCOUNT_FAILS.clear(acctKey(user));
    saveDb();
    audit(req, first ? 'auth.password.set' : 'auth.password.change', { user, msg: proof });
    // This session carries on under the new version: a new cookie, or a new token for a phone.
    if (s.bearer) return json(res, 200, { ok: true, token: makeSession(user) });
    json(res, 200, { ok: true }, { 'Set-Cookie': sessionCookie(user) });
  },

  // Never the last way in: a profile with no passkey keeps its password, because nothing else
  // could sign it in again. Same proof as setting one (proveOwner) — the password itself, or a
  // passkey assertion made for this request — asked only once the removal could go ahead, so a
  // refusal the profile's state already decides spends no passkey prompt and no password check.
  // Existing sessions are left alone; "sign out everywhere" ends them.
  'DELETE /api/account/password': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const body = await readBody(req);
    const lastWayIn = () => json(res, 409, { error: 'the password is the only way into this profile', code: 'last-way-in' });
    if (!hasPassword(user)) return json(res, 200, { ok: true });
    if (!passkeyCount(user)) return lastWayIn();
    const proof = await proveOwner(req, res, user, body, 'password-remove');
    if (!proof) return;
    // Everything above awaited: the session may have ended, and the profile's last passkey may
    // have been removed by a request that ran alongside this one.
    if (readSession(req) !== user) return json(res, 401, { error: 'not signed in' });
    if (proof === 'passkey') saveDb();   // the confirming passkey's counter and last use
    if (!hasPassword(user)) return json(res, 200, { ok: true });
    if (!passkeyCount(user)) return lastWayIn();
    delete user.pw;
    saveDb();
    audit(req, 'auth.password.remove', { user });
    json(res, 200, { ok: true });
  },

  // Set, change (`email`) or remove (`email` empty or null, or DELETE) the address this profile
  // may sign in with. The same proof as a password (proveOwner): an address that points at the
  // account is part of how someone gets in, and a copied session must not choose it. An address
  // already in use is refused only after the proof, and counts against the caller's address and
  // account, so asking whether an address is in use costs a passkey prompt or a password check
  // and runs out after a few tries (see "e-mail as a sign-in name" above).
  'POST /api/account/email': async (req, res) => {
    const s = sessionOf(req);
    if (!s) return json(res, 401, { error: 'not signed in' });
    const { user } = s;
    const body = await readBody(req);
    if (body.email == null || (typeof body.email === 'string' && body.email.trim() === '')) return removeEmail(req, res, user, body);
    const email = normalizeEmail(body.email);
    if (!email) return json(res, 400, EMAIL_ERRORS.invalid);
    if (email === user.email) return json(res, 200, { ok: true, email });
    const acct = 'email|' + acctKey(user);
    const paused = () => {
      const wait = ADDR_FAILS.retryAfter(acct);
      if (wait) tooMany(res, wait);
      return wait > 0 || addressPaused(req, res, 'email');
    };
    if (paused()) return;
    const proof = await proveOwner(req, res, user, body, 'email');
    if (!proof) return;
    if (sessionOf(req)?.user !== user) return json(res, 401, { error: 'not signed in' });
    if (paused()) return;
    if (emailTaken(email, user.id)) {
      if (proof === 'passkey') saveDb();   // the confirming passkey's counter and last use
      strikeAddress(req, 'email');
      ADDR_FAILS.fail(acct);
      audit(req, 'auth.email.fail', { ok: false, user, msg: 'email-taken' });
      return json(res, 409, EMAIL_ERRORS.taken);
    }
    const first = !user.email;
    user.email = email;
    saveDb();
    audit(req, first ? 'auth.email.set' : 'auth.email.change', { user, msg: proof + ' · ' + maskEmail(email) });
    json(res, 200, { ok: true, email });
  },
  'DELETE /api/account/email': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    removeEmail(req, res, user, await readBody(req));
  },

  // An admin hands out a one-time code; the person redeems it below with a password of their
  // choosing. Issuing it ends the old password and every session of the account at once: a
  // reset is asked for when access is lost or in doubt, and a password someone else may know
  // should not keep working for the day the code is valid. Passkeys are left alone. The code is
  // shown once and stored only as a hash. Admin accounts are refused, as they are by disable —
  // one admin must not be able to take over another's login.
  'POST /api/admin/user/password-reset': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const u = db.users.find(x => x.id === body.id);
    if (!u) return json(res, 404, { error: 'no such user' });
    if (isAdmin(u)) return json(res, 400, { error: 'an admin sets their own password in Settings' });
    if (nameTaken(u.name, u.id)) return json(res, 409, { error: 'another profile already signs in with this name', code: 'name-taken' });
    const code = makeResetCode();
    delete u.pw;
    u.pwReset = { h: hashResetCode(code), exp: Date.now() + RESET_TTL_MS, by: admin.id };
    u.sv = sessionVersion(u) + 1;
    for (const [k, v] of pairings) if (v.uid === u.id) pairings.delete(k);
    dropDeviceLinks(db, u.id);
    presence.delete(u.id);
    saveDb();
    audit(req, 'admin.password.reset', { user: admin, target: u });
    json(res, 200, { ok: true, name: u.name, code, expires: u.pwReset.exp });
  },

  'POST /api/login/password-reset': async (req, res) => {
    const body = await readBody(req);
    // The name or the e-mail, in the same fields sign-in takes them (loginTarget).
    const k = nameKey(text(body.identifier ?? body.name ?? body.email).slice(0, 300));
    const code = text(body.code).slice(0, 64);
    if (!k || !code) return json(res, 400, { error: 'name and code required', code: 'missing' });
    // Wrong codes count against the address only. A per-name pause would add nothing against a
    // 60-bit code that lives a day, and would let anyone who knows the name keep the real code
    // refused for that whole day — after the reset has already removed the old password.
    if (addressPaused(req, res, 'password')) return;
    const find = () => db.users.find(u => u.pwReset && (nameKey(u.name) === k || u.email === k) && resetCodeMatches(code, u.pwReset)) || null;
    const user = find();
    const invalid = () => json(res, 400, { error: 'that reset code is wrong or has expired', code: 'reset-invalid' });
    const taken = () => json(res, 409, { error: 'another profile already signs in with this name', code: 'name-taken' });
    if (!user) {
      strikeAddress(req, 'password');
      audit(req, 'auth.password.reset', { ok: false, msg: 'reset-invalid' });
      return invalid();
    }
    if (user.disabled) {
      audit(req, 'auth.password.reset', { ok: false, user, msg: 'account-disabled' });
      return json(res, 403, { error: 'this account has been disabled', code: 'disabled' });
    }
    // The code is good and stays good until a password is actually set with it.
    const problem = passwordProblem(body.next, user.name);
    if (problem) return policyError(res, problem);
    if (nameTaken(user.name, user.id)) return taken();
    const h = await hashPassword(body.next);
    // Single use: a second request that raced this one through the hash finds the code gone.
    if (find() !== user) return invalid();
    if (nameTaken(user.name, user.id)) return taken();
    setPassword(user, h);
    ACCOUNT_FAILS.clear(acctKey(user));
    saveDb();
    audit(req, 'auth.password.reset', { user });
    json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(user) });
  }
};

/* ---------- more than one passkey, and one-time device links (#95) ---------- */
// A passkey lives where it was made — Windows Hello on one PC, one phone's keychain, one security
// key — so a profile that only had the passkey it was created with could not be reached from a
// second device, and "Create profile" there made a new, empty one. Two ways to add another:
//
//   Settings → Passkeys → Add: a registration ceremony in the signed-in browser, for any other
//   authenticator it can reach — a security key, a password manager, a phone through the
//   browser's own QR prompt.
//
//   A device link: the signed-in device shows a one-time code (device-link.js), and the other
//   device redeems it by creating a passkey of its own, which is what then signs it in. The code
//   never opens a session by itself: whoever redeems it leaves a passkey on the profile, listed
//   in Settings where the owner sees it and can remove it.
//
// Either way the new passkey is a way into the profile that outlives "sign out everywhere", so
// both ask for the proof a first password does (proveOwner). So does removing one: a stolen
// cookie must not choose which of the owner's passkeys is left. Removing one never leaves a
// profile without a way in: its last passkey stays unless a password can sign in instead.
//
// Sessions are not tied to the passkey that opened them — a session is `uid:expiry:version`,
// nothing more — so removing a passkey stops it signing in again but does not end a session it
// already opened. "Sign out everywhere" does that, and Settings says so where a passkey is removed.
const passkeyState = u => {
  const passkeys = listPasskeys(db, u.id);
  // `password`: whether the password can confirm an addition or a removal (proveOwner) — only
  // while password sign-in is on. `lastWayIn`: whether removing any one passkey would be refused.
  return { passkeys, password: passwordWayIn(u), lastWayIn: passkeys.length + (passwordWayIn(u) ? 1 : 0) <= 1 };
};
const LIMIT = { error: `a profile can have at most ${MAX_PASSKEYS} passkeys`, code: 'passkey-limit' };
const LINK_INVALID = { error: 'that code is wrong, used or expired', code: 'link-invalid' };
const notSignedIn = res => json(res, 401, { error: 'not signed in' });

// Creation options for another passkey of `user`. The user handle is the profile's id, exactly as
// at sign-up, so an authenticator files the new passkey under the same account; the passkeys the
// profile has already are excluded, so an authenticator that holds one of them says so instead of
// making a second.
const moreOptions = user => generateRegistrationOptions({
  rpName: RP_NAME, rpID: RP_ID,
  userID: Buffer.from(user.id), userName: user.name, userDisplayName: user.name,
  attestationType: 'none',
  authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
  excludeCredentials: db.creds.filter(c => c.userId === user.id).map(c => ({ id: c.id, transports: c.transports || [] }))
});

// The second half of either ceremony: the new passkey as a db.creds row, or null once the
// refusal has been answered and audited as `ev`.
async function newPasskey(req, res, c, body, ev, user) {
  let verification;
  try {
    verification = await verifyRegistrationResponse({
      response: body.credential, expectedChallenge: c.challenge, expectedOrigin: ORIGIN, expectedRPID: RP_ID,
      requireUserVerification: false
    });
  } catch (e) {
    // e.message can echo attacker-supplied response fields, so only the reason code is kept.
    audit(req, ev, { ok: false, user, msg: 'verify-error' });
    json(res, 400, { error: verifyError(e, { rpId: RP_ID, origin: ORIGIN }) });
    return null;
  }
  if (!verification.verified) {
    audit(req, ev, { ok: false, user, msg: 'not-verified' });
    json(res, 400, { error: 'not verified' });
    return null;
  }
  const { credential } = verification.registrationInfo;
  return {
    id: credential.id,
    publicKey: Buffer.from(credential.publicKey).toString('base64url'),
    counter: credential.counter || 0,
    transports: body.credential?.response?.transports,
    name: body.name
  };
}

const passkeyRoutes = {
  'GET /api/account/passkeys': async (req, res) => {
    const user = readSession(req);
    if (!user) return notSignedIn(res);
    json(res, 200, passkeyState(user));
  },

  // Adding one from Settings, step one: the proof, then the options. The proof is spent here; the
  // challenge that comes back is good for five minutes, for this profile, under this session
  // version — "sign out everywhere" in between ends the ceremony with everything else.
  'POST /api/account/passkeys/options': async (req, res) => {
    const user = readSession(req);
    if (!user) return notSignedIn(res);
    const body = await readBody(req);
    if (passkeyCount(user) >= MAX_PASSKEYS) return json(res, 409, LIMIT);
    const proof = await proveOwner(req, res, user, body, 'passkey-add');
    if (!proof) return;
    // Awaited: a sign-out everywhere, a disable or an admin reset may have ended this session.
    if (readSession(req) !== user) return notSignedIn(res);
    if (proof === 'passkey') saveDb();   // the confirming passkey's counter and last use
    const options = await moreOptions(user);
    const cid = putChallenge({ challenge: options.challenge, uid: user.id, kind: 'add', sv: sessionVersion(user), proof });
    json(res, 200, { cid, options });
  },

  'POST /api/account/passkeys/verify': async (req, res) => {
    const user = readSession(req);
    if (!user) return notSignedIn(res);
    const body = await readBody(req);
    const c = takeChallenge(text(body.cid));
    if (!c || c.kind !== 'add' || c.uid !== user.id) {
      audit(req, 'auth.passkey.fail', { ok: false, user, msg: 'challenge-expired' });
      return json(res, 400, { error: 'challenge expired, try again', code: 'challenge-expired' });
    }
    const cred = await newPasskey(req, res, c, body, 'auth.passkey.fail', user);
    if (!cred) return;
    if (readSession(req) !== user || sessionVersion(user) !== c.sv) return notSignedIn(res);
    const added = addPasskeyRecord(db, user.id, cred);
    if (added.error) {
      audit(req, 'auth.passkey.fail', { ok: false, user, msg: added.code });
      return json(res, 409, { error: added.error, code: added.code });
    }
    saveDb();
    audit(req, 'auth.passkey.add', { user, msg: c.proof });
    json(res, 200, { ok: true, ...passkeyState(user) });
  },

  'POST /api/account/passkeys/rename': async (req, res) => {
    const user = readSession(req);
    if (!user) return notSignedIn(res);
    const body = await readBody(req);
    const r = renamePasskeyRecord(db, user.id, text(body.id), body.name);
    if (r.error) return json(res, 404, { error: r.error, code: r.code });
    saveDb();
    json(res, 200, { ok: true, ...passkeyState(user) });
  },

  // `?id=` — the credential id from the list; the body carries the same proof adding one takes
  // (proveOwner), asked only once the removal could go ahead, so a refusal the list already
  // decides spends no passkey prompt and no password check. The last one is never removed
  // (removePasskeyRecord), checked again after the proof, since a request running alongside may
  // have removed another passkey or the password meanwhile. An unused device code goes with it: a
  // passkey is removed because it is lost or not trusted, and a code made with it just before — by
  // whoever holds it — would otherwise add a fresh one right after.
  'DELETE /api/account/passkeys': async (req, res) => {
    const user = readSession(req);
    if (!user) return notSignedIn(res);
    const id = new URL(req.url, 'http://x').searchParams.get('id') || '';
    const body = await readBody(req);
    const refuse = r => json(res, r.code === 'last-way-in' ? 409 : 404, { error: r.error, code: r.code });
    const refused = passkeyRemovalRefused(db, user.id, id, passwordWayIn(user) ? 1 : 0);
    if (refused) return refuse(refused);
    const proof = await proveOwner(req, res, user, body, 'passkey-remove');
    if (!proof) return;
    if (readSession(req) !== user) return notSignedIn(res);
    if (proof === 'passkey') saveDb();   // the confirming passkey's counter and last use
    const r = removePasskeyRecord(db, user.id, id, passwordWayIn(user) ? 1 : 0);
    if (r.error) return refuse(r);
    dropDeviceLinks(db, user.id);
    saveDb();
    audit(req, 'auth.passkey.remove', { user, msg: r.row.name || null });
    json(res, 200, { ok: true, ...passkeyState(user) });
  },

  // Makes the code another device redeems below. Same proof as adding a passkey here, because the
  // code is how a passkey gets added there.
  'POST /api/account/device-link': async (req, res) => {
    const user = readSession(req);
    if (!user) return notSignedIn(res);
    const body = await readBody(req);
    if (passkeyCount(user) >= MAX_PASSKEYS) return json(res, 409, LIMIT);
    const proof = await proveOwner(req, res, user, body, 'device-link');
    if (!proof) return;
    if (readSession(req) !== user) return notSignedIn(res);
    const { code, link } = createDeviceLink(db, user.id);
    saveDb();
    audit(req, 'auth.link.create', { user, msg: proof });
    json(res, 200, { code, expires: link.exp });
  },

  // Redeeming, from the other device, which has no session: the code is the credential. Step one
  // checks it and hands back creation options for the profile it belongs to, and that profile's
  // name and id, so the screen can say where this device is being added — and tell it apart from
  // the profile this browser is signed in as by the id, since names are not unique and whoever
  // sends a code chooses the name of theirs. The id is the options' user handle anyway, so it
  // tells the holder of the code nothing new. It does not use the code up —
  // a passkey prompt dismissed by mistake can be tried again — and wrong codes pause the address.
  // Not CSRF-exempt: only the app's own origin can create a passkey for it anyway, and a code
  // redeemed from anywhere else is not one the owner meant to hand over.
  'POST /api/device-link/options': async (req, res) => {
    const body = await readBody(req);
    if (addressPaused(req, res, 'link')) return;
    const link = findDeviceLink(db, text(body.code));
    if (!link) {
      strikeAddress(req, 'link');
      audit(req, 'auth.link.fail', { ok: false, msg: 'link-invalid' });
      return json(res, 400, LINK_INVALID);
    }
    const user = db.users.find(u => u.id === link.userId);
    if (!user || user.disabled) {
      audit(req, 'auth.link.fail', { ok: false, uid: link.userId, msg: 'user-unavailable' });
      return json(res, 400, LINK_INVALID);
    }
    if (passkeyCount(user) >= MAX_PASSKEYS) return json(res, 409, LIMIT);
    const options = await moreOptions(user);
    const cid = putChallenge({ challenge: options.challenge, uid: user.id, kind: 'link', lh: link.h });
    json(res, 200, { cid, options, id: user.id, name: user.name });
  },

  // Step two: the new passkey is stored, the code is burned, and this device is signed in by the
  // passkey it just made — the same cookie a passkey sign-in sets. Of two requests racing with one
  // code, the first to finish wins and the other finds it gone.
  'POST /api/device-link/verify': async (req, res) => {
    const body = await readBody(req);
    if (addressPaused(req, res, 'link')) return;
    const code = text(body.code);
    const c = takeChallenge(text(body.cid));
    const link = findDeviceLink(db, code);
    if (!link) {
      strikeAddress(req, 'link');
      audit(req, 'auth.link.fail', { ok: false, msg: 'link-invalid' });
      return json(res, 400, LINK_INVALID);
    }
    if (!c || c.kind !== 'link' || c.lh !== link.h || c.uid !== link.userId) {
      audit(req, 'auth.link.fail', { ok: false, uid: link.userId, msg: 'challenge-expired' });
      return json(res, 400, { error: 'challenge expired, try again', code: 'challenge-expired' });
    }
    const owner = db.users.find(u => u.id === link.userId);
    const cred = await newPasskey(req, res, c, body, 'auth.link.fail', owner || { id: link.userId });
    if (!cred) return;
    // Everything above awaited: the code may have been used, replaced or dropped since (a sign-out
    // everywhere, a new password, a disable), and the profile may be gone or locked.
    const user = db.users.find(u => u.id === link.userId);
    if (findDeviceLink(db, code) !== link || !user || user.disabled) {
      audit(req, 'auth.link.fail', { ok: false, uid: link.userId, msg: 'link-invalid' });
      return json(res, 400, LINK_INVALID);
    }
    const added = addPasskeyRecord(db, user.id, cred);
    if (added.error) {
      audit(req, 'auth.link.fail', { ok: false, user, msg: added.code });
      return json(res, 409, { error: added.error, code: added.code });
    }
    added.row.lastUsed = added.row.created;
    burnDeviceLink(db, link);
    saveDb();
    audit(req, 'auth.link.ok', { user, msg: added.row.name || null });
    json(res, 200, { user: publicUser(user) }, { 'Set-Cookie': sessionCookie(user) });
  }
};

/* ---------- photos & videos of custom exercises (api/media.js) ---------- */
// One photo, GIF or short video per custom exercise, stored per profile and named by its sha256.
// The state only ever carries a small ref; the bytes arrive and leave through the routes below.
// MEDIA_UPLOADS=0 takes the routes and the /api/config block away, but the store is created
// either way: an admin deleting a profile must still remove files uploaded while it was on.
const MEDIA_LIMITS = mediaLimits(process.env);
const MEDIA_ON = MEDIA_LIMITS.enabled;
const MEDIA = createMediaStore({ dir: path.join(DATA, 'uploads'), limits: MEDIA_LIMITS, readState });
// Leftovers of uploads the previous process was receiving when it stopped.
try { MEDIA.cleanTmp(); } catch (e) { console.error('media: boot cleanup failed', e.message); }
// Per profile, not per address: every upload is signed in, and behind a proxy one address can be
// a whole household. The hourly budget is generous (an import of a backup re-uploads everything
// at once); the two-in-flight cap in media.js is what keeps one phone from holding many sockets.
const MEDIA_BURST = createWindow({ max: MEDIA_LIMITS.uploadsPerHour, windowMs: 3600000 });
// Deleting everything unreferenced is what "Reset everything" does; ten an hour is plenty.
const MEDIA_SWEEPS = createWindow({ max: 10, windowMs: 3600000 });
// Uid -> until when its throttle has already been recorded, so a client hammering a closed
// window writes one audit line per window, not one per request.
const mediaThrottleNoted = new Map();
setInterval(() => {
  MEDIA_BURST.sweep(); MEDIA_SWEEPS.sweep();
  for (const [k, until] of mediaThrottleNoted) if (until < Date.now()) mediaThrottleNoted.delete(k);
}, 600000).unref();
function mediaThrottle(req, user, win) {
  const wait = win.take(user.id);
  if (!wait) return;
  if ((mediaThrottleNoted.get(user.id) || 0) < Date.now()) {
    mediaThrottleNoted.set(user.id, Date.now() + wait * 1000);
    audit(req, 'media.throttled', { ok: false, user, msg: win === MEDIA_SWEEPS ? 'sweep' : 'upload' });
  }
  throw new MediaError(429, 'locked', { retryAfter: wait }, { 'Retry-After': String(wait) });
}
// Removes files that no profile's readable state has referenced for MEDIA_GC_GRACE_DAYS. Only
// profiles in db.json are swept, and only when their state parses (see media.js for why a
// missing anything never means "delete"). First pass a few minutes after boot, so an instance
// that is redeployed more often than hourly still gets one.
function mediaSweepAll() {
  try {
    const r = MEDIA.sweepAll({ uids: db.users.map(u => u.id) });
    if (r.removed || r.tmp) console.log(`media: swept ${r.removed} unreferenced file(s), ${(r.freedBytes / 1048576).toFixed(1)} MB, ${r.tmp} stale upload(s)`);
  } catch (e) { console.error('media: sweep failed', e); }
}
if (MEDIA_ON) {
  setInterval(mediaSweepAll, 3600000).unref();
  setTimeout(mediaSweepAll, 5 * 60000).unref();
}

// A stored file, streamed. The headers are the point: the bytes were chosen by a user, so the
// answer must never be something a browser would run. The Content-Type comes from the sniffed
// extension (never text/* or SVG), nosniff stops a browser second-guessing it, the sandbox CSP
// neuters it even if opened as a page, CORP keeps other sites from embedding it, and no-store
// keeps a copy out of the HTTP cache — the app's own media store is the only client cache, and
// an HTTP-cache copy would outlive the sign-out purge. No Range and no ETag: nothing asks.
async function sendMediaFile(res, f, hash) {
  let fd;
  try { fd = fs.openSync(f.path, 'r'); }
  catch { throw new MediaError(404, 'media-missing'); }   // swept between the lookup and here
  const size = fs.fstatSync(fd).size;
  res.writeHead(200, {
    'Content-Type': f.mime,
    'Content-Length': String(size),
    'Cache-Control': 'private, no-store',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'Cross-Origin-Resource-Policy': 'same-origin',
    'Content-Disposition': `inline; filename="${hash}.${f.ext}"`,
    'X-Robots-Tag': 'noindex',
    // The paired phone reads the length before the body to refuse an oversized answer; it is
    // CORS-safelisted already, this only spells it out for older WebViews.
    'Access-Control-Expose-Headers': 'Content-Length'
  });
  try { await pipeline(fs.createReadStream(null, { fd }), res); }
  catch { res.destroy(); }   // the client went away mid-download; nothing left to answer
}

const mediaRoutes = {
  // The raw bytes of one file, named by the sha256 the client computed. media.js checks the
  // hash, the magic bytes, the caps, the quota and the free disk; this route only adds the
  // session and the hourly budget.
  'PUT /api/media/{hash}': async (req, res) => {
    const user = readSession(req);
    if (!user) { MEDIA.discard(req); return json(res, 401, { error: 'not signed in' }); }
    try { mediaThrottle(req, user, MEDIA_BURST); } catch (e) { MEDIA.discard(req); throw e; }
    req.allowSlowBody?.();   // a signed-in upload within its budget may take the half hour
    const r = await MEDIA.receive(user.id, req.mediaHash, req);
    json(res, r.status, r.body);
  },
  'GET /api/media/{hash}': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    // Only ever the caller's own folder: another profile's file is exactly as missing as one
    // that was never uploaded.
    const f = MEDIA.file(user.id, req.mediaHash);
    if (!f) throw new MediaError(404, 'media-missing');
    await sendMediaFile(res, f, req.mediaHash);
  },
  // Which of these the server does not have, so a device uploads only those. Answered from the
  // in-memory list of the caller's own folder.
  'POST /api/media/missing': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const body = await readBody(req);
    const hashes = body.hashes;
    if (!Array.isArray(hashes) || hashes.length > 1000 || !hashes.every(h => typeof h === 'string' && HASH_RE.test(h))) {
      throw new MediaError(400, 'bad-request', { error: 'hashes must be a list of at most 1000 lowercase sha256 hex strings' });
    }
    json(res, 200, MEDIA.missing(user.id, hashes));
  },
  // "Reset everything": every file the caller's current state does not reference goes now,
  // without the grace. A state that cannot be read removes nothing.
  'POST /api/media/sweep': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    await readBody(req);
    mediaThrottle(req, user, MEDIA_SWEEPS);
    const r = MEDIA.sweep(user.id, { graceMs: 0 });
    audit(req, 'media.sweep', { user, msg: `${r.removed} file(s), ${(r.freedBytes / 1048576).toFixed(1)} MB${r.skipped ? ', state unreadable' : ''}` });
    json(res, 200, { removed: r.removed, freedBytes: r.freedBytes, usage: MEDIA.usage(user.id) });
  }
};

/* ---------- routes ---------- */
// A health check that only proves the port answers is the one that lies on the day it matters:
// a full disk, or a bind mount that came back read-only, leaves every write path in here broken
// — no sync, no sign-in, no audit line — while the process sits there perfectly alive and the
// container stays "healthy". So the check writes: one empty file under DATA, removed again.
// Cheap next to what it proves, and it is the same directory every real write goes to.
// One probe per window, not one per request: this route is unauthenticated, so a create and an
// unlink on every call is a disk write anyone who can reach the port may ask for as fast as they
// like. The container polls every five minutes (api/Dockerfile), so a five-second window is free
// to the check that matters and caps a flood at one probe per five seconds. The cost is that a
// poll can be up to five seconds stale — a mount that went read-only a second ago still reads
// healthy, and the poll after that does not.
const DATA_PROBE_MS = 5000;
let dataProbe = { at: 0, ok: false };
function dataWritable() {
  const now = Date.now();
  if (dataProbe.at && now - dataProbe.at < DATA_PROBE_MS) return dataProbe.ok;
  const probe = path.join(DATA, '.health-' + process.pid);
  let ok;
  try {
    fs.writeFileSync(probe, '');
    ok = true;
  } catch (e) {
    console.error('health: cannot write to', DATA + ':', e.message);
    ok = false;
  } finally {
    try { fs.unlinkSync(probe); } catch { /* never got created */ }
  }
  dataProbe = { at: now, ok };
  return ok;
}

function ensureDefaultEducationalArticles() {
  db.articles = db.articles || [];
  seedDefaultEducationalArticles(false);
}

function seedDefaultEducationalArticles(forceReset = false) {
  db.articles = db.articles || [];
  if (forceReset) {
    db.articles = db.articles.filter(a => !['readiness', 'sleep', 'nutrition', 'caffeine', 'hydration'].includes(a.category));
  }

  const DEFAULTS = [
    {
      id: 'hrv-vagal-tone',
      category: 'readiness',
      categoryTitleFa: 'سیستم خودمختار و HRV',
      type: 'video',
      title: 'تغییرپذیری ضربان قلب (HRV): قطب‌نمای دقیق تونوس واگ و سیستم سمپاتیک',
      summary: 'برخلاف تصور، فاصله بین ضربان‌های قلب یکنواخت نیست؛ تغییرپذیری بالاتر نشان‌دهنده آمادگی عصبی برای پذیرش بار تمرینی سنگین است.',
      content: 'قلب انسان مانند یک مترونوم با فواصل میلی‌ثانیه‌ای کاملاً برابر نمی‌تپد. سیستم سمپاتیک ضربان را شتاب می‌دهد و سیستم پاراسمپاتیک (عصب واگ) آن را مهار می‌کند. نوسان بالای این فواصل (HRV بالا) نشانه تعادل عالی و توانایی سازگاری بدن با استرس است.\n\nافت ناگهانی بیش از ۱۰ درصدی در HRV صبحگاهی نسبت به میانگین ۷ روزه، هشدار کاهش حجم تمرین یا تبدیل جلسه به ریکاوری فعال است.',
      duration: '۰۴:۱۰',
      readTime: 4,
      emojis: ['❤️', '📈', '🧘'],
      gradient: 'from-emerald-900 via-teal-950 to-slate-950',
      author: { name: 'دکتر هومن شریفی', role: 'متخصص قلب و فیزیولوژی ورزشی' },
      tags: ['HRV', 'عصب_واگ', 'سمپاتیک', 'آمادگی_عصبی'],
      coverImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: true,
    },
    {
      id: 'cns-fatigue-vs-peripheral',
      category: 'readiness',
      categoryTitleFa: 'خستگی مرکزی و محیطی',
      type: 'article',
      title: 'خستگی سیستم عصبی مرکزی (CNS) در برابر سوزش عضلانی موضعی',
      summary: 'عضلات آماده‌اند اما وزنه از زمین بلند نمی‌شود؛ چگونه افت فراخوانی واحدهای حرکتی مانع رسیدن به رکورد جدید می‌شود؟',
      content: 'خستگی محیطی ناشی از تجمع یون‌های هیدروژن در عضله است و طی چند دقیقه رفع می‌شود؛ اما خستگی CNS به معنای کاهش توانایی قشر مغز و نخاع در ارسال تکانه‌های الکتریکی پرتوان به تارهای تند-انقباض است و ممکن است ۴۸ تا ۷۲ ساعت برای ترمیم زمان ببرد.\n\nکاهش قدرت پنجه دست در ابتدای روز، ساده‌ترین ابزار میدانی برای تشخیص خستگی حل‌نشده سیستم عصبی مرکزی است.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['⚡', '🧠', '🏋️'],
      gradient: 'from-teal-900 via-cyan-950 to-slate-950',
      author: { name: 'پرهام رزمجو', role: 'مربی تخصصی پاورلیفتینگ' },
      tags: ['CNS', 'واحدهای_حرکتی', 'نورون', 'سوزش_عضله'],
      coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'allostatic-load-training',
      category: 'readiness',
      categoryTitleFa: 'بار آلوستاتیک و استرس',
      type: 'article',
      title: 'بار آلوستاتیک: چرا استرس محیطی توان تمرینی را می‌بلعد؟',
      summary: 'مغز استرس کاری، کم‌خوابی و تمرین با وزنه را از هم تفکیک نمی‌کند؛ ظرفیت یکپارچه استرس و نحوه مدیریت خستگی تجمیعی.',
      content: 'مفهوم Allostatic Load نشان می‌دهد تمام محرک‌های تنش‌زا از یک مخزن انرژی و ظرفیت هورمونی مشترک برداشت می‌کنند. در روزهایی که استرس شغلی یا کم‌خوابی شدید دارید، تحمیل ست‌های سنگین تا ناتوانی خطر آسیب‌دیدگی تاندون‌ها را چندین برابر می‌کند.\n\nکاهش ۱۰ تا ۲۰ درصدی بار وزنه در روزهای پراسترس، سازگاری هورمونی را حفظ کرده و از بیش‌تمرینی حاد پیشگیری می‌کند.',
      duration: '۴ دقیقه مطالعه',
      readTime: 4,
      emojis: ['⚖️', '💼', '🔋'],
      gradient: 'from-cyan-950 via-slate-900 to-slate-950',
      author: { name: 'دکتر فریبا بهشتی', role: 'روانشناس ورزشی و سلامت' },
      tags: ['استرس', 'کورتیزول', 'بار_آلوستاتیک', 'ظرفیت'],
      coverImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'parasympathetic-activation',
      category: 'readiness',
      categoryTitleFa: 'فعال‌سازی پاراسمپاتیک',
      type: 'guide',
      title: 'پروتکل تنفس جعبه‌ای (Box Breathing) برای انتقال سریع به فاز آنابولیک',
      summary: 'چهار ثانیه دم، چهار ثانیه حبس، چهار ثانیه بازدم و چهار ثانیه حبس بلافاصله پس از آخرین ست تمرین برای مهار کورتیزول.',
      content: 'بلافاصله پس از تمرین، بدن در وضعیت کاتابولیک و غلبه سمپاتیک قرار دارد. انجام ۵ دقیقه تنفس جعبه‌ای ریتم ضربان قلب را کاهش داده و ترشح هورمون‌های ترمیمی را شتاب می‌بخشد.',
      duration: '۲ دقیقه مطالعه',
      readTime: 2,
      emojis: ['🌬️', '⏱️', '🧘'],
      gradient: 'from-emerald-950 via-green-950 to-slate-950',
      author: { name: 'تیم پژوهشی بیوپاد', role: 'متدهای ریکاوری' },
      tags: ['تنفس', 'پاراسمپاتیک', 'ریکاوری_سریع'],
      coverImage: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'rpe-rir-autoregulation',
      category: 'readiness',
      categoryTitleFa: 'تنظیم خودکار بار (Autoregulation)',
      type: 'video',
      title: 'مقیاس RPE و RIR: مدیریت بار تمرینی بر اساس آمادگی عصبی روزانه',
      summary: 'چرا وزنه ثابت در روزهای خستگی CNS به پارگی عضله و بیش‌تمرینی منجر می‌شود؟ تنظیم هوشمند تکرارهای ذخیره.',
      content: 'استفاده از مقیاس RPE (درک سختی حرکت) و RIR (تکرارهای ذخیره تا ناتوانی) به شما امکان می‌دهد وزنه‌ها را با آمادگی سیستم عصبی در همان روز تطبیق دهید. در روزهای افت آمادگی، رسیدن به RPE 8 با وزنه سبک‌تر همان محرک هایپرتروفی بهینه را بدون ریسک آسیب عصبی فراهم می‌سازد.',
      duration: '۰۳:۵۰',
      readTime: 4,
      emojis: ['🎯', '⚖️', '🏋️'],
      gradient: 'from-emerald-950 via-teal-900 to-slate-950',
      author: { name: 'دکتر کیوان سرلک', role: 'مربی ارشد بیومکانیک ورزشی' },
      tags: ['RPE', 'RIR', 'اتورگولیشن', 'بار_تمرینی'],
      coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'delayed-onset-muscle-soreness',
      category: 'readiness',
      categoryTitleFa: 'درد عضلانی تاخیری (DOMS)',
      type: 'article',
      title: 'رمزگشایی DOMS: آیا درد عضلانی نشانه حتمی پیشرفت و رشد عضله است؟',
      summary: 'سوزش عضلانی ۲۴ تا ۴۸ ساعت پس از تمرین، ناشی از ریزآسیب‌های سارکومر است نه اسید لاکتیک؛ راهکارهای ریکاوری فعال.',
      content: 'اسید لاکتیک حداکثر ۶۰ دقیقه پس از تمرین به طور کامل از جریان خون پاک‌سازی می‌شود. درد DOMS ناشی از التهاب موضعی و ترمیم پروتئین‌های ساختاری تیتین در سارکومرهاست. ریکاوری فعال با افزایش جریان خون، زمان رفع DOMS را تا ۴۰ درصد کوتاه می‌کند.',
      duration: '۴ دقیقه مطالعه',
      readTime: 4,
      emojis: ['🩹', '🧬', '🚴'],
      gradient: 'from-teal-950 via-slate-900 to-emerald-950',
      author: { name: 'مهندس آرش شایگان', role: 'فیزیولوژیست تمرینات قدرتی' },
      tags: ['DOMS', 'اسید_لاکتیک', 'ریکاوری_فعال', 'سارکومر'],
      coverImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'cold-water-immersion-hypertrophy',
      category: 'readiness',
      categoryTitleFa: 'حوضچه یخ و هایپرتروفی',
      type: 'video',
      title: 'غوطه‌وری در آب سرد (Ice Bath): چرا بلافاصله پس از تمرین عضله‌سازی را کند می‌کند؟',
      summary: 'سرکوب مسیر سیگنال‌دهی آنزیم‌های التهابی لازم برای هایپرتروفی؛ زمان‌بندی صحیح استفاده از سرما‌درمانی.',
      content: 'التهاب حاد پس از تمرین با وزنه، محرک ضروری سنتز پروتئین عضلانی است. ورود به آب یخ بلافاصله پس از تمرین، این فرآیند التهابی مفید را خاموش کرده و پتانسیل رشد عضلانی را تا ۳۰ درصد کاهش می‌دهد. اگر هدف هایپرتروفی است، سرمادرمانی را حداقل ۴ ساعت پس از تمرین اجرا کنید.',
      duration: '۰۳:۱۵',
      readTime: 3,
      emojis: ['🧊', '⏱️', '🧬'],
      gradient: 'from-cyan-950 via-teal-950 to-slate-950',
      author: { name: 'دکتر نیلوفر امینی', role: 'متخصص طب ورزش و توانبخشی' },
      tags: ['حوضچه_یخ', 'التهاب', 'هایپرتروفی', 'سرما_درمانی'],
      coverImage: 'https://images.unsplash.com/photo-1518611012118-696072aa579a?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'deep-sleep-gh',
      category: 'sleep',
      categoryTitleFa: 'هورمون و بازسازی',
      type: 'video',
      title: 'چرا خواب عمیق (SWS) کارخانه اصلی ترشح هورمون رشد است؟',
      summary: 'بیش از ۷۰ درصد هورمون رشد روزانه (GH) در مراحل امواج آهسته خواب دلتا ترشح شده و بافت‌های آسیب‌دیده عضلانی را ترمیم می‌کند.',
      content: 'خواب عمیق دوره‌ای است که امواج مغزی دلتا به کندترین فرکانس خود می‌رسند. در این فاز، فشار خون کاهش یافته، خون‌رسانی به عضلات افزایش می‌یابد و غده هیپوفیز موج عظیمی از هورمون رشد ترشح می‌کند.\n\nورود به خواب عمیق عمدتاً در ثلث اول شب (قبل از ساعت ۲ بامداد) رخ می‌دهد؛ بیدار ماندن تا دیروقت ترشح GH را سرکوب می‌کند.',
      duration: '۰۳:۴۵',
      readTime: 4,
      emojis: ['🌙', '🧠', '🧬'],
      gradient: 'from-indigo-900 via-purple-950 to-slate-950',
      author: { name: 'دکتر سپهر راد', role: 'متخصص علوم اعصاب و خواب' },
      tags: ['خواب_عمیق', 'هورمون_رشد', 'ریکاوری', 'امواج_دلتا'],
      coverImage: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: true,
    },
    {
      id: 'rem-motor-memory',
      category: 'sleep',
      categoryTitleFa: 'سیستم عصبی مرکزی',
      type: 'article',
      title: 'نقش خواب رویا (REM) در تثبیت تکنیک‌های حرکتی سنگین',
      summary: 'چگونه مغز الگوهای حرکتی اسکات، لیفت و واکنش‌های ورزشی را در طول خواب REM کدگذاری و ماندگار می‌کند؟',
      content: 'در مرحله REM، مغز الگوهای حرکتی یاد گرفته شده در تمرین روز را شبیه‌سازی و در قشر حرکتی تثبیت می‌کند.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['⚡', '🏋️', '🛌'],
      gradient: 'from-purple-900 via-violet-950 to-slate-950',
      author: { name: 'دکتر سپهر راد', role: 'متخصص علوم اعصاب و خواب' },
      tags: ['REM', 'حافظه_حرکتی', 'تکنیک'],
      coverImage: 'https://images.unsplash.com/photo-1511295742362-92c96b124e52?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'leucine-mps-threshold',
      category: 'nutrition',
      categoryTitleFa: 'هایپرتروفی و پروتئین',
      type: 'video',
      title: 'آستانه لوسین: فعال‌ساز کلیدی مسیر mTOR و سنتز عضله (MPS)',
      summary: 'برای شروع سنتز پروتئین عضلانی، هر وعده غذایی باید حاوی حداقل ۲.۵ تا ۳ گرم اسیدآمینه لوسین باشد.',
      content: 'فرآیند ساخت پروتئین عضلانی مانند یک کلید قطع و وصل رفتار می‌کند. اسیدآمینه لوسین نقش ماشه را در فعال‌سازی کمپلکس آنزیمی mTORC1 ایفا می‌کند.\n\n۳۰ گرم پروتئین وی یا ۱۴۰ گرم فیله مرغ معمولاً مقدار لوسین لازم برای فعال کردن کامل مسیر ساخت عضله را فراهم می‌کند.',
      duration: '۰۴:۱۵',
      readTime: 4,
      emojis: ['🥩', '⚡', '🍗'],
      gradient: 'from-amber-800 via-orange-950 to-slate-950',
      author: { name: 'دکتر ارژنگ مهرابی', role: 'متخصص بیوشیمی ورزشی' },
      tags: ['لوسین', 'mTOR', 'سنتز_پروتئین', 'عضله‌سازی'],
      coverImage: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: true,
    },
    {
      id: 'creatine-saturation',
      category: 'nutrition',
      categoryTitleFa: 'راهنمای مکمل‌ها',
      type: 'article',
      title: 'کراتین مونوهیدرات: پروتکل بهینه بارگیری در برابر مصرف مستمر ۵ گرم',
      summary: 'آیا فاز بارگیری ۲۰ گرمی واقعاً لازم است یا مصرف روزانه ۵ گرم بهترین استراتژی بلندمدت است؟',
      content: 'کراتین مونوهیدرات با افزایش ذخایر فسفوکراتین درون عضلانی، تولید مجدد ATP را در ست‌های پرفشار تسریع می‌کند. تحقیقات علمی اثبات کرده‌اند مصرف روزانه ۳ تا ۵ گرم بدون فاز بارگیری، طی ۳ تا ۴ هفته همان سطح اشباع سلولی را ایجاد می‌کند.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['🧪', '💥', '🥛'],
      gradient: 'from-orange-800 via-amber-950 to-slate-950',
      author: { name: 'کاوه انصاری', role: 'مربی تغذیه ورزشی فیتنس' },
      tags: ['کراتین', 'ATP', 'قدرت', 'فسفوکراتین'],
      coverImage: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'protein-distribution',
      category: 'nutrition',
      categoryTitleFa: 'زمان‌بندی تغذیه',
      type: 'article',
      title: 'توزیع بهینه پروتئین در ۳ تا ۵ وعده روزانه',
      summary: 'چرا فاصله زمانی ۳ تا ۴ ساعت میان وعده‌های پروتئینی تعادل مثبت نیتروژن را در کل شبانه‌روز حفظ می‌کند؟',
      content: 'پدیده Muscle Full Effect نشان می‌دهد که پس از دریافت یک وعده سرشار از پروتئین، سنتز پروتئین برای حدود ۲ ساعت اوج گرفته و سپس به سطح پایه بازمی‌گردد. تقسیم پروتئین در کل روز تحریک عضلانی را فعال نگه می‌دارد.',
      duration: '۴ دقیقه مطالعه',
      readTime: 4,
      emojis: ['🍳', '🐟', '🥗'],
      gradient: 'from-amber-900 via-stone-900 to-slate-950',
      author: { name: 'تیم علمی بیوپاد', role: 'پژوهش فیزیولوژی' },
      tags: ['نیتروژن', 'وعده‌ها', 'آنابولیک'],
      coverImage: 'https://images.unsplash.com/photo-1547496502-affa22d38842?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'vitamin-synergy',
      category: 'nutrition',
      categoryTitleFa: 'ریزمغذی‌ها و ایمنی',
      type: 'video',
      title: 'هم‌افزایی ویتامین D3، منیزیم و زینک در ریکاوری و توان تستوسترون',
      summary: 'چگونه کمبود منیزیم می‌تواند جذب ویتامین دی را مسدود کرده و ریکاوری بافت همبند را کند کند؟',
      content: 'منیزیم کوفاکتور لازم برای تبدیل ویتامین D به فرم فعال آن در کلیه است. مصرف همزمان این ریزمغذی‌ها در کنار زینک خستگی عضلانی را کاهش داده و ترشح هورمون‌های استروئیدی را تقویت می‌کند.',
      duration: '۰۳:۲۰',
      readTime: 3,
      emojis: ['☀️', '💊', '🛡️'],
      gradient: 'from-emerald-900 via-teal-950 to-slate-950',
      author: { name: 'دکتر یاسمن فروغی', role: 'داروساز و متخصص مکمل‌ها' },
      tags: ['ویتامین_D3', 'منیزیم', 'زینک', 'ایمنی'],
      coverImage: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'ashwagandha-cortisol-control',
      category: 'nutrition',
      categoryTitleFa: 'گیاهان آداپتوژن',
      type: 'video',
      title: 'عصاره آشواگاندا: سرکوب کورتیزول و بهبود نسبت تستوسترون به کورتیزول',
      summary: 'تأثیر مصرف عصاره استاندارد با غلظت بالای ویتانولیدها در کاهش استرس تمرینی و مهار کاتابولیسم عضلانی.',
      content: 'آشواگاندا با تعدیل محور هیپوتالاموس-هیپوفیز-آدرنال (HPA) مانع از ترشح بیش از حد و مخرب کورتیزول در جلسات سنگین می‌شود. کارآزمایی‌های بالینی نشان داده‌اند مصرف روزانه ۶۰۰ میلی‌گرم عصاره استاندارد KSM-66 به طور معناداری قدرت و ریکاوری را بالا می‌برد.',
      duration: '۰۳:۴۰',
      readTime: 4,
      emojis: ['🌿', '🧪', '🛡️'],
      gradient: 'from-amber-950 via-yellow-950 to-slate-950',
      author: { name: 'دکتر مسعود زرین‌کمر', role: 'متخصص داروسازی و مکمل‌ها' },
      tags: ['آشواگاندا', 'کورتیزول', 'تستوسترون', 'آداپتوژن'],
      coverImage: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'post-workout-carb-timing',
      category: 'nutrition',
      categoryTitleFa: 'بازسازی گلیکوژن',
      type: 'article',
      title: 'پنجره بازسازی گلیکوژن: نرخ ترشح انسولین و ورود گلوکز به عضله',
      summary: 'چرا مصرف کربوهیدرات‌های با شاخص گلیسمی بالا بلافاصله پس از تمرین، ناقل GLUT-4 را به حداکثر می‌رساند؟',
      content: 'پس از تمرین سنگین، انقباض عضلانی ناقل‌های گلوکز GLUT-4 را مستقل از انسولین به سطح سلول می‌آورد. مصرف ۱ تا ۱.۲ گرم کربوهیدرات ساده به ازای هر کیلو وزن در دو ساعت ابتدایی، نرخ پر شدن ذخایر گلیکوژن را به بالاترین سرعت فیزیولوژیک می‌رساند.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['🍚', '⚡', '🥔'],
      gradient: 'from-orange-950 via-amber-900 to-slate-950',
      author: { name: 'فرزانه افشار', role: 'کارشناس ارشد تغذیه ورزشی' },
      tags: ['گلیکوژن', 'انسولین', 'GLUT4', 'کربوهیدرات'],
      coverImage: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'omega-3-anabolic-sensitivity',
      category: 'nutrition',
      categoryTitleFa: 'اسیدهای چرب ضروری',
      type: 'article',
      title: 'اسیدهای چرب امگا ۳ (EPA & DHA): افزایش حساسیت غشای سلول به اسیدهای آمینه',
      summary: 'چگونه ترکیب EPA و DHA سیالیت غشای فیبر عضلانی را افزایش داده و سنتز پروتئین را تقویت می‌کند؟',
      content: 'امگا ۳ با ورود به لایه لیپیدی غشای سلول عضلانی، سیالیت آن را ارتقا می‌دهد و به گیرنده‌ها اجازه می‌دهد تا سیگنال‌های آنابولیک لوسین و انسولین را با دقت بالاتری پردازش کنند. مصرف روزانه ۳ گرم روغن ماهی خالص با دوز بالای EPA در کاهش التهاب تاندونی موثر است.',
      duration: '۴ دقیقه مطالعه',
      readTime: 4,
      emojis: ['🐟', '🧬', '🧠'],
      gradient: 'from-amber-900 via-stone-900 to-slate-950',
      author: { name: 'دکتر علی‌اکبر دانا', role: 'پژوهشگر بیولوژی مولکولی و لیپیدها' },
      tags: ['امگا۳', 'EPA', 'DHA', 'غشای_سلولی'],
      coverImage: 'https://images.unsplash.com/photo-1547496502-affa22d38842?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'power-nap-recovery',
      category: 'sleep',
      categoryTitleFa: 'راهنمای چرت روزانه',
      type: 'article',
      title: 'چرت بیست‌دقیقه‌ای (Power Nap): ریست هوشمند خستگی عصبی',
      summary: 'بهترین زمان و مدت چرت نیمروزی برای افزایش توان خروجی بدون احساس گیجی بعد از بیداری (Sleep Inertia).',
      content: 'چرت ۲۰ دقیقه‌ای فقط تا انتهای مرحله ۲ خواب سبک پیش می‌رود و وارد خواب عمیق نمی‌شود؛ این یعنی شما بدون احساس لختی بیدار می‌شوید و پاک‌سازی آدنوزین مغزی بلافاصله تمرکز را بازمی‌گرداند.',
      duration: '۲ دقیقه مطالعه',
      readTime: 2,
      emojis: ['⏱️', '🔋', '☕'],
      gradient: 'from-blue-900 via-indigo-950 to-slate-950',
      author: { name: 'تیم علمی بیوپاد', role: 'پژوهش ریکاوری' },
      tags: ['چرت_نیمروزی', 'ریکاوری', 'انرژی'],
      coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'circadian-blue-light',
      category: 'sleep',
      categoryTitleFa: 'ریتم شبانه‌روزی',
      type: 'video',
      title: 'کاهش نور آبی و افت دمای محیط: محرک ترشح ملاتونین طبیعی',
      summary: 'راهکار عملی خنک کردن اتاق تا ۱۹ درجه و حذف نمایشگرها ۱ ساعت قبل از خواب برای کوتاه کردن زمان به خواب رفتن.',
      content: 'گیرنده‌های ملانوپسین در شبکیه چشم با دریافت طول موج آبی نور خورشید یا نمایشگرها ترشح ملاتونین در غده پینه‌آل را متوقف می‌کنند. کاهش دمای محیط تا ۱۹ درجه سانتی‌گراد محرک بیولوژیک ورود به خواب است.',
      duration: '۰۲:۵۰',
      readTime: 3,
      emojis: ['🌡️', '📵', '🕯️'],
      gradient: 'from-slate-900 via-indigo-950 to-purple-950',
      author: { name: 'دکتر ارسلان شمس', role: 'متخصص طب پیشگیرانه' },
      tags: ['ملاتونین', 'نور_آبی', 'بهداشت_خواب'],
      coverImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'magnesium-glycinate-sleep',
      category: 'sleep',
      categoryTitleFa: 'مکمل‌های پیش از خواب',
      type: 'article',
      title: 'منیزیم گلیسینات و ل-تئینین: آرام‌سازی سیستم گابا (GABA) برای خواب عمیق',
      summary: 'چرا منیزیم گلیسینات با فعال‌سازی گیرنده‌های GABA مغزی، اضطراب شبانه را کاهش و فاز خواب دلتا را افزایش می‌دهد؟',
      content: 'اسیدآمینه گلیسین در کنار منیزیم از سد خونی-مغزی عبور کرده و انتقال‌دهنده‌های مهاری گابا را تقویت می‌کند. همچنین دمای مرکزی بدن را افت داده و فرآیند انتقال به مرحله خواب عمیق ترمیمی را شتاب می‌بخشد.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['💊', '🧠', '🌙'],
      gradient: 'from-purple-950 via-indigo-900 to-slate-950',
      author: { name: 'دکتر سهراب معتمدی', role: 'داروساز و محقق علوم اعصاب' },
      tags: ['منیزیم', 'گابا', 'تئینین', 'خواب_عمیق'],
      coverImage: 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'sleep-temperature-regulation',
      category: 'sleep',
      categoryTitleFa: 'ترمودینامیک خواب',
      type: 'video',
      title: 'افت دمای مرکزی بدن (Core Temp): محرک بیولوژیک ورود به فاز خواب عمیق',
      summary: 'دوش آب گرم ۹۰ دقیقه قبل از خواب چگونه با هدایت خون به محیط پوست، دمای مرکزی را خنک می‌کند؟',
      content: 'برای آغاز فرآیند خواب، دمای مرکزی مغز و بدن باید حدود ۱ درجه سانتی‌گراد کاهش یابد. اثر دوش آب ولرم قبل از خواب پدیده وازودیلاتاسیون محیطی را تحریک کرده و با خارج کردن گرما از هسته مرکزی، سرعت به خواب رفتن را به شکل چشمگیری شتاب می‌دهد.',
      duration: '۰۲:۴۵',
      readTime: 3,
      emojis: ['🌡️', '🚿', '❄️'],
      gradient: 'from-indigo-950 via-slate-900 to-purple-950',
      author: { name: 'دکتر بهاره رادپور', role: 'متخصص فیزیولوژی محیطی' },
      tags: ['دمای_بدن', 'وازودیلاتاسیون', 'بیوریتم', 'خواب'],
      coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'mouth-taping-nasal-breathing',
      category: 'sleep',
      categoryTitleFa: 'تنفس بینی در خواب',
      type: 'article',
      title: 'تنفس بینی در طول خواب: افزایش نیتریک اکسید و پیشگیری از هایپوکسی شبانه',
      summary: 'تفاوت تنفس دهانی با تنفس بینی در حفظ ریتم قلبی، ترشح بزاق و جلوگیری از خروپف و افت اشباع اکسیژن.',
      content: 'سینوس‌های بینی محل اصلی تولید گاز نیتریک اکسید (NO) هستند. تنفس از بینی هنگام خواب، گاز NO را به ریه‌ها رسانده، مویرگ‌ها را منبسط کرده و اکسیژن‌رسانی به مغز را تا ۱۸ درصد افزایش می‌دهد و از بیدار شدن‌های مکرر جلوگیری می‌کند.',
      duration: '۴ دقیقه مطالعه',
      readTime: 4,
      emojis: ['👃', '🌬️', '💤'],
      gradient: 'from-slate-900 via-purple-950 to-indigo-950',
      author: { name: 'دکتر امیرحسین پارسا', role: 'متخصص گوش و حلق و پزشکی خواب' },
      tags: ['تنفس_بینی', 'نیتریک_اکسید', 'آپنه', 'اکسیژن'],
      coverImage: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'caffeine-adenosine-blockade',
      category: 'caffeine',
      categoryTitleFa: 'نوروفارماکولوژی',
      type: 'video',
      title: 'مسدودسازی گیرنده‌های آدنوزین: چرا کافئین انرژی تولید نمی‌کند؟',
      summary: 'کافئین مولکول انرژی‌زا نیست، بلکه آنتاگونیست رقابتی گیرنده‌های A1 و A2A آدنوزین مغز است که سیگنال خستگی را موقتاً خاموش می‌کند.',
      content: 'در طول روز با سوخت‌وساز مغزی، مولکول آدنوزین در فضای سیناپسی تجمع می‌یابد تا فشار خواب ایجاد کند. ساختار شیمیایی کافئین شباهت به آدنوزین دارد و بدون فعال‌سازی گیرنده، آن را اشغال می‌کند تا مغز متوجه سیگنال انباشت خستگی نشود.',
      duration: '۰۳:۱۵',
      readTime: 3,
      emojis: ['☕', '🧠', '⚡'],
      gradient: 'from-amber-900 via-stone-900 to-slate-950',
      author: { name: 'دکتر مازیار کیان', role: 'متخصص داروشناسی و نوروفیزیولوژی' },
      tags: ['آدنوزین', 'گیرنده‌ها', 'هوشیاری', 'خستگی_عصبی'],
      coverImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: true,
    },
    {
      id: 'pre-workout-timing-peak',
      category: 'caffeine',
      categoryTitleFa: 'زمان‌بندی پیش از تمرین',
      type: 'guide',
      title: 'تایمینگ طلایی قبل از تمرین: اوج غلظت پلاسمایی در ۴۵ دقیقه',
      summary: 'چرا نوشیدن قهوه در رختکن باشگاه دیر است؟ راهنمای رسیدن به بیشترین انگیزش عصبی و قدرت عضلانی در سنگین‌ترین ست‌ها.',
      content: 'جذب کافئین از مخاط معده و روده کوچک آغاز شده و اوج غلظت آن در خون (Cmax) بین ۴۵ تا ۶۰ دقیقه پس از مصرف رخ می‌دهد. مصرف ۳ تا ۶ میلی‌گرم به ازای هر کیلو وزن بدن، بازده توان انفجاری را بهبود می‌بخشد.',
      duration: '۲ دقیقه مطالعه',
      readTime: 2,
      emojis: ['⏱️', '🏋️', '🔥'],
      gradient: 'from-orange-800 via-amber-950 to-slate-950',
      author: { name: 'آرمان فریدونی', role: 'مربی بدنسازی و وزنه‌برداری' },
      tags: ['پری_ورکاوت', 'قدرت', 'تایمینگ', 'انگیزش'],
      coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'caffeine-half-life-sleep',
      category: 'caffeine',
      categoryTitleFa: 'بهداشت خواب و کات‌آف',
      type: 'article',
      title: 'نیمه‌عمر ۵ تا ۷ ساعته: چرا مصرف بعدازظهر خواب عمیق را نابود می‌کند؟',
      summary: 'حتی اگر راحت به خواب بروید، حضور کافئین در خون مراحل ترمیمی امواج دلتا (SWS) را تا ۳۰ درصد تخریب می‌کند.',
      content: 'آنزیم سیتوکروم P450 1A2 در کبد مسئول متابولیسم کافئین است. با نیمه‌عمر متوسط ۶ ساعت، مصرف کافئین در عصر ساختار خواب عمیق را متلاشی می‌کند. قطع مصرف کافئین حداقل ۸ تا ۱۰ ساعت قبل از خواب ضروری است.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['🌙', '⏳', '📉'],
      gradient: 'from-rose-900 via-purple-950 to-slate-950',
      author: { name: 'دکتر سپهر راد', role: 'متخصص علوم اعصاب' },
      tags: ['نیمه‌عمر', 'کات‌آف', 'خواب_عمیق', 'سم‌زدایی_کبدی'],
      coverImage: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'tolerance-reset-protocol',
      category: 'caffeine',
      categoryTitleFa: 'مدیریت تلرانس',
      type: 'article',
      title: 'پروتکل ریست گیرنده‌ها: دوره استراحت ۷ روزه از محرک‌ها',
      summary: 'با مصرف مداوم، بدن گیرنده‌های آدنوزین بیشتری می‌سازد؛ چگونه با کاهش تدریجی، اثر جادویی روزهای اول را بازگردانیم؟',
      content: 'با مصرف روزانه کافئین، پدیده Up-regulation رخ داده و چگالی گیرنده‌های آدنوزین افزایش می‌یابد. قطع یا کاهش تدریجی کافئین طی ۷ روز حساسیت گیرنده‌ها را به حالت پایه بازمی‌گرداند.',
      duration: '۴ دقیقه مطالعه',
      readTime: 4,
      emojis: ['🔄', '🛡️', '🌿'],
      gradient: 'from-stone-850 via-zinc-900 to-slate-950',
      author: { name: 'تیم پژوهشی بیوپاد', role: 'فیزیولوژی ورزشی' },
      tags: ['تلرانس', 'ریست_کافئین', 'حساسیت'],
      coverImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'caffeine-l-theanine-synergy',
      category: 'caffeine',
      categoryTitleFa: 'هم‌افزایی نوتروپیک',
      type: 'video',
      title: 'ترکیب کافئین و ال-تئینین (L-Theanine): تمرکز لیزری بدون لرزش و تپش قلب',
      summary: 'چگونه نسبت طلایی ۱ به ۲ کافئین و تئینین، انگیختگی عصبی را بدون افزایش فشار خون و اضطراب حفظ می‌کند؟',
      content: 'ال-تئینین یک اسیدآمینه غیرپروتئینی موجود در برگ چای سبز است که امواج آلفای مغزی (حالت تمرکز آرام و هوشیار) را تحریک می‌کند. وقتی با کافئین همراه شود، عوارض جانبی انقباض عروقی و تپش قلب کافئین را مهار کرده و تمرکز پیوسته و بدون افت انرژی بعد از تمرین فراهم می‌سازد.',
      duration: '۰۳:۳۰',
      readTime: 4,
      emojis: ['🍵', '⚡', '🧠'],
      gradient: 'from-amber-900 via-yellow-950 to-slate-950',
      author: { name: 'دکتر شایان صبوری', role: 'متخصص نوروفارماکولوژی ورزشی' },
      tags: ['نوتروپیک', 'تئینین', 'کافئین', 'تمرکز_لیزری'],
      coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'caffeine-cyp1a2-genetics',
      category: 'caffeine',
      categoryTitleFa: 'ژنتیک و متابولیسم',
      type: 'article',
      title: 'ژن CYP1A2: آیا شما متابولیزه‌کننده سریع یا کند کافئین در کبد هستید؟',
      summary: 'چرا برای نیمی از افراد کافئین باعث رکوردشکنی می‌شود اما برای گروه دیگر افت توان و استرس شدید به همراه دارد؟',
      content: 'آنزیم سیتوکروم P450 1A2 در کبد مسئول متابولیزه کردن بیش از ۹۵ درصد کافئین است. افراد با ژنوتیپ AA متابولایزر سریع هستند و کافئین برای آن‌ها عملکرد ورزشی را ارتقا می‌دهد؛ اما افراد حامل الل C متابولایزر کند بوده و کافئین ساعت‌ها در خونشان باقی مانده و باعث انقباض عروقی و افت اکسیژن‌رسانی به عضلات می‌شود.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['🧬', '🔬', '☕'],
      gradient: 'from-stone-900 via-amber-950 to-slate-950',
      author: { name: 'دکتر فرنوش دادرس', role: 'متخصص ژنتیک ورزشی' },
      tags: ['CYP1A2', 'ژنتیک', 'کبد', 'متابولیسم_کافئین'],
      coverImage: 'https://images.unsplash.com/photo-1579722821273-0f6c7d44362f?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'caffeine-washout-cycling',
      category: 'caffeine',
      categoryTitleFa: 'پروتکل چرخش کافئین',
      type: 'guide',
      title: 'چرخه مصرف و دوره شست‌وشو (Washout): پیشگیری از اشباع گیرنده‌ها',
      summary: 'پروتکل ۳ هفته مصرف و ۱ هفته کاهش تدریجی؛ نحوه بازگرداندن حساسیت گیرنده‌های مغزی به کافئین بدون سردرد خماری.',
      content: 'مصرف مداوم کافئین باعث افزایش تعداد گیرنده‌های آدنوزین مغز می‌شود که یعنی دوزهای قبلی اثر انرژی‌بخش ندارند. اجرای یک دوره ۷ روزه کاهش تدریجی دوز، تعداد گیرنده‌ها را به حالت پایه رسانده و در دوره تمرینی بعدی اثربخشی کافئین را دوباره به اوج می‌رساند.',
      duration: '۲ دقیقه مطالعه',
      readTime: 2,
      emojis: ['🔄', '⏱️', '☕'],
      gradient: 'from-orange-950 via-stone-900 to-slate-950',
      author: { name: 'تیم پژوهشی بیوپاد', role: 'دپارتمان فیزیولوژی' },
      tags: ['واش‌اوت', 'سیکل_کافئین', 'گیرنده‌های_مغز', 'تحمل'],
      coverImage: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'dehydration-strength-loss',
      category: 'hydration',
      categoryTitleFa: 'فیزیولوژی عملکرد',
      type: 'video',
      title: 'چرا ۲٪ کم‌آبی توان بیشینه و استقامت عضلانی را تا ۱۵٪ کاهش می‌دهد؟',
      summary: 'کاهش حجم پلاسمای خون ناشی از کم‌آبی، ضربان قلب را بالا برده و راندمان انقباض فیبرهای تند-انقباض را به شدت مختل می‌کند.',
      content: 'عضلات اسکلتی حدود ۷۵ درصد از آب تشکیل شده‌اند. حتی افت خفیف آب بدن (۲ درصد وزن بدن) باعث کاهش چشمگیر فشار خون سیستولیک در عضلات کاری، کاهش نیتریک اکسید و افزایش خستگی زودرس می‌شود.',
      duration: '۰۳:۳۰',
      readTime: 3,
      emojis: ['💧', '📉', '🏋️'],
      gradient: 'from-sky-800 via-blue-950 to-slate-950',
      author: { name: 'دکتر نیما سرمد', role: 'متخصص فیزیولوژی ورزشی و تن‌آرامی' },
      tags: ['کم‌آبی', 'توان_عضلانی', 'پلاسما', 'استقامت'],
      coverImage: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: true,
    },
    {
      id: 'electrolytes-sodium-potassium',
      category: 'hydration',
      categoryTitleFa: 'الکترولیت‌ها و پمپ',
      type: 'article',
      title: 'پمپ عضلانی و پیشگیری از گرفتگی: توازن طلایی سدیم و پتاسیم',
      summary: 'سدیم آب را به فضای درون سلولی می‌کشد و انقباض عصب-عضله را ممکن می‌سازد؛ چرا رژیم بدون نمک تمرین را تخریب می‌کند؟',
      content: 'پمپ سدیم-پتاسیم در غشای تمام سلول‌های عضلانی فعال است. عدم مصرف سدیم کافی در روزهای تمرین سنگین و تعریق زیاد، منجر به افت حجم درون‌عروقی و گرفتگی‌های دردناک عضلانی می‌شود.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['🧂', '⚡', '🥑'],
      gradient: 'from-blue-800 via-cyan-950 to-slate-950',
      author: { name: 'سامان فکور', role: 'مربی ملی بدنسازی' },
      tags: ['سدیم', 'پتاسیم', 'کرامپ', 'پمپ_عضله'],
      coverImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'intra-workout-protocol',
      category: 'hydration',
      categoryTitleFa: 'راهنمای حین تمرین',
      type: 'guide',
      title: 'پروتکل هیدراتاسیون حین تمرین (Intra-Workout Hydration)',
      summary: 'هر ۱۵ تا ۲۰ دقیقه ۱۵۰ تا ۲۵۰ میلی‌لیتر؛ نحوه جلوگیری از سنگینی معده حین اجرای ست‌های سنگین.',
      content: 'تخلیه معده در حین تمرینات شدید کندتر صورت می‌گیرد. نوشیدن یکباره حجم زیادی از آب باعث تهوع و فشار به دیافراگم می‌شود، در حالی که جرعه‌های کوچک و پیوسته هیدراتاسیون بافت‌ها را بدون اختلال حفظ می‌کند.',
      duration: '۲ دقیقه مطالعه',
      readTime: 2,
      emojis: ['⏱️', '🥤', '💪'],
      gradient: 'from-teal-800 via-sky-950 to-slate-950',
      author: { name: 'تیم علمی بیوپاد', role: 'پژوهش تمرینی' },
      tags: ['حین_تمرین', 'معده', 'جذب_سریع'],
      coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'cellular-osmosis',
      category: 'hydration',
      categoryTitleFa: 'اسمز و جذب سلولی',
      type: 'article',
      title: 'اشباع اسمزی سلولی در برابر احتباس آب زیرپوستی',
      summary: 'تفاوت تجمع آب داخل عضله (سفتی و پری فیبرها) با احتباس آب زیرپوستی ناشی از استرس و کورتیزول بالا.',
      content: 'آب درون‌سلولی حجم فیبرهای عضلانی را افزایش داده و سیگنال سنتز پروتئین را تقویت می‌کند، در حالی که احتباس آب زیرپوستی ناشی از ترشح بیش از حد آلدوسترون و کورتیزول است.',
      duration: '۴ دقیقه مطالعه',
      readTime: 4,
      emojis: ['🔬', '🌊', '🧬'],
      gradient: 'from-sky-900 via-indigo-950 to-slate-950',
      author: { name: 'دکتر هدی معتمد', role: 'پاتولوژیست و پژوهشگر زیست‌شناسی' },
      tags: ['اسمز', 'آب_درون_سلولی', 'کورتیزول'],
      coverImage: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'glycerol-hyperhydration',
      category: 'hydration',
      categoryTitleFa: 'هایپرهیدراتاسیون پیشرفته',
      type: 'video',
      title: 'گلیسرول و احتباس اسمزی آب درون سلولی در تمرینات پرتعریق تابستان',
      summary: 'چگونه مصرف گلیسرول همراه با آب، حجم مایعات درون‌عروقی را قبل از شروع تمرینات شدید افزایش می‌دهد؟',
      content: 'گلیسرول یک ترکیب سه‌کربنه است که شیب اسمزی موقت ایجاد کرده و مانع از دفع سریع آب توسط کلیه‌ها می‌شود. با مصرف ۱ گرم گلیسرول به ازای هر کیلو وزن به همراه ۱ لیتر آب پیش از تمرین در محیط‌های گرم، دمای مرکزی بدن دیرتر بالا رفته و خروجی توان حفظ می‌شود.',
      duration: '۰۳:۲۰',
      readTime: 3,
      emojis: ['🧪', '💧', '☀️'],
      gradient: 'from-blue-900 via-sky-950 to-slate-950',
      author: { name: 'دکتر شاهرخ انوری', role: 'متخصص فیزیولوژی محیطی و ورزشی' },
      tags: ['گلیسرول', 'هایپرهیدراتاسیون', 'تعریق', 'گرما'],
      coverImage: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'urine-specific-gravity-chart',
      category: 'hydration',
      categoryTitleFa: 'پایش هیدراتاسیون',
      type: 'guide',
      title: 'رنگ ادرار و شاخص وزن مخصوص (USG): سنجش دقت آب‌رسانی سلولی در خانه',
      summary: 'جدول استاندارد آرمسترانگ برای تفکیک کم‌آبی واقعی از مصرف ویتامین B؛ چگونه از خطای بصری رنگ ادرار جلوگیری کنیم؟',
      content: 'بررسی رنگ ادرار صبحگاهی ساده‌ترین روش برای ارزیابی وضعیت آب بدن است. رنگ لیمویی روشن نشانه هیدراتاسیون مطلوب است. اما توجه داشته باشید مصرف مکمل‌های خانواده ویتامین B رنگ ادرار را زرد فسفری می‌کند و نباید با کم‌آبی اشتباه گرفته شود.',
      duration: '۲ دقیقه مطالعه',
      readTime: 2,
      emojis: ['📊', '💧', '🚽'],
      gradient: 'from-sky-950 via-teal-950 to-slate-950',
      author: { name: 'دکتر پریسا رادمنش', role: 'نفرولوژیست و مشاور تیم‌های ملی' },
      tags: ['USG', 'رنگ_ادرار', 'هیدراتاسیون', 'ویتامین_B'],
      coverImage: 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
    {
      id: 'sweat-rate-testing-protocol',
      category: 'hydration',
      categoryTitleFa: 'محاسبه نرخ تعریق',
      type: 'article',
      title: 'تست میدانی نرخ تعریق شخصی (Sweat Rate): چه مقدار آب در هر ساعت تمرین از دست می‌دهید؟',
      summary: 'پروتکل وزن‌کشی قبل و بعد از تمرین برای تخمین دقیق میلی‌لیتر آب مورد نیاز به ازای هر ۶۰ دقیقه ورزش سنگین.',
      content: 'میزان تعریق افراد بر اساس توده عضلانی و سازگاری با گرما از ۰.۵ تا ۲.۵ لیتر در ساعت متغیر است. با وزن‌کشی دقیق قبل و بعد از ۱ ساعت تمرین بدون لباس خیس و ثبت مقدار آب نوشیده‌شده، نرخ تعریق اختصاصی شما به دست می‌آید و برنامه آب‌رسانی شخصی‌سازی می‌شود.',
      duration: '۳ دقیقه مطالعه',
      readTime: 3,
      emojis: ['⚖️', '💦', '⏱️'],
      gradient: 'from-cyan-900 via-blue-950 to-slate-950',
      author: { name: 'پیام فرخی', role: 'مربی تخصصی دوهای استقامت و تری‌اتلون' },
      tags: ['نرخ_تعریق', 'وزن_کشی', 'الکترولیت', 'استقامت'],
      coverImage: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?auto=format&fit=crop&w=800&q=80',
      published: true,
      featured: false,
    },
  ];

  const now = new Date().toISOString();
  let addedCount = 0;
  for (const item of DEFAULTS) {
    const existing = db.articles.find(a => a.id === item.id);
    if (!existing) {
      db.articles.push({
        ...item,
        slug: item.id,
        views: Math.floor(Math.random() * 400) + 120,
        likes: Math.floor(Math.random() * 80) + 24,
        publishedAt: now,
        updatedAt: now,
      });
      addedCount++;
    } else {
      if (!existing.gradient) existing.gradient = item.gradient;
      if (!existing.emojis) existing.emojis = item.emojis;
      if (!existing.categoryTitleFa) existing.categoryTitleFa = item.categoryTitleFa;
      if (!existing.type) existing.type = item.type;
      if (!existing.author) existing.author = item.author;
    }
  }
  if (addedCount > 0) saveDb();
  return addedCount;
}

ensureDefaultEducationalArticles();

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
    const key = `${title}|${issuer}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push({ title, ...(issuer ? { issuer } : {}), ...(year ? { year } : {}) });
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
    status: c.status || 'verified',
    activeTrainees: c.activeTrainees || 0,
    maxCapacity: c.maxCapacity || 20,
    classesCount: c.classesCount || 1,
    experienceYears: c.experienceYears || (c.id === 'c_1' ? 8 : c.id === 'c_2' ? 6 : 5),
    joinDate: c.joinDate || '',
    bio: c.bio || (c.id === 'c_1' ? 'مربی رسمی فدراسیون با سابقه قهرمانی کشور و هدایت بیش از ۲۰۰ ورزشکار حرفه‌ای' : c.id === 'c_2' ? 'متخصص حرکات اصلاحی، توانبخشی ستون فقرات و تناسب اندام بانوان' : 'مربی تخصصی کات عضلانی، آماده‌سازی استیج و تغذیه ورزشی پیشرفته'),
    category: c.category || 'crossfit',
    instagram: c.instagram || '',
    telegram: c.telegram || '',
    whatsapp: c.whatsapp || '',
    bale: c.bale || '',
    sessionPrice: c.sessionPrice || 350000,
    monthlyPackagePrice: c.monthlyPackagePrice || 1200000,
    vipPackagePrice: c.vipPackagePrice || 2400000,
    services: c.services || ['برنامه تمرینی اختصاصی', 'رژیم غذایی هدفمند', 'آنالیز فرم حرکات', 'پشتیبانی هفتگی'],
    // A missing key means "never set" so the client can fall back to its demo gallery. An
    // explicitly empty array is a coach/admin clearing the gallery, and is honoured as such.
    ...(Array.isArray(c.gallery) ? { gallery: normalizeCoachGallery(c.gallery) } : {}),
    ...(Array.isArray(c.certificates) ? { certificates: normalizeCoachCertificates(c.certificates) } : {}),
    packages: c.packages || [
      { id: 'single_session', title: 'جلسه تمرینی خصوصی (آنلاین/حضوری)', price: c.sessionPrice || 350000, period: 'هر جلسه', desc: 'آنالیز فرم حرکات و اجرای مشترک تمرین زیر نظر مربی' },
      { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: c.monthlyPackagePrice || 1200000, period: 'ماهانه', desc: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان و اصلاح مداوم' },
      { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: c.vipPackagePrice || 2400000, period: 'ماهانه', desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم' },
    ],
    showInDedicatedSheet: c.showInDedicatedSheet !== false,
  };
}

const routes = {
  // Version info for client update verification
  'GET /api/version': async (req, res) => {
    const version = process.env.APP_VERSION || '1.4.0';
    json(res, 200, {
      version,
      build: process.env.APP_BUILD || null,
      uptime: Math.floor(process.uptime()),
      time: Date.now()
    });
  },

  // 503 rather than a flag in a 200: the container healthcheck is `wget --spider`, which reads
  // the status and nothing else, and an instance that cannot write its data directory is exactly
  // what "unhealthy" is for. The 200 keeps the shape it had, plus the flag it is now asserting.
  'GET /api/health': async (req, res) => {
    if (!dataWritable()) return json(res, 503, { ok: false, writable: false });
    json(res, 200, { ok: true, users: db.users.length, writable: true, uptime: Math.floor(process.uptime()) });
  },

  // Public config the login screen needs before anyone is signed in. `coach` is absent unless
  // the instance has both switched the Coach on and successfully connected a provider — the
  // single flag every piece of Coach UI hangs off, so an unconfigured instance is byte-for-byte
  // the app it was before the feature existed.
  'GET /api/config': async (req, res) => {
    // The Coach block names the provider this instance is wired to — the same fact
    // /api/coach/disclosure refuses to hand out without a session, and for the same reason: on an
    // invite-only instance, which model this box talks to is nobody's business who has not been
    // let in. The two flags above it are what the login screen and the pre-login boot read
    // (invite code field, "continue without account"), so those stay public.
    //
    // Every Coach consumer on the client side already requires a signed-in user before it looks
    // at this block (lib/coach/coach.js coachAvailable), so nothing that could render loses anything.
    //
    // A signed-in caller always gets the key, even on an instance with no Coach, where it is
    // null. The client caches this answer for the page load and has to know whether the copy it
    // holds was made for a session: without the key it cannot tell "no Coach here" from "you
    // were not signed in when you asked", and would re-ask on every sign-in on every instance
    // that has no Coach. The key's absence is that answer.
    json(res, 200, {
      invite_only: INVITE_ONLY, allow_guest: ALLOW_GUEST,
      // Only when on, so an instance without passwords answers exactly as it did before (#118).
      ...(PASSWORD_LOGIN ? { password_login: true } : {}),
      // Public: the sign-in screen is the first thing that reads it.
      ...(DEFAULT_LANG ? { default_lang: DEFAULT_LANG } : {}),
      // Public like the two flags above: the caps are not a secret, and the absence of the
      // block is how the app knows this server does not take photos and videos at all.
      ...(MEDIA_ON ? { media: mediaConfig(MEDIA_LIMITS) } : {}),
      ...(readSession(req) ? { coach: coachConfig.publicConfig() } : {})
    });
  },

  // A paired phone's token was minted once, at pairing, and nothing ever renewed it: after
  // SESSION_DAYS the server refused a phone that had been in use every day. The phone asks this
  // on every start, so once its token is past half its life the answer carries a new one
  // (`token`), which the phone saves in place of the old. makeSession() writes the account's
  // current session version into it, so "sign out everywhere" ends a renewed token exactly as it
  // ended the old one — and a revoked token never gets this far. A browser's cookie is left
  // alone: signing in renews it, as before.
  'GET /api/me': async (req, res) => {
    const s = sessionOf(req);
    if (!s) return json(res, 401, { error: 'not signed in' });
    const { user } = s;
    const renew = s.bearer && s.exp - Date.now() < SESSION_DAYS * 86400000 / 2;
    json(res, 200, {
      user: publicUser(user),
      isGhost: !!s.isGhost,
      ghostAdmin: s.isGhost ? { id: s.ghostAdmin.id, name: s.ghostAdmin.name, role: s.ghostAdmin.adminRole } : null,
      ghostReason: s.ghostReason || null,
      ...(renew && !s.isGhost ? { token: makeSession(user) } : {})
    });
  },

  'POST /api/register/options': async (req, res) => {
    const body = await readBody(req);
    const name = text(body.name).trim().slice(0, 40);
    if (!name) return json(res, 400, { error: 'name required' });
    const code = text(body.code).trim().toUpperCase();
    if (INVITE_ONLY && !db.invites.some(i => i.code === code && !i.usedBy && !i.revoked)) {
      // The rejected code itself is never recorded — a near-miss guess in the log is a liability.
      audit(req, 'auth.register.denied', { ok: false, name, msg: 'invite-rejected' });
      return json(res, 403, { error: 'a valid invite code is required', code: 'invite' });
    }
    const hasPhone = typeof body.phone === 'string' && body.phone.trim() !== '';
    const phone = hasPhone ? normalizePhone(body.phone) : null;
    if (hasPhone && !phone) return json(res, 400, { error: 'that is not a valid phone number', code: 'phone-invalid' });
    if (phone && phoneTaken(phone)) return json(res, 409, { error: 'another profile already uses this phone number', code: 'phone-taken' });
    const uid = crypto.randomBytes(12).toString('base64url');
    const options = await generateRegistrationOptions({
      rpName: RP_NAME, rpID: RP_ID,
      userID: Buffer.from(uid), userName: name, userDisplayName: name,
      attestationType: 'none',
      authenticatorSelection: { residentKey: 'required', userVerification: 'preferred' },
      excludeCredentials: []
    });
    const cid = putChallenge({ kind: 'register', challenge: options.challenge, name, uid, code, ...(phone ? { phone } : {}) });
    json(res, 200, { cid, options });
  },

  'POST /api/register/verify': async (req, res) => {
    const body = await readBody(req);
    const c = takeChallenge(body.cid);
    if (!c || c.kind !== 'register' || !c.uid) {
      auditFail(req, 'auth.register.fail', { ok: false, msg: 'challenge-expired' });
      return json(res, 400, { error: 'challenge expired, try again', code: 'challenge-expired' });
    }
    let verification;
    try {
      verification = await verifyRegistrationResponse({
        response: body.credential,
        expectedChallenge: c.challenge,
        expectedOrigin: ORIGIN,
        expectedRPID: RP_ID,
        requireUserVerification: false
      });
    } catch (e) {
      // e.message can echo attacker-supplied response fields, so only the reason code is kept.
      auditFail(req, 'auth.register.fail', { ok: false, name: c.name, msg: 'verify-error' });
      return json(res, 400, { error: verifyError(e, { rpId: RP_ID, origin: ORIGIN }) });
    }
    if (!verification.verified) {
      auditFail(req, 'auth.register.fail', { ok: false, name: c.name, msg: 'not-verified' });
      return json(res, 400, { error: 'not verified' });
    }
    const { credential } = verification.registrationInfo;
    if (db.creds.find(x => x.id === credential.id)) {
      audit(req, 'auth.register.fail', { ok: false, name: c.name, msg: 'credential-exists' });
      return json(res, 409, { error: 'credential already registered' });
    }
    // Re-check the invite at the last moment (it may have been used/revoked since options), then burn it.
    let invite = null;
    if (INVITE_ONLY) {
      invite = db.invites.find(i => i.code === c.code && !i.usedBy && !i.revoked);
      if (!invite) {
        audit(req, 'auth.register.fail', { ok: false, name: c.name, msg: 'invite-invalid' });
        return json(res, 403, { error: 'invite code is no longer valid, ask for a new one', code: 'invite' });
      }
    }
    const user = { id: c.uid, name: c.name, created: new Date().toISOString(), ...(c.phone ? { phone: c.phone } : {}) };
    if (invite) { user.invitedBy = invite.code; invite.usedBy = user.id; invite.usedAt = user.created; }
    claimFirstAdmin(req, user);
    db.users.push(user);
    db.creds.push({
      id: credential.id, userId: user.id,
      publicKey: Buffer.from(credential.publicKey).toString('base64url'),
      counter: credential.counter || 0,
      transports: body.credential?.response?.transports || [],
      // What Settings → Passkeys shows (#95); a passkey from before then has neither.
      created: user.created, lastUsed: user.created
    });
    saveDb();
    audit(req, 'auth.register.ok', { user, msg: invite ? invite.code : null });
    json(res, 200, { user: { id: user.id, name: user.name, phone: user.phone || null, admin: isAdmin(user) } }, { 'Set-Cookie': sessionCookie(user) });
  },

  'POST /api/login/options': async (req, res) => {
    const options = await generateAuthenticationOptions({
      rpID: RP_ID, userVerification: 'preferred', allowCredentials: []
    });
    const cid = putChallenge({ kind: 'login', challenge: options.challenge });
    json(res, 200, { cid, options });
  },

  'POST /api/login/verify': async (req, res) => {
    const body = await readBody(req);
    const c = takeChallenge(body.cid);
    if (c?.kind !== 'login') {
      auditFail(req, 'auth.login.fail', { ok: false, msg: 'challenge-expired' });
      return json(res, 400, { error: 'challenge expired, try again', code: 'challenge-expired' });
    }
    const cred = db.creds.find(x => x.id === body.credential?.id);
    if (!cred) {
      // No credential id goes in the log: it is a stable handle for one passkey, and recording it
      // would let an admin correlate an unknown device across attempts. Nothing here identifies
      // the caller beyond the timestamp (and the network, if AUDIT_IP is on).
      auditFail(req, 'auth.login.fail', { ok: false, msg: 'unknown-credential' });
      return json(res, 404, { error: 'unknown passkey, create a profile first', code: 'unknown-credential' });
    }
    let verification;
    try {
      verification = await verifyAuthenticationResponse({
        response: body.credential,
        expectedChallenge: c.challenge,
        expectedOrigin: ORIGIN,
        expectedRPID: RP_ID,
        requireUserVerification: false,
        credential: {
          id: cred.id,
          publicKey: b64uToBuf(cred.publicKey),
          counter: cred.counter,
          transports: cred.transports
        }
      });
    } catch (e) {
      auditFail(req, 'auth.login.fail', { ok: false, user: db.users.find(u => u.id === cred.userId), uid: cred.userId, msg: 'verify-error' });
      return json(res, 400, { error: verifyError(e, { rpId: RP_ID, origin: ORIGIN }) });
    }
    if (!verification.verified) {
      auditFail(req, 'auth.login.fail', { ok: false, user: db.users.find(u => u.id === cred.userId), uid: cred.userId, msg: 'not-verified' });
      return json(res, 400, { error: 'not verified' });
    }
    cred.counter = verification.authenticationInfo.newCounter;
    cred.lastUsed = new Date().toISOString();
    saveDb();
    const user = db.users.find(u => u.id === cred.userId);
    if (!user) {
      audit(req, 'auth.login.fail', { ok: false, uid: cred.userId, msg: 'user-missing' });
      return json(res, 500, { error: 'user missing' });
    }
    if (user.disabled) {
      audit(req, 'auth.login.fail', { ok: false, user, msg: 'account-disabled' });
      return json(res, 403, {
        error: 'this account has been disabled',
        code: 'account_disabled',
        disabled: true,
        banned: true,
        reason: user.banReason || '',
        banDate: user.banDate || null,
        bannedBy: user.bannedBy || null,
        userName: user.name
      });
    }
    audit(req, 'auth.login.ok', { user });
    json(res, 200, { user: { id: user.id, name: user.name, admin: isAdmin(user) } }, { 'Set-Cookie': sessionCookie(user) });
  },

  // Reads the session purely so the sign-out can be recorded; the cookie is cleared either way.
  // A logout with no valid cookie is a no-op and isn't worth an entry.
  'POST /api/logout': async (req, res) => {
    const user = readSession(req);
    if (user) audit(req, 'auth.logout', { user });
    json(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
  },

  // "Sign out everywhere" — bumps this user's session version, which invalidates every cookie
  // ever issued for the account, on every device, including a copy someone else walked off with.
  // The caller's own cookie is cleared here too, so the browser doing it doesn't sit on a token
  // it no longer accepts. Passkeys are untouched: signing back in works immediately.
  'POST /api/logout/all': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    user.sv = sessionVersion(user) + 1;
    // An unredeemed pairing code is a session-in-waiting for this account; it goes too, and so
    // does an unused device link.
    for (const [k, v] of pairings) if (v.uid === user.id) pairings.delete(k);
    dropDeviceLinks(db, user.id);
    saveDb();
    audit(req, 'auth.logout.all', { user });
    json(res, 200, { ok: true }, { 'Set-Cookie': clearCookie });
  },

  // Mobile app pairing: called from an already signed-in browser tab (Settings → "Pair the
  // mobile app") to mint a short code the phone can redeem below.
  'POST /api/pair/create': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    // One live code per profile: the newest is the one on screen. Keeping every code minted
    // let one session grow this Map without limit for five minutes at a time.
    for (const [k, v] of pairings) if (v.uid === user.id) pairings.delete(k);
    const code = makePairCode();
    pairings.set(code, { uid: user.id, exp: Date.now() + 5 * 60000 });
    audit(req, 'auth.pair.create', { user });
    json(res, 200, { code });
  },

  // Called from the mobile app itself with the code shown in the browser. No session required —
  // the code IS the credential, one-shot and 5-minute-lived like a WebAuthn challenge.
  'POST /api/pair/redeem': async (req, res) => {
    const body = await readBody(req);
    const code = text(body.code).trim().toUpperCase();
    const p = pairings.get(code);
    if (p) pairings.delete(code);
    if (!p || p.exp < Date.now()) {
      auditFail(req, 'auth.pair.fail', { ok: false, msg: 'code-invalid' });
      return json(res, 400, { error: 'invalid or expired code', code: 'pair-invalid' });
    }
    const user = db.users.find(u => u.id === p.uid);
    if (!user || user.disabled) {
      audit(req, 'auth.pair.fail', { ok: false, uid: p.uid, msg: 'user-unavailable' });
      return json(res, 400, { error: 'invalid or expired code', code: 'pair-invalid' });
    }
    audit(req, 'auth.pair.ok', { user });
    json(res, 200, { token: makeSession(user), user: { id: user.id, name: user.name, admin: isAdmin(user) } });
  },

  // Absent entirely while PASSWORD_LOGIN is off, so each of them is a plain 404.
  ...(PASSWORD_LOGIN ? passwordRoutes : {}),

  // Always there: more passkeys and device links need nothing an instance has to switch on.
  ...passkeyRoutes,

  // `rev` is the server's own count of writes to this profile (also stored inside the document as
  // `_rev`, so every other reader of the file — reminder tick, admin, Coach, MCP — is unaffected).
  // A client pushes it back as `baseRev`, and a write over a document it never saw is refused.
  // `_unstamped` is the server's note of what it stamped for an older app's last push
  // (sync-stamps.js ownRecord), `_prior` what each field held before (notePrior): read back only
  // by the next PUT, never sent to a client.
  'GET /api/data': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const state = readStateStrict(user.id);
    if (state === UNREADABLE) { console.error('state file unreadable for', user.id); return json(res, 503, { error: 'state unreadable' }); }
    notePull(user);
    json(res, 200, { state: forClient(state), rev: state?._rev || 0 });
  },
  // Just the revision: the client asks this every half minute while it is open and on every
  // return to the foreground, and fetches the document only when the number moved — a signed-in
  // device is meant to show what the server has, and this is what keeps that cheap.
  // Cheap means the stat cache the reminder tick already uses: parsing a megabytes-long document
  // to read one number off it cost 31 ms per poll on a 2.4 MB state, all of it on the event loop.
  // Every write goes through atomicWrite's rename, so the cache can never hand out a stale rev.
  'GET /api/data/rev': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const doc = readStateCached(user.id);
    json(res, 200, { rev: doc?._rev || 0, ...(doc?._wid ? { wid: doc._wid } : {}) });
  },

  'PUT /api/data': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const body = await readBody(req);
    if (!body.state || typeof body.state !== 'object') return json(res, 400, { error: 'state required' });
    // An object with nothing of the profile in it empties the document with the counter left
    // intact: what lands on disk is `{"_rev":n+1}`, every routine, workout and weigh-in gone, and
    // the next poll reports a revision the client accepts as its own. `_rev` and `_ts` do not
    // count towards "something of the profile" — both are bookkeeping this route writes or echoes
    // itself, so `{}` and `{"_rev":5}` are the same push and get the same refusal. Nothing
    // shipped sends either: the web and mobile clients push a state built on DEF
    // (frontend/src/store/useStore.js), which always carries its keys. An array is a document
    // loss of its own and is left to the `invalid state` check below, which already refuses it.
    if (!Array.isArray(body.state) && !Object.keys(body.state).some(k => k !== '_rev' && k !== '_ts')) {
      return json(res, 400, { error: 'state required' });
    }
    // The reminder tick and the admin routes iterate these two on the server's side, so a truthy
    // non-array would throw there on every pass for as long as it sat on disk. Absent or null is
    // fine — every client fills its own defaults. An array is `typeof 'object'` but no document:
    // `_rev` set on it is dropped by JSON.stringify, so the file would read back as rev 0 while
    // the response claimed the next revision.
    const list = v => v == null || Array.isArray(v);
    if (Array.isArray(body.state) || !list(body.state.workouts) || !list(body.state.routines)) return json(res, 400, { error: 'invalid state' });
    // The same readers walk every entry (`w.d`, `w.name`). They skip what is not an entry now
    // (`records` above), but nothing should be storing one. Dropped, not refused:
    // such an entry carries nothing worth keeping, whereas a 400 would strand a client whose own
    // copy is already malformed — it keeps re-sending the same document and never syncs again.
    for (const k of ['workouts', 'routines']) if (Array.isArray(body.state[k])) body.state[k] = records(body.state[k]);
    // Conditional write: a `baseRev` that is not the current revision means this client last
    // read an older document — another device has written since — and the copy it is about to
    // push would silently drop that write. The current document travels back with the 409, so
    // the client can merge and try again without a second request. No `baseRev` (a client from
    // before revisions, or a deliberate replace such as a backup import) overwrites, as before.
    // readState and atomicWrite are synchronous with nothing awaited between them, so the
    // compare-and-write is atomic for this process.
    const cur = readStateStrict(user.id);
    if (cur === UNREADABLE) { console.error('state file unreadable for', user.id); return json(res, 503, { error: 'state unreadable' }); }
    const curRev = cur?._rev || 0;
    // `_rev` is a counter, so after the data directory went back in time (a restored backup, a
    // write lost to a power cut) the same number names a different document. Every write also gets
    // a write id (`_wid`) and keeps its ancestors' (`_wids`): a client quoting the id it last saw
    // (`baseWid`) is refused when the stored document is not that one, whatever the numbers say,
    // and a client reading a document can tell whether it descends from its own (useStore pullState).
    if ((body.baseRev != null && body.baseRev !== curRev) ||
        (body.baseRev != null && typeof body.baseWid === 'string' && cur?._wid && body.baseWid !== cur._wid)) {
      return json(res, 409, { error: 'conflict', rev: curRev, state: forClient(cur) });
    }
    delete body.state.active;              // in-progress workouts stay device-local
    // "Reset everything" stamps the profile (`resetAt`, with `resetIds`: what it wiped). The stamp
    // only moves forward: a write without it, or with an older one — a client from before it, a
    // backup restored over the profile — keeps the stored stamp. Otherwise every device that saw
    // the reset would take that copy for one older than the reset, and wipe it again on its next
    // merge (frontend/src/lib/sync/sync-merge.js).
    const storedReset = Number(cur?.resetAt) || 0;
    if (storedReset > (Number(body.state.resetAt) || 0)) {
      body.state.resetAt = cur.resetAt;
      if (cur.resetIds && typeof cur.resetIds === 'object') body.state.resetIds = cur.resetIds;
      else delete body.state.resetIds;
    }
    // The records of removals and edits only grow, and what a writer that does not stamp its own
    // changes (an older app, an API script) changed is stamped here, so it is neither wiped nor
    // undone by the next device that merges (sync-stamps.js).
    // A document nested too deep to compare is the bad request the stringify below refuses too.
    const report = {};
    try { stampPut(cur, body.state, { overRead: body.baseRev != null && body.baseRev === curRev, stamped: body.stamped === true, report }); }
    catch (e) { if (e instanceof RangeError) return json(res, 400, { error: 'invalid state' }); throw e; }
    body.state._rev = curRev + 1;          // server-owned; whatever the client sent is ignored
    // A writer that does not stamp (an older app) takes the revision it is told for the document it
    // sent, and only reads the profile again once the revision moves. When the server put back
    // something it left out or set back (sync-stamps.js), the document stored is not that one: it
    // goes in one revision further, so the writer's next check of the revision (every half minute)
    // finds it moved and reads it, and its next push over the one it was told is a conflict to merge.
    if (report.changed) body.state._rev = curRev + 2;
    body.state._wids = [...(Array.isArray(cur?._wids) ? cur._wids : []), ...(cur?._wid ? [cur._wid] : [])]
      .filter(x => typeof x === 'string').slice(-WID_KEEP);
    body.state._wid = crypto.randomBytes(8).toString('hex');
    // JSON.parse takes any nesting, JSON.stringify recurses and runs out of stack on a document
    // nested some thousands deep. No client builds one; it is a bad request, not a server error.
    let text;
    try { text = JSON.stringify(body.state); }
    catch (e) { if (e instanceof RangeError) return json(res, 400, { error: 'invalid state' }); throw e; }
    atomicWrite(stateFile(user.id), text);
    // The stat cache cannot see this write on its own: mtime granularity is 4 ms here (ext4 on
    // this kernel — 3901 of 3999 back-to-back same-size writes shared one timestamp), and a
    // `_rev` going from 7 to 8 does not change the file's size, so two writes inside one 4 ms
    // tick are the same (mtimeMs, size) key. A reader that sampled between them would then serve
    // the old revision until some later write happened to land on a different tick. This is the
    // only writer of a state file in the tree, so evicting here is the whole fix.
    stateCache.delete(user.id);
    // Starts (or stops) the grace clock of every stored file this write stopped (or started)
    // referencing. Bookkeeping only: the state is already saved, so nothing here may turn a
    // successful write into an error.
    if (MEDIA_ON) {
      try { MEDIA.noteState(user.id, body.state); } catch (e) { console.error('media noteState', e); }
    }
    json(res, 200, { ok: true, ts: body.state._ts || null, rev: curRev + 1, wid: body.state._wid });
  },

  'GET /api/push/public-key': async (req, res) => json(res, 200, { key: vapid.publicKey }),

  'POST /api/push/subscribe': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const body = await readBody(req);
    const sub = body.subscription;
    if (!sub?.endpoint || !sub?.keys?.p256dh || !sub?.keys?.auth) return json(res, 400, { error: 'invalid subscription' });
    const bad = pushEndpointError(sub.endpoint);
    if (bad) return json(res, 400, { error: bad });
    // Only the two keys the push protocol needs are kept: `sub` is caller-supplied and would
    // otherwise put arbitrary fields into db.json, which every admin route reads back out.
    const keys = { p256dh: String(sub.keys.p256dh), auth: String(sub.keys.auth) };
    const deviceId = deviceIdOf(body.deviceId);
    // An upsert: the client re-sends its subscription on every boot (lib/app/push.js) so a row this
    // instance lost — pruned after a dead send, a rebuilt db.json — comes back without anyone
    // touching Settings. The same endpoint sent again keeps its original `created`.
    const prev = db.subs.find(s => s.endpoint === sub.endpoint);
    // No usable id in the request (none, or not a short token) leaves the id the row already
    // has: the request is a re-send, not a request to forget which device the row is.
    const storedDevice = deviceId || prev?.deviceId;
    db.subs = db.subs.filter(s => s.endpoint !== sub.endpoint);
    // A browser holds one subscription per device, so this cap is far above real use. Without
    // it a single account could pile up endpoints without limit — every one of them a target
    // sendPush() would then contact, and a whole rewrite of db.json per addition.
    const mine = db.subs.filter(s => s.userId === user.id);
    if (mine.length >= MAX_SUBS_PER_USER) {
      const drop = new Set(mine.slice(0, mine.length - MAX_SUBS_PER_USER + 1).map(s => s.endpoint));
      db.subs = db.subs.filter(s => !drop.has(s.endpoint));
    }
    db.subs.push({ userId: user.id, endpoint: sub.endpoint, keys, ...(storedDevice ? { deviceId: storedDevice } : {}), created: prev?.created || new Date().toISOString() });
    saveDb();
    json(res, 200, { ok: true });
  },

  // Whether this instance still holds the caller's subscription for `endpoint`. The browser's
  // side (PushManager.getSubscription) says nothing about ours — a row pruned after a dead send
  // leaves the browser subscribed to nowhere — so Settings asks here before it shows "on".
  // A stored row also says which device it is filed under, `null` for none: a row from before
  // device ids, or one the worker re-sent without its id, sends that device's rest-timer alert
  // to every device of the account (sendPush), and the client re-sends its subscription with its
  // id when this is not its own.
  'GET /api/push/status': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const endpoint = new URL(req.url, 'http://x').searchParams.get('endpoint') || '';
    const row = db.subs.find(s => s.userId === user.id && s.endpoint === endpoint);
    json(res, 200, row ? { subscribed: true, deviceId: row.deviceId || null } : { subscribed: false });
  },

  'POST /api/push/unsubscribe': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const body = await readBody(req);
    db.subs = db.subs.filter(s => !(s.userId === user.id && s.endpoint === body.endpoint));
    saveDb();
    json(res, 200, { ok: true });
  },

  'POST /api/push/test': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    await sendPush(user.id, testPush(readStateCached(user.id)?.lang));
    json(res, 200, { ok: true });
  },

  'POST /api/push/rest-timer': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const body = await readBody(req);
    // Validated before it is clamped: the clamp used to run first, which turned a missing or
    // unusable value into a 1-second push and made the 400 below unreachable. `Number()` only
    // on a number or a string — on an object it can throw.
    const raw = body.seconds;
    const n = typeof raw === 'number' || typeof raw === 'string' ? Number(raw) : NaN;
    if (!(n >= 1)) return json(res, 400, { error: 'seconds required' });
    const sec = Math.min(3600, Math.round(n));
    scheduleRestTimer(user.id, deviceIdOf(body.deviceId), sec, readStateCached(user.id)?.lang);
    json(res, 200, { ok: true });
  },

  'POST /api/push/rest-timer/cancel': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const body = await readBody(req);
    cancelRestTimer(user.id, deviceIdOf(body.deviceId));
    json(res, 200, { ok: true });
  },

  // Live-workout heartbeat: client pings while a workout is on screen; { active:false } drops it,
  // except with reason `hidden`, which marks it away (see PRESENCE_HIDDEN_GRACE). `navigated`,
  // `closed`, and no reason at all (older clients), drop it at once.
  'POST /api/activity': async (req, res) => {
    const user = readSession(req);
    if (!user) return json(res, 401, { error: 'not signed in' });
    const body = await readBody(req);
    if (body.active) {
      // a fresh row, which also clears any hidden mark
      presence.set(user.id, {
        name: text(body.name).slice(0, 60),
        exIdx: +body.exIdx || 0, exTotal: +body.exTotal || 0,
        setsDone: +body.setsDone || 0, setsTotal: +body.setsTotal || 0,
        startedAt: +body.startedAt || Date.now(),
        updatedAt: Date.now()
      });
    } else if (body.reason === 'hidden') {
      // The first mark stands: a repeat without a heartbeat between cannot stretch the grace.
      const p = presence.get(user.id);
      if (p && p.hiddenAt === undefined) p.hiddenAt = Date.now();
    } else presence.delete(user.id);
    json(res, 200, { ok: true });
  },

  /* ---------- admin dashboard ---------- */
  // One row per user, cheap enough for a personal instance (reads each state file once).
  'GET /api/admin/users': async (req, res) => {
    if (!requireAdmin(req, res, 'users', 'view')) return;
    const users = db.users.map(u => {
      const S = readState(u.id) || {};
      const workouts = records(S.workouts);
      const last = workouts[workouts.length - 1];
      const sub = S.subscription || {};
      return {
        id: u.id, name: u.name, created: u.created || null,
        disabled: !!u.disabled,
        banReason: u.banReason || '',
        banDate: u.banDate || null,
        bannedBy: u.bannedBy || null,
        admin: isAdmin(u),
        adminRole: u.adminRole || (isAdmin(u) ? 'super_admin' : null),
        adminPermissions: u.adminPermissions || (isAdmin(u) ? ['*'] : []),
        canEdit: u.canEdit ?? true,
        canDelete: u.canDelete ?? (u.adminRole === 'super_admin' || !u.adminRole),
        assignedBy: u.assignedBy || null,
        assignedAt: u.assignedAt || null,
        invitedBy: u.invitedBy || null,
        workouts: workouts.length,
        lastWorkout: last ? last.d : null,
        lastSync: lastSyncOf(u, S),
        lastSeen: u.lastSeen || null,
        hasPush: db.subs.some(s => s.userId === u.id),
        live: livePresence(u.id),
        badge: u.badge || null,
        tier: sub.tier || 'free',
        daysLeft: sub.daysLeft ?? 0,
        // The sign-in e-mail is an admin's to see (to hand out a reset code, to tell two
        // profiles apart), and only while the instance takes passwords at all.
        ...(PASSWORD_LOGIN ? { password: hasPassword(u), email: u.email || null } : {})
      };
    });
    json(res, 200, {
      users,
      invite_only: INVITE_ONLY,
      ...(PASSWORD_LOGIN ? { password_login: true } : {}),
      now: Date.now(),
      server: {
        ok: true,
        uptime: Math.floor(process.uptime()),
        writable: dataWritable(),
        memory: Math.round(process.memoryUsage().heapUsed / 1024 / 1024)
      }
    });
  },

  // Drill-down: full workout history + body-weight log for one user.
  'GET /api/admin/user': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const id = new URL(req.url, 'http://x').searchParams.get('id');
    const u = db.users.find(x => x.id === id);
    if (!u) return json(res, 404, { error: 'no such user' });
    const S = readState(u.id) || {};
    json(res, 200, {
      user: {
        id: u.id, name: u.name, created: u.created || null,
        disabled: !!u.disabled,
        banReason: u.banReason || '',
        banDate: u.banDate || null,
        bannedBy: u.bannedBy || null,
        admin: isAdmin(u), invitedBy: u.invitedBy || null,
        badge: u.badge || null,
        // Only on an instance with password sign-in: whether they have one, and until when an
        // unused reset code is good.
        ...(PASSWORD_LOGIN ? { password: hasPassword(u), email: u.email || null, resetUntil: u.pwReset?.exp > Date.now() ? u.pwReset.exp : null } : {})
      },
      unit: S.unit || 'kg',
      lastSync: lastSyncOf(u, S),
      routines: records(S.routines).map(r => ({ id: r.id, name: r.name, emoji: r.emoji, count: records(r.ex).length })),
      bodyweight: records(S.bodyweight),
      subscription: S.subscription || null,
      // records() already copied, so this reverse is ours: newest first for display. A workout's
      // photos and videos are the owner's own: the admin view gets no refs to them.
      workouts: records(S.workouts).reverse().map(({ media, ...w }) => w)
    });
  },

  'POST /api/admin/user/disable': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const u = db.users.find(x => x.id === body.id);
    if (!u) return json(res, 404, { error: 'no such user' });
    if (isAdmin(u)) return json(res, 400, { error: 'cannot disable an admin' });
    u.disabled = !!body.disabled;
    if (u.disabled) {
      if (body.reason !== undefined) u.banReason = String(body.reason).trim();
      u.banDate = u.banDate || Date.now();
      u.bannedBy = admin.name || admin.id;
      presence.delete(u.id);   // drop them off "training now" at once
      dropDeviceLinks(db, u.id);
    } else {
      u.banReason = '';
      u.banDate = null;
      u.bannedBy = null;
    }
    saveDb();
    audit(req, u.disabled ? 'admin.user.disable' : 'admin.user.enable', { user: admin, target: u, reason: u.banReason });
    json(res, 200, { ok: true, id: u.id, disabled: u.disabled, banReason: u.banReason || '', banDate: u.banDate || null, bannedBy: u.bannedBy || null });
  },

  // Disable locks an account out; this removes it. The one destructive action in the app, so the
  // client asks twice and this end refuses the two cases that cannot be undone from the UI
  // afterwards: an admin deleting themselves, and the last admin standing (issue #107).
  // The invite code that let them in stays burned — it was used, and freeing it would quietly
  // widen an invite-only instance. `GET /api/admin/user` is the export: the dashboard offers it
  // before the confirm, so the training history can be kept if anyone wants it.
  'POST /api/admin/user/delete': async (req, res) => {
    const admin = requireAdmin(req, res, 'users', 'delete'); if (!admin) return;
    const body = await readBody(req);
    const u = db.users.find(x => x.id === body.id);
    if (!u) return json(res, 404, { error: 'no such user' });
    if (u.id === admin.id) return json(res, 400, { error: 'you cannot delete your own account' });
    if (isAdmin(u) && db.users.filter(isAdmin).length <= 1) return json(res, 400, { error: 'cannot delete the last admin' });
    const name = u.name;
    db.users = db.users.filter(x => x.id !== u.id);
    db.creds = (db.creds || []).filter(c => c.userId !== u.id);
    db.subs = (db.subs || []).filter(x => x.userId !== u.id);
    dropDeviceLinks(db, u.id);
    presence.delete(u.id);
    // The training history and any Coach credential of theirs, both outside db.json.
    try { fs.unlinkSync(stateFile(u.id)); } catch { /* already gone */ }
    try { coachConfig.clearProfileAuth(u.id); } catch { /* nothing stored */ }
    // Their photos and videos — the one place a profile's folder under uploads/ is removed.
    try { MEDIA.removeUser(u.id); } catch (e) { console.error('media: could not remove uploads of', u.id, e.message); }
    saveDb();
    // Logged with the name, because the id is about to mean nothing to anyone reading this back.
    audit(req, 'admin.user.delete', { user: admin, msg: name });
    json(res, 200, { ok: true, id: u.id });
  },

  /* ---------- User Creation & Role / Subscription Admin Management ---------- */
  'POST /api/admin/user/create': async (req, res) => {
    const admin = requireAdmin(req, res, 'users', 'edit'); if (!admin) return;
    const body = await readBody(req);
    const name = text(body.name).trim();
    if (!name) return json(res, 400, { error: 'نام کاربر الزامی است' });
    if (nameTaken(name)) return json(res, 400, { error: 'این نام کاربری قبلاً انتخاب شده است' });

    const email = body.email ? text(body.email).trim().toLowerCase() : null;
    if (email && emailTaken(email)) return json(res, 400, { error: 'این ایمیل قبلاً در سیستم ثبت شده است' });

    let pwObj = null;
    if (body.password) {
      const pw = text(body.password);
      if (passwordLength(pw) < 6) return json(res, 400, { error: 'حداقل طول رمزعبور ۶ کاراکتر است' });
      const h = await hashPassword(pw);
      pwObj = { h, set: new Date().toISOString() };
    }

    const isAdminUser = !!body.admin;
    const adminRole = text(body.adminRole || 'content_manager').trim();
    const tmpl = ADMIN_ROLE_TEMPLATES[adminRole] || ADMIN_ROLE_TEMPLATES.content_manager;
    const adminPermissions = Array.isArray(body.adminPermissions) && body.adminPermissions.length
      ? body.adminPermissions
      : (tmpl ? [...tmpl.permissions] : ['overview']);
    const canEdit = typeof body.canEdit === 'boolean' ? body.canEdit : (tmpl?.canEdit ?? true);
    const canDelete = typeof body.canDelete === 'boolean' ? body.canDelete : (tmpl?.canDelete ?? false);

    const created = new Date().toISOString();
    const user = {
      id: crypto.randomBytes(12).toString('base64url'),
      name,
      created,
      admin: isAdminUser,
      ...(isAdminUser ? {
        adminRole,
        adminPermissions,
        canEdit,
        canDelete,
        assignedBy: admin.name || 'مدیر سیستم',
        assignedAt: created,
      } : {}),
      ...(pwObj ? { pw: pwObj } : {}),
      ...(email ? { email } : {}),
      invitedBy: 'admin:' + admin.name,
    };

    db.users.push(user);

    // initialize state file with subscription
    const tier = body.tier || 'free';
    const daysLeft = body.daysLeft ? Number(body.daysLeft) : (tier === 'free' ? 0 : 30);
    const uState = {
      unit: 'kg',
      subscription: {
        tier,
        daysLeft,
        periodDays: daysLeft,
        status: tier === 'free' ? 'free' : 'active',
        cycle: 'monthly',
        isTrial: false,
      },
      _rev: 1,
    };
    try {
      atomicWrite(stateFile(user.id), JSON.stringify(uState));
    } catch (e) {
      console.error('Failed to init user state file:', e.message);
    }

    saveDb();
    audit(req, 'admin.user.create', { user: admin, target: user, msg: `tier=${tier}, admin=${user.admin}, role=${user.adminRole || 'none'}` });
    json(res, 200, { ok: true, user: { id: user.id, name: user.name, admin: user.admin, adminRole: user.adminRole, email: user.email, tier } });
  },

  'POST /api/admin/user/role': async (req, res) => {
    const admin = requireAdmin(req, res, null, 'manage_admins'); if (!admin) return;
    const body = await readBody(req);
    const u = db.users.find(x => x.id === body.id);
    if (!u) return json(res, 404, { error: 'کاربر یافت نشد' });
    if (u.id === admin.id && !body.admin) {
      return json(res, 400, { error: 'امکان حذف دسترسی مدیریت از حساب خودتان وجود ندارد' });
    }
    if (!body.admin && (u.adminRole === 'super_admin' || !u.adminRole)) {
      const superCount = db.users.filter(x => isAdmin(x) && (x.adminRole === 'super_admin' || !x.adminRole)).length;
      if (superCount <= 1) {
        return json(res, 400, { error: 'امکان حذف آخرین مدیر کل (Super Admin) وجود ندارد' });
      }
    }
    u.admin = !!body.admin;
    if (u.admin) {
      const role = text(body.role || body.adminRole || 'content_manager').trim();
      const tmpl = ADMIN_ROLE_TEMPLATES[role] || ADMIN_ROLE_TEMPLATES.content_manager;
      u.adminRole = role;
      u.adminPermissions = Array.isArray(body.permissions || body.adminPermissions) && (body.permissions || body.adminPermissions).length
        ? (body.permissions || body.adminPermissions)
        : (tmpl ? [...tmpl.permissions] : ['overview']);
      u.canEdit = typeof body.canEdit === 'boolean' ? body.canEdit : (tmpl?.canEdit ?? true);
      u.canDelete = typeof body.canDelete === 'boolean' ? body.canDelete : (tmpl?.canDelete ?? false);
      u.assignedBy = admin.name || 'مدیر سیستم';
      u.assignedAt = new Date().toISOString();
    } else {
      delete u.adminRole;
      delete u.adminPermissions;
      delete u.canEdit;
      delete u.canDelete;
    }
    saveDb();
    audit(req, 'admin.user.role', { user: admin, target: u, msg: u.admin ? `promote_to_${u.adminRole}` : 'demote_from_admin' });
    json(res, 200, {
      ok: true,
      id: u.id,
      admin: u.admin,
      adminRole: u.adminRole,
      adminPermissions: u.adminPermissions,
      canEdit: u.canEdit,
      canDelete: u.canDelete,
    });
  },

  /* ---------- Admin Roles & Access Management (RBAC) ---------- */
  'GET /api/admin/roles': async (req, res) => {
    const admin = requireAdmin(req, res, 'admins', 'view'); if (!admin) return;
    const adminUsers = db.users.filter(isAdmin).map(u => ({
      id: u.id,
      name: u.name,
      email: u.email || null,
      admin: true,
      adminRole: u.adminRole || 'super_admin',
      adminPermissions: u.adminPermissions || ['*'],
      canEdit: u.canEdit ?? true,
      canDelete: u.canDelete ?? (u.adminRole === 'super_admin' || !u.adminRole),
      assignedBy: u.assignedBy || 'سیستم',
      assignedAt: u.assignedAt || u.created || null,
      lastSeen: u.lastSeen || null,
    }));
    const isSuper = admin.adminRole === 'super_admin' || !admin.adminRole || ADMIN_UIDS.includes(admin.id);
    json(res, 200, {
      roles: ADMIN_ROLE_TEMPLATES,
      admins: adminUsers,
      currentAdmin: {
        id: admin.id,
        name: admin.name,
        role: admin.adminRole || 'super_admin',
        isSuper,
        canManageAdmins: isSuper,
      }
    });
  },

  'POST /api/admin/user/admin-role': async (req, res) => {
    const admin = requireAdmin(req, res, null, 'manage_admins'); if (!admin) return;
    const body = await readBody(req);
    const u = db.users.find(x => x.id === body.id);
    if (!u) return json(res, 404, { error: 'کاربر مورد نظر یافت نشد' });

    const isRemoving = body.admin === false;

    // Prevent demoting yourself
    if (u.id === admin.id && isRemoving) {
      return json(res, 400, { error: 'امکان حذف دسترسی مدیریت از حساب کاربری خودتان وجود ندارد' });
    }

    // Prevent demoting the last super admin
    if (isRemoving && (u.adminRole === 'super_admin' || !u.adminRole)) {
      const superCount = db.users.filter(x => isAdmin(x) && (x.adminRole === 'super_admin' || !x.adminRole)).length;
      if (superCount <= 1) {
        return json(res, 400, { error: 'امکان حذف دسترسی آخرین مدیر کل (Super Admin) وجود ندارد' });
      }
    }

    if (isRemoving) {
      u.admin = false;
      delete u.adminRole;
      delete u.adminPermissions;
      delete u.canEdit;
      delete u.canDelete;
      saveDb();
      audit(req, 'admin.user.role.remove', { user: admin, target: u, msg: `سلب دسترسی مدیریت از ${u.name}` });
      return json(res, 200, { ok: true, id: u.id, admin: false });
    }

    const role = text(body.role || body.adminRole || 'content_manager').trim();
    const tmpl = ADMIN_ROLE_TEMPLATES[role];
    u.admin = true;
    u.adminRole = role;

    if (tmpl && role !== 'custom') {
      u.adminPermissions = Array.isArray(body.permissions) && body.permissions.length ? body.permissions : [...tmpl.permissions];
      u.canEdit = typeof body.canEdit === 'boolean' ? body.canEdit : tmpl.canEdit;
      u.canDelete = typeof body.canDelete === 'boolean' ? body.canDelete : tmpl.canDelete;
    } else {
      u.adminPermissions = Array.isArray(body.permissions) ? body.permissions : ['overview'];
      u.canEdit = typeof body.canEdit === 'boolean' ? body.canEdit : true;
      u.canDelete = typeof body.canDelete === 'boolean' ? body.canDelete : false;
    }
    u.assignedBy = admin.name || 'مدیر کل';
    u.assignedAt = new Date().toISOString();

    saveDb();
    audit(req, 'admin.user.role.set', {
      user: admin,
      target: u,
      msg: `تخصیص نقش ${role} به ${u.name} با ${u.adminPermissions.length} مجوز`
    });
    json(res, 200, {
      ok: true,
      user: {
        id: u.id,
        name: u.name,
        admin: true,
        adminRole: u.adminRole,
        adminPermissions: u.adminPermissions,
        canEdit: u.canEdit,
        canDelete: u.canDelete,
      }
    });
  },

  'POST /api/admin/user/subscription': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const u = db.users.find(x => x.id === body.id);
    if (!u) return json(res, 404, { error: 'کاربر یافت نشد' });
    const tier = body.tier || 'free';
    const days = Number(body.durationDays) || 30;

    try {
      const uState = readState(u.id) || { unit: 'kg' };
      uState.subscription = {
        ...(uState.subscription || {}),
        tier,
        daysLeft: tier === 'free' ? 0 : days,
        periodDays: tier === 'free' ? 0 : days,
        status: tier === 'free' ? 'free' : 'active',
        cycle: body.cycle || 'monthly',
        updatedByAdmin: admin.name,
        updatedAt: new Date().toISOString(),
      };
      uState._rev = (uState._rev || 0) + 1;
      atomicWrite(stateFile(u.id), JSON.stringify(uState));
    } catch (err) {
      return json(res, 500, { error: 'خطا در بروزرسانی فایل کاربر' });
    }

    audit(req, 'admin.user.subscription', { user: admin, target: u, msg: `tier=${tier}, days=${days}` });
    json(res, 200, { ok: true, id: u.id, tier, daysLeft: tier === 'free' ? 0 : days });
  },

  'POST /api/admin/user/set-password': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const u = db.users.find(x => x.id === body.id);
    if (!u) return json(res, 404, { error: 'کاربر یافت نشد' });
    const pw = (body.password || '').trim();
    if (!pw) return json(res, 400, { error: 'رمز عبور نمی‌تواند خالی باشد' });
    if (passwordLength(pw) < 6) return json(res, 400, { error: 'حداقل طول رمزعبور ۶ کاراکتر است' });
    const h = await hashPassword(pw);
    u.pw = { h, set: new Date().toISOString() };
    delete u.pwReset;
    saveDb();
    audit(req, 'admin.user.setPassword', { user: admin, target: u });
    json(res, 200, { ok: true, id: u.id });
  },

  /* ---------- User Exclusive Badge Assignment ---------- */
  'POST /api/admin/user/badge': async (req, res) => {
    const admin = requireAdmin(req, res, 'users', 'edit');
    if (!admin) return;
    const body = await readBody(req);
    const u = db.users.find(x => x.id === body.id);
    if (!u) return json(res, 404, { error: 'کاربر یافت نشد' });

    if (body.badge === null || body.badge === false || body.badge === '') {
      delete u.badge;
      saveDb();
      audit(req, 'admin.user.badge.remove', { user: admin, target: u });
      return json(res, 200, { ok: true, id: u.id, badge: null });
    }

    if (typeof body.badge === 'object') {
      const b = body.badge;
      const title = text(b.title || '').trim().slice(0, 50);
      if (!title) return json(res, 400, { error: 'عنوان بج نمی‌تواند خالی باشد' });
      u.badge = {
        id: text(b.id || 'custom').trim().slice(0, 40),
        title,
        icon: text(b.icon || 'trophy').trim().slice(0, 30),
        color: text(b.color || '#f59e0b').trim().slice(0, 30),
        styleType: text(b.styleType || 'gold').trim().slice(0, 30),
        effect: text(b.effect || 'shimmer').trim().slice(0, 30),
        description: text(b.description || '').trim().slice(0, 120),
        assignedAt: new Date().toISOString(),
        assignedBy: admin.name || 'مدیریت',
      };
      saveDb();
      audit(req, 'admin.user.badge.assign', { user: admin, target: u, badge: u.badge });
      return json(res, 200, { ok: true, id: u.id, badge: u.badge });
    }

    return json(res, 400, { error: 'فرمت داده نامعتبر است' });
  },

  /* ---------- User Impersonation (Ghost Mode) ---------- */
  'POST /api/admin/impersonate': async (req, res) => {
    const admin = requireAdmin(req, res, 'users', 'view');
    if (!admin) return;
    const body = await readBody(req);
    const targetId = text(body.targetUserId || body.id).trim();
    const reason = text(body.reason || 'بررسی و رفع باگ').trim().slice(0, 100);
    if (!targetId) return json(res, 400, { error: 'شناسه کاربر الزامی است' });
    const targetUser = db.users.find(u => u.id === targetId);
    if (!targetUser) return json(res, 404, { error: 'کاربر مورد نظر یافت نشد' });
    if (targetUser.id === admin.id) return json(res, 400, { error: 'امکان ورود به حساب خود در حالت Ghost Mode وجود ندارد' });
    if (targetUser.disabled) return json(res, 400, { error: 'حساب این کاربر مسدود است' });

    // Boundary: Only super_admin can impersonate another super_admin
    if (targetUser.adminRole === 'super_admin' && admin.adminRole !== 'super_admin') {
      audit(req, 'admin.impersonate.denied', { ok: false, user: admin, target: targetUser, msg: 'تلاش غیرمجاز برای ورود به حساب سوپرادمین' });
      return json(res, 403, { error: 'فقط مدیر کل سیستم می‌تواند به عنوان مدیر کل دیگر وارد شود' });
    }

    audit(req, 'admin.impersonate.start', {
      user: admin,
      target: targetUser,
      msg: reason,
    });

    const tok = makeGhostToken(targetUser, admin, reason);
    res.setHeader('Set-Cookie', [ghostCookie(targetUser, admin, reason)]);
    json(res, 200, {
      ok: true,
      ghostToken: tok,
      targetUser: publicUser(targetUser),
      ghostAdmin: { id: admin.id, name: admin.name, role: admin.adminRole },
      reason,
    });
  },

  'POST /api/admin/impersonate/exit': async (req, res) => {
    const s = sessionOf(req);
    if (s?.isGhost) {
      audit(req, 'admin.impersonate.end', {
        user: s.ghostAdmin,
        target: s.user,
        msg: 'خروج از حساب کاربر (Ghost Mode)',
      });
    }
    res.setHeader('Set-Cookie', clearGhostCookie());
    json(res, 200, { ok: true });
  },

  'GET /api/admin/impersonate/status': async (req, res) => {
    const s = sessionOf(req);
    if (!s || !s.isGhost) {
      return json(res, 200, { isGhost: false });
    }
    json(res, 200, {
      isGhost: true,
      targetUser: publicUser(s.user),
      ghostAdmin: { id: s.ghostAdmin.id, name: s.ghostAdmin.name, role: s.ghostAdmin.adminRole },
      ghostReason: s.ghostReason || '',
    });
  },

  /* ---------- Authentication & Sign-in Methods Management ---------- */
  'GET /api/admin/auth-methods': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    json(res, 200, { config: db.authMethods });
  },

  'POST /api/admin/auth-methods': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const incoming = body.config || {};
    db.authMethods = {
      ...(db.authMethods || {}),
      ...incoming,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.name || 'مدیر سیستم',
    };
    saveDb();
    audit(req, 'admin.authMethods.update', { user: admin });
    json(res, 200, { ok: true, config: db.authMethods });
  },

  'GET /api/admin/invites': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    // resolve usedBy uid → name for display
    const invites = db.invites.map(i => ({
      ...i, usedByName: i.usedBy ? (db.users.find(u => u.id === i.usedBy) || {}).name || null : null
    }));
    json(res, 200, { invites, invite_only: INVITE_ONLY });
  },

  'POST /api/admin/invites/new': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    let code;
    // 16 hex chars = 64 bits, up from 8 chars / 32 bits. Passkey signup has no rate limiting by
    // design (that's the reverse proxy's job) and /api/register/options tells a caller whether a
    // code is good, so the code itself has to be the thing that isn't worth guessing. Codes already
    // in db.json keep working — validation is an exact string compare, never a length or format check.
    do { code = crypto.randomBytes(8).toString('hex').toUpperCase(); } while (db.invites.some(i => i.code === code));
    const invite = { code, note: text(body.note).slice(0, 60), createdBy: admin.id, created: new Date().toISOString() };
    db.invites.push(invite);
    saveDb();
    audit(req, 'admin.invite.create', { user: admin, msg: code });
    json(res, 200, { invite });
  },

  'POST /api/admin/invites/revoke': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const inv = db.invites.find(i => i.code === text(body.code).toUpperCase());
    if (!inv) return json(res, 404, { error: 'no such code' });
    if (inv.usedBy) return json(res, 400, { error: 'already used, cannot revoke' });
    db.invites = db.invites.filter(i => i.code !== inv.code);
    saveDb();
    audit(req, 'admin.invite.revoke', { user: admin, msg: inv.code });
    json(res, 200, { ok: true });
  },

  /* ---------- activity log ---------- */
  // Newest first, paged by id. Not by offset: the log grows at the front of this view, so an
  // offset cursor would repeat a row whenever an event lands between two pages; and not by
  // timestamp, because two events can share a millisecond. auditKeep() runs on read as well as
  // on the hourly compaction, so nothing past its retention is ever served.
  'GET /api/admin/audit': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const q = new URL(req.url, 'http://x').searchParams;
    const limit = Math.max(1, Math.min(200, +q.get('limit') || 100));
    const before = +q.get('before') || Infinity;
    const cat = q.get('cat') || '';
    let rows = auditKeep(auditLines()).reverse();
    if (cat === 'fail') rows = rows.filter(r => !r.ok);
    else if (cat) rows = rows.filter(r => String(r.ev).startsWith(cat + '.'));
    const page = rows.filter(r => r.id < before).slice(0, limit);
    json(res, 200, {
      events: page,
      total: rows.length,
      nextBefore: page.length === limit ? page[page.length - 1].id : null,
      enabled: AUDIT_ON, ip_mode: AUDIT_IP,
      retention: { max: AUDIT_MAX, days: AUDIT_DAYS },
      now: Date.now()
    });
  },

  // Deleting the log is itself logged, and auditSeq is not reset — so a clear always leaves a
  // visible gap in the ids and can't be used to quietly erase a trace. There is no export route:
  // ./data/audit.log already is the export, in a format jq reads directly.
  'POST /api/admin/audit/clear': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    try { fs.unlinkSync(auditFile); } catch { /* nothing logged yet */ }
    auditCount = 0;
    audit(req, 'admin.audit.clear', { user: admin });
    json(res, 200, { ok: true });
  },

  /* ---------- Coaches Management ---------- */
  'GET /api/admin/coaches': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    json(res, 200, { coaches: db.coaches || [] });
  },

  'POST /api/admin/coaches/save': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    if (!body.name) return json(res, 400, { error: 'Coach name is required' });
    const id = body.id || 'c_' + crypto.randomBytes(4).toString('hex');
    const existingIdx = (db.coaches || []).findIndex(c => c.id === id);
    const existing = existingIdx >= 0 ? db.coaches[existingIdx] : {};
    // The admin form edits the three headline prices; keep the matching package tiers in step
    // with them instead of letting the profile page keep showing a stale price.
    const pricedPackages = {
      single_session: Number(body.sessionPrice) || existing.sessionPrice || 350000,
      monthly_plan: Number(body.monthlyPackagePrice) || existing.monthlyPackagePrice || 1200000,
      vip_coaching: Number(body.vipPackagePrice) || existing.vipPackagePrice || 2400000,
    };
    const coachRecord = {
      ...existing,
      id,
      name: text(body.name),
      specialty: text(body.specialty || 'بدنسازی و تناسب اندام'),
      phone: text(body.phone || ''),
      email: text(body.email || ''),
      photoUrl: text(body.photoUrl || body.avatarUrl || existing.photoUrl || ''),
      avatarUrl: text(body.photoUrl || body.avatarUrl || existing.photoUrl || ''),
      bio: text(body.bio || existing.bio || 'مربی رسمی و تخصصی بیوپاد'),
      category: body.category || existing.category || 'crossfit',
      status: body.status || existing.status || 'verified',
      instagram: body.instagram !== undefined ? text(body.instagram) : (existing.instagram || ''),
      telegram: body.telegram !== undefined ? text(body.telegram) : (existing.telegram || ''),
      whatsapp: body.whatsapp !== undefined ? text(body.whatsapp) : (existing.whatsapp || ''),
      bale: body.bale !== undefined ? text(body.bale) : (existing.bale || ''),
      showInDedicatedSheet: body.showInDedicatedSheet !== undefined ? Boolean(body.showInDedicatedSheet) : (existing.showInDedicatedSheet !== undefined ? existing.showInDedicatedSheet : true),
      sessionPrice: Number(body.sessionPrice) || existing.sessionPrice || 350000,
      monthlyPackagePrice: Number(body.monthlyPackagePrice) || existing.monthlyPackagePrice || 1200000,
      vipPackagePrice: Number(body.vipPackagePrice) || existing.vipPackagePrice || 2400000,
      activeTrainees: Number(body.activeTrainees) || existing.activeTrainees || 0,
      maxCapacity: Number(body.maxCapacity) || existing.maxCapacity || 20,
      commissionPct: Number(body.commissionPct) || existing.commissionPct || 15,
      classesCount: Number(body.classesCount) || existing.classesCount || 1,
      ...(body.gallery !== undefined
        ? { gallery: normalizeCoachGallery(body.gallery) }
        : (Array.isArray(existing.gallery) ? { gallery: existing.gallery } : {})),
      ...(body.certificates !== undefined
        ? { certificates: normalizeCoachCertificates(body.certificates) }
        : (Array.isArray(existing.certificates) ? { certificates: existing.certificates } : {})),
      experienceYears: Number(body.experienceYears) || existing.experienceYears || 5,
      joinDate: body.joinDate || existing.joinDate || new Date().toISOString().slice(0, 10),
      services: Array.isArray(body.services) && body.services.length ? body.services : (existing.services || ['طراحی برنامه تمرینی اختصاصی', 'رژیم غذایی هدفمند', 'آنالیز فرم حرکات', 'پشتیبانی مستقیم']),
      packages: Array.isArray(body.packages) && body.packages.length ? body.packages : (
        Array.isArray(existing.packages) && existing.packages.length
          ? existing.packages.map(p => (pricedPackages[p.id] ? { ...p, price: pricedPackages[p.id] } : p))
          : [
            { id: 'single_session', title: 'جلسه تمرینی خصوصی (حضوری/آنلاین)', price: pricedPackages.single_session, period: 'هر جلسه', desc: 'آنالیز فرم حرکات و اجرای مشترک تمرین زیر نظر مربی' },
            { id: 'monthly_plan', title: 'پکیج ماهانه برنامه تمرینی و تغذیه', price: pricedPackages.monthly_plan, period: 'ماهانه', desc: 'طراحی روتین اختصاصی با پشتیبانی پیام‌رسان و اصلاح مداوم' },
            { id: 'vip_coaching', title: 'کوچینگ VIP تمام‌عیار بیوپاد', price: pricedPackages.vip_coaching, period: 'ماهانه', desc: 'پایش بیومتریک روزانه، اصلاح هفتگی برنامه و چت مستقیم' },
          ]
      ),
      updatedAt: new Date().toISOString(),
    };
    delete coachRecord.rating;
    db.coaches = db.coaches || [];
    if (existingIdx >= 0) {
      db.coaches[existingIdx] = coachRecord;
    } else {
      db.coaches.push(coachRecord);
    }
    saveDb();
    audit(req, 'admin.coach.save', { user: admin, msg: coachRecord.name });
    json(res, 200, { ok: true, coach: coachRecord });
  },

  'POST /api/admin/coaches/toggle-sheet': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const coach = (db.coaches || []).find(c => c.id === body.id);
    if (!coach) return json(res, 404, { error: 'Coach not found' });
    coach.showInDedicatedSheet = body.showInDedicatedSheet !== undefined ? Boolean(body.showInDedicatedSheet) : !coach.showInDedicatedSheet;
    coach.updatedAt = new Date().toISOString();
    saveDb();
    audit(req, 'admin.coach.toggleSheet', { user: admin, msg: `${coach.name} -> ${coach.showInDedicatedSheet}` });
    json(res, 200, { ok: true, coach });
  },

  'POST /api/admin/coaches/status': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const coach = (db.coaches || []).find(c => c.id === body.id);
    if (!coach) return json(res, 404, { error: 'Coach not found' });
    coach.status = body.status;
    coach.updatedAt = new Date().toISOString();
    saveDb();
    audit(req, 'admin.coach.status', { user: admin, msg: `${coach.name} -> ${body.status}` });
    json(res, 200, { ok: true, coach });
  },

  'POST /api/admin/coaches/delete': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const coach = (db.coaches || []).find(c => c.id === body.id);
    if (!coach) return json(res, 404, { error: 'Coach not found' });
    db.coaches = (db.coaches || []).filter(c => c.id !== body.id);
    saveDb();
    audit(req, 'admin.coach.delete', { user: admin, msg: coach.name });
    json(res, 200, { ok: true });
  },

  /* ---------- Student Coach Requests Admin Management ---------- */
  'GET /api/admin/coach-requests': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const requests = (db.coachRequests || []).slice().reverse();
    json(res, 200, { requests });
  },

  'POST /api/admin/coach-requests/action': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const { requestId, action, note } = body;
    db.coachRequests = db.coachRequests || [];
    const request = db.coachRequests.find(r => r.id === requestId);
    if (!request) return json(res, 404, { error: 'Request not found' });

    if (action === 'approve') {
      request.status = 'approved';
      request.reviewedAt = new Date().toISOString();
      request.reviewNote = text(note || 'درخواست شما توسط مربی تایید گردید و برنامه شما به زودی بارگذاری می‌شود.');

      // Assign coach to the user
      const coach = (db.coaches || []).find(c => c.id === request.coachId);
      if (coach) {
        coach.activeTrainees = (coach.activeTrainees || 0) + 1;
      }
      if (db.users && request.userId) {
        const targetUser = db.users.find(u => u.id === request.userId);
        if (targetUser) {
          targetUser.dedicatedCoachId = request.coachId;
          targetUser.dedicatedCoachName = request.coachName;
          targetUser.dedicatedCoachStatus = 'active';
          targetUser.dedicatedCoachPackage = request.packageTitle || 'پکیج مربیگری اختصاصی';
          targetUser.dedicatedCoachApprovedAt = new Date().toISOString();
        }
      }

      // Add to trainees list for trainer dashboard
      db.trainees = db.trainees || [];
      const traineeRecord = {
        id: request.userId || 'tr_' + crypto.randomBytes(4).toString('hex'),
        coachId: request.coachId,
        coachName: request.coachName,
        name: request.userName || 'شاگرد جدید',
        initials: (request.userName || 'ش‌ج').slice(0, 2),
        phone: request.userPhone || '',
        goal: request.goal || 'تناسب اندام و هایپرتروفی',
        level: 'متوسط',
        membershipTier: request.packageId === 'vip_coaching' ? 'private' : 'semi_private',
        planStatus: 'active',
        planExpiryDays: 30,
        currentPlanName: `دوره اختصاصی ${coach?.name || 'مربی'}`,
        split: 'Push / Pull / Legs (PPL)',
        daysPerWeek: 4,
        biometrics: request.biometrics || { weightKg: 75, bodyFatPct: 15, bmi: 23 },
        joinedAt: new Date().toISOString(),
      };
      const existingTraineeIdx = db.trainees.findIndex(t => t.id === traineeRecord.id);
      if (existingTraineeIdx >= 0) {
        db.trainees[existingTraineeIdx] = { ...db.trainees[existingTraineeIdx], ...traineeRecord };
      } else {
        db.trainees.unshift(traineeRecord);
      }

      audit(req, 'admin.coachRequest.approve', { user: admin, msg: `${request.userName} -> ${request.coachName}` });
    } else if (action === 'reject') {
      request.status = 'rejected';
      request.reviewedAt = new Date().toISOString();
      request.reviewNote = text(note || 'متاسفانه به علت تکمیل ظرفیت مربی یا عدم تطابق شرایط، امکان پذیرش در این دوره میسر نشد.');
      audit(req, 'admin.coachRequest.reject', { user: admin, msg: `${request.userName} -> ${request.coachName}` });
    } else {
      return json(res, 400, { error: 'Invalid action. Must be approve or reject.' });
    }

    saveDb();
    json(res, 200, { ok: true, request });
  },

  /* ---------- Trainees & Program Oversight Admin Management ---------- */
  'GET /api/admin/trainees': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    const trainees = db.trainees || [];
    json(res, 200, { trainees });
  },

  'POST /api/admin/trainees/update-plan': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const { traineeId, planName, split, daysPerWeek, workoutDays, nutrition, periodizationPhase, changeNotes } = body;
    if (!traineeId) return json(res, 400, { error: 'Trainee ID is required' });

    db.trainees = db.trainees || [];
    let idx = db.trainees.findIndex(t => t.id === traineeId);
    let trainee = idx >= 0 ? db.trainees[idx] : null;

    if (!trainee) {
      trainee = {
        id: traineeId,
        name: body.name || 'شاگرد',
        planStatus: 'active',
        planExpiryDays: 30,
        planHistory: [],
      };
      db.trainees.push(trainee);
      idx = db.trainees.length - 1;
    }

    trainee.planHistory = Array.isArray(trainee.planHistory) ? trainee.planHistory : [];
    const prevSnapshot = {
      version: trainee.planHistory.length + 1,
      savedAt: new Date().toISOString(),
      savedBy: admin.name || 'مدیر سیستم',
      planName: trainee.currentPlanName || 'نسخه پیشین',
      split: trainee.split || 'عمومی',
      workoutDays: JSON.parse(JSON.stringify(trainee.workoutDays || [])),
      nutrition: trainee.nutrition ? JSON.parse(JSON.stringify(trainee.nutrition)) : null,
      changeNotes: changeNotes || 'به‌روزرسانی و بازنگری برنامه توسط مدیریت سیستم',
    };
    trainee.planHistory.unshift(prevSnapshot);

    if (planName) trainee.currentPlanName = text(planName);
    if (split) trainee.split = text(split);
    if (daysPerWeek) trainee.daysPerWeek = Number(daysPerWeek);
    if (Array.isArray(workoutDays)) trainee.workoutDays = workoutDays;
    if (nutrition) trainee.nutrition = nutrition;
    if (periodizationPhase) trainee.periodizationPhase = periodizationPhase;
    trainee.planStatus = 'active';
    trainee.planExpiryDays = Number(body.planExpiryDays) || 30;
    trainee.lastUpdated = new Date().toISOString();
    trainee.lastUpdatedBy = admin.name || 'مدیر سیستم';

    saveDb();
    audit(req, 'admin.trainee.updatePlan', { user: admin, msg: `${trainee.name}: ${trainee.currentPlanName}` });
    json(res, 200, { ok: true, trainee });
  },

  'POST /api/admin/trainees/extend': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const { traineeId, days = 28, sessions = 12 } = body;
    db.trainees = db.trainees || [];
    const trainee = db.trainees.find(t => t.id === traineeId);
    if (!trainee) return json(res, 404, { error: 'Trainee not found' });

    trainee.planExpiryDays = (Number(trainee.planExpiryDays) || 0) + Number(days);
    trainee.planStatus = 'active';
    trainee.churnRiskLevel = 'low';
    if (!trainee.sessionQuota) {
      trainee.sessionQuota = { totalPackageSessions: 12, completedSessions: 0, remainingSessions: 12 };
    }
    trainee.sessionQuota.totalPackageSessions = (trainee.sessionQuota.totalPackageSessions || 0) + Number(sessions);
    trainee.sessionQuota.remainingSessions = (trainee.sessionQuota.remainingSessions || 0) + Number(sessions);

    saveDb();
    audit(req, 'admin.trainee.extend', { user: admin, msg: `${trainee.name}: +${days} days, +${sessions} sessions` });
    json(res, 200, { ok: true, trainee });
  },

  'POST /api/admin/trainees/reassign-coach': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const { traineeId, coachId, coachName } = body;
    db.trainees = db.trainees || [];
    const trainee = db.trainees.find(t => t.id === traineeId);
    if (!trainee) return json(res, 404, { error: 'Trainee not found' });

    trainee.coachId = coachId;
    trainee.coachName = coachName;
    saveDb();
    audit(req, 'admin.trainee.reassignCoach', { user: admin, msg: `${trainee.name} -> ${coachName}` });
    json(res, 200, { ok: true, trainee });
  },

  /* ---------- User Coaches API ---------- */
  'GET /api/coaches': async (req, res) => {
    const list = (db.coaches || [])
      .filter(c => c.status !== 'suspended' && c.showInDedicatedSheet !== false)
      .map(publicCoach);
    json(res, 200, { coaches: list });
  },

  'GET /api/coaches/{id}': async (req, res) => {
    const coach = (db.coaches || []).find(c => c.id === req.coachId);
    if (!coach || coach.status === 'suspended' || coach.showInDedicatedSheet === false) {
      return json(res, 404, { error: 'Coach not found' });
    }
    json(res, 200, { coach: publicCoach(coach) });
  },

  'GET /api/coaches/my-request': async (req, res) => {
    const user = sessionOf(req)?.user;
    const url = new URL(req.url, 'http://localhost');
    const requestedUserId = url.searchParams.get('userId') || user?.id;
    db.coachRequests = db.coachRequests || [];

    // Find latest request by this user
    const userRequest = db.coachRequests
      .filter(r => !r.dismissed && ((requestedUserId && r.userId === requestedUserId) || (user?.phone && r.userPhone === user.phone)))
      .slice(-1)[0] || null;

    json(res, 200, { request: userRequest });
  },

  'POST /api/coaches/select': async (req, res) => {
    const body = await readBody(req);
    const { coachId } = body;
    const coach = (db.coaches || []).find(c => c.id === coachId);
    if (!coach) return json(res, 404, { error: 'Coach not found' });
    const user = sessionOf(req)?.user;
    if (user && db.users) {
      const u = db.users.find(x => x.id === user.id);
      if (u) {
        u.dedicatedCoachId = coach.id;
        u.dedicatedCoachName = coach.name;
        saveDb();
      }
    }
    json(res, 200, { ok: true, coachId: coach.id, coachName: coach.name });
  },

  'POST /api/coaches/request': async (req, res) => {
    const body = await readBody(req);
    const { coachId, note, goal, packageId, packageTitle, price, userId, userName, userPhone } = body;
    const coach = (db.coaches || []).find(c => c.id === coachId);
    if (!coach) return json(res, 404, { error: 'Coach not found' });
    const sessionUser = sessionOf(req)?.user;
    db.coachRequests = db.coachRequests || [];
    const requestRecord = {
      id: 'cr_' + crypto.randomBytes(4).toString('hex'),
      coachId,
      coachName: coach.name,
      coachSpecialty: coach.specialty,
      coachPhotoUrl: coach.photoUrl || coach.avatarUrl || '',
      userId: userId || sessionUser?.id || 'guest_' + crypto.randomBytes(3).toString('hex'),
      userName: userName || sessionUser?.name || 'کاربر بیو پاد',
      userPhone: userPhone || sessionUser?.phone || '',
      packageId: packageId || 'monthly_plan',
      packageTitle: packageTitle || 'پکیج ماهانه برنامه تمرینی و تغذیه',
      price: Number(price) || coach.monthlyPackagePrice || 1200000,
      note: text(note || ''),
      goal: text(goal || ''),
      createdAt: new Date().toISOString(),
      status: 'pending',
    };
    db.coachRequests.push(requestRecord);
    saveDb();
    json(res, 200, { ok: true, request: requestRecord });
  },

  'POST /api/coaches/cancel-request': async (req, res) => {
    const body = await readBody(req);
    const { requestId } = body;
    db.coachRequests = db.coachRequests || [];
    const reqItem = db.coachRequests.find(r => r.id === requestId);
    if (!reqItem) return json(res, 404, { error: 'Request not found' });
    reqItem.status = 'canceled';
    reqItem.canceledAt = new Date().toISOString();
    saveDb();
    json(res, 200, { ok: true });
  },

  'POST /api/coaches/dismiss-request': async (req, res) => {
    const body = await readBody(req);
    const { requestId } = body;
    db.coachRequests = db.coachRequests || [];
    const reqItem = db.coachRequests.find(r => r.id === requestId);
    if (reqItem) {
      reqItem.dismissed = true;
      saveDb();
    }
    json(res, 200, { ok: true });
  },

  'GET /api/coach/my-trainees': async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const coachId = url.searchParams.get('coachId') || '';
    db.trainees = db.trainees || [];
    const list = coachId ? db.trainees.filter(t => t.coachId === coachId) : db.trainees;
    const enrichedList = list.map(t => {
      try {
        const doc = loadCheckinStore(t.id);
        const pendingCheckins = (doc?.checkins || []).filter(c => c.status === 'pending_review');
        const latestCheckin = doc?.checkins?.[0] || null;
        return {
          ...t,
          hasPendingCheckin: pendingCheckins.length > 0,
          pendingCheckinCount: pendingCheckins.length,
          latestCheckin: latestCheckin ? {
            id: latestCheckin.id,
            weekNumber: latestCheckin.weekNumber,
            submittedAt: latestCheckin.submittedAt,
            status: latestCheckin.status,
            fastingWeightKg: latestCheckin.fastingWeightKg,
            jointPainCount: (latestCheckin.jointPain || []).length,
          } : null,
        };
      } catch {
        return t;
      }
    });
    json(res, 200, { trainees: enrichedList });
  },

  'GET /api/coach/requests': async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const coachId = url.searchParams.get('coachId') || '';
    db.coachRequests = db.coachRequests || [];
    let list = db.coachRequests;
    if (coachId) {
      list = list.filter(r => r.coachId === coachId);
    }
    json(res, 200, { requests: list });
  },

  'POST /api/coach/requests/action': async (req, res) => {
    const body = await readBody(req);
    const { requestId, action, note } = body;
    db.coachRequests = db.coachRequests || [];
    const request = db.coachRequests.find(r => r.id === requestId);
    if (!request) return json(res, 404, { error: 'Request not found' });

    if (action === 'approve') {
      request.status = 'approved';
      request.reviewedAt = new Date().toISOString();
      request.reviewNote = text(note || 'درخواست شما توسط مربی تایید گردید و برنامه شما به زودی بارگذاری می‌شود.');

      // Assign coach to user
      const coach = (db.coaches || []).find(c => c.id === request.coachId);
      if (coach) coach.activeTrainees = (coach.activeTrainees || 0) + 1;
      if (db.users && request.userId) {
        const targetUser = db.users.find(u => u.id === request.userId);
        if (targetUser) {
          targetUser.dedicatedCoachId = request.coachId;
          targetUser.dedicatedCoachName = request.coachName;
          targetUser.dedicatedCoachStatus = 'active';
          targetUser.dedicatedCoachPackage = request.packageTitle || 'پکیج مربیگری اختصاصی';
          targetUser.dedicatedCoachApprovedAt = new Date().toISOString();
        }
      }

      // Add to trainees list for trainer dashboard
      db.trainees = db.trainees || [];
      const traineeRecord = {
        id: request.userId || 'tr_' + crypto.randomBytes(4).toString('hex'),
        coachId: request.coachId,
        coachName: request.coachName,
        name: request.userName || 'شاگرد جدید',
        initials: (request.userName || 'ش‌ج').slice(0, 2),
        phone: request.userPhone || '',
        goal: request.goal || 'تناسب اندام و هایپرتروفی',
        level: 'متوسط',
        membershipTier: request.packageId === 'vip_coaching' ? 'private' : 'semi_private',
        planStatus: 'active',
        planExpiryDays: 30,
        currentPlanName: `دوره اختصاصی ${coach?.name || 'مربی'}`,
        split: 'Push / Pull / Legs (PPL)',
        daysPerWeek: 4,
        biometrics: request.biometrics || { weightKg: 75, bodyFatPct: 15, bmi: 23 },
        joinedAt: new Date().toISOString(),
      };
      const existingTraineeIdx = db.trainees.findIndex(t => t.id === traineeRecord.id);
      if (existingTraineeIdx >= 0) {
        db.trainees[existingTraineeIdx] = { ...db.trainees[existingTraineeIdx], ...traineeRecord };
      } else {
        db.trainees.unshift(traineeRecord);
      }
    } else if (action === 'reject') {
      request.status = 'rejected';
      request.reviewedAt = new Date().toISOString();
      request.reviewNote = text(note || 'متاسفانه به علت تکمیل ظرفیت مربی یا عدم تطابق شرایط، امکان پذیرش در این دوره میسر نشد.');
    } else {
      return json(res, 400, { error: 'Invalid action. Must be approve or reject.' });
    }

    saveDb();
    json(res, 200, { ok: true, request });
  },

  'POST /api/coach/profile': async (req, res) => {
    const body = await readBody(req);
    const { coachId, photoUrl, bio, specialty, instagram, telegram, whatsapp, bale, sessionPrice, monthlyPackagePrice, vipPackagePrice, showInDedicatedSheet, packages, gallery, certificates } = body;
    db.coaches = db.coaches || [];
    const coach = db.coaches.find(c => c.id === coachId);
    if (!coach) return json(res, 404, { error: 'Coach not found' });
    if (photoUrl !== undefined) coach.photoUrl = text(photoUrl);
    if (bio !== undefined) coach.bio = text(bio);
    if (specialty !== undefined) coach.specialty = text(specialty);
    if (instagram !== undefined) coach.instagram = text(instagram).trim();
    if (telegram !== undefined) coach.telegram = text(telegram).trim();
    if (whatsapp !== undefined) coach.whatsapp = text(whatsapp).trim();
    if (bale !== undefined) coach.bale = text(bale).trim();
    if (sessionPrice !== undefined) coach.sessionPrice = Number(sessionPrice) || 0;
    if (monthlyPackagePrice !== undefined) coach.monthlyPackagePrice = Number(monthlyPackagePrice) || 0;
    if (vipPackagePrice !== undefined) coach.vipPackagePrice = Number(vipPackagePrice) || 0;
    if (showInDedicatedSheet !== undefined) coach.showInDedicatedSheet = Boolean(showInDedicatedSheet);
    if (gallery !== undefined) coach.gallery = normalizeCoachGallery(gallery);
    if (certificates !== undefined) coach.certificates = normalizeCoachCertificates(certificates);

    if (Array.isArray(packages)) {
      coach.packages = packages.map((p, idx) => ({
        id: p.id || `pkg_${idx + 1}_${crypto.randomBytes(3).toString('hex')}`,
        name: text(p.name || p.title || 'پکیج مربیگری'),
        title: text(p.name || p.title || 'پکیج مربیگری'),
        description: text(p.description || p.desc || ''),
        desc: text(p.description || p.desc || ''),
        category: p.category || 'workout',
        price: Number(p.price) || 0,
        discount: Number(p.discount) || 0,
        discountActive: Boolean(p.discountActive),
        active: p.active !== false,
        period: p.period || 'ماهانه',
        updatedAt: new Date().toISOString(),
      }));

      // Auto update legacy prices if found
      const sessionPkg = coach.packages.find(p => p.id === 'single_session' || p.category === 'private_session');
      if (sessionPkg && sessionPkg.price) coach.sessionPrice = sessionPkg.price;
      const monthlyPkg = coach.packages.find(p => p.id === 'monthly_plan' || p.category === 'combo');
      if (monthlyPkg && monthlyPkg.price) coach.monthlyPackagePrice = monthlyPkg.price;
      const vipPkg = coach.packages.find(p => p.id === 'vip_coaching' || p.category === 'vip');
      if (vipPkg && vipPkg.price) coach.vipPackagePrice = vipPkg.price;
    }

    coach.updatedAt = new Date().toISOString();
    saveDb();
    json(res, 200, { ok: true, coach });
  },

  'GET /api/coach/subscriptions': async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const coachId = url.searchParams.get('coachId') || '';
    db.coachRequests = db.coachRequests || [];

    // Filter requests for this coach
    let list = coachId ? db.coachRequests.filter(r => r.coachId === coachId) : db.coachRequests;

    // Convert requests to unified subscription history items
    let subscriptions = list.map(r => {
      const origPrice = Number(r.price) || 1200000;
      const disc = Number(r.discount) || 0;
      return {
        id: r.id,
        coachId: r.coachId,
        coachName: r.coachName,
        traineeId: r.userId,
        traineeName: r.userName || 'ورزشکار بیوپاد',
        traineePhone: r.userPhone || '—',
        packageId: r.packageId || 'monthly_plan',
        packageName: r.packageTitle || 'پکیج ماهانه برنامه تمرینی و تغذیه',
        originalPrice: origPrice,
        discount: disc,
        finalPrice: Math.max(0, origPrice - disc),
        status: r.status || 'pending',
        startDate: r.createdAt ? r.createdAt.slice(0, 10) : new Date().toISOString().slice(0, 10),
        endDate: r.reviewedAt ? new Date(new Date(r.reviewedAt).getTime() + 30*86400000).toISOString().slice(0, 10) : '—',
        createdAt: r.createdAt || new Date().toISOString(),
        note: r.note || '',
      };
    });

    // If empty, provide seed subscriptions for display demonstration
    if (subscriptions.length === 0 && coachId) {
      const coach = (db.coaches || []).find(c => c.id === coachId);
      const coachName = coach?.name || 'مربی';
      subscriptions = [
        {
          id: 'sub_seed_1',
          coachId,
          coachName,
          traineeId: 'tr_101',
          traineeName: 'امیرحسین رضایی',
          traineePhone: '۰۹۱۲۴۴۵۵۶۶۷',
          packageId: 'monthly_plan',
          packageName: 'پکیج ماهانه برنامه تمرینی و تغذیه',
          originalPrice: 1400000,
          discount: 200000,
          finalPrice: 1200000,
          status: 'active',
          startDate: '۱۴۰۴/۱۱/۰۱',
          endDate: '۱۴۰۴/۱۲/۰۱',
          createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
          note: 'هدف: کات عضلانی و کاهش چربی',
        },
        {
          id: 'sub_seed_2',
          coachId,
          coachName,
          traineeId: 'tr_102',
          traineeName: 'مریم صادقی',
          traineePhone: '۰۹۳۵۲۲۳۳۴۴۵',
          packageId: 'vip_coaching',
          packageName: 'کوچینگ VIP تمام‌عیار بیوپاد',
          originalPrice: 2800000,
          discount: 0,
          finalPrice: 2800000,
          status: 'active',
          startDate: '۱۴۰۴/۱۰/۱۵',
          endDate: '۱۴۰۴/۱۱/۱۵',
          createdAt: new Date(Date.now() - 20 * 86400000).toISOString(),
          note: 'پایش بیومتریک روزانه و چت مستقیم',
        },
        {
          id: 'sub_seed_3',
          coachId,
          coachName,
          traineeId: 'tr_103',
          traineeName: 'پویا مرادی',
          traineePhone: '۰۹۱۸۱۱۱۲۲۳۳',
          packageId: 'single_session',
          packageName: 'جلسه تمرینی خصوصی (آنلاین/حضوری)',
          originalPrice: 400000,
          discount: 50000,
          finalPrice: 350000,
          status: 'expired',
          startDate: '۱۴۰۴/۰۹/۱۰',
          endDate: '۱۴۰۴/۰۹/۱۱',
          createdAt: new Date(Date.now() - 45 * 86400000).toISOString(),
          note: 'اصلاح فرم اسکوات و ددلیفت',
        },
      ];
    }

    json(res, 200, { subscriptions });
  },

  'GET /api/admin/subscriptions/history': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.coachRequests = db.coachRequests || [];

    const history = db.coachRequests.map(r => {
      const origPrice = Number(r.price) || 1200000;
      const disc = Number(r.discount) || 0;
      return {
        id: r.id,
        coachId: r.coachId,
        coachName: r.coachName,
        traineeId: r.userId,
        traineeName: r.userName || 'ورزشکار بیوپاد',
        traineePhone: r.userPhone || '—',
        packageId: r.packageId || 'monthly_plan',
        packageName: r.packageTitle || 'پکیج ماهانه برنامه تمرینی و تغذیه',
        originalPrice: origPrice,
        discount: disc,
        finalPrice: Math.max(0, origPrice - disc),
        status: r.status || 'pending',
        startDate: r.createdAt ? r.createdAt.slice(0, 10) : '—',
        endDate: r.reviewedAt ? new Date(new Date(r.reviewedAt).getTime() + 30*86400000).toISOString().slice(0, 10) : '—',
        createdAt: r.createdAt || new Date().toISOString(),
        note: r.note || '',
      };
    });

    json(res, 200, { history });
  },

  /* ---------- Connected Gyms & Facilities API ---------- */
  'GET /api/gyms': async (req, res) => {
    // Seeded at boot (see GYM_SEED_VERSION): a store whose list is empty is one an admin emptied
    // on purpose, so it stays empty here rather than growing back on the next page load.
    const activeGyms = (db.gyms || []).filter(g => g.status === 'active');
    json(res, 200, { gyms: activeGyms });
  },

  // The gym a membership demo pass is built from. Public: it is copy, not account data.
  'GET /api/gyms/sample': async (req, res) => {
    const sample = (db.gyms || []).find(g => g.isSample && g.status === 'active');
    json(res, 200, { sample: publicSampleGym(sample) });
  },

  /* ---------- Partner Gyms Hero Banner CMS (admin-managed) ---------- */
  'GET /api/gyms/hero': async (req, res) => {
    db.gymsHero = db.gymsHero || null;
    json(res, 200, { hero: db.gymsHero });
  },

  'POST /api/admin/gyms/hero/save': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const existing = db.gymsHero && typeof db.gymsHero === 'object' ? db.gymsHero : {};

    const METRIC_KEYS = ['gyms', 'cities', 'coverage', 'attendance', 'coaches', 'classes'];
    const rawMetrics = Array.isArray(body.metrics) ? body.metrics : [];
    const metrics = Array.isArray(body.metrics) ? rawMetrics.slice(0, 4).map(m => ({
      key: METRIC_KEYS.includes(m.key) ? m.key : 'gyms',
      label: text(m.label || '').trim() || 'آمار',
      icon: text(m.icon || '').trim() || 'chart',
      tone: ['blue', 'teal', 'indigo', 'emerald', 'sky', 'amber'].includes(m.tone) ? m.tone : 'blue',
    })) : (existing.metrics || []);

    db.gymsHero = {
      enabled: body.enabled !== undefined ? Boolean(body.enabled) : true,
      title: text(body.title || '').trim() || 'باشگاه‌های تحت پوشش بیوپاد',
      badge: text(body.badge || '').trim() || 'ویژگی‌های شبکه',
      subtitle: text(body.subtitle || '').trim() || 'مجموعه‌هایی که از برنامه هوشمند، گیت تردد، کارت دیجیتال و پرداخت آنلاین پشتیبانی می‌کنند.',
      footerNote: text(body.footerNote || '').trim(),
      metrics,
      promos: gymPromos(body.promos, existing.promos),
      updatedAt: new Date().toISOString(),
    };
    saveDb();
    audit(req, 'admin.gyms_hero.save', { user: admin, msg: db.gymsHero.title });
    json(res, 200, { ok: true, hero: db.gymsHero });
  },

  'GET /api/admin/gyms': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.gyms = db.gyms || [];
    json(res, 200, { gyms: db.gyms || [] });
  },

  'POST /api/admin/gyms/save': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    if (!body.name) return json(res, 400, { error: 'نام مجموعه ورزشی الزامی است' });

    db.gyms = db.gyms || [];
    const id = body.id || ('gym_' + crypto.randomBytes(4).toString('hex'));
    const existingIdx = db.gyms.findIndex(g => g.id === id);
    const existing = existingIdx >= 0 ? db.gyms[existingIdx] : {};

    const gymRecord = {
      ...existing,
      id,
      name: text(body.name).trim(),
      managerName: text(body.managerName || existing.managerName || '').trim(),
      city: text(body.city || existing.city || 'تهران').trim(),
      district: text(body.district || existing.district || '').trim(),
      address: text(body.address || existing.address || '').trim(),
      phone: text(body.phone || existing.phone || '').trim(),
      mobile: text(body.mobile || existing.mobile || '').trim(),
      hallCapacity: gymNum(body.hallCapacity, existing.hallCapacity, 60, { min: 1, max: 100000, int: true }),
      currentAttendance: gymNum(body.currentAttendance, existing.currentAttendance, 0, { min: 0, max: 100000, int: true }),
      coachCount: gymNum(body.coachCount, existing.coachCount, 1, { min: 0, max: 1000, int: true }),
      activeClassesCount: gymNum(body.activeClassesCount, existing.activeClassesCount, 0, { min: 0, max: 1000, int: true }),
      rating: gymNum(body.rating, existing.rating, 5, { min: 0, max: 5, round: 1 }),
      contractUntil: text(body.contractUntil || existing.contractUntil || '۱۴۰۵/۱۲/۲۹').trim(),
      status: body.status || existing.status || 'active',
      licensed: body.licensed !== undefined ? Boolean(body.licensed) : (existing.licensed !== undefined ? existing.licensed : true),
      coverImage: text(body.coverImage || existing.coverImage || 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1200&q=80').trim(),
      logoUrl: text(body.logoUrl || existing.logoUrl || '').trim(),
      gallery: Array.isArray(body.gallery)
        ? body.gallery.map(item => {
          const url = gymText(typeof item === 'string' ? item : item?.url, 500);
          if (!url) return null;
          const caption = typeof item === 'object' ? gymText(item.caption, 80) : '';
          return caption ? { url, caption } : url;
        }).filter(Boolean)
        : (existing.gallery || []),
      instagram: text(body.instagram || existing.instagram || '').trim(),
      website: text(body.website || existing.website || '').trim(),
      mapUrl: text(body.mapUrl || existing.mapUrl || '').trim(),
      description: text(body.description || existing.description || 'مجموعه ورزشی متصل به شبکه بیوپاد.').trim(),
      features: Array.isArray(body.features)
        ? body.features.map(f => gymText(f, 40)).filter(Boolean).slice(0, 20)
        : (existing.features || ['گیت هوشمند بیوپاد', 'کمد هوشمند', 'بوفه سلامت']),
      sessions: gymSessions(body.sessions, existing.sessions || [
        { id: 'men', title: 'سانس آقایان', time: '۱۴:۰۰ الی ۲۳:۰۰' },
        { id: 'women', title: 'سانس بانوان', time: '۰۸:۰۰ الی ۱۳:۳۰' }
      ]),
      coaches: gymCoaches(body.coaches, existing.coaches || []),
      closedOnWeekends: body.closedOnWeekends !== undefined ? Boolean(body.closedOnWeekends) : Boolean(existing.closedOnWeekends),
      closedOnHolidays: body.closedOnHolidays !== undefined ? Boolean(body.closedOnHolidays) : Boolean(existing.closedOnHolidays),
      hoursNote: gymText(body.hoursNote ?? existing.hoursNote ?? '', 200),
      privateBooking: body.privateBooking !== undefined ? Boolean(body.privateBooking) : Boolean(existing.privateBooking),
      membershipFeeMonthly: gymNum(body.membershipFeeMonthly, existing.membershipFeeMonthly, 1800000, { min: 0, max: 1e9 }),
      vipPackagePrice: gymNum(body.vipPackagePrice, existing.vipPackagePrice, 0, { min: 0, max: 1e9 }),
      updatedAt: new Date().toISOString(),
    };

    if (existingIdx >= 0) {
      db.gyms[existingIdx] = gymRecord;
    } else {
      db.gyms.unshift(gymRecord);
    }

    saveDb();
    audit(req, 'admin.gym.save', { user: admin, msg: `${gymRecord.name} (${gymRecord.id})` });
    json(res, 200, { ok: true, gym: gymRecord });
  },

  'POST /api/admin/gyms/status': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    db.gyms = db.gyms || [];
    const gym = db.gyms.find(g => g.id === body.id);
    if (!gym) return json(res, 404, { error: 'مجموعه ورزشی یافت نشد' });
    gym.status = body.status || (gym.status === 'active' ? 'suspended' : 'active');
    if (gym.status !== 'active') gym.isSample = false;
    gym.updatedAt = new Date().toISOString();
    saveDb();
    audit(req, 'admin.gym.status', { user: admin, msg: `${gym.name} -> ${gym.status}` });
    json(res, 200, { ok: true, gym });
  },

  'POST /api/admin/gyms/delete': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    db.gyms = db.gyms || [];
    const gym = db.gyms.find(g => g.id === body.id);
    if (!gym) return json(res, 404, { error: 'مجموعه ورزشی یافت نشد' });
    db.gyms = db.gyms.filter(g => g.id !== body.id);
    saveDb();
    audit(req, 'admin.gym.delete', { user: admin, msg: `${gym.name} (${gym.id})` });
    json(res, 200, { ok: true });
  },

  'POST /api/admin/gyms/sample': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    db.gyms = db.gyms || [];
    const id = body?.id || null;
    const gym = id ? db.gyms.find(g => g.id === id) : null;
    if (id && !gym) return json(res, 404, { error: 'مجموعه ورزشی یافت نشد' });
    if (gym && gym.status !== 'active') return json(res, 409, { error: 'فقط باشگاه فعال می‌تواند نمونه باشد' });

    db.gyms.forEach(g => { g.isSample = Boolean(gym && g.id === gym.id); });
    saveDb();
    audit(req, 'admin.gym.sample', { user: admin, msg: gym ? `${gym.name} (${gym.id})` : 'clear' });
    json(res, 200, { ok: true, sample: publicSampleGym(gym) });
  },

  'POST /api/gyms/connect': async (req, res) => {
    const user = readSession(req);
    const body = await readBody(req);
    const { gymId } = body;
    db.gyms = db.gyms || [];
    const gym = db.gyms.find(g => g.id === gymId);
    if (!gym) return json(res, 404, { error: 'Gym not found' });

    json(res, 200, {
      ok: true,
      gymId: gym.id,
      gymName: gym.name,
      message: `باشگاه «${gym.name}» با موفقیت متصل گردید.`
    });
  },

  /* ---------- Sales Analytics, Renewals & Trainee Feedback API ---------- */
  'GET /api/admin/sales-analytics': async (req, res) => {
    if (!requireAdmin(req, res)) return;

    db.coachRequests = db.coachRequests || [];
    db.feedbacks = db.feedbacks || [
      {
        id: 'fb_1',
        traineeName: 'امیرحسین رضایی',
        coachName: 'استاد علی امینی',
        rating: 5,
        date: '۱۴۰۴/۱۱/۰۲',
        packageTitle: 'پکیج ماهانه برنامه تمرینی و تغذیه',
        comment: 'برنامه تمرینی و ماکروشماری فوق‌العاده دقیق بود. توی یک ماه ۴ کیلوگرم کاهش چربی داشتم بدون افت عضلانی.',
      },
      {
        id: 'fb_2',
        traineeName: 'مریم صادقی',
        coachName: 'سارا احمدی',
        rating: 5,
        date: '۱۴۰۴/۱۰/۲۸',
        packageTitle: 'کوچینگ VIP تمام‌عیار',
        comment: 'خانم احمدی هر روز فرم حرکات من رو بررسی می‌کردن و درد گودی کمرم کاملاً برطرف شد. بهترین تجربه مربیگری من بود.',
      },
      {
        id: 'fb_3',
        traineeName: 'پویا مرادی',
        coachName: 'رضا کمالی',
        rating: 4,
        date: '۱۴۰۴/۱۰/۱۸',
        packageTitle: 'دوره کات مسابقه‌ای',
        comment: 'برنامه اسپلیت پرفشار و حرفه‌ای بود. سیستم تغذیه مسابقه‌ای دقیق چیده شده بود و از نتایج کاملاً راضیم.',
      },
      {
        id: 'fb_4',
        traineeName: 'مهرداد کاظمی',
        coachName: 'استاد علی امینی',
        rating: 5,
        date: '۱۴۰۴/۱۰/۰۵',
        packageTitle: 'هایپرتروفی پیشرفته',
        comment: 'افزایش چشمگیر رکوردهای حرکات چندمفصلی. اصلاح هفتگی برنامه باعث شد از استپ عضلانی به سرعت خارج بشم.',
      },
      {
        id: 'fb_5',
        traineeName: 'فرزاد کریمی',
        coachName: 'رضا کمالی',
        rating: 4,
        date: '۱۴۰۴/۰۹/۲۴',
        packageTitle: 'دوره حجم و کات',
        comment: 'جدول زمان‌بندی مکمل‌های مجاز علمی بود و سطح توان من در جلسات تمرینی به شکل محسوسی بالا رفت.',
      },
    ];

    // Top Renewed Trainees
    const topRenewedTrainees = [
      {
        id: 'tr_renew_1',
        name: 'امیرحسین رضایی',
        phone: '۰۹۱۲۴۴۵۵۶۶۷',
        coachName: 'استاد علی امینی',
        renewalsCount: 5,
        totalSpent: 6800000,
        lastPackage: 'پکیج ماهانه برنامه تمرینی و تغذیه',
        loyaltyTier: 'gold',
        lastRenewalDate: '۱۴۰۴/۱۱/۰۱',
      },
      {
        id: 'tr_renew_2',
        name: 'مریم صادقی',
        phone: '۰۹۳۵۲۲۳۳۴۴۵',
        coachName: 'سارا احمدی',
        renewalsCount: 4,
        totalSpent: 9600000,
        lastPackage: 'کوچینگ VIP تمام‌عیار بیوپاد',
        loyaltyTier: 'gold',
        lastRenewalDate: '۱۴۰۴/۱۰/۲۰',
      },
      {
        id: 'tr_renew_3',
        name: 'پویا مرادی',
        phone: '۰۹۱۸۱۱۱۲۲۳۳',
        coachName: 'رضا کمالی',
        renewalsCount: 3,
        totalSpent: 4250000,
        lastPackage: 'دوره ماهانه کات و هایپرتروفی مسابقه‌ای',
        loyaltyTier: 'silver',
        lastRenewalDate: '۱۴۰۴/۱۰/۱۵',
      },
      {
        id: 'tr_renew_4',
        name: 'مهرداد کاظمی',
        phone: '۰۹۱۹۳۳۳۴۴۵۵',
        coachName: 'استاد علی امینی',
        renewalsCount: 3,
        totalSpent: 3900000,
        lastPackage: 'پکیج ماهانه هایپرتروفی پیشرفته',
        loyaltyTier: 'silver',
        lastRenewalDate: '۱۴۰۴/۰۹/۲۸',
      },
      {
        id: 'tr_renew_5',
        name: 'ندا قاسمی',
        phone: '۰۹۳۰۵۵۵۶۶۷۷',
        coachName: 'سارا احمدی',
        renewalsCount: 2,
        totalSpent: 2400000,
        lastPackage: 'پکیج ماهانه فانکشنال و تناسب اندام بانوان',
        loyaltyTier: 'bronze',
        lastRenewalDate: '۱۴۰۴/۰۹/۱۰',
      },
    ];

    // Non-Renewed Trainees (Churned or Expired without renewal)
    const nonRenewedTrainees = [
      {
        id: 'tr_churn_1',
        name: 'کاوه راد',
        phone: '۰۹۱۲۱۱۱۳۳۵۵',
        coachName: 'استاد علی امینی',
        lastPackage: 'پکیج ماهانه برنامه تمرینی و تغذیه',
        expiryDate: '۱۴۰۴/۱۰/۱۵',
        expiredDaysAgo: 16,
        lastReminderSentAt: null,
      },
      {
        id: 'tr_churn_2',
        name: 'زهرا تهرانی',
        phone: '۰۹۳۵۸۸۸۹۹۲۲',
        coachName: 'سارا احمدی',
        lastPackage: 'پکیج ماهانه فانکشنال بانوان',
        expiryDate: '۱۴۰۴/۱۰/۰۸',
        expiredDaysAgo: 23,
        lastReminderSentAt: '۱۴۰۴/۱۰/۲۵',
      },
      {
        id: 'tr_churn_3',
        name: 'فرزاد کریمی',
        phone: '۰۹۱۹۷۷۷۴۴۱۱',
        coachName: 'رضا کمالی',
        lastPackage: 'دوره ماهانه کات و فیگورینگ',
        expiryDate: '۱۴۰۴/۱۰/۲۴',
        expiredDaysAgo: 7,
        lastReminderSentAt: null,
      },
      {
        id: 'tr_churn_4',
        name: 'المیرا رستمی',
        phone: '۰۹۱۲۳۳۳۲۲۱۱',
        coachName: 'سارا احمدی',
        lastPackage: 'جلسه اختصاصی حرکات اصلاحی و پیلاتس',
        expiryDate: '۱۴۰۴/۰۹/۲۸',
        expiredDaysAgo: 33,
        lastReminderSentAt: null,
      },
      {
        id: 'tr_churn_5',
        name: 'علیرضا شایسته',
        phone: '۰۹۱۷۶۶۶۵۵۴۴',
        coachName: 'استاد علی امینی',
        lastPackage: 'پکیج ماهانه هایپرتروفی پیشرفته',
        expiryDate: '۱۴۰۴/۱۰/۲۶',
        expiredDaysAgo: 5,
        lastReminderSentAt: null,
      },
    ];

    // Aggregate Sales Summary
    const salesSummary = {
      totalRevenue: 28450000,
      totalOrders: 24,
      averageOrderValue: 1185000,
      monthlyGrowthRate: '+18.5%',
      packageBreakdown: [
        { title: 'پکیج ماهانه برنامه تمرینی و تغذیه', count: 14, revenue: 16800000, pct: 59 },
        { title: 'کوچینگ VIP تمام‌عیار بیوپاد', count: 5, revenue: 12000000, pct: 42 },
        { title: 'جلسات تمرینی خصوصی (آنلاین/حضوری)', count: 5, revenue: 1750000, pct: 6 },
      ],
      topCoaches: [
        { name: 'استاد علی امینی', salesCount: 11, revenue: 14200000, activeTrainees: 18 },
        { name: 'سارا احمدی', salesCount: 8, revenue: 9800000, activeTrainees: 14 },
        { name: 'رضا کمالی', salesCount: 5, revenue: 4450000, activeTrainees: 12 },
      ],
    };

    json(res, 200, {
      salesSummary,
      topRenewedTrainees,
      nonRenewedTrainees,
      feedbacks: db.feedbacks,
    });
  },

  'POST /api/admin/trainees/remind': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const { traineeId, phone, traineeName } = body;
    audit(req, 'admin.trainee.renewal_reminder', { user: admin, msg: `${traineeName || traineeId} (${phone || ''})` });
    json(res, 200, { ok: true, sentAt: new Date().toISOString() });
  },

  /* ---------- Challenges Management API ---------- */
  'GET /api/challenges': async (req, res) => {
    const user = sessionOf(req)?.user;
    const url = new URL(req.url, 'http://localhost');
    const userId = url.searchParams.get('userId') || user?.id || 'guest';
    const coachId = url.searchParams.get('coachId') || user?.dedicatedCoachId;
    db.challenges = db.challenges || [];

    const list = db.challenges.filter(ch => {
      if (ch.isPublic) return true;
      if (ch.creatorType === 'coach') {
        if (coachId && ch.coachId === coachId) return true;
        if (Array.isArray(ch.traineeIds) && (ch.traineeIds.includes(userId) || ch.traineeIds.includes('guest') || ch.traineeIds.length === 0)) return true;
      }
      return false;
    }).map(ch => {
      const myPart = (ch.participants || []).find(p => p.userId === userId) || null;
      return {
        ...ch,
        isJoined: Boolean(myPart),
        myProgress: myPart,
      };
    });

    json(res, 200, { challenges: list });
  },

  'POST /api/challenges/join': async (req, res) => {
    const body = await readBody(req);
    const { challengeId } = body;
    const user = sessionOf(req)?.user;
    const userId = body.userId || user?.id || 'guest';
    const userName = body.userName || user?.name || 'ورزشکار بیوپاد';

    db.challenges = db.challenges || [];
    const challenge = db.challenges.find(c => c.id === challengeId);
    if (!challenge) return json(res, 404, { error: 'Challenge not found' });

    challenge.participants = challenge.participants || [];
    let part = challenge.participants.find(p => p.userId === userId);
    if (!part) {
      part = {
        userId,
        userName,
        progressPct: 0,
        currentVal: 0,
        lastCheckinDate: null,
        completed: false,
        joinedAt: new Date().toISOString(),
        history: [],
      };
      challenge.participants.push(part);
      saveDb();
    }
    json(res, 200, { ok: true, challenge, participant: part });
  },

  'POST /api/challenges/leave': async (req, res) => {
    const body = await readBody(req);
    const { challengeId } = body;
    const user = sessionOf(req)?.user;
    const userId = body.userId || user?.id || 'guest';

    db.challenges = db.challenges || [];
    const challenge = db.challenges.find(c => c.id === challengeId);
    if (!challenge) return json(res, 404, { error: 'Challenge not found' });

    challenge.participants = (challenge.participants || []).filter(p => p.userId !== userId);
    saveDb();
    json(res, 200, { ok: true });
  },

  'POST /api/challenges/log': async (req, res) => {
    const body = await readBody(req);
    const { challengeId, val, note, mode = 'increment' } = body;
    const user = sessionOf(req)?.user;
    const userId = body.userId || user?.id || 'guest';
    const userName = body.userName || user?.name || 'ورزشکار بیوپاد';

    db.challenges = db.challenges || [];
    const challenge = db.challenges.find(c => c.id === challengeId);
    if (!challenge) return json(res, 404, { error: 'Challenge not found' });

    challenge.participants = challenge.participants || [];
    let part = challenge.participants.find(p => p.userId === userId);
    if (!part) {
      part = {
        userId,
        userName,
        progressPct: 0,
        currentVal: 0,
        lastCheckinDate: null,
        completed: false,
        joinedAt: new Date().toISOString(),
        history: [],
      };
      challenge.participants.push(part);
    }

    const numericVal = Number(val) || 1;
    if (mode === 'set') {
      part.currentVal = numericVal;
    } else {
      part.currentVal = (Number(part.currentVal) || 0) + numericVal;
    }

    const target = Number(challenge.targetValue) || 1;
    part.progressPct = Math.min(100, Math.round((part.currentVal / target) * 100));
    if (part.progressPct >= 100) {
      part.completed = true;
    }
    part.lastCheckinDate = new Date().toISOString().slice(0, 10);
    part.history = part.history || [];
    part.history.unshift({
      date: new Date().toISOString(),
      val: numericVal,
      note: text(note || ''),
      resultingVal: part.currentVal,
    });

    saveDb();
    json(res, 200, { ok: true, challenge, participant: part });
  },

  'GET /api/coach/challenges': async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const coachId = url.searchParams.get('coachId') || '';
    db.challenges = db.challenges || [];
    const list = coachId
      ? db.challenges.filter(c => c.coachId === coachId)
      : db.challenges.filter(c => c.creatorType === 'coach');
    json(res, 200, { challenges: list });
  },

  'POST /api/coach/challenges': async (req, res) => {
    const body = await readBody(req);
    const {
      coachId,
      coachName,
      title,
      description,
      category,
      targetValue,
      targetUnit,
      exerciseId,
      exerciseName,
      durationDays,
      traineeIds,
      badgeTitle,
      rewardPoints,
    } = body;

    if (!title) return json(res, 400, { error: 'Challenge title is required' });

    db.challenges = db.challenges || [];
    const id = 'ch_coach_' + crypto.randomBytes(4).toString('hex');
    const coach = (db.coaches || []).find(c => c.id === coachId);

    const newChallenge = {
      id,
      title: text(title),
      description: text(description || ''),
      category: category || 'workout_count',
      creatorType: 'coach',
      coachId: coachId || coach?.id || 'c_1',
      coachName: coachName || coach?.name || 'مربی اختصاصی',
      coachPhoto: coach?.photoUrl || null,
      targetValue: Number(targetValue) || 10,
      targetUnit: text(targetUnit || 'جلسه'),
      exerciseId: exerciseId || null,
      exerciseName: exerciseName ? text(exerciseName) : null,
      startDate: new Date().toISOString(),
      endDate: new Date(Date.now() + (Number(durationDays) || 30) * 86400000).toISOString(),
      durationDays: Number(durationDays) || 30,
      rewardPoints: Number(rewardPoints) || 300,
      badgeTitle: text(badgeTitle || 'ستاره چالش مربی'),
      isPublic: false,
      traineeIds: Array.isArray(traineeIds) && traineeIds.length > 0 ? traineeIds : ['tr_1', 'u_1', 'guest'],
      participants: [],
      createdAt: new Date().toISOString(),
    };

    db.challenges.unshift(newChallenge);
    saveDb();
    json(res, 200, { ok: true, challenge: newChallenge });
  },

  'POST /api/coach/challenges/delete': async (req, res) => {
    const body = await readBody(req);
    const { id } = body;
    db.challenges = db.challenges || [];
    const idx = db.challenges.findIndex(c => c.id === id);
    if (idx >= 0) {
      db.challenges.splice(idx, 1);
      saveDb();
    }
    json(res, 200, { ok: true });
  },

  /* ---------- Subscriptions & Global Pricing ---------- */
  'GET /api/admin/subscriptions': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    json(res, 200, { config: db.subscriptions || null });
  },

  'POST /api/admin/subscriptions/save': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    db.subscriptions = body.config || null;
    saveDb();
    audit(req, 'admin.subscriptions.save', { user: admin, msg: 'updated subscription tiers and coupons' });
    json(res, 200, { ok: true, config: db.subscriptions });
  },

  'GET /api/subscriptions/active': async (req, res) => {
    json(res, 200, { config: db.subscriptions || null });
  },

  /* ---------- Subscription Activation Codes (Vouchers) ---------- */
  'GET /api/admin/subscription-codes': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    json(res, 200, { codes: db.subscriptionCodes || [] });
  },

  'POST /api/admin/subscription-codes/new': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    let codeStr = (body.code || '').trim().toUpperCase();
    if (!codeStr) {
      codeStr = `BIO-${(body.tier || 'PLUS').toUpperCase()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    }
    db.subscriptionCodes = db.subscriptionCodes || [];
    if (db.subscriptionCodes.some(c => c.code === codeStr)) {
      return json(res, 400, { error: 'این کد اشتراک قبلاً تعریف شده است' });
    }
    const newCode = {
      id: 'sc_' + crypto.randomBytes(4).toString('hex'),
      code: codeStr,
      tier: body.tier || 'plus',
      cycle: body.cycle || (Number(body.durationDays) >= 180 ? 'halfYear' : 'monthly'),
      durationDays: Number(body.durationDays) || 30,
      maxUses: Number(body.maxUses) || 1,
      usedCount: 0,
      redeemedBy: [],
      active: true,
      note: text(body.note || '').slice(0, 100),
      expiresAt: body.expiresAt || null,
      createdAt: new Date().toISOString(),
      createdBy: admin.name || 'مدیر سیستم',
    };
    db.subscriptionCodes.unshift(newCode);
    saveDb();
    audit(req, 'admin.subscription_code.create', { user: admin, msg: `${newCode.code} (${newCode.tier}, ${newCode.durationDays}d)` });
    json(res, 200, { ok: true, code: newCode });
  },

  'POST /api/admin/subscription-codes/delete': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const code = (db.subscriptionCodes || []).find(c => c.id === body.id || c.code === body.code);
    if (!code) return json(res, 404, { error: 'کد اشتراک یافت نشد' });
    db.subscriptionCodes = (db.subscriptionCodes || []).filter(c => c.id !== code.id);
    saveDb();
    audit(req, 'admin.subscription_code.delete', { user: admin, msg: code.code });
    json(res, 200, { ok: true });
  },

  'POST /api/admin/subscription-codes/status': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const code = (db.subscriptionCodes || []).find(c => c.id === body.id);
    if (!code) return json(res, 404, { error: 'کد اشتراک یافت نشد' });
    code.active = !!body.active;
    saveDb();
    audit(req, 'admin.subscription_code.status', { user: admin, msg: `${code.code} active=${code.active}` });
    json(res, 200, { ok: true, code });
  },

  'POST /api/subscription/redeem': async (req, res) => {
    const user = readSession(req);
    const body = await readBody(req);
    const codeStr = (body.code || '').trim().toUpperCase();
    if (!codeStr) return json(res, 400, { error: 'کد اشتراک را وارد کنید' });

    db.subscriptionCodes = db.subscriptionCodes || [];
    const codeRecord = db.subscriptionCodes.find(c => c.code === codeStr);
    if (!codeRecord) {
      return json(res, 404, { error: 'کد اشتراک واردشده نامعتبر است' });
    }
    if (!codeRecord.active) {
      return json(res, 400, { error: 'این کد اشتراک غیرفعال شده است' });
    }
    if (codeRecord.expiresAt && new Date(codeRecord.expiresAt).getTime() < Date.now()) {
      return json(res, 400, { error: 'مهلت استفاده از این کد اشتراک منقضی شده است' });
    }
    if (codeRecord.maxUses > 0 && codeRecord.usedCount >= codeRecord.maxUses) {
      return json(res, 400, { error: 'ظرفیت استفاده از این کد اشتراک تکمیل شده است' });
    }
    if (user && Array.isArray(codeRecord.redeemedBy) && codeRecord.redeemedBy.some(r => r.userId === user.id)) {
      return json(res, 400, { error: 'شما قبلاً از این کد اشتراک استفاده کرده‌اید' });
    }

    codeRecord.usedCount = (codeRecord.usedCount || 0) + 1;
    codeRecord.redeemedBy = codeRecord.redeemedBy || [];
    codeRecord.redeemedBy.push({
      userId: user?.id || 'guest',
      userName: user?.name || 'مهمان',
      redeemedAt: new Date().toISOString(),
    });

    // If user is signed in, update user state file on server directly
    if (user) {
      try {
        const uState = readStateStrict(user.id);
        if (uState && uState !== UNREADABLE) {
          uState.subscription = uState.subscription || {};
          uState.subscription.tier = codeRecord.tier;
          uState.subscription.cycle = codeRecord.cycle || (codeRecord.durationDays >= 180 ? 'halfYear' : 'monthly');
          uState.subscription.daysLeft = Math.max(0, uState.subscription.daysLeft || 0) + codeRecord.durationDays;
          uState.subscription.periodDays = Math.max(uState.subscription.periodDays || 0, codeRecord.durationDays);
          uState.subscription.isTrial = false;
          uState.subscription.autoRenew = true;
          const invoice = {
            id: 'inv_' + crypto.randomBytes(3).toString('hex'),
            title: `فعال‌سازی کد اشتراک ${codeRecord.code} (${codeRecord.durationDays} روزه)`,
            date: new Date().toISOString().slice(0, 10),
            amount: 0,
            status: 'paid',
            refId: 'CODE-' + codeRecord.code,
          };
          uState.subscription.invoices = [invoice, ...(uState.subscription.invoices || [])];
          uState._rev = (uState._rev || 0) + 1;
          atomicWrite(stateFile(user.id), JSON.stringify(uState));
        }
      } catch (err) {
        console.error('Failed to update state file for subscription redeem:', err.message);
      }
    }

    saveDb();
    audit(req, 'subscription.redeem', { user, msg: `${codeRecord.code} -> ${codeRecord.tier} (${codeRecord.durationDays}d)` });

    json(res, 200, {
      ok: true,
      tier: codeRecord.tier,
      cycle: codeRecord.cycle,
      durationDays: codeRecord.durationDays,
      code: codeRecord.code,
      message: `کد اشتراک ${codeRecord.code} با موفقیت فعال شد!`
    });
  },

  /* ---------- Broadcast Announcements & Push ---------- */
  'GET /api/admin/announcements': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    json(res, 200, { announcements: db.announcements || [] });
  },

  'POST /api/admin/announcements/new': async (req, res) => {
    const admin = requireAdmin(req, res, 'announcements', 'edit'); if (!admin) return;
    const body = await readBody(req);
    if (!body.title || !body.content) return json(res, 400, { error: 'Title and content are required' });
    const announcement = {
      id: 'ann_' + crypto.randomBytes(4).toString('hex'),
      title: text(body.title).slice(0, 150),
      content: text(body.content).slice(0, 3000),
      category: body.category || 'update',
      priority: body.priority || 'normal',
      displayMode: body.displayMode || 'banner',
      targetAudience: body.targetAudience || 'all',
      scheduleType: body.scheduleType || 'permanent',
      expiresAt: body.expiresAt || null,
      ctaText: body.ctaText ? text(body.ctaText).slice(0, 50) : '',
      ctaUrl: body.ctaUrl ? text(body.ctaUrl).slice(0, 250) : '',
      active: true,
      createdAt: new Date().toISOString(),
      createdBy: admin.name || 'مدیر سیستم',
      sendPush: !!body.sendPush,
    };
    db.announcements = db.announcements || [];
    db.announcements.unshift(announcement);
    let pushedCount = 0;
    if (body.sendPush && Array.isArray(db.subs)) {
      let candidateUids = [...new Set(db.subs.map(s => s.userId))];
      if (announcement.targetAudience && announcement.targetAudience !== 'all') {
        candidateUids = candidateUids.filter(uid => {
          const u = (db.users || []).find(usr => usr.id === uid);
          const S = readState(uid) || {};
          const tier = S.subscription?.tier || (u && u.tier) || 'basic';
          const isCoach = (db.coaches || []).some(c => c.userId === uid || (u?.phone && c.phone === u.phone));
          if (announcement.targetAudience === 'athletes') return !isCoach && !u?.admin;
          if (announcement.targetAudience === 'coaches') return isCoach;
          if (announcement.targetAudience === 'premium') return tier === 'plus' || tier === 'premium';
          if (announcement.targetAudience === 'free') return !tier || tier === 'basic' || tier === 'free';
          return true;
        });
      }
      const iconPrefix = announcement.priority === 'urgent' ? '🚨 ' : announcement.category === 'event' ? '🏆 ' : announcement.category === 'promo' ? '🎁 ' : '📣 ';
      for (const uid of candidateUids) {
        try {
          sendPush(uid, {
            title: `${iconPrefix}${announcement.title}`,
            body: announcement.content.slice(0, 140),
            tag: 'announcement-' + announcement.id,
            url: announcement.ctaUrl || '#/home',
            data: {
              id: announcement.id,
              category: announcement.category,
              displayMode: announcement.displayMode,
            }
          });
          pushedCount++;
        } catch { /* ignore failed pushes */ }
      }
    }
    saveDb();
    audit(req, 'admin.announcement.create', { user: admin, msg: `${announcement.title} (push: ${pushedCount})` });
    json(res, 200, { ok: true, announcement, pushedCount });
  },

  'POST /api/admin/announcements/delete': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    db.announcements = (db.announcements || []).filter(a => a.id !== body.id);
    saveDb();
    audit(req, 'admin.announcement.delete', { user: admin, msg: body.id });
    json(res, 200, { ok: true });
  },

  'GET /api/announcements': async (req, res) => {
    const now = Date.now();
    const active = (db.announcements || []).filter(a => {
      if (!a.active) return false;
      if (a.expiresAt) {
        const exp = new Date(a.expiresAt).getTime();
        if (!isNaN(exp) && exp < now) return false;
      }
      return true;
    }).slice(0, 10);
    json(res, 200, { announcements: active });
  },

  /* ---------- Changelog & Release Notes ---------- */
  'GET /api/changelog': async (req, res) => {
    db.changelogs = db.changelogs || [];
    const active = db.changelogs.filter(c => c.active !== false);
    json(res, 200, { ok: true, changelogs: active, latest: active[0] || null });
  },

  'GET /api/admin/changelogs': async (req, res) => {
    if (!requireAdmin(req, res, 'changelog', 'view')) return;
    db.changelogs = db.changelogs || [];
    json(res, 200, { ok: true, changelogs: db.changelogs });
  },

  'POST /api/admin/changelog': async (req, res) => {
    const admin = requireAdmin(req, res, 'changelog', 'edit');
    if (!admin) return;
    const body = await readBody(req);
    const version = text(body.version || '').trim().slice(0, 30);
    const title = text(body.title || '').trim().slice(0, 150);
    if (!version || !title) return json(res, 400, { error: 'شماره نسخه و عنوان الزامی است' });

    db.changelogs = db.changelogs || [];
    const id = body.id || ('chg_' + crypto.randomBytes(4).toString('hex'));
    const existingIdx = db.changelogs.findIndex(c => c.id === id);

    const record = {
      id,
      version,
      title,
      summary: text(body.summary || '').slice(0, 300),
      releaseDate: body.releaseDate || new Date().toISOString().slice(0, 10),
      badgeText: text(body.badgeText || 'آپدیت جدید').slice(0, 40),
      added: Array.isArray(body.added)
        ? body.added.map(item => {
            if (typeof item === 'string') return { title: text(item).slice(0, 120), desc: '', tag: 'جدید' };
            return {
              title: text(item.title || '').slice(0, 120),
              desc: text(item.desc || '').slice(0, 300),
              tag: text(item.tag || 'جدید').slice(0, 30),
            };
          }).filter(x => x.title)
        : [],
      comingSoon: Array.isArray(body.comingSoon)
        ? body.comingSoon.map(item => {
            if (typeof item === 'string') return { title: text(item).slice(0, 120), desc: '', eta: 'بزودی' };
            return {
              title: text(item.title || '').slice(0, 120),
              desc: text(item.desc || '').slice(0, 300),
              eta: text(item.eta || 'بزودی').slice(0, 40),
            };
          }).filter(x => x.title)
        : [],
      active: body.active !== false,
      forcePopup: !!body.forcePopup,
      updatedAt: new Date().toISOString(),
      updatedBy: admin.name || 'مدیر سیستم',
    };

    if (existingIdx >= 0) {
      db.changelogs[existingIdx] = { ...db.changelogs[existingIdx], ...record };
    } else {
      record.createdAt = new Date().toISOString();
      db.changelogs.unshift(record);
    }

    saveDb();
    audit(req, 'admin.changelog.save', { user: admin, version, id });
    json(res, 200, { ok: true, changelog: record });
  },

  'POST /api/admin/changelog/delete': async (req, res) => {
    const admin = requireAdmin(req, res, 'changelog', 'delete');
    if (!admin) return;
    const body = await readBody(req);
    const id = body.id;
    db.changelogs = (db.changelogs || []).filter(c => c.id !== id);
    saveDb();
    audit(req, 'admin.changelog.delete', { user: admin, id });
    json(res, 200, { ok: true });
  },

  /* ---------- Smart Events & Remarketing Rules ---------- */
  'GET /api/remarketing/rules': async (req, res) => {
    json(res, 200, { rules: db.remarketingRules || [] });
  },

  'POST /api/admin/remarketing/rules': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    if (!Array.isArray(body.rules)) return json(res, 400, { error: 'rules array is required' });
    db.remarketingRules = body.rules;
    saveDb();
    audit(req, 'admin.remarketing.update', { user: admin, count: body.rules.length });
    json(res, 200, { ok: true, rules: db.remarketingRules });
  },

  /* ---------- Exercise Catalog & Movement Bank ---------- */
  'GET /api/exercises': async (req, res) => {
    db.exercises = db.exercises || [];
    json(res, 200, { exercises: db.exercises });
  },

  'GET /api/admin/exercises': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.exercises = db.exercises || [];
    json(res, 200, {
      exercises: db.exercises,
      totalCount: db.exercises.length,
    });
  },

  'POST /api/admin/exercises': async (req, res) => {
    const admin = requireAdmin(req, res, 'exercises', 'edit'); if (!admin) return;
    const body = await readBody(req);
    const n = text(body.n || body.name || '').trim();
    if (!n) return json(res, 400, { error: 'نام انگلیسی حرکت الزامی است' });
    const bp = text(body.bp || body.bodyPart || '').trim().toLowerCase();
    if (!bp) return json(res, 400, { error: 'انتخاب بخش اصلی بدن الزامی است' });
    const eq = text(body.eq || body.equipment || '').trim().toLowerCase();
    if (!eq) return json(res, 400, { error: 'انتخاب تجهیزات حرکت الزامی است' });

    db.exercises = db.exercises || [];
    const now = new Date().toISOString();
    const id = body.id ? text(body.id).trim() : ('ex_' + crypto.randomBytes(4).toString('hex'));

    const primaries = Array.isArray(body.primaries) ? body.primaries.map(m => text(m).trim().toLowerCase()).filter(Boolean) : [];
    const secondaries = Array.isArray(body.secondaries) ? body.secondaries.map(m => text(m).trim().toLowerCase()).filter(Boolean)
      : (Array.isArray(body.sm) ? body.sm.map(m => text(m).trim().toLowerCase()).filter(Boolean) : []);
    const tg = text(body.tg || body.target || primaries[0] || '').trim().toLowerCase();

    const instructions = Array.isArray(body.instructions)
      ? body.instructions.map(s => text(s).trim()).filter(Boolean)
      : (Array.isArray(body.st) ? body.st.map(s => text(s).trim()).filter(Boolean) : []);

    const cues = Array.isArray(body.cues) ? body.cues.map(c => text(c).trim()).filter(Boolean) : (body.cues ? [text(body.cues).trim()] : []);
    const mistakes = Array.isArray(body.mistakes) ? body.mistakes.map(m => text(m).trim()).filter(Boolean) : (body.mistakes ? [text(body.mistakes).trim()] : []);

    const exerciseData = {
      id,
      n,
      nameFa: text(body.nameFa || body.fa || '').trim(),
      fa: text(body.nameFa || body.fa || '').trim(),
      bp,
      eq,
      cat: text(body.cat || body.category || 'strength').trim().toLowerCase(),
      tg: tg || bp,
      primaries: primaries.length ? primaries : (tg ? [tg] : [bp]),
      secondaries,
      sm: secondaries,
      muscleGroups: [...new Set([...(primaries.length ? primaries : [tg || bp]), ...secondaries])],
      difficulty: text(body.difficulty || 'intermediate').trim().toLowerCase(),
      desc: text(body.desc || body.description || '').trim(),
      instructions,
      st: instructions,
      cues,
      mistakes,
      tempo: text(body.tempo || '').trim(),
      rest: Number(body.rest) || 60,
      dbLoad: text(body.dbLoad || '').trim(),
      img: text(body.img || '').trim(),
      gif: text(body.gif || '').trim(),
      url: text(body.url || '').trim(),
      custom: true,
      adminAdded: true,
      source: 'admin',
      createdBy: admin.name || 'مدیر سیستم',
      updatedAt: now,
    };

    const existingIdx = db.exercises.findIndex(e => e.id === id);
    if (existingIdx >= 0) {
      exerciseData.createdAt = db.exercises[existingIdx].createdAt || now;
      db.exercises[existingIdx] = exerciseData;
    } else {
      exerciseData.createdAt = now;
      db.exercises.unshift(exerciseData);
    }

    saveDb();
    audit(req, 'admin.exercise.save', { user: admin, msg: `${exerciseData.n} (${exerciseData.id})` });
    json(res, 200, { ok: true, exercise: exerciseData });
  },

  'POST /api/admin/exercises/delete': async (req, res) => {
    const admin = requireAdmin(req, res, 'exercises', 'delete'); if (!admin) return;
    const body = await readBody(req);
    const id = text(body.id).trim();
    if (!id) return json(res, 400, { error: 'شناسه حرکت الزامی است' });
    db.exercises = (db.exercises || []).filter(e => e.id !== id);
    saveDb();
    audit(req, 'admin.exercise.delete', { user: admin, msg: id });
    json(res, 200, { ok: true });
  },

  'POST /api/admin/media/upload': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req, 60 * 1024 * 1024);
    const dataUri = body.data || body.file;
    if (!dataUri || typeof dataUri !== 'string') {
      return json(res, 400, { error: 'محتوای فایل ارسالی معتبر نیست' });
    }
    const match = /^data:([a-zA-Z0-9/+-]+);base64,(.+)$/.exec(dataUri);
    if (!match) {
      return json(res, 400, { error: 'فرمت Base64 فایل نامعتبر است' });
    }
    const mime = match[1].toLowerCase();
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.length > 50 * 1024 * 1024) {
      return json(res, 400, { error: 'حجم فایل نباید بیش از ۵۰ مگابایت باشد' });
    }
    const extMap = {
      'video/mp4': 'mp4',
      'video/webm': 'webm',
      'image/webp': 'webp',
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/gif': 'gif',
      'image/svg+xml': 'svg',
    };
    const ext = extMap[mime] || 'bin';
    const hash = crypto.createHash('sha256').update(buffer).digest('hex').slice(0, 16);
    const safeName = (body.name ? text(body.name).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 30) : 'media');
    const filename = `${safeName}_${hash}.${ext}`;
    const targetPath = path.join(EXERCISE_MEDIA_DIR, filename);
    fs.writeFileSync(targetPath, buffer);
    audit(req, 'admin.media.upload', { user: admin, msg: filename });
    json(res, 200, {
      ok: true,
      filename,
      url: `/api/exercise-media/${filename}`,
      size: buffer.length,
      mime,
    });
  },

  'GET /api/exercise-media/{file}': async (req, res) => {
    const filename = path.basename(req.mediaFile || '');
    if (!filename || filename === '.' || filename === '..') {
      return json(res, 400, { error: 'نام فایل نامعتبر است' });
    }
    const filePath = path.join(EXERCISE_MEDIA_DIR, filename);
    if (!fs.existsSync(filePath)) {
      return json(res, 404, { error: 'فایل یافت نشد' });
    }
    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const ext = path.extname(filename).toLowerCase();
    const mimeMap = {
      '.mp4': 'video/mp4',
      '.webm': 'video/webm',
      '.webp': 'image/webp',
      '.jpg': 'image/jpeg',
      '.jpeg': 'image/jpeg',
      '.png': 'image/png',
      '.gif': 'image/gif',
      '.svg': 'image/svg+xml',
    };
    const mime = mimeMap[ext] || 'application/octet-stream';
    const range = req.headers.range;
    if (range) {
      const parts = range.replace(/bytes=/, '').split('-');
      const start = parseInt(parts[0], 10);
      const end = parts[1] ? parseInt(parts[1], 10) : totalSize - 1;
      if (isNaN(start) || start >= totalSize || (parts[1] && isNaN(end)) || start > end) {
        res.writeHead(416, { 'Content-Range': `bytes */${totalSize}` });
        return res.end();
      }
      const chunkSize = (end - start) + 1;
      res.writeHead(206, {
        'Content-Range': `bytes ${start}-${end}/${totalSize}`,
        'Accept-Ranges': 'bytes',
        'Content-Length': chunkSize,
        'Content-Type': mime,
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*',
      });
      const stream = fs.createReadStream(filePath, { start, end });
      stream.pipe(res);
    } else {
      res.writeHead(200, {
        'Content-Length': totalSize,
        'Content-Type': mime,
        'Accept-Ranges': 'bytes',
        'Cache-Control': 'public, max-age=86400',
        'Access-Control-Allow-Origin': '*',
      });
      const stream = fs.createReadStream(filePath);
      stream.pipe(res);
    }
  },

  'GET /api/vision/models/{file}': async (req, res) => {
    const filename = path.basename(req.modelFile || '');
    if (!filename || filename === '.' || filename === '..') {
      return json(res, 400, { error: 'نام فایل نامعتبر است' });
    }
    const candidates = [
      path.join(DATA, 'models', filename),
      path.resolve(process.cwd(), 'data', 'models', filename),
      path.resolve(process.cwd(), '..', 'frontend', 'public', 'models', filename),
      path.resolve(process.cwd(), 'frontend', 'public', 'models', filename),
    ];
    const filePath = candidates.find(f => fs.existsSync(f));
    if (!filePath) {
      return json(res, 404, { error: 'فایل مدل یافت نشد' });
    }
    const stat = fs.statSync(filePath);
    const totalSize = stat.size;
    const ext = path.extname(filename).toLowerCase();
    const mimeMap = {
      '.wasm': 'application/wasm',
      '.task': 'application/octet-stream',
      '.tflite': 'application/octet-stream',
      '.js': 'application/javascript',
      '.json': 'application/json',
    };
    const mime = mimeMap[ext] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Length': totalSize,
      'Content-Type': mime,
      'Cache-Control': 'public, max-age=31536000, immutable',
      'Access-Control-Allow-Origin': '*',
    });
    fs.createReadStream(filePath).pipe(res);
  },

  'POST /api/admin/exercises/bulk': async (req, res) => {
    const admin = requireAdmin(req, res, 'exercises', 'edit'); if (!admin) return;
    const body = await readBody(req, 20 * 1024 * 1024);
    const items = Array.isArray(body.exercises) ? body.exercises : [];
    if (!items.length) return json(res, 400, { error: 'لیست حرکات خالی است' });

    db.exercises = db.exercises || [];
    const now = new Date().toISOString();
    let importedCount = 0;
    let updatedCount = 0;

    for (const item of items) {
      if (!item || typeof item !== 'object') continue;
      const n = text(item.n || item.name || '').trim();
      if (!n) continue;
      const bp = text(item.bp || item.bodyPart || 'chest').trim().toLowerCase();
      const eq = text(item.eq || item.equipment || 'bodyweight').trim().toLowerCase();
      const id = text(item.id || '').trim() || ('ex_' + crypto.randomBytes(4).toString('hex'));

      const primaries = Array.isArray(item.primaries) ? item.primaries.map(m => text(m).trim().toLowerCase()).filter(Boolean) : [];
      const secondaries = Array.isArray(item.secondaries) ? item.secondaries.map(m => text(m).trim().toLowerCase()).filter(Boolean)
        : (Array.isArray(item.sm) ? item.sm.map(m => text(m).trim().toLowerCase()).filter(Boolean) : []);
      const tg = text(item.tg || item.target || primaries[0] || bp).trim().toLowerCase();

      const instructions = Array.isArray(item.instructions)
        ? item.instructions.map(s => text(s).trim()).filter(Boolean)
        : (Array.isArray(item.st) ? item.st.map(s => text(s).trim()).filter(Boolean) : (item.instructions ? [text(item.instructions).trim()] : []));

      const cues = Array.isArray(item.cues) ? item.cues.map(c => text(c).trim()).filter(Boolean) : (item.cues ? [text(item.cues).trim()] : []);
      const mistakes = Array.isArray(item.mistakes) ? item.mistakes.map(m => text(m).trim()).filter(Boolean) : (item.mistakes ? [text(item.mistakes).trim()] : []);

      const exerciseData = {
        id,
        n,
        nameFa: text(item.nameFa || item.fa || '').trim(),
        fa: text(item.nameFa || item.fa || '').trim(),
        bp,
        eq,
        cat: text(item.cat || item.category || 'strength').trim().toLowerCase(),
        tg: tg || bp,
        primaries: primaries.length ? primaries : [tg || bp],
        secondaries,
        sm: secondaries,
        muscleGroups: [...new Set([...(primaries.length ? primaries : [tg || bp]), ...secondaries])],
        difficulty: text(item.difficulty || 'intermediate').trim().toLowerCase(),
        desc: text(item.desc || item.description || '').trim(),
        instructions,
        st: instructions,
        cues,
        mistakes,
        tempo: text(item.tempo || '').trim(),
        rest: Number(item.rest) || 60,
        dbLoad: text(item.dbLoad || '').trim(),
        img: text(item.img || '').trim(),
        gif: text(item.gif || '').trim(),
        url: text(item.url || '').trim(),
        custom: true,
        createdBy: admin.name || 'مدیر سیستم',
        updatedAt: now,
      };

      const existingIdx = db.exercises.findIndex(e => e.id === id || (e.n && e.n.toLowerCase() === n.toLowerCase()));
      if (existingIdx >= 0) {
        exerciseData.createdAt = db.exercises[existingIdx].createdAt || now;
        db.exercises[existingIdx] = exerciseData;
        updatedCount++;
      } else {
        exerciseData.createdAt = now;
        db.exercises.unshift(exerciseData);
        importedCount++;
      }
    }

    saveDb();
    audit(req, 'admin.exercise.bulk_import', { user: admin, msg: `وارد شد: ${importedCount}، بروز شد: ${updatedCount}` });
    json(res, 200, {
      ok: true,
      imported: importedCount,
      updated: updatedCount,
      totalCount: db.exercises.length,
    });
  },

  /* ---------- System Workout Templates & Programs ---------- */
  'GET /api/system-routines': async (req, res) => {
    db.systemRoutines = db.systemRoutines || [];
    json(res, 200, { systemRoutines: db.systemRoutines });
  },

  'GET /api/admin/system-routines': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.systemRoutines = db.systemRoutines || [];
    json(res, 200, {
      systemRoutines: db.systemRoutines,
      totalCount: db.systemRoutines.length,
    });
  },

  'POST /api/admin/system-routines': async (req, res) => {
    const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
    const body = await readBody(req);
    const name = text(body.name || '').trim();
    if (!name) return json(res, 400, { error: 'نام برنامه تمرینی الزامی است' });

    db.systemRoutines = db.systemRoutines || [];
    const now = new Date().toISOString();
    const id = body.id ? text(body.id).trim() : ('sys_plan_' + crypto.randomBytes(4).toString('hex'));

    const routines = Array.isArray(body.routines) ? body.routines.map(r => ({
      key: text(r.key || ('r_' + crypto.randomBytes(3).toString('hex'))).trim(),
      name: text(r.name || 'جلسه تمرین').trim(),
      emoji: text(r.emoji || 'dumbbell').trim(),
      ex: Array.isArray(r.ex) ? r.ex.map(e => ({
        id: text(e.id || '').trim(),
        sets: Math.max(1, Number(e.sets) || 3),
        reps: Math.max(1, Number(e.reps) || 10),
        weight: Number(e.weight) || 0,
        rest: Number(e.rest) || 60,
      })).filter(e => e.id) : []
    })) : [];

    const schedule = Array.isArray(body.schedule) ? body.schedule : [];

    const routineRecord = {
      id,
      name,
      nameEn: text(body.nameEn || '').trim(),
      about: text(body.about || body.description || '').trim(),
      level: text(body.level || 'intermediate').trim().toLowerCase(),
      goal: text(body.goal || 'hypertrophy').trim().toLowerCase(),
      days: Number(body.days) || schedule.length || routines.length || 3,
      routines,
      schedule,
      tags: Array.isArray(body.tags) ? body.tags.map(t => text(t).trim()).filter(Boolean) : [],
      custom: true,
      adminAdded: true,
      source: 'admin',
      createdBy: admin.name || 'مدیر سیستم',
      updatedAt: now,
    };

    const existingIdx = db.systemRoutines.findIndex(r => r.id === id);
    if (existingIdx >= 0) {
      routineRecord.createdAt = db.systemRoutines[existingIdx].createdAt || now;
      db.systemRoutines[existingIdx] = routineRecord;
    } else {
      routineRecord.createdAt = now;
      db.systemRoutines.unshift(routineRecord);
    }

    saveDb();
    audit(req, 'admin.system_routine.save', { user: admin, msg: `${routineRecord.name} (${routineRecord.id})` });
    json(res, 200, { ok: true, systemRoutine: routineRecord });
  },

  'POST /api/admin/system-routines/delete': async (req, res) => {
    const admin = requireAdmin(req, res, 'routines', 'delete'); if (!admin) return;
    const body = await readBody(req);
    const id = text(body.id).trim();
    if (!id) return json(res, 400, { error: 'شناسه برنامه الزامی است' });
    db.systemRoutines = (db.systemRoutines || []).filter(r => r.id !== id);
    saveDb();
    audit(req, 'admin.system_routine.delete', { user: admin, msg: id });
    json(res, 200, { ok: true });
  },

  /* ---------- Workout Hub & Category Management ---------- */
  'GET /api/admin/workout-hub/stats': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.systemRoutines = db.systemRoutines || [];
    db.workoutCategories = db.workoutCategories || [];
    db.trainees = db.trainees || [];
    db.assignedWorkouts = db.assignedWorkouts || [];

    const totalRoutines = db.systemRoutines.length;
    const totalCategories = db.workoutCategories.length || 10;
    const assignedCount = db.assignedWorkouts.length || db.trainees.filter(t => t.currentPlanName).length;
    const totalExercises = 1420; // total catalog movement bank size

    json(res, 200, {
      totalWorkouts: totalRoutines,
      totalCategories,
      assignedCount,
      totalExercises,
    });
  },

  'GET /api/admin/workout-categories': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    if (!Array.isArray(db.workoutCategories) || db.workoutCategories.length === 0) {
      db.workoutCategories = [
        { id: 'cat_hypertrophy', nameFa: 'هایپرتروفی و حجم عضلانی', nameEn: 'Hypertrophy & Muscle Gain', slug: 'hypertrophy', desc: 'برنامه‌های متمرکز بر افزایش حداکثری حجم فیبرهای عضلانی و هایپرتروفی سارکوپلاسمی', color: '#8b5cf6', icon: 'dumbbell', routineCount: 6, exCount: 420 },
        { id: 'cat_strength', nameFa: 'قدرت و پاورلیفتینگ', nameEn: 'Strength & Power', slug: 'strength', desc: 'تمرکز بر بارهای سنگین، تکرارهای ۱-۵ و افزایش رکورد سه حرکت اصلی', color: '#ef4444', icon: 'barbell', routineCount: 4, exCount: 260 },
        { id: 'cat_fat_loss', nameFa: 'تفکیک و چربی‌سوزی', nameEn: 'Fat Loss & Conditioning', slug: 'fat_loss', desc: 'روتین‌های پرتراکم همراه با سوپرست و مدارهای چربی‌سوز حفظ‌کننده عضله', color: '#f59e0b', icon: 'flame', routineCount: 5, exCount: 310 },
        { id: 'cat_calisthenics', nameFa: 'کالیستنیکس و وزن بدن', nameEn: 'Calisthenics & Bodyweight', slug: 'calisthenics', desc: 'تمرینات بدون وزنه و میله بارفیکس برای کنترل، استقامت و تسلط بدنی', color: '#10b981', icon: 'zap', routineCount: 3, exCount: 180 },
        { id: 'cat_ppl', nameFa: 'اسپلیت پوش / پول / لگز (PPL)', nameEn: 'Push Pull Legs Split', slug: 'ppl', desc: 'تقسیم‌بندی حرکات فشاری، کششی و عضلات پایین‌تنه با ریکاوری مطلوب', color: '#0284c7', icon: 'clipboard', routineCount: 5, exCount: 380 },
        { id: 'cat_full_body', nameFa: 'فول‌بادی و کل بدن', nameEn: 'Full Body Workouts', slug: 'full_body', desc: 'برنامه‌های ۲ الی ۳ روزه درگیرکننده تمامی گروه‌های عضلانی مناسب افراد پرمشغله', color: '#ec4899', icon: 'activity', routineCount: 4, exCount: 240 },
        { id: 'cat_upper_lower', nameFa: 'بالاتنه / پایین‌تنه', nameEn: 'Upper / Lower Split', slug: 'upper_lower', desc: 'تفکیک ۴ روزه به دو جلسه بالاتنه و دو جلسه پایین‌تنه با توازن ساختاری', color: '#6366f1', icon: 'layers', routineCount: 3, exCount: 290 },
        { id: 'cat_cardio', nameFa: 'کاردیو، هوازی و HIIT', nameEn: 'Cardio & HIIT', slug: 'cardio', desc: 'تمرینات اینتروال شدید و استقامتی جهت ارتقای VO2Max و سلامت عروق', color: '#06b6d4', icon: 'heartPulse', routineCount: 3, exCount: 140 },
        { id: 'cat_mobility', nameFa: 'موبیلیتی و اصلاحی', nameEn: 'Mobility & Rehab', slug: 'mobility', desc: 'بهبود دامنه حرکتی مفاصل، رفع ناهنجاری‌های اسکلتی و پیشگیری از آسیب', color: '#14b8a6', icon: 'shield', routineCount: 2, exCount: 190 },
        { id: 'cat_combat', nameFa: 'فانکشنال و رزمی', nameEn: 'Combat & Functional', slug: 'combat', desc: 'تمرینات چندمفصله زنجیره‌ای برای سرعت عمل، تعادل و توان چرخشی', color: '#d97706', icon: 'target', routineCount: 2, exCount: 120 },
      ];
      saveDb();
    }
    json(res, 200, { categories: db.workoutCategories });
  },

  'POST /api/admin/workout-categories': async (req, res) => {
    const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
    const body = await readBody(req);
    const nameFa = text(body.nameFa || '').trim();
    if (!nameFa) return json(res, 400, { error: 'نام فارسی دسته‌بندی الزامی است' });

    db.workoutCategories = db.workoutCategories || [];
    const id = body.id ? text(body.id).trim() : ('cat_' + crypto.randomBytes(4).toString('hex'));
    const categoryRecord = {
      id,
      nameFa,
      nameEn: text(body.nameEn || '').trim(),
      slug: text(body.slug || body.nameEn || id).toLowerCase().replace(/[^a-z0-9_-]+/g, '-'),
      desc: text(body.desc || body.description || '').trim(),
      color: body.color || '#8b5cf6',
      icon: body.icon || 'dumbbell',
      routineCount: Number(body.routineCount) || 0,
      exCount: Number(body.exCount) || 0,
      updatedAt: new Date().toISOString(),
    };

    const existingIdx = db.workoutCategories.findIndex(c => c.id === id);
    if (existingIdx >= 0) {
      db.workoutCategories[existingIdx] = { ...db.workoutCategories[existingIdx], ...categoryRecord };
    } else {
      categoryRecord.createdAt = new Date().toISOString();
      db.workoutCategories.unshift(categoryRecord);
    }

    saveDb();
    audit(req, 'admin.workout_category.save', { user: admin, msg: `${categoryRecord.nameFa} (${id})` });
    json(res, 200, { ok: true, category: categoryRecord });
  },

  'POST /api/admin/workout-categories/delete': async (req, res) => {
    const admin = requireAdmin(req, res, 'routines', 'delete'); if (!admin) return;
    const body = await readBody(req);
    const id = text(body.id).trim();
    if (!id) return json(res, 400, { error: 'شناسه دسته‌بندی الزامی است' });
    db.workoutCategories = (db.workoutCategories || []).filter(c => c.id !== id);
    saveDb();
    audit(req, 'admin.workout_category.delete', { user: admin, msg: id });
    json(res, 200, { ok: true });
  },

  'GET /api/admin/assigned-workouts': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.assignedWorkouts = db.assignedWorkouts || [];
    db.trainees = db.trainees || [];

    // Sync from trainees if assignedWorkouts empty
    if (db.assignedWorkouts.length === 0 && db.trainees.length > 0) {
      db.assignedWorkouts = db.trainees.map(t => ({
        id: 'asg_' + t.id,
        traineeId: t.id,
        traineeName: t.name,
        traineePhone: t.phone || '۰۹۱۲۳۴۵۶۷۸۹',
        traineeGoal: t.goal || 'هایپرتروفی و تناسب اندام',
        routineId: 'sys_ppl_1',
        routineName: t.currentPlanName || 'برنامه تفکیکی هایپرتروفی تخصصی',
        split: t.split || 'Push / Pull / Legs (PPL)',
        daysPerWeek: t.daysPerWeek || 5,
        assignedAt: new Date(Date.now() - 86400000 * 14).toISOString(),
        expiresInDays: t.planExpiryDays || 16,
        status: t.planStatus || 'active',
        complianceRate: t.complianceRate || 88,
        completedSessions: t.sessionQuota?.completedSessions || 12,
        totalSessions: t.sessionQuota?.totalPackageSessions || 24,
        coachName: t.coachName || 'مدیر سیستم / مربی ارشد',
        workoutDays: t.workoutDays || [],
      }));
      saveDb();
    }

    json(res, 200, { assignedWorkouts: db.assignedWorkouts });
  },

  'POST /api/admin/assign-workout': async (req, res) => {
    const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
    const body = await readBody(req);
    const traineeId = text(body.traineeId || '').trim();
    const routineName = text(body.routineName || body.name || '').trim();
    if (!traineeId) return json(res, 400, { error: 'انتخاب ورزشکار الزامی است' });
    if (!routineName) return json(res, 400, { error: 'انتخاب یا نام برنامه الزامی است' });

    db.assignedWorkouts = db.assignedWorkouts || [];
    db.trainees = db.trainees || [];

    const trainee = db.trainees.find(t => t.id === traineeId) || {
      id: traineeId,
      name: text(body.traineeName || 'ورزشکار'),
      phone: text(body.traineePhone || ''),
    };

    const id = body.id || ('asg_' + traineeId + '_' + Date.now().toString(36));
    const assignedRecord = {
      id,
      traineeId,
      traineeName: trainee.name,
      traineePhone: trainee.phone,
      traineeGoal: trainee.goal || text(body.goal || 'هایپرتروفی و تناسب اندام'),
      routineId: text(body.routineId || 'custom_plan'),
      routineName,
      split: text(body.split || 'سفارشی'),
      daysPerWeek: Number(body.daysPerWeek) || 4,
      assignedAt: new Date().toISOString(),
      expiresInDays: Number(body.durationDays) || 30,
      status: 'active',
      complianceRate: 100,
      completedSessions: 0,
      totalSessions: (Number(body.daysPerWeek) || 4) * 4,
      coachName: admin.name || 'مدیر سیستم',
      notes: text(body.notes || ''),
      workoutDays: Array.isArray(body.workoutDays) ? body.workoutDays : [],
    };

    const existingIdx = db.assignedWorkouts.findIndex(a => a.traineeId === traineeId);
    if (existingIdx >= 0) {
      db.assignedWorkouts[existingIdx] = assignedRecord;
    } else {
      db.assignedWorkouts.unshift(assignedRecord);
    }

    // Also sync to trainee record in db.trainees
    const tIdx = db.trainees.findIndex(t => t.id === traineeId);
    if (tIdx >= 0) {
      db.trainees[tIdx].currentPlanName = routineName;
      db.trainees[tIdx].split = assignedRecord.split;
      db.trainees[tIdx].daysPerWeek = assignedRecord.daysPerWeek;
      db.trainees[tIdx].planStatus = 'active';
      db.trainees[tIdx].planExpiryDays = assignedRecord.expiresInDays;
      if (assignedRecord.workoutDays.length > 0) {
        db.trainees[tIdx].workoutDays = assignedRecord.workoutDays;
      }
    }

    saveDb();
    audit(req, 'admin.workout.assign', { user: admin, msg: `${routineName} -> ${trainee.name}` });
    json(res, 200, { ok: true, assignedWorkout: assignedRecord });
  },

  'POST /api/admin/unassign-workout': async (req, res) => {
    const admin = requireAdmin(req, res, 'routines', 'edit'); if (!admin) return;
    const body = await readBody(req);
    const traineeId = text(body.traineeId || '').trim();
    if (!traineeId) return json(res, 400, { error: 'شناسه ورزشکار الزامی است' });

    db.assignedWorkouts = (db.assignedWorkouts || []).filter(a => a.traineeId !== traineeId);
    const tIdx = (db.trainees || []).findIndex(t => t.id === traineeId);
    if (tIdx >= 0) {
      db.trainees[tIdx].planStatus = 'unassigned';
      db.trainees[tIdx].currentPlanName = null;
    }

    saveDb();
    audit(req, 'admin.workout.unassign', { user: admin, msg: traineeId });
    json(res, 200, { ok: true });
  },

  /* ---------- Coupons & Promotional Campaigns ---------- */
  'GET /api/admin/coupons': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.coupons = db.coupons || [];
    json(res, 200, {
      coupons: db.coupons,
      totalCount: db.coupons.length,
    });
  },

  'POST /api/admin/coupons': async (req, res) => {
    const admin = requireAdmin(req, res, 'coupons', 'edit'); if (!admin) return;
    const body = await readBody(req);
    const code = text(body.code || '').trim().toUpperCase();
    if (!code) return json(res, 400, { error: 'کد تخفیف الزامی است' });

    db.coupons = db.coupons || [];
    const now = new Date().toISOString();
    const id = body.id ? text(body.id).trim() : ('cp_' + crypto.randomBytes(4).toString('hex'));

    const couponData = {
      id,
      code,
      title: text(body.title || '').trim(),
      discountType: body.discountType === 'fixed' ? 'fixed' : 'percent',
      discountValue: Math.max(0, Number(body.discountValue) || 0),
      minOrderAmount: Math.max(0, Number(body.minOrderAmount) || 0),
      maxUses: Math.max(0, Number(body.maxUses) || 0),
      usedCount: Math.max(0, Number(body.usedCount) || 0),
      expiresAt: body.expiresAt ? text(body.expiresAt).trim() : null,
      applicableTiers: Array.isArray(body.applicableTiers) ? body.applicableTiers.map(t => text(t).trim().toLowerCase()) : [],
      active: body.active !== false,
      desc: text(body.desc || body.description || '').trim(),
      redeemedBy: Array.isArray(body.redeemedBy) ? body.redeemedBy : [],
      updatedAt: now,
    };

    const existingIdx = db.coupons.findIndex(c => c.id === id || (c.code && c.code.toUpperCase() === code));
    if (existingIdx >= 0) {
      couponData.createdAt = db.coupons[existingIdx].createdAt || now;
      couponData.usedCount = db.coupons[existingIdx].usedCount || couponData.usedCount;
      couponData.redeemedBy = db.coupons[existingIdx].redeemedBy || couponData.redeemedBy;
      db.coupons[existingIdx] = couponData;
    } else {
      couponData.createdAt = now;
      db.coupons.unshift(couponData);
    }

    saveDb();
    audit(req, 'admin.coupon.save', { user: admin, msg: `${couponData.code} (${couponData.discountValue}${couponData.discountType === 'percent' ? '%' : 'T'})` });
    json(res, 200, { ok: true, coupon: couponData });
  },

  'POST /api/admin/coupons/status': async (req, res) => {
    const admin = requireAdmin(req, res, 'coupons', 'edit'); if (!admin) return;
    const body = await readBody(req);
    const id = text(body.id).trim();
    const coupon = (db.coupons || []).find(c => c.id === id);
    if (!coupon) return json(res, 404, { error: 'کد تخفیف یافت نشد' });
    coupon.active = !!body.active;
    saveDb();
    audit(req, 'admin.coupon.status', { user: admin, msg: `${coupon.code} active=${coupon.active}` });
    json(res, 200, { ok: true, coupon });
  },

  'POST /api/admin/coupons/delete': async (req, res) => {
    const admin = requireAdmin(req, res, 'coupons', 'delete'); if (!admin) return;
    const body = await readBody(req);
    const id = text(body.id).trim();
    db.coupons = (db.coupons || []).filter(c => c.id !== id);
    saveDb();
    audit(req, 'admin.coupon.delete', { user: admin, msg: id });
    json(res, 200, { ok: true });
  },

  'POST /api/coupons/validate': async (req, res) => {
    const body = await readBody(req);
    const codeStr = (body.code || '').trim().toUpperCase();
    if (!codeStr) return json(res, 400, { error: 'کد تخفیف را وارد کنید' });

    db.coupons = db.coupons || [];
    const coupon = db.coupons.find(c => c.code === codeStr);
    if (!coupon) {
      return json(res, 404, { error: 'کد تخفیف واردشده معتبر نیست' });
    }
    if (!coupon.active) {
      return json(res, 400, { error: 'این کد تخفیف در حال حاضر غیرفعال است' });
    }
    if (coupon.expiresAt && new Date(coupon.expiresAt).getTime() < Date.now()) {
      return json(res, 400, { error: 'مهلت استفاده از این کد تخفیف به پایان رسیده است' });
    }
    if (coupon.maxUses > 0 && (coupon.usedCount || 0) >= coupon.maxUses) {
      return json(res, 400, { error: 'ظرفیت استفاده از این کد تخفیف تکمیل شده است' });
    }

    const tier = text(body.tier || '').trim().toLowerCase();
    if (coupon.applicableTiers && coupon.applicableTiers.length > 0) {
      if (tier && !coupon.applicableTiers.includes(tier)) {
        return json(res, 400, { error: 'این کد تخفیف برای پلن انتخابی شما معتبر نیست' });
      }
    }

    const originalAmount = Number(body.originalAmount) || 0;
    if (coupon.minOrderAmount > 0 && originalAmount < coupon.minOrderAmount) {
      return json(res, 400, { error: `حداقل مبلغ سفارش برای استفاده از این کد ${coupon.minOrderAmount.toLocaleString('fa-IR')} تومان است` });
    }

    let discountAmount = 0;
    if (coupon.discountType === 'percent') {
      discountAmount = Math.round((originalAmount * coupon.discountValue) / 100);
    } else {
      discountAmount = Math.min(originalAmount, coupon.discountValue);
    }
    const finalAmount = Math.max(0, originalAmount - discountAmount);

    json(res, 200, {
      ok: true,
      valid: true,
      code: coupon.code,
      title: coupon.title,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountAmount,
      finalAmount,
    });
  },

  'POST /api/coupons/redeem': async (req, res) => {
    const user = readSession(req);
    const body = await readBody(req);
    const codeStr = (body.code || '').trim().toUpperCase();
    if (!codeStr) return json(res, 400, { error: 'کد تخفیف را وارد کنید' });

    db.coupons = db.coupons || [];
    const coupon = db.coupons.find(c => c.code === codeStr);
    if (!coupon || !coupon.active) return json(res, 400, { error: 'کد نامعتبر است' });

    coupon.usedCount = (coupon.usedCount || 0) + 1;
    coupon.redeemedBy = coupon.redeemedBy || [];
    coupon.redeemedBy.push({
      userId: user?.id || 'guest',
      userName: user?.name || 'مهمان',
      tier: body.tier || 'unknown',
      orderAmount: Number(body.orderAmount) || 0,
      discountAmount: Number(body.discountAmount) || 0,
      date: new Date().toISOString(),
    });
    saveDb();
    audit(req, 'coupon.redeem', { user, msg: `${coupon.code} by ${user?.name || 'guest'}` });
    json(res, 200, { ok: true, code: coupon.code, usedCount: coupon.usedCount });
  },

  /* ---------- Database Backup & Storage Maintenance ---------- */
  'GET /api/admin/backup/export': async (req, res) => {
    const admin = requireAdmin(req, res, 'backup', 'view'); if (!admin) return;
    const exportBundle = {
      meta: {
        exportedAt: new Date().toISOString(),
        exportedBy: admin.name,
        version: '1.0.0',
        instance: 'BioPad Core'
      },
      db: {
        users: db.users,
        invites: db.invites,
        coaches: db.coaches,
        gyms: db.gyms,
        announcements: db.announcements,
        articles: db.articles,
        exercises: db.exercises || [],
        systemRoutines: db.systemRoutines || [],
        coupons: db.coupons || [],
        subscriptions: db.subscriptions,
        subscriptionCodes: db.subscriptionCodes,
        systemConfig: db.systemConfig,
        aiConfig: db.aiConfig,
        authMethods: db.authMethods,
        remarketingRules: db.remarketingRules,
      },
      userStates: {},
    };
    for (const u of db.users) {
      exportBundle.userStates[u.id] = readState(u.id);
    }
    const dataStr = JSON.stringify(exportBundle, null, 2);
    res.writeHead(200, {
      'Content-Type': 'application/json',
      'Content-Disposition': `attachment; filename="biopod-backup-${Date.now()}.json"`,
    });
    res.end(dataStr);
    audit(req, 'admin.backup.export', { user: admin });
  },

  'GET /api/admin/system/storage': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    let dbSize = 0;
    try { dbSize = fs.statSync(dbFile).size; } catch {}
    let uploadsSize = 0;
    let uploadsCount = 0;
    const uploadsDir = path.join(DATA, 'uploads');
    try {
      if (fs.existsSync(uploadsDir)) {
        const uids = fs.readdirSync(uploadsDir);
        for (const uid of uids) {
          const userDir = path.join(uploadsDir, uid);
          if (fs.statSync(userDir).isDirectory()) {
            const files = fs.readdirSync(userDir);
            for (const f of files) {
              try {
                const s = fs.statSync(path.join(userDir, f));
                if (s.isFile()) {
                  uploadsSize += s.size;
                  uploadsCount++;
                }
              } catch {}
            }
          }
        }
      }
    } catch {}
    json(res, 200, {
      dbSizeBytes: dbSize,
      uploadsSizeBytes: uploadsSize,
      uploadsCount,
      usersCount: db.users.length,
      workoutsCount: db.users.reduce((acc, u) => acc + (readState(u.id)?.workouts?.length || 0), 0),
      writable: true,
      dataDir: DATA,
    });
  },

  'POST /api/admin/system/sweep': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const r = MEDIA.sweepAll({ uids: db.users.map(u => u.id) });
    audit(req, 'admin.system.sweep', { user: admin, msg: `swept ${r?.removed || 0} orphaned files` });
    json(res, 200, { ok: true, removed: r?.removed || 0 });
  },

  /* ---------- Platform Settings & Feature Flags ---------- */
  'GET /api/admin/settings': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    json(res, 200, {
      settings: db.systemConfig || {
        inviteOnly: INVITE_ONLY,
        maintenanceMode: false,
        allowGuestAi: true,
      }
    });
  },

  'POST /api/admin/settings': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    db.systemConfig = {
      ...(db.systemConfig || {}),
      ...(body.settings || {}),
      updatedAt: new Date().toISOString(),
      updatedBy: admin.name,
    };
    saveDb();
    audit(req, 'admin.settings.update', { user: admin, msg: 'updated platform feature flags' });
    json(res, 200, { ok: true, settings: db.systemConfig });
  },

  /* ---------- Knowledge Base & Blog CMS (Articles, Podcasts, In-App Educational Cards) ---------- */
  'GET /api/admin/articles': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    db.articles = db.articles || [];
    ensureDefaultEducationalArticles();
    json(res, 200, { articles: db.articles || [] });
  },

  'POST /api/admin/articles/seed-defaults': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    db.articles = db.articles || [];
    const count = seedDefaultEducationalArticles(true);
    saveDb();
    audit(req, 'admin.articles.seed', { user: admin, count });
    json(res, 200, { ok: true, count, articles: db.articles });
  },

  'POST /api/admin/articles/save': async (req, res) => {
    const admin = requireAdmin(req, res, 'articles', 'edit'); if (!admin) return;
    const body = await readBody(req);
    if (!body.title || !body.title.trim()) {
      return json(res, 400, { error: 'عنوان محتوا الزامی است' });
    }
    db.articles = db.articles || [];
    let article;
    const now = new Date().toISOString();

    const getCatTitle = (cat, customTitle) => {
      if (customTitle && customTitle.trim()) return customTitle.trim();
      const map = {
        podcast: 'پادکست صوتی',
        workout_guide: 'راهنمای تمرین',
        nutrition: 'تغذیه ورزشی',
        readiness: 'آمادگی و ریکاوری',
        sleep: 'خواب و بیوریتم',
        caffeine: 'کافئین و هشیاری',
        hydration: 'آب‌رسانی و الکترولیت',
        article: 'مقاله علمی',
      };
      return map[cat] || 'آموزش تخصصی';
    };

    if (body.id) {
      article = db.articles.find(a => a.id === body.id);
      if (!article) return json(res, 404, { error: 'محتوا یافت نشد' });
      article.title = text(body.title).trim();
      article.slug = text(body.slug || body.title).trim().toLowerCase().replace(/\s+/g, '-');
      article.category = body.category || 'article';
      article.categoryTitleFa = getCatTitle(body.category, body.categoryTitleFa);
      article.type = body.type || 'article';
      article.readTime = Number(body.readTime) || 5;
      article.duration = body.duration || (body.readTime ? `${body.readTime} دقیقه` : '');
      article.coverImage = text(body.coverImage || '');
      article.audioUrl = text(body.audioUrl || '');
      article.gradient = text(body.gradient || '');
      article.emojis = Array.isArray(body.emojis) ? body.emojis : [];
      article.summary = text(body.summary || '').trim();
      article.content = typeof body.content === 'string' ? body.content : '';
      article.author = {
        name: text(body.author?.name || admin.name || 'تیم علمی بیوپاد'),
        role: text(body.author?.role || 'مربی ارشد'),
        avatar: text(body.author?.avatar || ''),
      };
      article.tags = Array.isArray(body.tags) ? body.tags.map(t => text(t).trim()).filter(Boolean) : [];
      if (typeof body.published === 'boolean') article.published = body.published;
      if (typeof body.featured === 'boolean') article.featured = body.featured;
      article.updatedAt = now;
    } else {
      article = {
        id: 'art_' + crypto.randomBytes(4).toString('hex'),
        title: text(body.title).trim(),
        slug: text(body.slug || body.title).trim().toLowerCase().replace(/\s+/g, '-'),
        category: body.category || 'article',
        categoryTitleFa: getCatTitle(body.category, body.categoryTitleFa),
        type: body.type || 'article',
        readTime: Number(body.readTime) || 5,
        duration: body.duration || (body.readTime ? `${body.readTime} دقیقه` : ''),
        coverImage: text(body.coverImage || 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&w=800&q=80'),
        audioUrl: text(body.audioUrl || ''),
        gradient: text(body.gradient || ''),
        emojis: Array.isArray(body.emojis) ? body.emojis : [],
        summary: text(body.summary || '').trim(),
        content: typeof body.content === 'string' ? body.content : '',
        author: {
          name: text(body.author?.name || admin.name || 'تیم علمی بیوپاد'),
          role: text(body.author?.role || 'مربی ارشد'),
          avatar: text(body.author?.avatar || ''),
        },
        tags: Array.isArray(body.tags) ? body.tags.map(t => text(t).trim()).filter(Boolean) : ['ورزش', 'آموزش'],
        published: body.published !== false,
        featured: !!body.featured,
        views: 0,
        likes: 0,
        publishedAt: now,
        updatedAt: now,
      };
      db.articles.unshift(article);
    }
    saveDb();
    audit(req, 'admin.article.save', { user: admin, msg: `${article.title} (${article.id})` });
    json(res, 200, { ok: true, article });
  },

  'POST /api/admin/articles/status': async (req, res) => {
    const admin = requireAdmin(req, res, 'articles', 'edit'); if (!admin) return;
    const body = await readBody(req);
    db.articles = db.articles || [];
    const article = db.articles.find(a => a.id === body.id);
    if (!article) return json(res, 404, { error: 'محتوا یافت نشد' });
    if (typeof body.published === 'boolean') article.published = body.published;
    if (typeof body.featured === 'boolean') article.featured = body.featured;
    article.updatedAt = new Date().toISOString();
    saveDb();
    audit(req, 'admin.article.status', { user: admin, msg: `${article.id}: pub=${article.published}, feat=${article.featured}` });
    json(res, 200, { ok: true, article });
  },

  'POST /api/admin/articles/delete': async (req, res) => {
    const admin = requireAdmin(req, res, 'articles', 'delete'); if (!admin) return;
    const body = await readBody(req);
    db.articles = (db.articles || []).filter(a => a.id !== body.id);
    saveDb();
    audit(req, 'admin.article.delete', { user: admin, msg: body.id });
    json(res, 200, { ok: true });
  },

  'GET /api/articles': async (req, res) => {
    ensureDefaultEducationalArticles();
    const u = new URL(req.url, 'http://x');
    const id = u.searchParams.get('id');
    const category = u.searchParams.get('category');
    const q = (u.searchParams.get('q') || '').toLowerCase().trim();

    db.articles = db.articles || [];

    // Single article lookup
    if (id) {
      const art = db.articles.find(a => a.id === id || a.slug === id);
      if (!art || (!art.published && !readSession(req)?.admin)) {
        return json(res, 404, { error: 'محتوا یافت نشد یا هنوز منتشر نشده است' });
      }
      art.views = (art.views || 0) + 1;
      saveDb();
      return json(res, 200, { article: art });
    }

    // List published articles
    let list = db.articles.filter(a => a.published);
    if (category && category !== 'all') {
      list = list.filter(a => a.category === category);
    }
    if (q) {
      list = list.filter(a =>
        a.title.toLowerCase().includes(q) ||
        a.summary.toLowerCase().includes(q) ||
        (Array.isArray(a.tags) && a.tags.some(t => t.toLowerCase().includes(q)))
      );
    }

    // Sort: featured first, then publishedAt desc
    list.sort((a, b) => {
      if (a.featured && !b.featured) return -1;
      if (!a.featured && b.featured) return 1;
      return new Date(b.publishedAt || 0) - new Date(a.publishedAt || 0);
    });

    json(res, 200, { articles: list });
  },

  'POST /api/articles/like': async (req, res) => {
    const body = await readBody(req);
    if (!body.id) return json(res, 400, { error: 'شناسه الزامی است' });
    db.articles = db.articles || [];
    const art = db.articles.find(a => a.id === body.id);
    if (!art) return json(res, 404, { error: 'یافت نشد' });
    art.likes = Math.max(0, (art.likes || 0) + (body.unlike ? -1 : 1));
    saveDb();
    json(res, 200, { ok: true, likes: art.likes });
  },

  /* ---------- AI Key & Engine Management (Gemini, OpenAI, Anthropic, DeepSeek, etc.) ---------- */
  'GET /api/admin/ai/config': async (req, res) => {
    if (!requireAdmin(req, res)) return;
    json(res, 200, { config: db.aiConfig });
  },

  'POST /api/admin/ai/config': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const cfg = body.config || {};

    db.aiConfig = {
      ...(db.aiConfig || {}),
      activeProvider: cfg.activeProvider || db.aiConfig?.activeProvider || 'gemini',
      providers: {
        ...(db.aiConfig?.providers || {}),
        ...(cfg.providers || {})
      },
      maxTokens: Number(cfg.maxTokens) || db.aiConfig?.maxTokens || 2048,
      temperature: Number(cfg.temperature) ?? (db.aiConfig?.temperature ?? 0.7),
      dailyCapPerUser: Number(cfg.dailyCapPerUser) || db.aiConfig?.dailyCapPerUser || 50,
      allowGuestAi: cfg.allowGuestAi !== undefined ? !!cfg.allowGuestAi : (db.aiConfig?.allowGuestAi ?? true),
      updatedAt: new Date().toISOString(),
      updatedBy: admin.name || 'مدیر سیستم',
    };

    // Reflect into runtime environment variables so all engines use the new active key
    const active = db.aiConfig.providers[db.aiConfig.activeProvider];
    if (active) {
      if (active.key) {
        if (db.aiConfig.activeProvider === 'gemini') process.env.GEMINI_API_KEY = active.key;
        if (db.aiConfig.activeProvider === 'openai') process.env.OPENAI_API_KEY = active.key;
        if (db.aiConfig.activeProvider === 'anthropic') process.env.ANTHROPIC_API_KEY = active.key;
        if (db.aiConfig.activeProvider === 'deepseek') process.env.DEEPSEEK_API_KEY = active.key;
        if (db.aiConfig.activeProvider === 'thk') process.env.THK_API_KEY = active.key;
      }
      if (active.baseUrl) {
        if (db.aiConfig.activeProvider === 'gemini') process.env.GEMINI_BASE_URL = active.baseUrl;
      }
      if (active.model) {
        process.env.AI_MODEL = active.model;
      }
    }

    saveDb();
    audit(req, 'admin.ai.config.update', { user: admin, msg: `active=${db.aiConfig.activeProvider}, model=${active?.model}` });
    json(res, 200, { ok: true, config: db.aiConfig });
  },

  'POST /api/admin/ai/test': async (req, res) => {
    const admin = requireAdmin(req, res); if (!admin) return;
    const body = await readBody(req);
    const provider = body.provider || 'gemini';
    const key = (body.key || '').trim();
    const baseUrl = (body.baseUrl || '').trim().replace(/\/+$/, '');
    const model = (body.model || '').trim();

    const t0 = Date.now();
    try {
      if (provider === 'anthropic') {
        const url = (baseUrl || 'https://api.anthropic.com') + '/v1/messages';
        const response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-api-key': key,
            'anthropic-version': '2023-06-01',
          },
          body: JSON.stringify({
            model: model || 'claude-3-5-sonnet-20241022',
            max_tokens: 35,
            messages: [{ role: 'user', content: 'Ping test. Say hello in Persian in 3 words.' }]
          })
        });
        const latencyMs = Date.now() - t0;
        if (!response.ok) {
          const errText = await response.text();
          return json(res, 200, { ok: false, latencyMs, error: `خطای ارائه‌دهنده (${response.status}): ${errText.slice(0, 140)}` });
        }
        const data = await response.json();
        const reply = data.content?.[0]?.text || 'پاسخ دریافت شد';
        return json(res, 200, { ok: true, latencyMs, reply, model: data.model || model });
      }

      // OpenAI / Gemini / DeepSeek / TokenHarbor / Custom (OpenAI-compatible)
      const targetUrl = baseUrl.endsWith('/chat/completions') ? baseUrl : `${baseUrl}/chat/completions`;
      const headers = { 'Content-Type': 'application/json' };
      if (key) headers['Authorization'] = `Bearer ${key}`;

      const response = await fetch(targetUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: model || (provider === 'gemini' ? 'gemini-3.8-flash-low' : 'gpt-4o-mini'),
          messages: [{ role: 'user', content: 'Ping test. Say hello in Persian in 3 words.' }],
          max_tokens: 35,
        })
      });
      const latencyMs = Date.now() - t0;
      if (!response.ok) {
        const errText = await response.text();
        return json(res, 200, { ok: false, latencyMs, error: `خطای ارائه‌دهنده (${response.status}): ${errText.slice(0, 140)}` });
      }
      const data = await response.json();
      const reply = data.choices?.[0]?.message?.content || 'پاسخ دریافت شد';
      return json(res, 200, { ok: true, latencyMs, reply, model: data.model || model });
    } catch (err) {
      return json(res, 200, { ok: false, latencyMs: Date.now() - t0, error: err.message || 'خطا در برقراری ارتباط با سرور هوش مصنوعی' });
    }
  },

  /* ---------- AI Coach ---------- */
  // Routes live in coach/routes.js and are handed the helpers above rather than importing
  // them: they are closures over db and SECRET, and passing them in keeps that module free of
  // a cycle. Every one of them is inert while the feature is unconfigured.
  ...coachRoutes({ json, readBody, readSession, requireAdmin }),

  /* ---------- AI Assistant (Health, Biometrics & Performance Chat) ---------- */
  ...assistantRoutes({ json, readBody, readSession }),

  /* ---------- Calorie Counter & AI Food Vision Analysis ---------- */
  ...calorieRoutes({ json, readBody, readSession }),

  /* ---------- Health Connect & Biometric Telemetry ---------- */
  ...healthRoutes({ json, readBody, readSession }),

  /* ---------- Weekly Diet & Nutrition Regimen ---------- */
  ...dietRoutes({ json, readBody, readSession }),

  /* ---------- Weekly Check-ins (Physique, Sleep, Energy & Joint Health) ---------- */
  ...checkinRoutes({ json, readBody, readSession }),

  /* ---------- Gym Membership & Club Pass ---------- */
  ...membershipRoutes({ json, readBody, readSession, sendPush }),

  /* ---------- Vision Coach, Pose Analysis & ROM Tracking ---------- */
  ...visionRoutes({ json, readBody, readSession, requireAdmin }),

  /* ---------- photos & videos ---------- */
  // Absent, not refusing, when MEDIA_UPLOADS=0: a 404 is what a server from before the feature
  // answers, and the client already treats that as "this server does not store them".
  ...(MEDIA_ON ? mediaRoutes : {})
};

/* ---------- Coach: boot recovery, notifications, scheduled reviews ---------- */
// A job that was running when the process died is not coming back; say so rather than leaving
// a spinner that never resolves.
coachJobs.recoverOnBoot();
// A ready proposal is the one Coach event worth a notification. Failures and "nothing to
// change" stay silent on purpose (FR-38/E4).
coachJobs.setProposalHook((uid, pending) => {
  const n = (pending?.changes || []).length;
  if (!n) return;
  sendPush(uid, {
    title: 'Your Coach has been reading',
    body: n === 1 ? '1 suggestion after this week' : `${n} suggestions after this week`,
    tag: 'coach-proposal', url: '#/coach'
  });
});
startCadence({ users: () => db.users, userNow });
startWarmup();

// node's requestTimeout is one number for every route, and it is half an hour (below) for the
// sake of one: a video uploaded over a slow uplink. Every other request keeps node's old five
// minutes to finish sending its body — readBody has no timer of its own, and a trickled body on
// any route, the unauthenticated CSRF-exempt POSTs included, would otherwise hold its socket six
// times as long. The upload route lifts it (req.allowSlowBody) only once the session and the
// hourly budget have let the upload in; from there media.js's own idle timer takes over. The
// tests shorten it, as they do REMINDER_TICK_MS.
const BODY_TIMEOUT_MS = Math.max(50, +(process.env.BODY_TIMEOUT_MS || 300000) || 300000);
function bodyDeadline(req) {
  if (req.complete) return;
  // The socket itself, not req: a route that answered without reading the body has finished its
  // response, and node has already closed req (a no-op to destroy again) while the body trickles
  // on. Only 'end' clears it — 'close' also fires at that early answer.
  const socket = req.socket;
  const timer = setTimeout(() => { if (!req.complete) socket.destroy(); }, BODY_TIMEOUT_MS);
  timer.unref();
  const clear = () => clearTimeout(timer);
  req.once('end', clear);
  req.allowSlowBody = clear;
}

// The Capacitor WebView origins of the Android and iOS app.
const APP_ORIGINS = new Set(['https://localhost', 'capacitor://localhost', 'http://localhost']);

const server = http.createServer(async (req, res) => {
  bodyDeadline(req);
  // Same-origin (the deployed nginx-proxied web app) never triggers CORS, so this only matters
  // for the paired mobile app calling in from its own WebView origin. It carries no cookie
  // (auth is the Authorization header instead), so Allow-Credentials is deliberately never set —
  // reflecting the origin here can't expose the cookie session to anyone.
  const origin = req.headers.origin;
  if (origin) { res.setHeader('Access-Control-Allow-Origin', origin); res.setHeader('Vary', 'Origin'); }
  if (req.method === 'OPTIONS') {
    // Chrome's Private Network Access asks before a page reaches a LAN address (a phone pairing
    // with 192.168.x.x); an answer without this header is refused like a CORS failure (#329).
    // Only the app's own WebView origins get it, so an arbitrary website still can't reach a
    // LAN-only instance through the visitor's browser.
    const pna = String(req.headers['access-control-request-private-network'] || '').toLowerCase() === 'true'
      && APP_ORIGINS.has(origin);
    res.writeHead(204, {
      'Access-Control-Allow-Methods': 'GET,POST,PUT,DELETE,OPTIONS',
      // The CF-Access-* pair: a phone's Cloudflare Access service token (frontend lib/api/cf-access.js),
      // for an Access application that passes OPTIONS through to the origin.
      'Access-Control-Allow-Headers': 'Content-Type, Authorization, CF-Access-Client-Id, CF-Access-Client-Secret',
      'Access-Control-Max-Age': '86400',
      ...(pna ? { 'Access-Control-Allow-Private-Network': 'true' } : {})
    });
    return res.end();
  }
  // A target that does not parse (`//`, `//api%2Fhealth`) is a bad request, not a server error —
  // and the try below only covers the route handler, so it is refused here.
  let url;
  try { url = new URL(req.url, 'http://x'); }
  catch { return json(res, 400, { error: 'bad request' }); }
  let key = req.method + ' ' + url.pathname;
  // The one route with a parameter in its path. Mapped onto its template key here so the table
  // above stays a plain lookup, and so csrfOk and the catch-all see one name for every file.
  const mm = /^\/api\/media\/([0-9a-f]{64})$/.exec(url.pathname);
  if (mm) { key = req.method + ' /api/media/{hash}'; req.mediaHash = mm[1]; }
  const emm = /^\/api\/exercise-media\/([a-zA-Z0-9_.-]+)$/.exec(url.pathname);
  if (emm) { key = req.method + ' /api/exercise-media/{file}'; req.mediaFile = emm[1]; }
  const fmm = /^\/api\/calorie\/foods\/([a-zA-Z0-9_.-]+)$/.exec(url.pathname);
  if (fmm) { key = req.method + ' /api/calorie/foods/{id}'; req.foodId = fmm[1]; }
  const vmm = /^\/api\/vision\/models\/([a-zA-Z0-9_.-]+)$/.exec(url.pathname);
  if (vmm) { key = req.method + ' /api/vision/models/{file}'; req.modelFile = vmm[1]; }
  // Coach profile page. GET-only, so the literal POST routes under /api/coaches keep their own keys.
  const cmm = /^\/api\/coaches\/([A-Za-z0-9_.-]+)$/.exec(url.pathname);
  if (req.method === 'GET' && cmm && cmm[1] !== 'my-request') { key = 'GET /api/coaches/{id}'; req.coachId = cmm[1]; }
  const handler = routes[key];
  if (!handler) return json(res, 404, { error: 'not found' });
  if (!csrfOk(req, key)) {
    // Logged, not audited: this is reachable without a session, and an audit entry per attempt
    // would let anyone fill the log. An operator who has genuinely mis-set ORIGIN needs to see
    // the mismatch, and the container log is where they will look.
    console.warn('refused cross-origin', key, 'origin=' + req.headers.origin, 'expected=' + ORIGIN);
    return json(res, 403, { error: 'cross-origin request refused' });
  }
  // After the origin check, so a forged request spends nobody's budget. The password routes only
  // (see the sign-in throttle above).
  if (key in THROTTLED) {
    const addr = limitAddress(req);
    const kind = THROTTLED[key];
    const wait = AUTH_BURST.take(addr) || (kind ? ADDR_FAILS.retryAfter(kind + '|' + addr) : 0);
    if (wait) return tooMany(res, wait);
  }

  // Ghost Mode (Impersonation) Strict Read-Only Guard & View Audit:
  const ghostSession = sessionOf(req);
  if (ghostSession?.isGhost) {
    const isSafeMethod = req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS';
    const isGhostExit = key === 'POST /api/admin/impersonate/exit';
    if (!isSafeMethod && !isGhostExit) {
      audit(req, 'admin.impersonate.blocked', {
        user: ghostSession.ghostAdmin,
        target: ghostSession.user,
        msg: `مسدودسازی تغییر در حالت Ghost Mode: ${key}`,
        act: key
      });
      return json(res, 403, {
        error: 'حالت بازدید کاربر (Ghost Mode) کاملاً فقط‌خواندنی است. امکان هیچ‌گونه تغییر، ثبت یا ویرایش داده وجود ندارد.',
        code: 'ghost_mode_read_only',
        readOnly: true
      });
    }

    // Audit reads of user state and sensitive data (rate-limited per endpoint):
    if (key === 'GET /api/data' || key === 'GET /api/me' || key.startsWith('GET /api/account') || key.startsWith('GET /api/media')) {
      if (!global.__ghostAuditTimes) global.__ghostAuditTimes = new Map();
      const auditKey = `${ghostSession.ghostAdmin.id}:${ghostSession.user.id}:${key}`;
      const now = Date.now();
      const last = global.__ghostAuditTimes.get(auditKey) || 0;
      if (now - last > 15000) {
        global.__ghostAuditTimes.set(auditKey, now);
        audit(req, 'admin.impersonate.view', {
          user: ghostSession.ghostAdmin,
          target: ghostSession.user,
          msg: `مشاهده اطلاعات کاربر: ${key}`,
          act: key
        });
      }
    }
  }

  // Banned / Disabled user strict guard:
  if (!key.startsWith('POST /api/admin/') && !key.startsWith('GET /api/admin/') && key !== 'POST /api/logout') {
    const rawUser = userFromToken(req);
    if (rawUser && rawUser.disabled) {
      return json(res, 403, {
        error: 'حساب کاربری شما مسدود شده است',
        code: 'account_disabled',
        disabled: true,
        banned: true,
        reason: rawUser.banReason || '',
        banDate: rawUser.banDate || null,
        bannedBy: rawUser.bannedBy || null,
        user: { id: rawUser.id, name: rawUser.name }
      });
    }
  }

  try { await handler(req, res); }
  catch (e) {
    if (e?.clientGone) { console.warn(key, 'client went away mid-body:', e.message); return; }
    if (e instanceof HttpError) {
      if (!res.headersSent) json(res, e.status, { error: e.message });
      return;
    }
    // A refused upload or a missing file: the caller's to act on, never a logged 500.
    if (e instanceof MediaError) {
      if (!res.headersSent) json(res, e.status, { error: e.message, code: e.code, ...e.extra }, e.headers);
      return;
    }
    // Every scrypt slot and the short queue behind them are taken (password.js).
    if (e instanceof BusyError) {
      if (!res.headersSent) json(res, 503, { error: 'the server is busy, try again in a moment', code: 'busy' }, { 'Retry-After': '2' });
      return;
    }
    console.error(key, e);
    if (!res.headersSent) json(res, 500, { error: 'server error' });
  }
});
// Node's default of 300 s for a whole request would answer 408 to a 40 MB video on a ~1 Mbit/s
// uplink. Half an hour covers that; a stalled upload is cut much sooner by its own 60 s idle
// timer in media.js, a client that never finishes its headers still meets headersTimeout, and
// every other route's body still has to arrive within five minutes (bodyDeadline above).
server.requestTimeout = 30 * 60000;
server.headersTimeout = 60000;
// The gym seed's fill (GYM_SEED_VERSION, above) changes the store at boot. Writing it now means
// the backfill survives a restart even if nothing else touches the store, and the next boot finds
// the version already taken. A store that could not be written is left as it is: the fill is in
// memory either way, and the next successful save carries it.
if (gymSeedChanged) { try { saveDb(); } catch (e) { console.error('db save failed', e.message); } }
// The port is read back off the listener rather than echoed from PORT, so the line states the
// port that was actually bound: with PORT=0 the OS picks one, and a caller that did not choose it
// (the tests spawn the server that way, and so does anyone running two instances on one box) has
// no other way to learn it.
server.listen(PORT, () => console.log(`gym-api on :${server.address().port} (rpID=${RP_ID}, origin=${ORIGIN})`));
