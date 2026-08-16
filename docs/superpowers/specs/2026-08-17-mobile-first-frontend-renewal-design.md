# MediPlan Mobile-First Frontend Renewal Design

**Date:** 2026-08-17  
**Status:** Approved  
**Scope:** Complete frontend presentation and architecture renewal, delivered incrementally page by page

## 1. Objective

Rebuild the MediPlan frontend with a distinctive, modern, professional healthcare-oriented interface while preserving the existing backend APIs, URL routes, authorization rules, and user-visible functions.

The primary usage context is mobile. Healthcare workers may need to inspect schedules, tables, requests, and messages without reliable access to a computer. Phone layouts therefore define the source interaction model. Tablet and desktop layouts extend that model instead of shrinking a desktop interface.

The immediate product objective remains directing public landing-page visitors to `/signup`. Demo and contact-request collection are outside this iteration.

## 2. Approved Design Decisions

- Brand name: **MediPlan**
- Visual direction: **Clinical Blue**, airy, clinical, restrained, and professional
- Desktop navigation: **Ice Blue Glass** sidebar
- Mobile navigation: **Bottom Dock**
- Calendar model: **Day strip + agenda**
- Dense data model: **Compact worklist + detail sheet**
- Typography: **Manrope + Inter + JetBrains Mono**
- Component foundation: **shadcn/ui**, CSS variables, semantic tokens, and shared variants
- Delivery model: page-by-page frontend replacement with no backend contract changes

## 3. Scope and Non-Goals

### In scope

- A new reusable design system and responsive application shell
- A mobile-first redesign of all existing frontend routes
- Preservation of existing API calls, roles, permissions, URL contracts, and workflows
- Accessible loading, empty, error, offline, and permission states
- Consistent navigation and interaction patterns across staff and manager roles
- Responsive transformations for calendars, tables, forms, dashboards, and detail views

### Out of scope

- Backend endpoint, schema, authentication, or authorization changes
- URL renaming or route removal
- Demo/contact lead collection
- New scheduling business rules
- Persistent offline storage of sensitive personnel or healthcare data
- Native mobile applications

## 4. Existing Routes to Preserve

The following route paths remain stable:

- Public and authentication: `/`, `/landing`, `/login`, `/signup`
- Shared application: `/dashboard`, `/calendar`, `/shift-market`
- Communication: `/dashboard/chat`
- Scheduling and staffing: `/staff`, `/staff/[id]`, `/shifts`, `/shift-types`, `/assignments`, `/auto-schedule`
- Management and oversight: `/approvals`, `/analytics`, `/department-control`, `/archive`, `/settings`

Role checks and permitted route prefixes remain governed by the existing authorization behavior. The new navigation only reflects those permissions; it does not redefine them.

## 5. Frontend Architecture

The frontend is divided into three layers with explicit responsibilities.

### 5.1 Application shell

The shell owns navigation, responsive layout, role-aware route visibility, page framing, and global feedback surfaces.

- Mobile uses a five-destination Bottom Dock: Home, Calendar, Requests, Messages, and Menu.
- Role-specific or less frequent destinations live under Menu.
- Desktop expands the same information architecture into the Ice Blue Glass sidebar.
- Mobile and desktop variants render the same routes and actions; they do not create device-specific URLs.
- The shell reserves safe-area space for mobile browser and device insets.

### 5.2 Design system

The design system owns tokens, typography, component variants, interaction states, focus behavior, motion constraints, and responsive primitives.

Initial shadcn/ui coverage includes:

- Button, Card, Badge, Input, Select, Separator
- Sheet and Drawer
- Dialog and AlertDialog
- Tabs, Accordion, DropdownMenu
- Skeleton, Alert, Toast, and empty-state primitives
- Shared form field, label, help, validation, and required-state patterns

Page code must use semantic variants instead of page-local color values. Components expose stable interfaces so their internals can evolve without changing consuming pages.

### 5.3 Feature views

Each feature is split into focused page, data, and presentation units.

- Route pages coordinate access and top-level state.
- Feature data modules call the existing API clients and map backend responses into view models.
- Presentational components receive view models and callbacks instead of calling APIs directly.
- Mutations refresh only affected views and shared counters.

Conceptual flow:

```text
Existing URL route
    -> route/page coordinator
    -> feature data adapter
    -> existing API client
    -> view model
    -> shadcn-based presentation components
```

This boundary protects the UI from future backend refactoring and prevents API response shapes from leaking throughout the component tree.

## 6. Visual System

### 6.1 Core palette

| Token | Value | Purpose |
| --- | --- | --- |
| Clinical Blue | `#2879D8` | Primary actions, active navigation, selected dates |
| Deep Clinical | `#153B58` | High-contrast headings and structural anchors |
| Ice Canvas | `#F4FBFF` | Main application background |
| Mist Border | `#CFE4F2` | Dividers, input borders, quiet structure |
| Recovery Green | `#48AF9C` | Available, approved, and positive states |
| Duty Amber | `#EF9B63` | On-duty, waiting, and attention states |

Dark text, muted text, destructive states, surfaces, overlays, and focus rings are derived as semantic CSS variables with WCAG AA contrast targets.

### 6.2 Typography

- **Manrope:** page titles, section headings, and strong hierarchy
- **Inter:** body copy, labels, navigation, forms, and controls
- **JetBrains Mono:** time, date, duration, counts, and operational numeric data

Type roles remain consistent across breakpoints. Mobile reduces size and spacing without changing semantic hierarchy.

### 6.3 Signature element

The clinical timeline is the system's single signature device. A narrow semantic line connects time, status, and duty across schedule, request, and activity views. It is functional rather than decorative and remains visually quiet outside time-based content.

### 6.4 Motion

Motion is limited to navigation transitions, detail-sheet movement, state changes, and focused feedback. Transitions are short, do not block interaction, and respect `prefers-reduced-motion`.

## 7. Responsive Interaction Patterns

### 7.1 Navigation

- Phone: Bottom Dock keeps primary destinations within thumb reach.
- Tablet: Bottom Dock may remain when space or usage posture favors touch.
- Desktop: the same destinations expand into the Ice Blue Glass sidebar.
- Active state, label vocabulary, route, and permission logic stay identical across devices.

### 7.2 Calendar

The default phone calendar uses a seven-day horizontal strip and an agenda for the selected day.

- The selected date exposes chronological duty cards.
- Each card shows time, unit, duty type, and location when available.
- Month view opens as a secondary overview rather than replacing the default daily workflow.
- Desktop can expose a wider week or month grid while preserving the same event data and action names.
- Color never serves as the only indicator of duty type or status.

### 7.3 Dense lists and tables

Phone layouts transform dense tables into compact worklists.

- Each row shows the three pieces of information needed to identify and triage the record.
- Selecting a row opens a bottom detail sheet containing secondary fields and available actions.
- Search, filters, sorting, result count, and status remain visible and reachable.
- Desktop may render a true table when column comparison materially improves the task.
- Mobile does not default to horizontally compressed desktop tables.

### 7.4 Forms

- Mobile forms use a single-column reading and input order.
- Desktop places fields side by side only when they are meaningfully related.
- The primary action remains visible without obscuring content or conflicting with the Bottom Dock.
- Labels, errors, help text, and required states use shared form primitives.

## 8. Page Composition

Application pages follow a consistent composition:

1. Page title and one contextual primary action
2. Search, filter, date, or view controls when needed
3. Main content
4. Loading, empty, error, or permission state
5. Bottom Dock on mobile or sidebar on desktop

Feature-specific defaults:

- **Dashboard:** prioritizes today's duties, pending decisions, and actionable messages over decorative metrics.
- **Calendar:** day strip + agenda on mobile; expanded time view when screen space supports it.
- **Staff and assignments:** compact worklist + detail sheet on mobile; comparative table on desktop where useful.
- **Approvals and requests:** status-grouped worklist, detail review, then explicit approve or reject action.
- **Analytics:** summary first, with charts and detailed tabular data progressively disclosed on mobile.
- **Landing:** modern Clinical Blue public presentation with a single primary conversion path to `/signup`.

## 9. State and Data Behavior

- Existing API clients and response contracts remain authoritative.
- Feature adapters normalize API responses into stable view models.
- Loading states use layout-preserving skeletons.
- Empty states explain why no data appears and expose a relevant next action when one exists.
- Mutations disable duplicate submission and show pending, success, or failure feedback.
- Critical mutations such as approval, rejection, and schedule change are not reported as successful until confirmed by the backend.
- Successful mutations refresh affected lists, badges, and dashboard counts without reloading unrelated content.

## 10. Connectivity and Error Handling

Mobile connectivity may be intermittent.

- When a request fails, already visible in-memory data remains on screen and is marked as potentially stale.
- A connection banner distinguishes connectivity problems from validation, permission, and server failures.
- Error messages state what failed and provide a specific retry or corrective action.
- Critical write actions remain pending or fail explicitly; they never silently succeed.
- Sensitive healthcare and personnel data is not added to persistent offline browser storage.
- Authentication expiry routes through the existing authentication behavior and preserves the intended destination when supported by the current flow.

## 11. Accessibility Requirements

- Interactive touch targets are at least 44 by 44 CSS pixels.
- Text and meaningful UI states meet WCAG AA contrast targets.
- Every workflow supports keyboard operation and visible focus.
- Semantic headings, landmarks, labels, and live feedback support screen readers.
- Status never relies on color alone.
- Form errors are programmatically associated with their fields.
- Sheets and dialogs manage focus, escape behavior, and background interaction correctly.
- Bottom Dock and sticky actions account for safe-area insets.
- Reduced-motion preferences are respected.

## 12. Testing Strategy

### Component coverage

- Shared variants, sizes, states, focus behavior, and accessibility
- Sheet, dialog, menu, form, skeleton, empty, alert, and toast behavior
- Semantic status tokens in both content and assistive text

### Integration coverage

- Existing API response mapping into view models
- Loading, success, empty, validation, permission, server-error, and connectivity states
- Mutation refresh behavior for affected lists, badges, and dashboard data

### Route and permission coverage

- Existing URLs continue to resolve
- Staff and manager roles see only permitted navigation and actions
- Direct navigation retains the existing access-control behavior

### Responsive coverage

- Small phone, large phone, tablet, laptop, and wide desktop viewports
- Bottom Dock and safe areas
- Day-strip agenda behavior
- Compact worklist and detail-sheet behavior
- Long labels, large record counts, and dense data

### End-to-end and manual coverage

- Login and signup
- Schedule inspection
- Staff and assignment inspection
- Request review and critical mutations
- Search, filter, sorting, and detail navigation
- Slow network, interrupted network, and retry behavior
- Real-device, one-handed usability checks
- Visual regression checks on the core shell and priority routes

## 13. Incremental Delivery

The rebuild proceeds in controlled increments so the existing application remains usable:

1. Establish tokens, typography, shadcn/ui configuration, shared variants, and responsive primitives.
2. Build the role-aware application shell with Bottom Dock and Ice Blue Glass sidebar.
3. Renew the landing page while retaining the `/signup` conversion target.
4. Renew authentication pages without changing authentication contracts.
5. Renew the dashboard and calendar, validating the mobile-first patterns.
6. Renew dense operational screens using compact worklists and detail sheets.
7. Renew management, analytics, archive, settings, and secondary routes.
8. Remove superseded presentation code only after each replacement passes route, behavior, accessibility, and responsive verification.

Each increment preserves URLs and API behavior, is independently verifiable, and extends the shared system only when a real page requirement demands it.

## 14. Acceptance Criteria

The design is successfully implemented when:

- All existing routes and backend-driven functions remain available.
- Mobile is the primary and fully capable interaction model for calendars and dense data.
- Bottom Dock, day-strip agenda, and compact worklist patterns are used consistently.
- Desktop expands the experience through the Ice Blue Glass sidebar and appropriate comparative views.
- Pages use the shared shadcn/ui foundation and semantic tokens rather than local one-off styling.
- Role restrictions and critical actions behave as before.
- Connectivity, loading, empty, error, and accessibility states are intentionally designed and tested.
- The landing page directs its primary conversion action to `/signup`.

