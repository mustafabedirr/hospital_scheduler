# MediPlan Landing Clinical Product Renewal Design

**Date:** 2026-08-22  
**Status:** Approved  
**Scope:** `/` and `/landing` public landing surface only

## Objective

Renew the MediPlan landing page into one coherent, professional visual language using project-owned shadcn/ui primitives and shadcnblocks-inspired composition patterns. Preserve the current blue/indigo palette, public routes, authentication behavior, and backend contracts while allowing landing content, hierarchy, components, and motion to change.

## Visual Direction

The approved direction is **Clinical Product**: a calm healthcare-operations surface with strong product proof, restrained depth, and a clear signup path. It avoids generic corporate symmetry and decorative SaaS spectacle.

- Headings use Manrope at 700–800 weight.
- Body, navigation, and controls use Inter at 400–600 weight.
- Operational time and numeric data use JetBrains Mono sparingly.
- Existing semantic blue/indigo CSS variables remain the source of truth.
- White and pale-blue surfaces use controlled borders and a small elevation scale.
- The signature element is a functional duty timeline inside the hero product preview.

## Page Structure

1. Sticky header with section navigation, login, and primary signup action.
2. Split hero with one product promise and a code-built schedule preview.
3. Trust strip using product capabilities rather than unsupported claims.
4. Priority-weighted feature bento.
5. Large product showcase connecting capacity, requests, and schedule state.
6. Real three-step workflow: collect requests, build the schedule, share with the team.
7. Accessible shadcn Accordion FAQ.
8. Focused signup CTA and reduced footer.

The current autoplay carousel is removed. `/` continues to re-export `/landing`, `/login` remains the secondary account action, and all primary conversion actions point to `/signup` using the label “Ücretsiz başlayın”.

## Component Contract

- Use the existing shadcn `Button`, `Badge`, `Card`, `Accordion`, and `Separator` primitives.
- Keep landing sections in focused files and content in `landing-content.ts`.
- Add a static, semantic `ClinicalSchedulePreview` with a seven-day strip, textual status labels, time elements, and a restrained timeline.
- Treat shadcnblocks as composition reference material only; do not add another UI framework.
- Express recurring radius, border, shadow, and motion choices through semantic CSS utilities or shared variants rather than page-local hex values.

## Motion and Accessibility

- Use one orchestrated hero entrance and short hover/state transitions.
- Do not use autoplay, infinite decorative motion, or scattered scroll effects.
- Respect `prefers-reduced-motion` for all landing animation.
- Preserve a visible skip link, one `main` landmark, logical headings, keyboard focus, descriptive image labels, and color-independent status meaning.

## Responsive Behavior

The page is fluid across device-sized screens without a separate mobile interaction redesign. At narrow widths, columns stack, navigation becomes a menu, type scales down, controls remain reachable, and no section creates horizontal overflow. Primary verification widths are 360, 768, and 1440 pixels.

## Technical Boundaries

- Frontend landing surface only.
- No backend, API, authorization, authenticated-shell, or business-rule changes.
- Use `next/font` for Manrope, Inter, and JetBrains Mono.
- Do not introduce a new general-purpose UI dependency.
- Preserve the established theme and color palette.

## Verification

- Production build and TypeScript validation complete successfully.
- `/` and `/landing` render equivalent content.
- All primary CTAs resolve to `/signup`; login resolves to `/login`.
- Browser console has no landing-originated errors.
- No horizontal overflow at 360, 768, or 1440 pixels.
- Reduced-motion behavior, keyboard navigation, visible focus, and Turkish copy are verified.

