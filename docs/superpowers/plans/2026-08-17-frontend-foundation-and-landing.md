# MediPlan Frontend Foundation and Landing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Establish the approved Clinical Blue mobile-first frontend foundation, responsive role-aware shell, and renewed public landing page while preserving existing routes, authorization, APIs, and the `/signup` conversion target.

**Architecture:** Shared CSS variables, fonts, and shadcn-based primitives form the presentation foundation. A typed navigation model feeds both the mobile Bottom Dock and desktop Ice Blue Glass sidebar, while public landing components remain isolated from authenticated shell behavior. Existing backend clients and authorization rules remain unchanged.

**Tech Stack:** Next.js 15 App Router, React 19, TypeScript 5.7, Tailwind CSS 3.4, shadcn/ui conventions, Radix UI, class-variance-authority, Lucide React, Framer Motion, Vitest, Testing Library, jsdom

## Global Constraints

- Preserve the MediPlan brand name.
- Preserve all existing backend API contracts, URL routes, authorization rules, and user-visible functions.
- Treat phone layouts as the source interaction model; tablet and desktop extend them.
- Use Clinical Blue `#2879D8`, Deep Clinical `#153B58`, Ice Canvas `#F4FBFF`, Mist Border `#CFE4F2`, Recovery Green `#48AF9C`, and Duty Amber `#EF9B63` through semantic CSS variables.
- Use Manrope for headings, Inter for body/interface text, and JetBrains Mono for time, date, duration, counts, and operational numeric data.
- Use shadcn/ui conventions, CSS variables, semantic status tokens, and shared variants instead of page-local colors.
- Use Bottom Dock on phones and the Ice Blue Glass sidebar on desktop.
- Keep the landing page's primary conversion action pointed directly to `/signup`; do not add demo/contact lead collection.
- Do not persist sensitive healthcare or personnel data in offline browser storage.
- Provide at least 44 by 44 CSS pixel touch targets, WCAG AA contrast, visible keyboard focus, screen-reader semantics, safe-area support, and reduced-motion support.

---

## File Structure

### Foundation and tests

- `frontend/package.json`: test, type-check, and verification scripts plus test dependencies.
- `frontend/package-lock.json`: dependency lock updates.
- `frontend/vitest.config.ts`: jsdom, React, aliases, and setup configuration.
- `frontend/tests/setup.ts`: Testing Library matchers and browser cleanup.
- `frontend/tests/design-system/tokens.test.ts`: static contract for approved tokens and global accessibility rules.
- `frontend/app/globals.css`: semantic tokens, typography roles, safe areas, focus, and reduced-motion rules.
- `frontend/app/layout.tsx`: Next font variables, Turkish document language, MediPlan metadata.
- `frontend/tailwind.config.ts`: semantic Clinical Blue token mappings and font families.

### Shared components and navigation

- `frontend/components/ui/button.tsx`: accessible 44-pixel default touch sizing and approved variants.
- `frontend/components/ui/StatusBadge.tsx`: semantic clinical statuses with text and token-based styling.
- `frontend/components/ui/sheet.tsx`: shadcn-compatible Radix sheet primitive for mobile menus and future detail panels.
- `frontend/tests/ui/button.test.tsx`: variant and touch-size contract.
- `frontend/tests/ui/status-badge.test.tsx`: semantic status rendering.
- `frontend/lib/navigation.ts`: typed route descriptors and role filtering shared by dock and sidebar.
- `frontend/tests/navigation/navigation.test.ts`: role visibility and active-route behavior.
- `frontend/components/layout/mobile-bottom-dock.tsx`: five mobile destinations and role-aware Menu sheet.
- `frontend/components/layout/sidebar.tsx`: desktop Ice Blue Glass navigation using the shared model.
- `frontend/components/layout/app-shell.tsx`: breakpoint shell composition without API or auth changes.
- `frontend/tests/layout/mobile-bottom-dock.test.tsx`: active state, target routes, and menu behavior.
- `frontend/tests/layout/app-shell.test.tsx`: public-route bypass and responsive shell composition.

### Landing

- `frontend/components/landing/landing-content.ts`: corrected UTF-8 Turkish copy and typed public navigation/content.
- `frontend/components/landing/landing-header.tsx`: accessible responsive public navigation.
- `frontend/components/landing/landing-hero.tsx`: Clinical Blue hero and `/signup` primary action.
- `frontend/components/landing/clinical-schedule-preview.tsx`: product-native mobile schedule visual.
- `frontend/components/landing/features-section.tsx`: benefit and trust content.
- `frontend/components/landing/product-showcase.tsx`: operational workflow proof.
- `frontend/components/landing/how-faq-sections.tsx`: process, FAQ, and final signup CTA.
- `frontend/components/landing/landing-footer.tsx`: brand, route, and legal footer.
- `frontend/components/landing/section-heading.tsx`: shared landing hierarchy.
- `frontend/app/landing/page.tsx`: final semantic page composition.
- `frontend/app/page.tsx`: root alias preservation.
- `frontend/tests/landing/landing-content.test.ts`: navigation, content, and encoding contract.
- `frontend/tests/landing/landing-header.test.tsx`: responsive menu and route targets.
- `frontend/tests/landing/landing-hero.test.tsx`: hero hierarchy and CTA contract.
- `frontend/tests/landing/landing-page.test.tsx`: section order, landmarks, and signup links.

---

### Task 1: Install the Test Harness and Lock the Design Tokens

**Files:**
- Modify: `frontend/package.json`
- Modify: `frontend/package-lock.json`
- Create: `frontend/vitest.config.ts`
- Create: `frontend/tests/setup.ts`
- Create: `frontend/tests/design-system/tokens.test.ts`
- Modify: `frontend/app/globals.css`
- Modify: `frontend/tailwind.config.ts`
- Modify: `frontend/app/layout.tsx`

**Interfaces:**
- Consumes: existing Next.js App Router and `@/*` TypeScript alias.
- Produces: `npm run test`, `npm run test:watch`, `npm run typecheck`, CSS variables such as `--primary`, `--clinical-deep`, `--status-available`, and Tailwind font families `font-heading`, `font-sans`, `font-mono`.

- [ ] **Step 1: Install the focused test dependencies**

Run:

```powershell
npm install --save-dev vitest @vitejs/plugin-react jsdom @testing-library/react @testing-library/jest-dom @testing-library/user-event
```

Expected: `package.json` and `package-lock.json` contain the new dev dependencies with no peer-dependency failure.

- [ ] **Step 2: Add deterministic scripts and Vitest configuration**

Add these scripts to `frontend/package.json`:

```json
{
  "test": "vitest run",
  "test:watch": "vitest",
  "typecheck": "tsc --noEmit"
}
```

Create `frontend/vitest.config.ts`:

```ts
import path from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { "@": path.resolve(__dirname, ".") } },
  test: {
    environment: "jsdom",
    setupFiles: ["./tests/setup.ts"],
    css: true,
  },
});
```

Create `frontend/tests/setup.ts`:

```ts
import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => cleanup());
```

- [ ] **Step 3: Write the failing token contract**

Create `frontend/tests/design-system/tokens.test.ts`:

```ts
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const css = fs.readFileSync(path.resolve("app/globals.css"), "utf8");

describe("Clinical Blue design tokens", () => {
  it.each([
    ["--clinical-blue", "#2879d8"],
    ["--clinical-deep", "#153b58"],
    ["--ice-canvas", "#f4fbff"],
    ["--mist-border", "#cfe4f2"],
    ["--recovery-green", "#48af9c"],
    ["--duty-amber", "#ef9b63"],
  ])("defines %s as %s", (token, value) => {
    expect(css.toLowerCase()).toContain(`${token}: ${value}`);
  });

  it("defines safe-area and reduced-motion behavior", () => {
    expect(css).toContain("env(safe-area-inset-bottom)");
    expect(css).toContain("@media (prefers-reduced-motion: reduce)");
  });
});
```

- [ ] **Step 4: Run the token test and confirm the expected failure**

Run:

```powershell
npm run test -- tests/design-system/tokens.test.ts
```

Expected: FAIL because `--clinical-blue` and the other approved hex tokens are not defined.

- [ ] **Step 5: Implement the token and font foundation**

In `app/globals.css`, define the six approved hex source tokens and map shadcn variables to their HSL equivalents. Add `--status-available`, `--status-on-duty`, `--status-pending`, `--status-approved`, and `--status-rejected`; use them through semantic utility classes. Keep global focus visible, add `.safe-bottom { padding-bottom: env(safe-area-inset-bottom); }`, and reduce non-essential transition and animation durations under reduced motion.

In `app/layout.tsx`, use:

```tsx
import { Inter, JetBrains_Mono, Manrope } from "next/font/google";

const inter = Inter({ subsets: ["latin", "latin-ext"], variable: "--font-inter" });
const manrope = Manrope({ subsets: ["latin", "latin-ext"], variable: "--font-manrope" });
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], variable: "--font-jetbrains-mono" });

// <html lang="tr">
// <body className={`${inter.variable} ${manrope.variable} ${jetbrainsMono.variable}`}>
```

Set metadata title to `MediPlan` and keep the existing icon path. In `tailwind.config.ts`, add:

```ts
fontFamily: {
  sans: ["var(--font-inter)", "sans-serif"],
  heading: ["var(--font-manrope)", "sans-serif"],
  mono: ["var(--font-jetbrains-mono)", "monospace"],
},
```

- [ ] **Step 6: Verify foundation tests and types**

Run:

```powershell
npm run test -- tests/design-system/tokens.test.ts
npm run typecheck
```

Expected: token test PASS and TypeScript exits with code 0.

- [ ] **Step 7: Commit the foundation**

```powershell
git add package.json package-lock.json vitest.config.ts tests/setup.ts tests/design-system/tokens.test.ts app/globals.css tailwind.config.ts app/layout.tsx
git commit -m "test: establish clinical design foundation"
```

---

### Task 2: Standardize Shared Interactive Components

**Files:**
- Modify: `frontend/package.json`
- Modify: `frontend/package-lock.json`
- Modify: `frontend/components/ui/button.tsx`
- Modify: `frontend/components/ui/StatusBadge.tsx`
- Create: `frontend/components/ui/sheet.tsx`
- Create: `frontend/tests/ui/button.test.tsx`
- Create: `frontend/tests/ui/status-badge.test.tsx`

**Interfaces:**
- Consumes: semantic CSS variables and `cn()` from `@/lib/utils`.
- Produces: `Button` with `default | destructive | outline | secondary | ghost | link` variants, `StatusBadge` with `available | on-duty | pending | approved | rejected | info`, and Radix-backed `Sheet` exports.

- [ ] **Step 1: Install the Sheet dependency**

Run:

```powershell
npm install @radix-ui/react-dialog
```

Expected: dependency installation succeeds and lockfile updates.

- [ ] **Step 2: Write failing Button and StatusBadge tests**

Create `frontend/tests/ui/button.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("uses a 44px minimum default touch target", () => {
    render(<Button>Kaydet</Button>);
    expect(screen.getByRole("button", { name: "Kaydet" })).toHaveClass("min-h-11");
  });

  it("keeps a visible focus ring contract", () => {
    render(<Button>Devam et</Button>);
    expect(screen.getByRole("button")).toHaveClass("focus-visible:ring-2");
  });
});
```

Create `frontend/tests/ui/status-badge.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { StatusBadge } from "@/components/ui/StatusBadge";

describe("StatusBadge", () => {
  it("renders an available state with semantic text", () => {
    render(<StatusBadge status="available">Müsait</StatusBadge>);
    expect(screen.getByText("Müsait")).toHaveAttribute("data-status", "available");
  });

  it("renders an on-duty state without relying on color alone", () => {
    render(<StatusBadge status="on-duty">Nöbette</StatusBadge>);
    expect(screen.getByText("Nöbette")).toBeVisible();
  });
});
```

- [ ] **Step 3: Run the tests and confirm the expected failures**

Run:

```powershell
npm run test -- tests/ui/button.test.tsx tests/ui/status-badge.test.tsx
```

Expected: FAIL because Button lacks `min-h-11` and StatusBadge does not accept `available` or `on-duty`.

- [ ] **Step 4: Implement the minimal shared variants**

Update Button base classes to include `min-h-11`, keep the focus ring, and make icon size `size-11`. Update `StatusBadgeProps["status"]` to the produced status union and map each value to semantic classes such as `bg-[hsl(var(--status-available)/0.14)]` and `text-[hsl(var(--status-available))]`; add `data-status={status}`.

Create `components/ui/sheet.tsx` following the shadcn Dialog composition and export exactly:

```ts
export {
  Sheet,
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
```

`SheetContent` defaults to the right side but supports `top | right | bottom | left`; the bottom variant has rounded top corners, safe-bottom padding, close control, focus trapping, and an accessible title requirement.

- [ ] **Step 5: Verify shared component behavior**

Run:

```powershell
npm run test -- tests/ui/button.test.tsx tests/ui/status-badge.test.tsx
npm run typecheck
```

Expected: both test files PASS and typecheck exits with code 0.

- [ ] **Step 6: Commit the components**

```powershell
git add package.json package-lock.json components/ui/button.tsx components/ui/StatusBadge.tsx components/ui/sheet.tsx tests/ui/button.test.tsx tests/ui/status-badge.test.tsx
git commit -m "feat: standardize clinical ui primitives"
```

---

### Task 3: Create the Shared Role-Aware Navigation Model

**Files:**
- Create: `frontend/lib/navigation.ts`
- Create: `frontend/tests/navigation/navigation.test.ts`

**Interfaces:**
- Consumes: `AuthUser` from `@/lib/auth`.
- Produces: `NavigationItem`, `NavigationGroup`, `getNavigation(user)`, `getDockItems(user)`, `isNavigationItemActive(pathname, href)`.

- [ ] **Step 1: Write the failing navigation contract**

Create `frontend/tests/navigation/navigation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { getDockItems, getNavigation, isNavigationItemActive } from "@/lib/navigation";

const staff = { isSuperuser: false, canManageDepartment: false } as never;
const manager = { isSuperuser: false, canManageDepartment: true } as never;

describe("navigation model", () => {
  it("keeps five staff dock destinations in the approved order", () => {
    expect(getDockItems(staff).map((item) => item.href)).toEqual([
      "/dashboard", "/calendar", "/shift-market", "/dashboard/chat", "#menu",
    ]);
  });

  it("hides manager-only routes from staff", () => {
    const hrefs = getNavigation(staff).flatMap((group) => group.items.map((item) => item.href));
    expect(hrefs).not.toContain("/analytics");
    expect(hrefs).not.toContain("/staff");
  });

  it("shows management routes to a department manager", () => {
    const hrefs = getNavigation(manager).flatMap((group) => group.items.map((item) => item.href));
    expect(hrefs).toEqual(expect.arrayContaining(["/staff", "/approvals", "/analytics"]));
  });

  it("matches nested routes without activating the root dashboard for chat", () => {
    expect(isNavigationItemActive("/staff/42", "/staff")).toBe(true);
    expect(isNavigationItemActive("/dashboard/chat", "/dashboard")).toBe(false);
  });
});
```

- [ ] **Step 2: Run the test and confirm the missing-module failure**

Run:

```powershell
npm run test -- tests/navigation/navigation.test.ts
```

Expected: FAIL because `@/lib/navigation` does not exist.

- [ ] **Step 3: Implement the typed navigation model**

Define:

```ts
export type NavigationItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  managerOnly?: boolean;
};

export type NavigationGroup = {
  label: string;
  items: NavigationItem[];
};
```

Include every preserved authenticated route from the specification. `getNavigation()` filters `managerOnly` items using `isSuperuser || canManageDepartment`. `getDockItems()` returns Home, Calendar, Requests (`/shift-market`), Messages, and a non-route Menu trigger. `isNavigationItemActive()` uses exact matching for `/dashboard` and prefix matching for nested feature routes.

- [ ] **Step 4: Verify navigation behavior**

Run:

```powershell
npm run test -- tests/navigation/navigation.test.ts
npm run typecheck
```

Expected: all four navigation tests PASS and typecheck exits with code 0.

- [ ] **Step 5: Commit the navigation model**

```powershell
git add lib/navigation.ts tests/navigation/navigation.test.ts
git commit -m "feat: add role-aware navigation model"
```

---

### Task 4: Build the Bottom Dock and Responsive Application Shell

**Files:**
- Create: `frontend/components/layout/mobile-bottom-dock.tsx`
- Modify: `frontend/components/layout/sidebar.tsx`
- Modify: `frontend/components/layout/app-shell.tsx`
- Create: `frontend/tests/layout/mobile-bottom-dock.test.tsx`
- Create: `frontend/tests/layout/app-shell.test.tsx`

**Interfaces:**
- Consumes: `getDockItems`, `getNavigation`, `isNavigationItemActive`, `AuthUser`, `Sheet`, `useUiStore`, and existing logout/auth callbacks.
- Produces: `MobileBottomDock({ user, onLogout, isLoggingOut })` and an `AppShell` that bypasses `/`, `/landing`, `/login`, `/signup` while preserving existing auth, notifications, WebSocket, and logout behavior.

- [ ] **Step 1: Write the failing Bottom Dock behavior test**

Create `frontend/tests/layout/mobile-bottom-dock.test.tsx` with `next/navigation` mocked to return `/calendar`:

```tsx
it("renders the five approved destinations and marks Calendar active", async () => {
  render(<MobileBottomDock user={staffUser} onLogout={vi.fn()} />);
  expect(screen.getByRole("navigation", { name: "Mobil ana navigasyon" })).toBeVisible();
  expect(screen.getAllByRole("link")).toHaveLength(4);
  expect(screen.getByRole("link", { name: /Takvim/ })).toHaveAttribute("aria-current", "page");
  expect(screen.getByRole("button", { name: "Menüyü aç" })).toBeVisible();
});
```

Add a second test that clicks Menu and expects manager-only links for a manager but not for a staff user.

- [ ] **Step 2: Run the dock test and confirm the missing-component failure**

Run:

```powershell
npm run test -- tests/layout/mobile-bottom-dock.test.tsx
```

Expected: FAIL because `mobile-bottom-dock.tsx` does not exist.

- [ ] **Step 3: Implement the Bottom Dock**

Render a fixed `md:hidden` navigation with four links and one Sheet trigger. Use `aria-current="page"`, visible text labels, Lucide icons, `min-h-11`, `safe-bottom`, and a translucent Ice Canvas surface. The Menu sheet lists role-filtered secondary routes and the existing logout callback. Do not hide primary navigation behind gestures.

- [ ] **Step 4: Refactor Sidebar to consume the same navigation model**

Replace duplicated link arrays in `sidebar.tsx` with `getNavigation(user)`. Preserve collapse state and logout entry. Replace inline palette values with semantic Tailwind classes and use an Ice Blue Glass surface:

```tsx
className="hidden h-dvh border-r border-border/80 bg-[linear-gradient(180deg,rgba(244,251,255,.96),rgba(225,242,252,.9))] backdrop-blur-xl md:flex"
```

Keep active labels and routes identical to the dock.

- [ ] **Step 5: Write the public-route and shell-composition tests**

Create `frontend/tests/layout/app-shell.test.tsx` with mocked auth, router, sidebar, and dock components. Assert:

```tsx
it.each(["/", "/landing", "/login", "/signup"])("bypasses the authenticated shell on %s", (pathname) => {
  mockPathname(pathname);
  render(<AppShell><main>Public content</main></AppShell>);
  expect(screen.getByText("Public content")).toBeVisible();
  expect(screen.queryByTestId("mobile-bottom-dock")).not.toBeInTheDocument();
});
```

Add an authenticated `/calendar` test that expects both shell navigation components to render while the existing authorization call still runs.

- [ ] **Step 6: Run the shell tests and confirm failure before integration**

Run:

```powershell
npm run test -- tests/layout/mobile-bottom-dock.test.tsx tests/layout/app-shell.test.tsx
```

Expected: dock tests PASS; shell integration test FAIL because AppShell does not render `MobileBottomDock` and `/landing` is not bypassed.

- [ ] **Step 7: Integrate the responsive shell**

In `app-shell.tsx`:

- Treat `/`, `/landing`, `/login`, and `/signup` as public shell-disabled routes.
- Preserve `getMe`, staff prefix enforcement, notification refresh, WebSocket behavior, logout request, redirects, and loading semantics.
- Render Sidebar at `md` and above and MobileBottomDock below `md`.
- Add bottom content padding on mobile so fixed navigation never covers page content.
- Replace full-page inline shell colors with semantic classes without changing data flow.

- [ ] **Step 8: Verify shell behavior and build safety**

Run:

```powershell
npm run test -- tests/navigation/navigation.test.ts tests/layout/mobile-bottom-dock.test.tsx tests/layout/app-shell.test.tsx
npm run typecheck
npm run build
```

Expected: all tests PASS, typecheck exits with code 0, and Next.js build completes with every existing route.

- [ ] **Step 9: Commit the responsive shell**

```powershell
git add components/layout/mobile-bottom-dock.tsx components/layout/sidebar.tsx components/layout/app-shell.tsx tests/layout/mobile-bottom-dock.test.tsx tests/layout/app-shell.test.tsx
git commit -m "feat: add mobile-first application shell"
```

---

### Task 5: Lock Landing Information Architecture and Public Navigation

**Files:**
- Modify: `frontend/components/landing/landing-content.ts`
- Modify: `frontend/components/landing/landing-header.tsx`
- Create: `frontend/tests/landing/landing-content.test.ts`
- Create: `frontend/tests/landing/landing-header.test.tsx`

**Interfaces:**
- Consumes: shared Button, approved typography, existing `/login` and `/signup` routes.
- Produces: typed `navigationItems`, `trustItems`, `featureItems`, `processSteps`, `faqItems`, and accessible `LandingHeader`.

- [ ] **Step 1: Write content and encoding tests**

Create `frontend/tests/landing/landing-content.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { faqItems, featureItems, navigationItems, processSteps } from "@/components/landing/landing-content";

describe("landing content", () => {
  it("uses the approved four section anchors", () => {
    expect(navigationItems.map((item) => item.href)).toEqual([
      "#features", "#product", "#how-it-works", "#faq",
    ]);
  });

  it("contains readable Turkish and no mojibake markers", () => {
    const serialized = JSON.stringify({ faqItems, featureItems, navigationItems, processSteps });
    expect(serialized).toContain("Özellikler");
    expect(serialized).not.toMatch(/Ã|Ä|Å/);
  });
});
```

- [ ] **Step 2: Write the responsive header test**

Create `frontend/tests/landing/landing-header.test.tsx`:

```tsx
it("opens mobile navigation and keeps signup as the primary conversion", async () => {
  const user = userEvent.setup();
  render(<LandingHeader />);
  await user.click(screen.getByRole("button", { name: "Menüyü aç" }));
  expect(screen.getByRole("navigation", { name: "Mobil navigasyon" })).toBeVisible();
  expect(screen.getAllByRole("link", { name: "Ücretsiz başlayın" })[0]).toHaveAttribute("href", "/signup");
  expect(screen.getAllByRole("link", { name: "Giriş yap" })[0]).toHaveAttribute("href", "/login");
});
```

- [ ] **Step 3: Run the tests and confirm copy/CTA failures**

Run:

```powershell
npm run test -- tests/landing/landing-content.test.ts tests/landing/landing-header.test.tsx
```

Expected: FAIL because existing source contains corrupted Turkish strings and uses `Demo talep et` instead of the approved direct signup language.

- [ ] **Step 4: Implement corrected content and header**

Rewrite `landing-content.ts` as UTF-8, keep the four anchors, and use concrete healthcare scheduling copy. Keep six benefits, three real onboarding steps, and four FAQs. Do not introduce unsupported security or performance claims.

Update Header to:

- display MediPlan branding;
- keep desktop anchor navigation;
- provide an accessible mobile menu with `aria-expanded` and `aria-controls`;
- link `Giriş yap` to `/login`;
- label the primary `/signup` action `Ücretsiz başlayın`;
- close the mobile menu after selecting an anchor.

- [ ] **Step 5: Verify public navigation**

Run:

```powershell
npm run test -- tests/landing/landing-content.test.ts tests/landing/landing-header.test.tsx
npm run typecheck
```

Expected: all tests PASS and typecheck exits with code 0.

- [ ] **Step 6: Commit landing content and navigation**

```powershell
git add components/landing/landing-content.ts components/landing/landing-header.tsx tests/landing/landing-content.test.ts tests/landing/landing-header.test.tsx
git commit -m "feat: renew landing navigation and content"
```

---

### Task 6: Build the Clinical Hero and Mobile Schedule Preview

**Files:**
- Modify: `frontend/components/landing/landing-hero.tsx`
- Create: `frontend/components/landing/clinical-schedule-preview.tsx`
- Create: `frontend/tests/landing/landing-hero.test.tsx`

**Interfaces:**
- Consumes: Button, Badge, StatusBadge, approved tokens, and `/signup`.
- Produces: `ClinicalSchedulePreview()` and `LandingHero()` with one H1 and direct signup CTA.

- [ ] **Step 1: Write the failing hero test**

Create `frontend/tests/landing/landing-hero.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { LandingHero } from "@/components/landing/landing-hero";

describe("LandingHero", () => {
  it("presents one product promise and sends the primary action to signup", () => {
    render(<LandingHero />);
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    expect(screen.getByRole("link", { name: /Ücretsiz başlayın/ })).toHaveAttribute("href", "/signup");
    expect(screen.getByLabelText("MediPlan mobil vardiya önizlemesi")).toBeVisible();
  });
});
```

- [ ] **Step 2: Run the test and confirm the expected failure**

Run:

```powershell
npm run test -- tests/landing/landing-hero.test.tsx
```

Expected: FAIL because the current hero uses the old CTA and carousel instead of the clinical mobile preview.

- [ ] **Step 3: Implement the product-native schedule preview**

Create a semantic, non-interactive `ClinicalSchedulePreview` with:

- `aria-label="MediPlan mobil vardiya önizlemesi"`;
- a seven-day strip with the selected day identified in text;
- three chronological agenda entries using `time` elements;
- textual duty type and location;
- StatusBadge labels so color is never the only status cue;
- one restrained clinical timeline line.

Do not call APIs or persist data. This preview is static landing-page proof.

- [ ] **Step 4: Rebuild the hero around the approved visual thesis**

Use a light Ice Canvas base with a disciplined Clinical Blue focal field rather than the previous purple gradient. Use one H1 focused on schedule clarity for healthcare teams, one supporting paragraph, primary `Ücretsiz başlayın` link to `/signup`, and secondary `Ürünü inceleyin` anchor to `#product`. Place the mobile schedule preview prominently so the hero demonstrates the product instead of relying on generic metrics.

Use Framer Motion only for a single orchestrated preview reveal, disable it through `useReducedMotion`, and avoid autoplay carousels.

- [ ] **Step 5: Verify hero semantics and types**

Run:

```powershell
npm run test -- tests/landing/landing-hero.test.tsx
npm run typecheck
```

Expected: hero test PASS and typecheck exits with code 0.

- [ ] **Step 6: Commit the hero**

```powershell
git add components/landing/landing-hero.tsx components/landing/clinical-schedule-preview.tsx tests/landing/landing-hero.test.tsx
git commit -m "feat: create clinical landing hero"
```

---

### Task 7: Renew Supporting Landing Sections and Final Signup Path

**Files:**
- Modify: `frontend/components/landing/features-section.tsx`
- Modify: `frontend/components/landing/product-showcase.tsx`
- Modify: `frontend/components/landing/how-faq-sections.tsx`
- Modify: `frontend/components/landing/landing-footer.tsx`
- Modify: `frontend/components/landing/section-heading.tsx`
- Modify: `frontend/app/landing/page.tsx`
- Modify: `frontend/app/page.tsx`
- Create: `frontend/tests/landing/landing-page.test.tsx`

**Interfaces:**
- Consumes: corrected landing content, shared UI primitives, Clinical Blue tokens, existing public routes.
- Produces: semantic page sections with IDs `features`, `product`, `how-it-works`, `faq`, plus multiple consistently labeled `/signup` conversion points.

- [ ] **Step 1: Write the failing landing-page composition test**

Create `frontend/tests/landing/landing-page.test.tsx`:

```tsx
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import LandingPage from "@/app/landing/page";

describe("LandingPage", () => {
  it("uses one main landmark and preserves the approved section order", () => {
    const { container } = render(<LandingPage />);
    expect(screen.getAllByRole("main")).toHaveLength(1);
    const ids = [...container.querySelectorAll("main section[id]")].map((section) => section.id);
    expect(ids).toEqual(["features", "product", "how-it-works", "faq"]);
  });

  it("routes every primary conversion to signup", () => {
    render(<LandingPage />);
    const signupLinks = screen.getAllByRole("link", { name: /Ücretsiz başlayın/ });
    expect(signupLinks.length).toBeGreaterThanOrEqual(2);
    signupLinks.forEach((link) => expect(link).toHaveAttribute("href", "/signup"));
  });
});
```

- [ ] **Step 2: Run the test and confirm the expected section/CTA failure**

Run:

```powershell
npm run test -- tests/landing/landing-page.test.tsx
```

Expected: FAIL because old CTA labels and section composition do not satisfy the new contract.

- [ ] **Step 3: Renew feature, product, process, FAQ, and footer sections**

- Use quiet white/Ice Canvas surfaces and Mist Border separators.
- Keep section numbers only for the real three-step onboarding sequence.
- Use product-specific copy about schedules, availability, requests, and team communication.
- Replace hardcoded legacy blue/purple values with semantic tokens.
- Use responsive one-column layouts on phones and deliberate grids only when space permits.
- Keep accordion keyboard and screen-reader behavior through the existing shadcn primitive.
- Change final CTA and footer signup copy to `Ücretsiz başlayın`; both route to `/signup`.
- Keep `/login` and in-page anchors unchanged.

- [ ] **Step 4: Compose the final page and preserve the root route**

In `app/landing/page.tsx`, retain the skip link, one `main#main-content`, and the approved section order. Keep `app/page.tsx` as a direct re-export of `./landing/page` so `/` and `/landing` remain equivalent public views.

- [ ] **Step 5: Verify the complete landing surface**

Run:

```powershell
npm run test -- tests/landing
npm run typecheck
npm run build
```

Expected: all landing tests PASS, typecheck exits with code 0, and both `/` and `/landing` build successfully.

- [ ] **Step 6: Commit supporting sections**

```powershell
git add components/landing/features-section.tsx components/landing/product-showcase.tsx components/landing/how-faq-sections.tsx components/landing/landing-footer.tsx components/landing/section-heading.tsx app/landing/page.tsx app/page.tsx tests/landing/landing-page.test.tsx
git commit -m "feat: complete clinical landing experience"
```

---

### Task 8: Run Cross-Route, Responsive, and Accessibility Verification

**Files:**
- Modify only files implicated by a reproducible verification failure from Tasks 1-7.
- Create: `frontend/docs/frontend-foundation-verification.md`

**Interfaces:**
- Consumes: all outputs from Tasks 1-7.
- Produces: a recorded verification matrix and a buildable first frontend-renewal increment.

- [ ] **Step 1: Run the complete automated suite**

Run:

```powershell
npm run test
npm run typecheck
npm run build
```

Expected: all tests PASS, typecheck exits with code 0, and the production build completes without route errors.

- [ ] **Step 2: Start the production-equivalent local app**

Run:

```powershell
npm run dev -- -H 0.0.0.0 -p 3000
```

Expected: Next.js reports ready and `http://localhost:3000/` responds successfully.

- [ ] **Step 3: Verify the public landing routes at four viewports**

Inspect `/` and `/landing` at 360×800, 430×932, 768×1024, and 1440×900. Record PASS/FAIL for:

- no horizontal overflow;
- skip link visibility on keyboard focus;
- readable hero and product preview;
- mobile menu keyboard operation;
- all primary CTAs route to `/signup`;
- anchors land below the sticky header;
- reduced-motion mode removes the hero reveal;
- Turkish text displays without mojibake.

- [ ] **Step 4: Verify authenticated-shell preservation**

With existing staff and manager accounts, inspect `/dashboard`, `/calendar`, `/shift-market`, `/dashboard/chat`, `/staff`, and `/analytics` at 390×844 and 1440×900. Record PASS/FAIL for:

- staff restrictions remain unchanged;
- managers see manager routes;
- Bottom Dock does not obscure content;
- Menu contains secondary permitted routes;
- desktop sidebar appears at `md` and Bottom Dock is absent;
- notification and logout behavior still complete;
- direct URL navigation retains existing redirects.

- [ ] **Step 5: Fix only reproducible failures and rerun the narrowest check**

For each failure, record the route, viewport, reproduction steps, expected result, and actual result before editing. Add or update a regression test, verify it fails, implement the smallest fix, then rerun that test plus `npm run typecheck`. Do not refactor unrelated feature pages in this task. After all recorded regressions pass, stage only files inside `app`, `components`, `lib`, and `tests` in the isolated implementation worktree and commit them:

```powershell
git add -- app components lib tests
git commit -m "fix: resolve frontend verification regressions"
```

If verification requires no code changes, skip this commit.

- [ ] **Step 6: Write the verification record**

Create `frontend/docs/frontend-foundation-verification.md` with the exact command results, viewport matrix, route matrix, fixed regressions, and any explicitly deferred observations. The document must contain no unresolved failure for this increment.

- [ ] **Step 7: Run final verification**

Run:

```powershell
npm run test
npm run typecheck
npm run build
```

Expected: all commands exit with code 0.

- [ ] **Step 8: Commit the verified increment**

```powershell
git add docs/frontend-foundation-verification.md
git commit -m "test: verify frontend foundation and landing"
```

---

## Follow-Up Plans

After this plan is complete and reviewed, create separate implementation plans in this order:

1. Authentication page renewal (`/login`, `/signup`)
2. Dashboard and mobile calendar renewal (`/dashboard`, `/calendar`)
3. Staff, shifts, assignments, and auto-scheduling renewal
4. Requests, approvals, and shift-market renewal
5. Chat and communication renewal
6. Analytics, department control, archive, and settings renewal

Each follow-up plan must preserve the shared interfaces established here and add primitives only when a real screen requirement justifies them.
