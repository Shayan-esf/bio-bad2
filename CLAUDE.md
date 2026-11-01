# Codebase Guidelines & Architecture Standards

This project is a high-performance, domain-driven fitness and health application with a strict layered architecture, Tailwind CSS v4 design system, and Persian RTL support.

---

## 1. Architectural Boundaries & Layer Rules

The codebase is strictly structured into layers under `frontend/src/`:
- **`app/`**: Shell, router, global providers, core styles, platform glue (`@app/lib`).
- **`shared/`**: Reusable UI primitives, API client, generic hooks, i18n — **no domain-specific logic**.
- **`domains/`**: Business capability modules (e.g. `workout`, `nutrition`, `coaching`, `auth`, `companion`, `assistant`).
- **`views/`**: Route pages and mounting glue.
- **`store/`**: Global client stores (Zustand/state).
- **`data/`**: Static data and catalogues (leaf layer — imports nothing outside `data/`).

### Cross-Layer & Domain Import Invariants (`boundaries.test.js`)
1. **Never use cross-layer relative imports**: Always use path aliases:
   - `@domains/*`, `@shared/*`, `@app/*`, `@views/*`, `@store/*`, `@data/*`.
2. **Domain Barrel Encapsulation (`@domains/<domain>/index.js`)**:
   - Cross-domain UI imports MUST go through the public barrel:
     ```javascript
     // ✅ CORRECT
     import { Thumb } from '@domains/media/index.js'
     import { CharacterAvatar } from '@domains/companion/index.js'

     // ❌ FORBIDDEN (violates boundary test)
     import { Thumb } from '@domains/media/components/Media.jsx'
     ```
   - Pure JS modules (`lib/`, `platform/`, `models`) may be imported directly to avoid module cycles.
3. **Domain Barrels Contract (`domain-barrels.test.js`)**:
   - Every domain must have an `index.js`.
   - **No default exports**: Never `export default ...`.
   - **No root wildcard exports**: Never `export * from '...'` at domain root; explicitly name all exports:
     ```javascript
     export { default as ComponentName } from './components/ComponentName.jsx'
     export { helperFunc, CONSTANT } from './lib/helpers.js'
     ```
   - Barrels must only export from within their own domain folder.
4. **No Domain-to-View Imports**:
   - Code inside `domains/` must **never** import from `views/`.
5. **Backward Compatibility via Re-export Shims**:
   - When refactoring components from `views/` to `domains/`, always leave a transparent shim in `views/`:
     ```javascript
     export * from '@domains/<domain>/components/MyComponent.jsx'
     export { default } from '@domains/<domain>/components/MyComponent.jsx'
     ```

---

## 2. Tailwind CSS v4 & Styling Guidelines

### Setup & Variant Configuration
- Powered by Tailwind CSS v4 (`@import "tailwindcss";` in `frontend/src/app/styles/index.css`).
- Dark mode is controlled via `data-theme` attribute on `:root`/`<html>`, **not** OS media query:
  ```css
  @custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));
  ```
- Use `dark:` classes everywhere for theme-aware colors (e.g., `bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100`).

### Best Practices for UI & Styling
- **Utility-First**: Use Tailwind classes over inline styles (`style={{ ... }}`).
- **Iranian Persian RTL & Biometrics**:
  - Use logical CSS properties or RTL-friendly Tailwind utilities (`ms-`, `me-`, `start-`, `end-` instead of `ml-`, `mr-`, `left-`, `right-`).
  - Keep numbers, units, and Latin abbreviations readable and consistently formatted.
- **Micro-Interactions & Glassmorphism**:
  - Backdrop blur, subtle borders (`border border-slate-200/50 dark:border-white/10`).
  - Active tap feedback (`active:scale-[0.98] transition-transform`).

---

## 3. React & Clean Code Standards

- **Functional Components & Hooks**:
  - Keep components modular, single-responsibility, and small (< 250 lines). Large cards/modals must decompose into subcomponents under `components/` or `features/`.
- **Pure Domain Logic**:
  - Extract calculations, progressions, parsers, and data formatting into `domains/<domain>/lib/*.js`.
  - Lib modules must remain pure, deterministic, and testable without React or DOM dependencies.
  - Node compatibility: In lib files that might be imported by Node tests (like `history.js` or `workout-model.js`), avoid Vite-only aliases if imported by `api/test/`.
- **State Management**:
  - Local state for UI toggles (`useState`).
  - Domain stores for shared state.
  - Keep sheets and modals driven through `@app/sheets.jsx` and `useUI.getState().openSheet()`.

---

## 4. Quality Gates & Verification

Before completing tasks or committing changes, verify:
- `npm run test:arch` (inside `frontend/`): Architectural boundary and barrel tests must pass with 0 errors.
- `npm run lint` (inside `frontend/`): ESLint checks.
- `npm test`: Node and Vitest unit tests pass.
