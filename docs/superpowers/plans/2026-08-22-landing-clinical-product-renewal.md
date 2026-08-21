# MediPlan Landing Clinical Product Renewal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Rebuild `/` and `/landing` as a coherent Clinical Product landing experience using the existing palette and project-owned shadcn primitives.

**Architecture:** Keep the route composition thin, centralize Turkish marketing content in `landing-content.ts`, and build each visual section as a focused component. Add typography through `next/font`, express the product thesis through a semantic schedule preview, and use shared tokens instead of page-local visual systems.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript, Tailwind CSS, shadcn/ui primitives, Lucide icons, Framer Motion only where reduced-motion-aware entrance animation is justified.

**Spec:** `docs/superpowers/specs/2026-08-22-landing-clinical-product-renewal-design.md`

## Global Constraints

- Scope is limited to `/`, `/landing`, their landing components, and typography/theme values required by those components.
- Preserve the existing blue/indigo palette and semantic CSS variables.
- Do not change backend, API, authorization, authenticated-shell, or business behavior.
- All primary conversion links use “Ücretsiz başlayın” and route to `/signup`.
- Login links continue to route to `/login`.
- Motion must respect `prefers-reduced-motion` and must not autoplay indefinitely.
- Do not add another general-purpose UI framework.

---

### Task 1: Establish Typography and Landing Tokens

**Files:**
- Modify: `frontend/app/layout.tsx`
- Modify: `frontend/app/globals.css`

**Interfaces:**
- Consumes: existing semantic HSL color variables.
- Produces: `--font-heading`, `--font-body`, `--font-data`, landing surface/elevation utilities, and reduced-motion-safe landing animation classes.

- [ ] **Step 1: Configure fonts**

Import `Manrope`, `Inter`, and `JetBrains_Mono` from `next/font/google`, assign CSS variables, set `lang="tr"`, and apply the body font variable to `<body>`.

- [ ] **Step 2: Add restrained landing utilities**

Add heading/data font helpers, a two-level elevation scale, the hero preview entrance, timeline draw animation, and a reduced-motion override. All new colors must derive from existing semantic variables or transparent white.

- [ ] **Step 3: Run the production build**

Run: `npm run build`  
Expected: Next.js compiles the font setup and every route without TypeScript errors.

### Task 2: Replace Landing Content and Hero Proof

**Files:**
- Modify: `frontend/components/landing/landing-content.ts`
- Create: `frontend/components/landing/clinical-schedule-preview.tsx`
- Modify: `frontend/components/landing/landing-hero.tsx`
- Modify: `frontend/components/landing/landing-header.tsx`

**Interfaces:**
- Produces: typed navigation, trust, feature, process, schedule, and FAQ content; `ClinicalSchedulePreview()`; header and hero CTAs with stable routes.
- Consumes: shadcn `Button` and `Badge`, existing Lucide icons, existing semantic tokens.

- [ ] **Step 1: Normalize Turkish content**

Rewrite corrupted strings as UTF-8. Remove unsupported claims and carousel item data. Define seven schedule days and three chronological agenda items with text status labels.

- [ ] **Step 2: Build the semantic preview**

Create `ClinicalSchedulePreview()` using `time` elements, a seven-day strip, visible duty labels, location/unit context, and a clinical timeline. It is static proof and performs no API calls.

- [ ] **Step 3: Recompose the hero and header**

Use one H1, one supporting paragraph, a primary `/signup` action, a secondary `#product` action, and the product-native schedule preview. Keep the accessible mobile navigation and replace every “Demo talep et” label with “Ücretsiz başlayın”.

- [ ] **Step 4: Verify routes and semantics**

Run: `npm run build`  
Expected: build exits 0; `/` and `/landing` remain present; hero has one H1.

### Task 3: Rebuild Supporting Sections

**Files:**
- Modify: `frontend/components/landing/features-section.tsx`
- Modify: `frontend/components/landing/product-showcase.tsx`
- Modify: `frontend/components/landing/how-faq-sections.tsx`
- Modify: `frontend/components/landing/section-heading.tsx`
- Modify: `frontend/components/landing/landing-footer.tsx`
- Modify: `frontend/app/landing/page.tsx`

**Interfaces:**
- Consumes: content exports from `landing-content.ts`, existing shadcn primitives, semantic theme utilities.
- Produces: trust strip, feature bento, product showcase, real three-step workflow, FAQ, final CTA, footer, and one-landmark page composition.

- [ ] **Step 1: Build the trust strip and feature bento**

Use capability-based copy and asymmetric card spans that communicate feature priority. Remove decorative numbering from non-sequential features.

- [ ] **Step 2: Build the product showcase**

Compose capacity, pending requests, and schedule state into a single large product surface. Avoid invented performance percentages and keep status meaning textual.

- [ ] **Step 3: Build workflow, FAQ, CTA, and footer**

Use the approved three real steps, existing accessible Accordion, one focused signup action, and a reduced footer. Keep only sequence numbers that encode the real workflow order.

- [ ] **Step 4: Normalize route composition**

Keep the skip link, exactly one `main#main-content`, section order `features`, `product`, `how-it-works`, `faq`, and the direct root-route re-export.

- [ ] **Step 5: Run the production build**

Run: `npm run build`  
Expected: all routes compile with exit code 0.

### Task 4: Browser and Responsive Verification

**Files:**
- Modify only a landing file implicated by a reproducible issue.

**Interfaces:**
- Consumes: completed landing route.
- Produces: verified desktop and device-screen landing experience.

- [ ] **Step 1: Start or reuse the local frontend**

Run: `npm run dev -- -H 0.0.0.0 -p 3001`  
Expected: `http://localhost:3001/` responds with HTTP 200.

- [ ] **Step 2: Check 360, 768, and 1440 pixel widths**

At each width verify no horizontal overflow, readable hierarchy, reachable header actions, stacked sections where needed, and an unobscured final CTA.

- [ ] **Step 3: Check accessibility and behavior**

Verify skip-link focus, mobile-menu keyboard operation, one H1, logical landmarks, `/signup` and `/login` targets, reduced motion, and no landing-originated console errors.

- [ ] **Step 4: Fix only reproducible landing issues**

For each issue, identify the exact route and width, apply the smallest landing-scoped correction, then repeat the failed check.

- [ ] **Step 5: Run final verification**

Run: `npm run build`  
Expected: exit code 0 after browser verification.

