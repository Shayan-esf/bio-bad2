# فاز ۶ و ۷ — قرارداد (openapi) و معماری (لایه‌بندی، DI، گاردریل)

## Context

فاز ۵ تمام شد: `api/server.js` = ۲۴۹ خط فقط bootstrap و ترکیب، هر ۲۵۵ مسیر در `api/modules/<feature>/`، و سوئیت کامل بدون هیچ نام جدیدی نسبت به baseline. دو کارِ ثبت‌شده و باز مانده:

1. **فاز ۶** — تست `test/openapi-routes.test.js` یک ratchet است: «هر مسیر سرو‌شده یا مستند است یا در `test/fixtures/openapi-untracked.json`؛ لیست فقط کوچک می‌شود.» اندازهٔ امروز آن لیست:

```
served 255 · documented 90 · undocumented 165 · documented-but-unserved 0
```

2. **فاز ۷** — ساختار فعلی سه بدهی معماری دارد که عددشان از خود کد است:
   - ۸ فایل `const DATA = process.env.DATA_DIR || '/data'` خودشان می‌خوانند (`checkin/store.js`, `diet/store.js`, `diet/templates-store.js`, `health/store.js`, `membership/store.js`, `vision/store.js`, `vision/rules.js`, `coach/jobs.js`, `coach/config.js`) و ۷ نسخهٔ کار‌کردیِ `String(uid).replace(/[^a-zA-Z0-9_-]/g,'')` وجود دارد؛ `coach/config.js:141` هم rename+tmp خودش را نوشته در حالی که `durable.js` همان را دارد. یعنی کانفیگ و ذخیره‌سازی دو کانال موازی و خاموش دارند.
   - `test/architecture.test.js` یک معافیت صریح دارد (`LEGACY_FS` برای ۸ فیچر) چون فایل‌های منتقل‌شده مستقیم `fs` ایمپورت می‌کنند.
   - وابستگی‌های بین‌فیچری و کانال‌های جانبی: `assistant/{routes,rag/*,eval}` به `coach/core/library.js` و `assistant/rag/user-data-reader.js` به `health/store.js`؛ ۹۴ فراخوانی `console.*` داخل `modules/`؛ ۳۹ `json(res, 500 …)` دستی؛ `modules/assistant/engine.js` ۱۲۵۴ خط.

هدف: فاز ۶ هیچ ریسک زمان‌اجرا ندارد (فقط YAML + فیکستور + TAGS)، فاز ۷ رفتار، شکل پاسخ‌ها و نام فایل‌های روی دیسک را دست نمی‌زند و در پایان، قواعد معماری به‌جای معافیت، گاردریل فعال‌اند.

## قواعد سخت (هر دو فاز)

- **بدون تغییر رفتار.** نه مسیر جدید، نه کد خطای جدید، نه شکل JSON تازه. `json(res, 500, …)` در این فازها به `HttpError` مهاجرت نمی‌کند؛ فقط در `ARCHITECTURE.md` به‌عنوان قرارداد ثبت می‌شود.
- **نام فایل‌های روی دیسک byte-identical می‌ماند:** `db.json`, `state-<uid>.json`, `checkins-<uid>.json`, `diet-<uid>.json`, `health-<uid>.json`, `membership-<uid>.json`, `vision-telemetry-<uid>.json`, `secret`, `coach.json`, `audit.log`. دروازهٔ بوت لیست اسم‌ها را هم مقایسه می‌کند، نه فقط محتوای `db.json` را.
- **گیت هر کار** (همان پنج گیت فاز ۵، به‌ترتیب): `node --check` روی هر فایل دست‌خورده → `node scripts/route-inventory.mjs --check` (باید `ok (255 routes)` بماند) → بوت در یک `DATA_DIR` یک‌بارمصرف + دیف ماسک‌شدهٔ `db.json` با مرجع = `IDENTICAL` و لیست اسم فایل‌ها = یکسان → سوئیت‌های هدف‌مند → در پایان هر موج، سوئیت کامل `node --test test/*.test.js` و دیف **اسم** failures با baseline (`/tmp/p0names.txt`، ۵۱ نام، پیشوند `✖ ` و پسوندهٔ زمان حذف شود).
- **baseline ممنوع‌الاصلاح:** ~۵۰ failure از قبل وجود دارند (WIP کاربر + تست‌های helm/k8s/windows). فقط نام‌های جدید بررسی می‌شوند؛ حدود ±۲ نام به‌خاطر contention در اجرای موازی flip می‌کنند، پس هر نام مشکوک اول تنها اجرا می‌شود.
- **کامیت نمی‌کنم** مگر وقتی خود بگویی. کار در working tree می‌ماند. همان دلیل: **`git checkout`/`restore`/`reset` روی فایل‌های این درخت ممنوع** — فاز ۰ تا ۵ کامیت نشده‌اند و HEAD نسخهٔ امروز را ندارد؛ اگر فایلی خراب شد، از بازتولید‌کنندهٔ خودش (مثل `openapi-surface.mjs --update`) یا از backup در `.scratch` برگردانده می‌شود.
- **CRLF:** `api/*.js` ریشه و `openapi.yaml` در این چک‌اوت CRLF‌اند؛ ویرایش چندخطی با Edit شکست می‌خورد → با Node و EOL تشخیص‌داده‌شده splice کن. فایل‌های جدید `LF`ند.
- ابزار گیت در `api/.scratch/` (خارج از git؛ `route-inventory` دایرکتوری‌های نقطه‌دار را skip می‌کند). `​.gitignore` تایپو دارد (`.scratc`) — اصلاحش در P0.

## فاز ۶ — ۱۶۵ عملیات به `openapi.yaml`، ratchet تا صفر

کار یک‌نفره و مکانیکی: برای هر فایل handler، هر مسیر سرو‌شدهٔ آن را از روی **کد** مستند کن (نه از حدس): فیلدهایی که handler از body می‌خواند → `requestBody`؛ کدهای `code: '…'` و `EMAIL_ERRORS.*` که برمی‌گرداند → `responses`؛ چیزی که `return json(res, …)` می‌دهد → `schema`. سبک خانگی:

```yaml
  /api/admin/invites:
    get:
      tags: [admin]
      operationId: adminInvites
      summary: 'Admin: list invite codes'
      description: All invite codes, with the redeeming user's name resolved for display.
      responses:
        '200': { content: { application/json: { schema: { … } } } }
        '401': { $ref: '#/components/responses/Unauthorized' }
        '403': { $ref: '#/components/responses/Forbidden' }
```

قواعد داخل هر کار P6: هر tag هم زیر `tags:` اعلام شود و هم در `TAGS` داخل `scripts/build-api-docs.mjs` (اگر نباشد، **بی‌صدا** رندر نمی‌شود — همین باعث شد ۱۰ مسیر Coach غیب شوند). از `components/schemas` موجود borrow کن؛ اسکیما تکراری نساز. `operationId` یکتا باشد.

دسته‌بندی ۲۷ فایلی (تعداد از joinِ `openapi-untracked.json` با `route-inventory --json`):

| موج | فایل | مسیرها | موج | فایل | مسیرها |
|---|---|---|---|---|---|
| A admin | `modules/admin/content.js` | 12 | B کاربر | `modules/gym/routes.js` | 10 |
| A | `modules/admin/coaches.js` | 12 | B | `modules/diet/routes.js` | 8 |
| A | `modules/admin/workouts.js` | 10 | B | `modules/calories/routes.js` | 8 |
| A | `modules/admin/operations.js` | 8 | B | `modules/health/routes.js` | 7 |
| A | `modules/admin/promo-codes.js` | 8 | B | `modules/coaching/routes.js` | 7 |
| A | `modules/admin/access.js` | 5 | B | `modules/content/routes.js` | 5 |
| A | `modules/admin/exercises.js` | 5 | B | `modules/membership/routes.js` | 4 |
| A | `modules/admin/gyms.js` | 5 | B | `modules/challenges/routes.js` | 4 |
| A | `modules/admin/subscriptions.js` | 5 | B | `modules/checkin/routes.js` | 4 |
| A | `modules/admin/roles.js` | 3 | B | `modules/billing/routes.js` | 4 |
| A | `modules/admin/users.js` | 3 | B | `modules/system/routes.js` | 1 |
| C هوش | `modules/assistant/routes.js` | 16 | D بستن | `modules/media/routes.js` | 1 |
| C | `modules/coach/management.js` | 8 | D | `modules/exercises/routes.js` | 1 |
| — | — | — | D | `modules/workouts/routes.js` | 1 |

جمع: A=76، B=62، C=24، D=3 → ۱۶۵ (بازیابی‌شده از join، نه از سرشماری دستی).

- **P6.0** ابزار گیت (ساخته‌شده، در `api/.scratch/`، که از این رو در `.gitignore` ریشه نادیده‌گرفته می‌شود): `bootdb.mjs` (بوت + کپی `db.json` **و لیست اسم فایل‌های `DATA_DIR`**), `dbdiff.mjs` (ماسک ISO/date/`views`/`likes` + دیف لیست، `--make-reference`)، `freecheck.mjs`، `p6-worklist.mjs` (لیست مسیرهای بی‌سند به‌ازای فایل؛ `--routes admin/roles.js` لیست یک کار را چاپ می‌کند). مرجع‌ها یک‌بار ساخته شدند و دو بوت پیاپی `IDENTICAL` + `LISTING IDENTICAL` دادند.
  - دو واقعیت که ساخت ابزار آشکار کرد: `test/fixtures/openapi-untracked.json` **مشتق و untracked** است — `node scripts/openapi-surface.mjs --update` بازتولیدش می‌کند، پس خراب‌شدنش قابل‌جبران است؛ و ratchet واقعاً کار می‌کند (یک رکورد جعلی در لیست → تست قرمز). هیچ‌چیز در این درخت با `git checkout --` برگردانده نشود: فاز ۰ تا ۵ کامیت نشده‌اند و HEAD نسخهٔ امروز را ندارد.
  - خطای شناخته‌شدهٔ `freecheck`: `import.meta` (دو identifier جعلی) و دو مورد در `kernel/csrf.js`/`kernel/pipeline.js`؛ بقیهٔ `modules/**` پاک است.
- **P6.A/B/C/D** طبق جدول، یک کار per فایل. گیت هر کار: `node scripts/openapi-surface.mjs` (documented +N، undocumented −N، unserved=0) → `node --test test/openapi-routes.test.js test/routes.test.js` → در انتهای هر موج `node scripts/build-api-docs.mjs` و چشمی باز‌شدن section جدید.
- **P6.E** باقی‌مانده‌های خودِ تست: `test/openapi-routes.test.js:71` هنوز `api/server.js` را می‌خواند و دنبال `'POST /api/register/password': async` است — آن handlerها فاز ۵ به `modules/auth/password.js` رفتند، پس این تست الان روی فایل اشتباهی grep می‌کند. مسیر را درست کن (این repair زیرساخت است، نه «فیکس کردن baseline»: اگر بعد از درست‌کردن مسیر همچنان کدی در spec نبود، همان را مستند کن).
- **P6.F** خروج: `readBaseline()` → `[]`، تست ratchet سبزِ کامل، `openapi.yaml` بدون tag بی‌صاحب، و یک خط در بالای spec که «هر مسیر تازه باید همین‌جا مستند شود» را با ارجاع به تست بگوید.

## فاز ۷ — لایه‌بندی و DI، بعد گاردریل فعال

ترتیب = ریسک صعودی؛ هر موج مستقل revertپذیر. هیچ‌جا مسیر، کد خطا یا شکل پاسخ عوض نمی‌شود.

**P7.0 — سند معماری (بدون کد).** `api/ARCHITECTURE.md` + یک بند در `CLAUDE.md`. لایه‌ها و مالکیت‌ها:
- `server.js` ≤ ۲۵۰ خط: فقط config، ساخت single‌ها، `routeDeps`، `routes`، pipeline، listen.
- `kernel/`: زیرساخت خالص، بدون دانش فیچر (`config`, `http`, `router`, `pipeline`, `sessions`, `csrf`, `audit`, `identity`, `gates`, `health`, `addresses`, `boot-secrets`).
- `store/`: **تنها جایی که `node:fs` برای دادهٔ کاربر می‌بیند** (`db.js`, `state.js`, `document.js` جدید, `seeds.js`, `article-seeds.js`).
- `modules/<feature>/`: `routes.js` (صادرات `<feature>Routes(deps)`) + `lib.js`/`lib/` (منطق خالص، بدون fs و بدون env) + `store.js` (فقط آداپتر نازک روی `store/document.js`). دایرکتوری `data/` ممنوع (اسکنر آن را skip می‌کند).
- ریشهٔ `api/`: کتابخانه‌های مشترک خالص با نام ثابت (`media.js`, `password.js`, `rate-limit.js`, `durable.js`, `device-link.js`, `passkeys-store.js`, `verify-error.js`, `queue.js`, `sync-stamps.js`, `nudge.js`, `nudge-copy.js`, `push-messages.js`) — هرچه اینجا هست باید در `Dockerfile` و گارد `dockerfile-copy.test.js` دیده شود.
- سه قانون تفکیک «خواندنی»: (۱) asset بسته‌بندی‌شدهٔ فقط‌خواندنی (CSV/JSON فیکسچر کنار فیچر) مجاز است به‌خواندن مستقیم؛ (۲) هر چیزی زیر `DATA_DIR` فقط از `store/`؛ (۳) هیچ `process.env` بیرون از `kernel/config.js` + `server.js` + `scripts/`.

**P7.1 — `store/document.js`، یک بار به‌جای هفت بار.** کارخانهٔ `createDocumentStore({ dataDir, prefix, shape })` با `fileFor/load/save/remove`، هم‌انده‌سازی uid، `version:1`, `uid`, `updatedAt`, و نوشتن از راه `atomicWrite` (هیچ rename دستی دیگری نماند). گیت اضافه: لیست `DATA_DIR` بعد از بوت با مرجع یکسان باشد.
- P7.1.a `modules/membership/store.js` (الگو، ۷۷ خط) → P7.1.b `checkin/store.js` → P7.1.c `diet/store.js` → P7.1.d `health/store.js` (۵۷۴ خط؛ فقط لایهٔ فایل بیرون برود) → P7.1.e `vision/store.js` → P7.1.f `vision/rules.js` → P7.1.g `coach/jobs.js` → P7.1.h `coach/config.js` (شامل atomicWrite دستی‌اش) → P7.1.i `diet/templates-store.js`.
- هر کار: سازندهٔ store در `server.js` (یا `modules/<f>/index.js`) ساخته و در bag تزریق می‌شود؛ import مستقیم `fs/path/durable` از فایل فیچر حذف؛ تست‌های `checkin|diet|health|membership|vision|coach*` هدف‌مند.

**P7.2 — کانال config یکی شود.** env readها را به `kernel/config.js` ببر و از راه DI بده: `modules/assistant/engine.js` (THK_*), `modules/calories/engine.js` (OPENAI_API_KEY), `modules/push/engine.js` (VAPID_SUBJECT, REMINDER_TICK_MS, ALLOWED_PRIVATE_IPS), `modules/system/routes.js` (APP_VERSION/APP_BUILD), `modules/coach/jobs.js` (DEFAULT_LANG), `store/state.js` (STATE_CACHE_TTL_MS), `store/seeds.js` (کلیدهای provider). گیت: بوت با env‌های متفاوت (پلن: یک تست که همان `DATA_DIR` را به دو شکل ست می‌کند) + سوئیت هدف‌مند.

**P7.3 — قانون `fs` از معافیت به گاردریل.** `LEGACY_FS` را از `test/architecture.test.js` حذف کن و جایش allowlist صریح و کامنت‌دارِ «asset فقط‌خواندنی» بگذار (`calories/csv-loader.js`, فیکسچرهای `coach/`, `assistant/eval`). هر فایل `modules/` که هنوز `fs` می‌خواند و در allowlist نیست = قرمز.

**P7.4 — گره‌های بین‌فیچری باز شود.** `coach/core/library.js` (۱۲۳ خط، سه مصرف‌کننده در `assistant`) به `modules/catalogue/lib.js` ارتقا یابد (یا `shared/exercise-library.js`) و هر دو فیچر از آن‌جا بخوانند؛ `assistant/rag/user-data-reader.js` به‌جای import `health/store.js`، reader تزریق‌شده از bag بگیرد. گیت: `dockerfile-copy.test.js` + بوت + تست‌های assistant.

**P7.5 — bag صادق شود.** `routeDeps` (۱۲۲ نام) همان‌جا می‌ماند — ریسک شکستنش بالا است — ولی `kernel/wiring.js` دو کار می‌کند: (۱) پیش از ترکیب، چک کند هر نامی که یک factory در پارامترش destructuring کرده در bag هست (خطا در بوت، نه در اولین ریکوئست)، (۲) ورودی‌های بی‌مصرف bag را گزارش دهد و حذفشان یک کار جدا باشد. گیت: کلیدهای route برابر ۲۵۵/۲۵۵، بوت، سوئیت کامل.

**P7.6 — آستانهٔ حجم فایل.** تست `test/file-size.test.js` با سقف لایه‌ای (`modules/**` ≤ ۴۰۰، `kernel/**` ≤ ۲۰۰، `store/**` ≤ ۱۱۰۰) + allowlistِ فقط‌کاهشی (ratchet، مثل `view-size.test.js` سمت فرانت): `assistant/engine.js` ۱۲۵۴ → سه فایل (`provider-client`, `turn-parse`, `prompt-build`)، `coach/core/payload.js` ۶۰۴، `diet/templates-store.js` ۶۲۳، `calories/csv-loader.js` ۵۴۲، `coach/core/validate.js` ۶۵۰.

**P7.7 — کانال لاگ یکی شود.** ۹۴ `console.*` در `modules/` → یا `audit` (اتفاق قابل‌ملاحظه) یا یک `log` sink تزریق‌شده (رویداد دیباگ)؛ `console.error` داخل حلقهٔ request ممنوع. شکل پاسخ دست نمی‌خورد. یک کار per فایل گروهی (assistant, calories, coach, admin, vision, …).

**P7.8 — خروج فاز ۷.** سوئیت کامل + دیف baseline، `route inventory: ok (255 routes)`, بوت `IDENTICAL`, لیست فایل‌ها یکسان, `ARCHITECTURE.md` همان چیزی است که تست‌ها زور می‌کنند (هر قاعدهٔ سند یا test دارد یا صریحاً allowlist است), و `git status` بدون کامیت.

## ریسک و ترتیب

| موج | نوع تغییر | ریسک | بازگشت |
|---|---|---|---|
| P6 همه | فقط `openapi.yaml` + fixture + TAGS | ≈ صفر (کد سرو نمی‌شود) | حذف یک بلوک YAML |
| P7.0 | سند | صفر | حذف فایل |
| P7.1 | جابه‌جایی I/O لایه‌به‌لایه، فیچر‌به‌فیچر | متوسط (نام فایل/دمرگی) | revert یک فیچر |
| P7.2 | env → DI | کم | revert یک فایل |
| P7.3 | فقط تست | صفر | برگرداندن معافیت |
| P7.4 | دو import | کم | revert |
| P7.5 | یک assert در بوت | کم | حذف factory wrapper |
| P7.6 | split + تست حجم | متوسط | revert یک فایل |
| P7.7 | لاگ | کم | revert |

فاز ۶ را اول برو: صفر ریسک زمان‌اجرا است و بعد از آن هر تغییر فاز ۷ روی قراردادی سنجیده می‌شود که کامل است. هر موج P7 یک PR-مانندِ جدا و قابل‌برگشت است؛ هیچ دو موجی در یک گیت با هم تغییر نمی‌کنند.

## چه چیزی در این دوفاز **نیست**

- مهاجرت `json(res, 500 …)` به `HttpError` و تغییر بدنهٔ پاسخ‌ها (قرارداد را عوض می‌کند؛ اگر خواستی فاز ۸ مستقل).
- دیتابیس واقعی، صف/کران، کش‌های `queue.js`/`durable.js`، یا split کردن `store/seeds.js` (داده است، نه منطق).
- `frontend/`: آن track برنامهٔ خودش را دارد (`northern-rock-crane.md`, ratchet `view-size.test.js`, ۳۱ فایل بالای ۸۰۰ خط) و در این سند دست‌نخورده می‌ماند.
