# Landing Page Shadcn Renewal Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Renew the public landing page with a modern institutional design and establish a reusable shadcn/ui foundation without changing backend or authenticated application behavior.

**Architecture:** A semantic token layer and shared UI primitives provide the visual foundation. The landing route becomes a thin server-rendered composition of focused sections, while interactive carousel and mobile/FAQ controls remain isolated client components.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript 5.7, Tailwind CSS 3.4, shadcn/ui conventions, Radix UI, Lucide React, Framer Motion

## Global Constraints

- Preserve the existing blue-indigo MediPlan identity and Turkish product content.
- Every primary "Demo Talep Et" action links to `/signup`.
- Do not modify backend code, API contracts, signup behavior, or authenticated page visuals.
- Do not add a working contact form or application-wide dark mode.
- Support keyboard focus, semantic headings, responsive layouts, and `prefers-reduced-motion`.

---

### Task 1: Establish the shadcn design foundation

**Files:**
- Modify: `frontend/package.json`
- Modify: `frontend/package-lock.json`
- Modify: `frontend/components.json`
- Modify: `frontend/tailwind.config.ts`
- Modify: `frontend/app/globals.css`
- Modify: `frontend/components/ui/button.tsx`
- Modify: `frontend/components/ui/input.tsx`
- Create: `frontend/components/ui/card.tsx`
- Create: `frontend/components/ui/badge.tsx`
- Create: `frontend/components/ui/accordion.tsx`
- Create: `frontend/components/ui/separator.tsx`

**Interfaces:**
- Produces: semantic Tailwind classes such as `bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`, and `border-border`.
- Produces: `buttonVariants`, `Button`, `Input`, `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`, `Badge`, `Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`, and `Separator`.

- [ ] **Step 1: Record the current type/build baseline**

Run: `cd frontend && npm run build`

Expected: Record existing failures separately; do not attribute pre-existing failures to the renewal.

- [ ] **Step 2: Install only the primitive dependencies required by the landing page**

Run: `cd frontend && npm install class-variance-authority @radix-ui/react-slot @radix-ui/react-accordion @radix-ui/react-separator tailwindcss-animate`

Expected: `package.json` and lockfile contain the five dependencies without unrelated upgrades.

- [ ] **Step 3: Add semantic tokens and Tailwind mappings**

Use HSL CSS variables for background, foreground, card, primary, secondary, muted, accent, destructive, border, input, ring, and radius. Preserve the current brand blue as `--primary`; keep landing surfaces light and neutral. Register `tailwindcss-animate` and map colors through `hsl(var(--token))`.

- [ ] **Step 4: Replace and add the required shadcn-compatible primitives**

Use `class-variance-authority` for Button and Badge variants, Radix Slot for `asChild`, Radix Accordion for keyboard behavior, and Radix Separator for semantics. Preserve existing Button variants (`default`, `outline`, `ghost`) and sizes (`default`, `sm`, `icon`) so current consumers continue compiling.

- [ ] **Step 5: Verify the shared foundation**

Run: `cd frontend && npx tsc --noEmit`

Expected: no new type errors from `components/ui`, Tailwind configuration, or existing Button/Input consumers.

- [ ] **Step 6: Commit the foundation**

```bash
git add frontend/package.json frontend/package-lock.json frontend/components.json frontend/tailwind.config.ts frontend/app/globals.css frontend/components/ui
git commit -m "feat: establish shadcn landing foundation"
```

### Task 2: Extract typed landing content and focused structural sections

**Files:**
- Create: `frontend/components/landing/landing-content.ts`
- Create: `frontend/components/landing/landing-header.tsx`
- Create: `frontend/components/landing/landing-hero.tsx`
- Create: `frontend/components/landing/trust-strip.tsx`
- Create: `frontend/components/landing/features-section.tsx`
- Create: `frontend/components/landing/how-it-works-section.tsx`
- Create: `frontend/components/landing/faq-section.tsx`
- Create: `frontend/components/landing/landing-cta.tsx`
- Create: `frontend/components/landing/landing-footer.tsx`

**Interfaces:**
- Produces: typed exported arrays `navigationItems`, `trustItems`, `featureItems`, `processSteps`, `faqItems`, and `footerGroups`.
- Produces: section components with no required props: `LandingHeader`, `LandingHero`, `TrustStrip`, `FeaturesSection`, `HowItWorksSection`, `FaqSection`, `LandingCta`, and `LandingFooter`.
- Consumes: shared primitives from Task 1 and the existing `HeroPreviewCarousel` and `TypewriterHeading` components.

- [ ] **Step 1: Extract and normalize Turkish copy**

Move reusable navigation, feature, process, FAQ, trust, preview, and footer copy into typed arrays. Replace mojibake such as `YÄ±llÄ±k` with valid Turkish text and keep all user-facing copy UTF-8.

- [ ] **Step 2: Build the accessible header and hero**

Use a semantic `header`/`nav`, a skip-friendly anchor structure, visible focus states, and a responsive disclosure for mobile navigation. Render the primary CTA using `<Button asChild><Link href="/signup">Demo Talep Et</Link></Button>` and the secondary CTA as `href="#features"`.

- [ ] **Step 3: Build trust, feature, and process sections**

Use shared Card and Badge primitives, consistent section containers, ordered headings, restrained hover feedback, and responsive grids that collapse without horizontal overflow.

- [ ] **Step 4: Build FAQ, final CTA, and footer**

Use Radix Accordion for FAQ keyboard interaction. Link the final CTA to `/signup`. Remove the non-functional newsletter/email input and expose only valid navigation/contact information in the footer.

- [ ] **Step 5: Verify structural components**

Run: `cd frontend && npx tsc --noEmit`

Expected: all content types, icon types, links, and component exports compile.

- [ ] **Step 6: Commit structural sections**

```bash
git add frontend/components/landing frontend/app/globals.css
git commit -m "refactor: split landing into reusable sections"
```

### Task 3: Rebuild product-proof sections and compose the route

**Files:**
- Create: `frontend/components/landing/product-showcase.tsx`
- Create: `frontend/components/landing/communication-showcase.tsx`
- Create: `frontend/components/landing/analytics-showcase.tsx`
- Modify: `frontend/components/landing/hero-preview-carousel.tsx`
- Modify: `frontend/components/landing/typewriter-heading.tsx`
- Replace: `frontend/app/landing/page.tsx`

**Interfaces:**
- Produces: `ProductShowcase`, `CommunicationShowcase`, and `AnalyticsShowcase` with no required props.
- Consumes: content and section exports from Task 2, shared primitives from Task 1, and the existing preview assets under `frontend/public/images`.

- [ ] **Step 1: Build a restrained scheduling product showcase**

Present scheduling automation as a two-column proof block with concrete benefits and an existing product preview. Ensure preview media uses responsive dimensions and meaningful alternative text.

- [ ] **Step 2: Build communication and analytics proof sections**

Represent communication with a compact, non-essential demo panel and analytics with readable summary cards. Keep decorative data `aria-hidden` where it conveys no unique information, and provide equivalent text labels for meaningful values.

- [ ] **Step 3: Harden existing interactive hero components**

Preserve swipe/auto-rotation but pause or disable non-essential animation for reduced-motion users. Add accessible labels to carousel controls and prevent layout shift by reserving media space.

- [ ] **Step 4: Replace the monolithic landing route with composition**

Compose sections in the approved information architecture. Keep `page.tsx` free of large content arrays, timers, and section-specific markup. Add `main` and stable anchor IDs: `features`, `product`, `how-it-works`, and `faq`.

- [ ] **Step 5: Confirm CTA and anchor integrity**

Run: `cd frontend && rg -n 'Demo Talep Et|href="/signup"|id="(features|product|how-it-works|faq)"' app/landing components/landing`

Expected: every primary CTA is paired with `/signup`, and every navigation anchor has a matching section ID.

- [ ] **Step 6: Verify route compilation**

Run: `cd frontend && npx tsc --noEmit`

Expected: the route and all product-proof components compile without errors.

- [ ] **Step 7: Commit the renewed route**

```bash
git add frontend/app/landing/page.tsx frontend/components/landing
git commit -m "feat: renew landing page experience"
```

### Task 4: Validate responsive, accessible, and production behavior

**Files:**
- Modify if required by findings: `frontend/app/landing/page.tsx`
- Modify if required by findings: `frontend/app/globals.css`
- Modify if required by findings: `frontend/components/landing/*.tsx`
- Modify if required by findings: `frontend/components/ui/*.tsx`

**Interfaces:**
- Consumes: the complete landing implementation from Tasks 1-3.
- Produces: a production-buildable landing page with verified responsive and keyboard behavior.

- [ ] **Step 1: Run static verification**

Run: `cd frontend && npx tsc --noEmit`

Expected: exit code 0.

- [ ] **Step 2: Run the production build**

Run: `cd frontend && npm run build`

Expected: exit code 0 and `/landing` emitted successfully.

- [ ] **Step 3: Inspect desktop rendering**

At 1440×900 verify sticky navigation, hero hierarchy, CTA visibility, section rhythm, preview readability, and footer balance. Confirm there is no clipped content or unexpected horizontal scrollbar.

- [ ] **Step 4: Inspect mobile rendering**

At 390×844 verify mobile navigation, hero wrapping, CTA target sizes, card stacking, carousel bounds, accordion interaction, and footer flow. Confirm every section fits the viewport width.

- [ ] **Step 5: Check keyboard and reduced-motion behavior**

Tab through navigation, CTAs, carousel controls, and FAQ triggers. Confirm focus is visible, order follows the document, accordion responds to Enter/Space, and non-essential continuous motion stops when reduced motion is requested.

- [ ] **Step 6: Apply only findings-driven fixes and rerun verification**

Run: `cd frontend && npx tsc --noEmit && npm run build`

Expected: exit code 0 after any visual or accessibility corrections.

- [ ] **Step 7: Commit validation fixes when present**

```bash
git add frontend/app/landing/page.tsx frontend/app/globals.css frontend/components/landing frontend/components/ui
git commit -m "fix: polish landing responsive behavior"
```
