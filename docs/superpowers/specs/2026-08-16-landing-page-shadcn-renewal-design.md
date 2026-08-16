# Landing Page Shadcn Renewal Design

## Goal

Renew only the public landing page with a modern, restrained, institutional visual language while preserving MediPlan's blue-indigo brand palette and existing product content. Establish a reusable shadcn/ui foundation that later page renewals can extend.

## Scope

- Configure semantic CSS variables and Tailwind tokens compatible with shadcn/ui.
- Standardize the landing page on reusable Button, Card, Badge, Input, Accordion, and Separator primitives.
- Split the current monolithic landing page into focused section components and a separate content module.
- Preserve useful product previews, the hero carousel, and purposeful micro-interactions.
- Correct broken Turkish characters in landing content.
- Point every primary "Demo Talep Et" action to `/signup` for now.
- Improve responsive behavior, keyboard focus, contrast, semantic heading order, and reduced-motion support.

## Out of Scope

- Backend or API changes.
- A working demo/contact request form.
- Visual changes to authenticated application pages.
- Dark mode and a complete application-wide component catalog.
- Changes to signup behavior.

## Information Architecture

The renewed page is composed in this order:

1. Sticky navigation with product anchors and primary signup CTA.
2. Hero with a concise value proposition, signup CTA, feature anchor, and product preview carousel.
3. Trust/value strip communicating security, cloud access, support, and fair scheduling.
4. Product benefits presented as scannable feature cards.
5. Product proof sections for scheduling, communication, and operational analytics.
6. A simplified three-step "Nasıl Çalışır?" explanation.
7. Frequently asked questions in an accessible accordion.
8. Conversion-focused final CTA linking to signup.
9. Simplified footer without a non-functional email form.

## Component Architecture

`app/landing/page.tsx` becomes a thin composition layer. Landing content lives in a typed content module. Each major page section is an independent component under `components/landing`, with clear props and no knowledge of unrelated sections.

The shared `components/ui` layer owns visual primitives and variants. Landing sections use semantic tokens and shared primitives instead of duplicating raw buttons, cards, badges, inputs, separators, and disclosures.

## Visual Direction

- Preserve the current blue-indigo identity while reducing decorative gradients and oversized shadows.
- Use calm off-white page surfaces, crisp white cards, restrained borders, and a consistent radius scale.
- Strengthen typography and whitespace so the value proposition and primary action are immediately clear.
- Keep product screenshots and interactive previews as evidence of the product rather than decoration.
- Limit motion to short feedback and meaningful content transitions. The page remains understandable without hover or animation.

## Interaction and States

- Primary CTA: "Demo Talep Et" links to `/signup`.
- Secondary CTA: scrolls to product capabilities.
- Navigation anchors use native links and preserve keyboard behavior.
- Mobile navigation exposes the same destinations through an accessible disclosure.
- FAQ uses keyboard-operable accordion primitives.
- Interactive elements receive visible focus states and sufficient target sizes.
- Motion respects `prefers-reduced-motion`.

Because this iteration does not submit data, it has no remote loading, success, or error states. Links remain functional without JavaScript where practical.

## Validation

- Run frontend TypeScript/build verification.
- Run lint when supported by the installed Next.js configuration.
- Inspect desktop and mobile renderings for hierarchy, overflow, navigation, CTA visibility, and product-preview readability.
- Check keyboard focus, semantic headings, contrast, and reduced-motion behavior.
- Confirm that all primary CTAs resolve to `/signup` and section anchors resolve correctly.

## Success Criteria

- The landing page looks visibly more modern, simple, and institutional without losing the brand identity.
- The primary journey clearly leads visitors toward requesting a demo through `/signup`.
- The page no longer depends on one monolithic component for its structure.
- Landing UI styles originate from reusable shadcn-compatible primitives and semantic design tokens.
- No authenticated page, API contract, or backend behavior changes.
