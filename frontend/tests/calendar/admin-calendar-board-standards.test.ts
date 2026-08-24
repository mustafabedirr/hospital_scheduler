import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

describe("admin CalendarBoard frontend standards", () => {
  const boardSource = () =>
    readFileSync(join(process.cwd(), "components/calendar/calendar-board.tsx"), "utf8");

  const boardStyles = () =>
    readFileSync(join(process.cwd(), "components/calendar/calendar-board.module.css"), "utf8");

  it("keeps the scroll affordance inside the admin calendar frame without touching staff calendar", () => {
    const source = boardSource();

    expect(source).toContain("showScrollHint");
    expect(source).toContain("setShowScrollHint(false)");
    expect(source).toContain('frame.addEventListener("scroll", handleFrameScroll, true)');
    expect(source).toContain("calendar-scroll-hint");
    expect(source).toContain('aria-label="Takvim kaydırılabilir"');
    expect(source).not.toContain("StaffCalendarPage");
  });

  it("hides admin calendar scrollbars while keeping the calendar shell and header radius square", () => {
    const css = boardStyles();

    expect(css).toContain("scrollbar-width: none");
    expect(css).toContain("-ms-overflow-style: none");
    expect(css).toContain(".calendarFrame::-webkit-scrollbar");
    expect(css).toContain("display: none");
    expect(css).toContain(".toolbar {\n  display: flex;");
    expect(css).toContain("border-radius: 0;");
    expect(css).toContain(".calendarCardHeader {\n  display: flex;");
    expect(css).toContain(".calendarCard {\n  display: flex;");
    expect(css).toContain(".calendarFrame {\n  position: relative;");
    expect(css).toContain(".page :global(.fc .fc-view-harness)");
    expect(css).toContain("border-radius: 0 !important");
  });

  it("lets the admin calendar frame own vertical scrolling without FullCalendar scrollbar gutter compensation", () => {
    const source = boardSource();
    const css = boardStyles();

    expect(source).toContain('height="100%"');
    expect(css).toContain(".page :global(.fc .fc-scroller) {\n  overflow-x: hidden !important;");
    expect(css).toContain("overflow-y: auto !important");
    expect(css).toContain("scrollbar-gutter: auto");
    expect(css).not.toContain("overflow: visible !important");
  });

  it("expands admin calendar rows to fill the available calendar frame when the month has fewer weeks", () => {
    const source = boardSource();
    const css = boardStyles();

    expect(source).toContain("expandRows");
    expect(css).toContain(".page :global(.fc) {\n  height: 100%;");
    expect(css).toContain(".page :global(.fc .fc-view-harness) {\n  min-height: 0;");
    expect(css).toContain(".page :global(.fc .fc-daygrid-body),\n.page :global(.fc .fc-daygrid-body table)");
    expect(css).toContain("height: 100% !important");
    expect(css).toContain(".page :global(.fc .fc-daygrid-day-frame)");
    expect(css).toContain("min-height: 118px;");
  });

  it("uses the shared compact dropdown control treatment in the admin header", () => {
    const css = boardStyles();

    expect(css).toContain("box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04)");
    expect(css).toContain("outline: 2px solid rgba(37, 99, 235, 0.18)");
    expect(css).toContain("border-radius: 8px");
    expect(css).toContain("background: linear-gradient(180deg, #ffffff 0%, #f8fbff 100%)");
    expect(css).toContain(".monthDropdownMenu,\n.scopeDropdownMenu,\n.selectFieldDropdownMenu");
    expect(css).toContain("backdrop-filter: blur(12px)");
    expect(css).toContain("box-shadow: 0 18px 40px rgba(15, 23, 42, 0.14)");
    expect(css).toContain("box-shadow: inset 2px 0 0 #2563eb");
  });

  it("uses shadcn-like badges for calendar event chips and legend markers", () => {
    const css = boardStyles();

    expect(css).toContain("border-radius: 8px");
    expect(css).toContain("box-shadow: 0 1px 2px rgba(15, 23, 42, 0.04)");
    expect(css).toContain(".assignmentEventChipMesai");
    expect(css).toContain("color: #047857");
    expect(css).toContain(".assignmentEventChipNobet");
    expect(css).toContain("color: #4338ca");
    expect(css).toContain(".eventBadge");
    expect(css).toContain("border-radius: 6px");
    expect(css).toContain(".toolbarLegend span");
    expect(css).toContain("border: 1px solid #e2e8f0");
    expect(css).toContain(".holidayEventChip");
    expect(css).toContain("border-radius: 8px");
  });

  it("adapts the custom calendar drag and drop layer to the shadcn drag indicator pattern", () => {
    const source = boardSource();
    const css = boardStyles();

    expect(source).toContain("GripVertical");
    expect(source).toContain("dragGhostHeader");
    expect(source).toContain("dragGhostHandle");
    expect(source).toContain("dragGhostMeta");
    expect(source).toContain("Vardiya taşınıyor");
    expect(source).toContain('role="status"');
    expect(source).toContain("fixedMirrorParent={isClient ? document.body : undefined}");
    expect(source).toContain("isClient && dragGhost.visible");
    expect(source).toContain("createPortal(");
    expect(source).toContain("document.body");
    expect(css).toContain(".dragGhostHeader");
    expect(css).toContain(".dragGhostHandle");
    expect(css).toContain(".dragGhostMeta");
    expect(css).toContain("position: fixed");
    expect(css).toContain("top: 0");
    expect(css).toContain("left: 0");
    expect(css).toContain(".page :global(.fc .fc-daygrid-day.calendar-drop-highlight)::after");
    expect(css).toContain("border: 1px dashed #93c5fd");
    expect(css).not.toContain(".page :global(.fc .fc-daygrid-day.calendar-drop-highlight)::before");
    expect(css).not.toContain("height: 3px");
    expect(css).toContain(".page :global(.fc .fc-event.fc-event-dragging)");
    expect(css).toContain("transform: scale(0.98)");
  });

  it("uses the auto-schedule alert treatment for drag and drop feedback", () => {
    const source = boardSource();
    const css = boardStyles();

    expect(source).toContain('import { Alert, AlertDescription } from "@/components/ui/alert";');
    expect(source).toContain("type CalendarToastMessage");
    expect(source).toContain("calendarToastMessages");
    expect(source).toContain('data-testid="calendar-toast-region"');
    expect(source).toContain("auto-toast-alert");
    expect(source).toContain("variant={toast.variant}");
    expect(source).toContain("setCalendarToast({");
    expect(source).toContain("<Alert variant=\"default\" className={styles.modalInfo}>");
    expect(source).toContain("<AlertDescription>");
    expect(css).toContain("@keyframes calendarToastLifecycle");
    expect(css).toContain(".calendarToastAlert");
    expect(css).toContain("animation: calendarToastLifecycle 4200ms ease both");
  });
});
