# راهنمای پرفورمنس فرانت‌اند و موشن · بیوپد

> چارچوب مهندسی عملکرد UI در بیوپد. هدف: نرخ فریم پایدار روی گوشی‌های
> میان‌ردهٔ اندروید (مخاطب اصلی، نه دسکتاپ توسعه‌دهنده)، روان بودن جلسهٔ
> تمرین، و حفظِ RAM زیر سقف Capacitor. انیمیشن در این پروژه **framer-motion**
> است — هر الگوی GSAP در اسنادِ دیگرِ مرجع، با معادلِ framer-motion خوانده
> شود.

---

## ۱. رویدادهای فرکانس‌بالا بدون ری‌رندر ری‌اکت

فریم‌های دوربین (MediaPipe ~۳۰fps)، اسکرول لیست حرکات، drag روتین و
تاچِ اسکن QR همه فرکانس‌بالا‌اند. هر `setState` روی این مسیرها یک چرخهٔ
کامل رندر + diff ویرچوال‌DOM تحمیل می‌کند — روی گوشیِ میان‌رده یعنی افت
زیر ۳۰ فریم حین شمارش تکرار.

**غلط:**
```jsx
const [landmarks, setLandmarks] = useState([]);
// هر فریم دوربین → یک رندرِ کل درخت
pose.onFrame(lm => setLandmarks(lm));
```

**درست:**
```jsx
const canvasRef = useRef(null);
// نوشتن مستقیم روی canvas؛ state فقط برای رویدادهای گسسته
pose.onFrame(lm => drawLandmarks(canvasRef.current, lm));
// «تکرار تمام شد» گسسته است و می‌تواند state شود
const [repCount, setRepCount] = useState(0);
```

**قاعده:** state فقط برای مقادیر گسسته (باز/بسته، تکمیل ست، خطای فرم).
مقادیر پیوسته (زوایا، مختصات، پیشرفت اسکرول) → `ref`، canvas، یا
`useMotionValue`.

## ۲. زنجیره‌ی Zustand: سلکتور باریک، رندر کم

استور مرکزی (`@store/core/useStore`) بزرگ است؛ کانومیسری که کل state را
می‌گیرد با هر فیلدِ بی‌ربط ری‌رندر می‌شود.

**غلط:**
```jsx
const store = useStore(); // هر تغییرِ هر بخش → رندر این کامپوننت
```

**درست:**
```jsx
const currentSet = useStore(s => s.workout.activeSet);
const restEndsAt = useStore(s => s.workout.restEndsAt);
```

**قاعده:** هر کامپوننت با سلکتور جداگانه و در حدِ همان چند فیلد. اگر
نیاز به آبجکتِ مرکب است، `useShallow` — وگرنه هر رندر یک آبجکتِ تازه
تساوی‌شکست می‌سازد.

## ۳. Layout Thrashing در اورلی‌های vision و اسکرول

خواندن هندسه (`getBoundingClientRect`, `offsetHeight`) بلافاصله بعد از
نوشتنِ استایل، مرورگر را وادار به reflow همگام می‌کند. در loop دوربین و
اسکرول‌لیست‌ها این الگو هر فریم تکرار می‌شود.

- هندسهٔ ثابت (اندازهٔ کانتینر) را یک‌بار با `ResizeObserver` بگیر و کش کن.
- برای تشخیص المان زیر لمس، `e.target` رویداد را به `elementFromPoint`
  ترجیح بده.
- انیمیشن فقط روی `transform`/`opacity`؛ هرگز `top/left/width/height`.

## ۴. چرخهٔ حیات framer-motion و نشت حافظه

موشن بدون cleanup، بعد از رفتن از صفحهٔ تمرین زنده می‌ماند و با هر ورودِ
جدید یکی اضافه می‌شود — روی دستگاه Capacitor یعنی RAMِ خزیده تا crash.

- از `AnimatePresence` برای خروج‌ها استفاده کن؛ `motion.*` را در
  useEffect دستی نساز مگر با `return () => controls.stop()`.
- `useAnimationControls`/`useTransform` داخل کامپوننت بمانند؛ خروجیِ
  `useMotionValue` بیرونی را با effect آب‌بندی‌شده وصل نکن.
- `whileInView` با `viewport={{ once: true }}` برای لیست‌های بلند —
 observerِ تکراری روی هر آیتم، هزینهٔ اسکرول را بالا می‌برد.

## ۵. کاهش موشن (prefers-reduced-motion)

- یک `MotionConfig reducedMotion="user"` در ریشهٔ اپ؛ بقیه خودکار رعایت
  می‌کنند.
- فلش‌های شمارش تکرار (`repFlash*` در `index.css`) و `popIn` باید در
  حالت reduce به وضعیتِ نهاییِ استاتیک بروند — اطلاعاتِ مهم نباید پشت
  انیمیشنِ حذف‌شده گم شود؛ جای فلش، رنگ/متنِ پایدار.

## ۶. آکاردئون و شیت بدون جابه‌جایی لی‌اوت

`height: auto` و `max-height` ترنزیشن = thrashing و CLS. الگوی پروژه:

```jsx
<div
  className={`grid transition-[grid-template-rows,opacity] duration-300
    motion-reduce:transition-none
    ${open ? 'grid-rows-[1fr] opacity-100'
            : 'grid-rows-[0fr] opacity-0 pointer-events-none'}`}
>
  <div className="overflow-hidden min-h-0">{/* محتوا */}</div>
</div>
```

شیت‌های `@app/sheets.jsx` هم همین قرارداد را رعایت کنند: `pointer-events-none`
در حالت بسته تا لمسِ زیر شیتِ بسته نخورد.

## ۷. شمارنده‌ها و ارقام بدون state

عددِ زنده (کالری امروز، گام، پیشرفت هدف) با framer-motion مستقیم روی DOM:

```jsx
const mv = useMotionValue(from);
const text = useTransform(mv, v => fmt(Math.round(v)));
useMotionValueEvent(mv, 'change', …) // فقط در صورت نیاز
<motion.span>{text}</motion.span>   // بدون رندر ری‌اکت
animate(mv, target, { duration: 0.35, ease: 'easeOut' });
```

در حالت reduce، مقدار نهایی را همان لحظه بنویس.

## ۸. باندل و رم: قوانینِ مخصوصِ کدبیس بیوپد

- **MediaPipe (~1MB) lazy chunk است** (`usePoseTracker.js`) — وارد کردنِ
  مستقیمِ `@mediapipe/tasks-vision` در هر فایلِ غیرِ vision این را می‌شکند؛
  فقط از همان هوک import شود.
- **routeهای غیرتب‌پایینی lazy‌اند** (`routes.jsx`)؛ کامپوننتِ صفحهٔ جدید
  باید `lazyDefault/lazyNamed` بگیرد، نه import مستقیم — وگرنه chunkِ
  اولیه چاق می‌شود و اولین باز شدن (که اغلب آفلاین/PWA است) کند.
- **recharts**: چارت را در container با عرضِ مشخص mount کن و داده را
  memoize؛ ری‌رندر چارت با هر تیکِ تایمرِ استراحت، رایج‌ترین لگِ صفحهٔ
  آمار است.
- **three.js (بدن‌تحلیلی)**: یک canvas با `frameloop="demand"`-like — فقط
  حین تعامل رندر کند، نه هر rAF.
- **تصویر/کلیپ حرکات**: `loading="lazy"` + poster برای clipها؛ مدیا از
  کاتالوگ آفلاین بیاید نه fetchِ شبکه‌ایِ پشته‌ای.
- **سایزِ حافظهٔ Capacitor**: لیست‌های بلند (تاریخچه، کتابخانه) با
  windowing یا حدِ رندر؛ نگه‌داشتنِ آرایهٔ کاملِ landmark هر جلسه در
  memory ممنوع — خلاصه‌اش را نگه دار، خامش را دور بریز.

## ۹. سنجش، نه حدس

- پیش‌از/پس‌از هر تغییرِ موشن، با پروفایلرِ خودِ گوشی (نه devtools
  دسکتاپ) — `Performance` record روی Androidِ هدف.
- معیارهای عددیِ پروژه از همین‌جا ثبت می‌شوند؛ عدد بدونِ منبعِ اندازه‌گیری
  طبق روبریک رد است (مرز مهندسی ۲).
