# AI Assistant Beta Mode & Access Control Design

## 1. Context & Motivation
Currently, the BioPad AI Assistant (`AiAssistantView` / `useAiAssistant`) has `AI_ENGINE_LIVE = false` hardcoded, showing a generic `ComingSoonView` / release modal for all users, including administrators. In the Admin Panel (`AdminAiCoachTab.jsx` / `AiUserAccessRoutingCard.jsx`), administrators can route providers and configure `specialUsers`, but there is no master switch or dedicated UX to toggle "Beta Mode" (حالت آزمایشی اختصاصی) and restrict AI access so that only administrators and whitelisted beta users can use the Assistant while standard users see a polite beta restriction.

## 2. Goals & Non-Goals
### Goals
- **Admin Control**: Provide a prominent "حالت بتا (دسترسی آزمایشی اختصاصی)" toggle switch in `AiUserAccessRoutingCard.jsx` backed by `userAccessRules.betaMode`.
- **User Whitelist Management**: Allow adding/removing users with User ID, notes, and beta access tags in the admin panel.
- **Backend Enforcement**: In `api/modules/assistant/routes.js`, when `betaMode` is active, reject unauthorized chat and chat-stream requests with `403` and `{ ok: false, betaRestricted: true }`.
- **Status Inspection**: In `GET /api/assistant/status`, return `betaMode`, `hasBetaAccess`, and `isSpecialUser`.
- **Frontend Real-time Experience**: In `useAiAssistant.js`, replace the static `AI_ENGINE_LIVE = false` block with live permission evaluation. If beta access is restricted, show the Persian Beta Restricted banner / notice. When authorized, allow full conversation with the active AI engine.

### Non-Goals
- Modifying standard tier subscription pricing.
- Changing non-AI admin settings.

## 3. Architecture & Data Flow
```
[Admin Panel: AiUserAccessRoutingCard]
      |
      v (POST /api/admin/ai/config -> { userAccessRules: { betaMode: true/false, specialUsers: [...] } })
[Backend: db.aiConfig.userAccessRules]
      |
      +---> [GET /api/assistant/status] -> { betaMode, hasBetaAccess }
      |
      +---> [POST /api/assistant/chat & chat-stream]
                 |
                 +-> If betaMode && !isAdmin && !isSpecialUser -> 403 Forbidden
                 |
                 +-> Else -> Proceed to LLM Engine
```

## 4. UI/UX Specifications
- **Admin Panel (`AiUserAccessRoutingCard.jsx`)**:
  - Banner showing Beta Mode status (active: Amber/Indigo badge "حالت بتا فعال است - دسترسی عمومی محدود", inactive: Green badge "دسترسی آزاد طبق سهمیه اشتراک").
  - Toggle button: "فعال/غیرفعال‌سازی حالت بتا".
  - Whitelist user badge: "کاربر مجاز بتا".
- **Assistant View (`AiAssistantView.jsx` / `AssistantWelcome.jsx`)**:
  - If restricted by beta: Informative modal / banner with message "دستیار هوشمند در فاز آزمایشی خصوصی (بتا) است. دسترسی به زودی برای تمامی کاربران باز خواهد شد."
  - If authorized (Admin or Beta User): Prompts and input operate with live streaming responses.
