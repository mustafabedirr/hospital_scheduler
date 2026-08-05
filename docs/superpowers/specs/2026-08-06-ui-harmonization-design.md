# UI Harmonization Pipeline Design

## 1. Purpose

This project will undergo a controlled UI harmonization, not a rebrand or an information architecture redesign. The existing color palette, page content, content order, and fundamental layout will remain intact. The work will establish one consistent visual and interaction language across the application by standardizing components, spacing, typography, surfaces, states, icons, effects, animation, responsive behavior, and accessibility.

The system will be derived from the strongest patterns already present in the application. No existing page is assumed to be the sole reference. The project will be reviewed as a whole, and its best patterns will be consolidated into a shared system.

## 2. Fixed Decisions

- Tailwind CSS remains the styling and layout foundation.
- The shadcn/ui approach remains the basis for accessible, project-owned components.
- The existing color palette is preserved.
- Existing content placement and information architecture are preserved.
- Motion will be controlled and functional rather than decorative.
- Work proceeds in page groups, with user approval after every group.
- The current working version remains recoverable at all times.
- The implementation uses a dedicated worktree and `codex/ui-harmonization` branch.
- The project follows a hybrid system-plus-pilot strategy.
- No new UI dependency is added without a demonstrated need and explicit review.

## 3. Safety and Isolation

Before implementation begins:

1. Record the starting commit and create a named checkpoint.
2. Create a dedicated Git worktree on `codex/ui-harmonization`.
3. Leave the existing workspace and branch unchanged as the working reference.
4. Record a baseline build result and baseline screenshots for representative routes.
5. Preserve all unrelated tracked and untracked user files.

Each approved page group will have its own small, coherent commit series. A rejected group can be reverted without affecting previously approved groups. The redesign branch will not be integrated into the main development line without explicit user approval. The separate worktree will remain available until final integration is approved.

Feature flags will not be used to keep two complete visual systems alive in the same application because that would increase complexity and maintenance cost.

## 4. Delivery Pipeline

### Phase 0: Establish the baseline

- Record the starting revision and working-tree state.
- Create the isolated worktree and redesign branch.
- Run the existing build and relevant checks.
- Capture representative desktop and mobile screenshots.
- Record existing failures separately so they are not attributed to redesign work.

### Phase 1: Audit the current UI

Inspect every application route on desktop and mobile. Inventory:

- colors and semantic color usage;
- typography and content hierarchy;
- spacing, radius, borders, shadows, and elevation;
- buttons, inputs, cards, dialogs, tables, badges, menus, and overlays;
- icon families, sizes, stroke weights, and alignment;
- loading, empty, error, disabled, and success states;
- hover, transition, effect, and animation patterns;
- responsive behavior, clipping, overflow, and density;
- page-specific CSS and duplicated component patterns.

Classify every material pattern as **keep**, **consolidate**, **replace**, or **remove**. The audit must distinguish genuine domain-specific variation from accidental inconsistency.

### Phase 2: Define the shared UI contract

Derive a documented system from the strongest existing patterns:

- semantic color tokens mapped to the current palette;
- typography roles and scale;
- spacing and sizing scale;
- radius, border, surface, elevation, and focus rules;
- motion durations, easing, and reduced-motion behavior;
- component anatomy, sizes, variants, and states;
- responsive container and breakpoint behavior;
- keyboard, focus, contrast, and accessibility requirements.

This phase must not change content order, page responsibilities, or backend behavior.

### Phase 3: Implement the foundation

- Align global CSS and Tailwind theme configuration with the shared contract.
- Normalize shadcn-style primitives.
- Standardize the application shell, sidebar, top bar, and page containers.
- Consolidate repeated helpers and component variants.
- Keep page-specific exceptions explicit and minimal.

No second general-purpose UI framework will be introduced alongside shadcn/ui.

### Phase 4: Validate a pilot page

After the audit, select the route containing the broadest useful combination of shared patterns, such as navigation, forms, status indicators, data display, overlays, and responsive behavior.

Apply the system end-to-end on that page and verify:

- desktop, tablet, and mobile layouts;
- keyboard navigation and visible focus;
- loading, empty, error, disabled, and success states;
- reduced-motion behavior;
- preservation of content and function;
- consistency with the shared UI contract.

No rollout to other page groups begins until the user approves the pilot.

### Phase 5: Roll out in controlled groups

The default rollout order is:

1. Shared shell and foundational components
2. Dashboard and staff management
3. Shifts, assignments, and department management
4. Calendar, availability, and automatic scheduling
5. Analytics, approvals, and archive
6. Chat and supporting workflows
7. Login, signup, and landing

The audit may adjust route membership inside a group, but changing the order or scope requires a recorded reason. Every group uses the review cycle in Section 5 and requires user approval before the next group starts.

### Phase 6: Consolidate and verify

- Remove superseded styles and components only after all consumers have migrated.
- Repeat the cross-application inconsistency audit.
- Run build, type, lint, accessibility, responsive, and critical-flow checks that are available in the repository.
- Prepare before-and-after screenshots and a concise change summary.
- Request explicit approval before integration into the main development line.

## 5. Per-Group Review Cycle

Every page group follows the same cycle.

### 5.1 Pre-review

- Capture current screenshots.
- Identify component and custom-CSS dependencies.
- List behavior and content placement that must be preserved.
- Record relevant existing defects separately.

### 5.2 Change proposal

- State which inconsistencies will be consolidated.
- Identify shared primitives or variants that will change.
- Provide a small visual comparison when the decision is materially visual.
- Propose any new dependency before installing it.

### 5.3 Implementation

- Update shared primitives or variants first.
- Apply them to the selected page group.
- Avoid one-off visual values in page files where a semantic token or variant applies.
- Preserve API contracts, data models, business rules, and user-facing content placement.

### 5.4 Technical verification

- TypeScript and production build
- Relevant automated tests
- Browser console and hydration errors
- Desktop, tablet, and mobile overflow
- Keyboard navigation and visible focus
- Reduced-motion behavior
- Loading, empty, error, disabled, and success states

If a check is unavailable or already failing at baseline, record that fact rather than silently skipping it.

### 5.5 Visual verification

- Present before-and-after screenshots.
- Check consistency with shared components and tokens.
- Confirm preservation of the palette and content placement.
- Review effects and animations for unnecessary decoration.
- Check every theme the application officially supports.

### 5.6 Approval checkpoint

- Present a concise change and verification summary.
- Incorporate requested revisions within the current group.
- Commit the group as an independent checkpoint after approval.
- Do not proceed to the next group without approval.

A group is complete only when it preserves behavior, follows the shared UI contract, works at the agreed viewport classes, passes all applicable checks, and receives visual approval from the user.

## 6. Component Architecture

Components are organized into four levels:

1. **Primitives:** button, input, select, checkbox, dialog, popover, tooltip, and similar accessible building blocks.
2. **Composites:** search field, filter bar, form row, statistic card, data-table toolbar, and other reusable combinations.
3. **Domain components:** shift card, staff status, approval row, schedule cell, and components representing hospital workforce concepts.
4. **Page sections:** route-specific composition and content arrangement.

Page files should compose these layers rather than introduce isolated radius, shadow, color, or motion systems. A new visual need should first be evaluated as a variant of an existing component. Domain-specific differences remain permitted when they communicate real information.

## 7. Motion Standard

Motion communicates hierarchy, state changes, and feedback. It is not a decoration layer.

- Use a small central set of duration and easing tokens.
- Prefer short transitions for hover, disclosure, selection, feedback, and overlay state.
- Avoid conspicuous page transitions and scattered ambient effects.
- Retain a decorative effect only when it provides clear product value.
- Respect `prefers-reduced-motion` throughout the application.
- Keep motion tokens central so the intensity can be adjusted later without rewriting components.

## 8. Dependency Policy

The default toolset remains Tailwind CSS, shadcn-style components, Radix primitives where needed, Lucide icons, and limited Framer Motion usage.

A new dependency may be proposed only when:

- the need is expensive or unreliable to meet with the existing stack;
- it will serve multiple routes or a genuinely complex interaction;
- React 19 compatibility and accessibility are acceptable;
- bundle size and maintenance cost are proportionate;
- it can adopt the existing visual language;
- its license is compatible with the project.

Potential specialist dependencies may include TanStack Table for complex tables, date-fns for date operations, cmdk for an accessible command palette, React Hook Form with Zod for form standardization, Storybook for isolated component review, axe for accessibility checks, and Playwright for visual regression. These are candidates, not pre-approved installations.

General-purpose frameworks such as MUI, Mantine, Ant Design, or Chakra UI will not be run in parallel with shadcn/ui unless the project direction is explicitly reconsidered.

## 9. Persistent Deliverables

The work will leave behind:

- a current-state UI audit and inconsistency report;
- a semantic token reference;
- component anatomy, variant, and usage guidance;
- a motion and effects standard;
- a page-group progress matrix;
- before-and-after screenshots;
- verification and approval records;
- a safe-removal list for superseded components and styles.

## 10. Out of Scope

- Changing the established color palette
- Reordering content or redesigning the information architecture
- Changing API contracts, backend behavior, data models, or business rules
- Adding a UI kit solely because it is popular or visually fashionable
- Keeping duplicate old and new component systems indefinitely
- Unrelated refactoring performed under the redesign scope
- Merging the redesign into the main development line without explicit approval

## 11. Success Criteria

The harmonization is successful when:

- equivalent controls look and behave consistently across routes;
- the existing palette and content placement remain recognizable and intact;
- effects and animations follow one controlled language;
- desktop and mobile behavior is predictable and free of avoidable overflow;
- keyboard access and focus behavior are consistent;
- loading, empty, error, disabled, and success states use shared patterns;
- developers can identify the correct component and variant for new work;
- each page group can be reverted independently;
- no unapproved behavior, API, or information-architecture change is introduced.

