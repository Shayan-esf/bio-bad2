# Google Flow Technical Production & Prompting Rules (`google-flow-rules.md`)

> **راهنمای اعتبار:** جزئیات زمان، قالب و قابلیت‌های ابزار در متن قدیمی این سند پیشنهاد تولید هستند، نه الزام فنی یا تضمین پشتیبانی. دستور کاربر و [راهنمای سناریونویسی](../03-scenarios/schema-and-rules.md.md) در انتخاب مدت و قالب مقدم‌اند. پیش از اجرا قابلیت‌های نسخه فعلی ابزار و دارایی‌های موجود را بررسی کن؛ کمبود مرجع تصویری را اختراع نکن.

This document defines the mandatory technical rules, asset management workflows, prompt syntax, and continuity protocols for generating **BioPad (بیوپاد)** vertical animated Reels (**9:16**, minimum **40–45 seconds**) inside **Google Flow** (powered by **Veo**, **Imagen**, and **Scene Builder**).

Always pair this technical manual with `style-guide.md` when directing and rendering BioPad video campaigns.

---

## 1. Project & Workspace Setup in Google Flow

Before generating any video clip, configure your Google Flow project with these exact parameters:

* **Aspect Ratio:** `9:16` (Vertical — strictly for Instagram Reels & YouTube Shorts).
* **Frame Rate & Rendering Mode:** `24fps` | Select **Veo Quality Mode** (avoid Fast/Draft mode for final character animation to prevent facial or logo warping).
* **Master Timeline Architecture (45 Seconds Total):**
  * **Clip 0 (Base Video):** `0s – 15s` (15 seconds)
  * **Clip 1 (Extend #1):** `15s – 25s` (+10 seconds)
  * **Clip 2 (Extend #2):** `25s – 35s` (+10 seconds)
  * **Clip 3 (Extend #3):** `35s – 45s` (+10 seconds)
  * *(Optional Clip 4 — Extend #4):* `45s – 55s` (+10 seconds for deep-dive tutorials)

---

## 2. Ingredients & Asset Locking Rules (Consistency Protocol)

Google Flow's **Ingredients** feature is the primary defense against character morphing across 45 seconds of video. Follow these rules strictly:

1. **Mandatory Reference Uploads:**
   * Always upload the official **4-View Character Sheet** (`Front`, `3/4`, `Side`, `Back` + `Expressions`) for every character appearing in the scene (e.g., *Coach Boff*, *Pady*, *Zora*, *Zor*).
   * Always upload the standalone **BioPad Glowing Circular Blue Logo** PNG/reference image so the model renders the open-ring + floating-dot + curved-smile geometry accurately on the chest/sleeve.
   * When featuring an app screen (e.g., *Exercise Library*, *Vision Pose Coach*, *Calorie Tracker*), upload the exact **BioPad UI Screenshot** into Ingredients as a prop reference.
2. **Proportion Override Mandate:**
   * Because multi-view character sheets can occasionally make AI models render characters short or chibi-proportioned, **every prompt must explicitly include:**
     > `"Tall, well-proportioned athletic build with realistic human-like height and long limbs (never short, stubby, or chibi)."`
3. **Outfit & Palette Lock:**
   * Characters must wear **Dark Navy Blue (`#12233D` / `#1B3254`)** athletic apparel (hoodies, sleeveless training shirts, joggers, zip-up jackets) with the **glowing circular blue BioPad logo** clearly visible on the chest.

---

## 3. Prompt Engineering Syntax for Google Flow (Veo)

Never write static image descriptions when generating video. Every Google Flow prompt must follow this **5-Layer Motion Formula**:

1. **Header & Specs:** `[GOOGLE FLOW - 15s BASE / 10s EXTEND | 9:16 Vertical | 24fps | 3D Pixar-Style CGI]`
2. **Ingredients & Continuity Anchor:** Reference the locked character sheet(s) and, for extensions, lock the exact ending pose, framing, and lighting of the prior clip.
3. **Environment & Continuous Camera Motion:** Define the 3D gym/kitchen/locker room setting with soft depth of field and specify one smooth camera trajectory (`Smooth push-in`, `Slow tracking shot`, `Over-the-shoulder glide`, `Medium hero hold`). Avoid jarring jump cuts inside a single prompt.
4. **Second-by-Second Action Beats (`2s–4s` intervals):** Break down every 2 to 4 seconds with explicit physical actions, eyebrow/eye emotions, hand gestures, and **natural speaking lip-sync animation** (do NOT ask Veo to render Persian text or burned-in subtitles).
5. **Physics & Lighting Footer:** Enforce realistic fur micro-movements, cloth creases, volumetric sunbeams, warm rim lighting, and clean motion blur.

---

## 4. Scene Builder & Seamless Extension Rules (`Extend` Workflow)

When extending a 15-second base video into a 45-second Reel using **Scene Builder -> Extend**, obey these 5 rules to eliminate visual seams:

1. **The "Hold & Bridge" Ending Rule:**
   * Never end a clip mid-jump, mid-spin, or during a rapid camera whip.
   * The final **2 seconds** of every clip (`13s–15s`, `23s–25s`, `33s–35s`) must settle into a **clear, stable anchor pose** (e.g., character raising a smartphone, pointing at a tablet, or facing forward) so the next 10s extension inherits a clean keyframe.
2. **Mandatory Continuity Opening Sentence:**
   * Every 10-second Extension prompt **MUST** begin with:
     > `"Continuity Anchor: Seamless continuation starting from the exact last frame, character pose, facial expression, outfit, lighting, and camera position of the preceding clip."`
3. **One Core Action Per 10s Extension:**
   * Do not cram 4 different locations into a 10s extension. Keep the exact same background environment and execute **one clear narrative beat** (e.g., *Ext 1:* Explain the science -> *Ext 2:* Zoom into the BioPad UI -> *Ext 3:* Deliver the motivational CTA).
4. **Phone & UI Screen Integration Rule:**
   * When showing the BioPad app on a smartphone/tablet in **Extension 2 (`25s–35s`)**, use an **Over-the-Shoulder (OTS) or Medium Close-Up** angle where the screen faces the camera at a readable angle (`15°–30°`), describing glowing green/blue UI highlights rather than tiny unreadable paragraphs.
5. **Safe Zone Framing for Persian Overlays:**
   * Always leave the **top 25% of the 9:16 frame** clean (soft gym ceiling/volumetric light) so Persian cover hooks (e.g., *«فرمت کاملاً غلطه!»*) and top UI badges can be added cleanly in post-production without covering character horns, heads, or faces.

---

## 5. Audio, Language & Post-Production Rules

* **Zero Gibberish Text Inside Video:** Explicitly instruct Google Flow **not** to generate text overlays, watermarks, or gibberish letters inside the video frames. All Persian titles, captions, and UI callouts are composited in post-production using bold Persian fonts (*Peyda Black* or *Kalameh Black*).
* **Lip-Sync & Persian Voiceover Alignment:**
  * Prompts should animate characters speaking naturally (`expressive mouth and jaw movement synced to conversational speech, natural pauses, animated eyebrows`) so the **Persian voiceover (ویس‌اور فارسی)** recorded in post-production matches the character's rhythm and emotion.
* **Sound Design Layering (Post-Production):**
  * `0s–3s` (Hook): Crisp `Whoosh` + `Pop` or `Buzzer` SFX to stop scrolling.
  * `15s`, `25s`, `35s` (Extension Transitions): Subtle digital `UI Click` or `Chime` SFX to mask any micro-seam between extended clips.

---

## 6. Strict Negative Constraints (What to Exclude in Flow)

Always avoid or explicitly exclude the following artifacts in Google Flow prompts:

* **Visual Artifacts:** `2D flat cartoon, anime, sketch, deformed hands, extra fingers, distorted BioPad logo, short/chibi body proportions, robotic/metallic skin, creepy taxidermy fur, text gibberish, watermarks, sudden scene teleportation.`
* **Brand Violations (Per `boundaries.md`):**
  * Never depict characters in doctor coats, hospital settings, or diagnosing injuries.
  * Never depict oversexualized body proportions or body-shaming comparisons.
  * Never include medical/diagnostic visuals (e.g., X-ray bone fractures or disease labels).

---

## 7. Pre-Render & Post-Extension QA Checklist

Before exporting the final 45-second Reel from Google Flow:

- [ ] **Total Runtime:** Is the combined timeline at least **40–45 seconds** (`15s Base + 3 × 10s Extensions`)?
- [ ] **Character Proportions:** Are characters tall, athletic, and consistent from `0s` to `45s`?
- [ ] **Logo Accuracy:** Is the circular blue BioPad logo intact and unwarped across all 4 clips?
- [ ] **Extension Seams:** Are transitions at `15s`, `25s`, and `35s` smooth without sudden lighting or outfit jumps?
- [ ] **Top Safe Zone:** Is the upper 25% of the `9:16` frame unobstructed for Persian cover typography?
- [ ] **Persian Audio Sync:** Does the spoken Persian script fit comfortably within each beat (`~35–45` words for 15s base; `~25–30` words per 10s extension) without rushing?