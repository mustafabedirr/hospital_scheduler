# Unified Auth Experience Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Present login and signup as two animated modes of one responsive MediPlan authentication experience while preserving the existing four-step registration behavior.

**Architecture:** A client-side `AuthExperience` owns the active mode and updates the route when a user switches modes. `LoginForm` and `SignupWizard` receive optional switch callbacks; the wizard receives an embedded layout that retains its existing form state, validation, API payload, and purpose-specific fields while the shared page owns background, brand story, and one card surface.

**Tech Stack:** Next.js App Router, React, TypeScript, Tailwind CSS, Framer Motion, Vitest, React Testing Library.

**Spec:** User-approved conversation design (2026-08-22).

## Global Constraints

- Preserve the existing color palette, login API behavior, registration payload, four signup steps, and purpose-specific fields.
- `/login` starts in login mode; `/signup` starts in signup mode; a user-initiated switch replaces the address without a full page load.
- Use existing brand and schedule-preview assets; no new image asset is required.
- Design for device viewport responsiveness only and respect reduced-motion preferences.

---

### Task 1: Shared mode controller

**Files:**
- Create: `frontend/components/auth/auth-experience.tsx`
- Create: `frontend/tests/auth/auth-experience.test.tsx`

**Interfaces:** `AuthExperience({ initialMode: "login" | "signup" })` renders one of the form flows and calls `router.replace("/login" | "/signup")` when its mode changes.

- [ ] Write a failing test that renders login, activates `Kayıt Ol`, and asserts the registration heading is visible and `/signup` was requested.
- [ ] Run `rtk npm exec vitest run tests/auth/auth-experience.test.tsx`; confirm the missing component causes failure.
- [ ] Implement only the controller state, `router.replace`, and flow rendering necessary for the test.
- [ ] Re-run the focused test; confirm it passes.

### Task 2: Login switch boundary

**Files:**
- Modify: `frontend/components/forms/login-form.tsx`
- Test: `frontend/tests/auth/auth-experience.test.tsx`

**Interfaces:** `LoginForm` receives optional `onRequestSignup?: () => void`. With it, `Kayıt Ol` is an accessible button invoking that callback; without it, its existing `/signup` link remains.

- [ ] Write a failing test that invokes the supplied signup callback by pressing the visible `Kayıt Ol` button.
- [ ] Run the focused test and confirm failure occurs because the prop is not supported.
- [ ] Add the optional callback and conditional button/link rendering.
- [ ] Re-run the focused test and confirm it passes.

### Task 3: Embed the registration flow without changing behavior

**Files:**
- Modify: `frontend/components/forms/signup-wizard.tsx`
- Test: `frontend/tests/auth/auth-experience.test.tsx`

**Interfaces:** `SignupWizard({ embedded?: boolean, onRequestLogin?: () => void })` retains all current steps, validation, purpose paths and `register` payload. Embedded mode omits its old full-screen decorative shell and delegates `Giriş Yap` to the supplied callback.

- [ ] Write a failing test that renders the embedded wizard and verifies its account-creation heading and callback-enabled `Giriş Yap` control.
- [ ] Run the focused test and confirm the missing embedded contract causes failure.
- [ ] Extract the existing wizard content from its full-screen shell, then render that content in the existing standalone shell or the new embedded container according to the prop.
- [ ] Re-run the focused test and confirm it passes.

### Task 4: Apply the shared visual system and routes

**Files:**
- Modify: `frontend/components/auth/auth-experience.tsx`
- Modify: `frontend/app/login/page.tsx`
- Modify: `frontend/app/signup/page.tsx`
- Modify: `frontend/app/globals.css`
- Test: `frontend/tests/auth/auth-experience.test.tsx`

**Interfaces:** Both route files render `AuthExperience` with their proper initial mode. The shared surface includes `/icons/medishift-brand-blue.svg`, an image with alt `MediPlan vardiya planı önizlemesi`, a responsive two-column layout, and a reduced-motion-safe transition.

- [ ] Write a failing test that starts in signup mode and finds the account-creation heading plus the schedule-preview image.
- [ ] Run the focused test and confirm the shared visual shell causes the expected failure.
- [ ] Add scoped `auth-experience` styles for the existing blue visual language, desktop two-column layout, constrained card, compact viewport adaptation, and reduced-motion fallbacks; replace both route shells.
- [ ] Re-run the focused test and confirm it passes.

### Task 5: Verify and commit

**Files:**
- Modify: `frontend/tsconfig.tsbuildinfo` only if generated; revert it before commit.

- [ ] Run `rtk npm exec vitest run tests/auth/auth-experience.test.tsx` and inspect the complete output.
- [ ] Run `rtk npm exec vitest run` and inspect the complete output.
- [ ] Run `rtk npm run build`; inspect its exit status and retain only known unrelated warnings.
- [ ] Use the local browser at `/login` and `/signup` to verify mode changes update both card content and address, all registration steps remain reachable, and no horizontal overflow exists at device viewport widths.
- [ ] Revert generated `frontend/tsconfig.tsbuildinfo`, review the diff, and commit the verified changes.
