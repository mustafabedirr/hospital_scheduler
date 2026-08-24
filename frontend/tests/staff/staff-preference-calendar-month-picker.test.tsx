import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import StaffPreferenceCalendar from "@/components/staff/staff-preference-calendar";

describe("StaffPreferenceCalendar month picker", () => {
  it("centers the month title, opens month/year controls, and keeps a soft outer border", () => {
    const handleMonthChange = vi.fn();
    const { container } = render(
      <StaffPreferenceCalendar
        monthDate={new Date(2026, 7, 1)}
        selectedDate={null}
        shiftTypes={[]}
        preferences={[]}
        selectedDatePreferences={[]}
        savingShiftIds={[]}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
        onToday={vi.fn()}
        onSelectDate={vi.fn()}
        onToggleShift={vi.fn()}
        onToggleMonthShift={vi.fn()}
        onMonthChange={handleMonthChange}
      />
    );

    expect(container.querySelector(".staff-calendar-shell")).toHaveClass("border");
    expect(container.querySelector(".staff-calendar-shell")).toHaveClass("border-slate-100");
    expect(container.querySelector(".staff-calendar-header")).toHaveClass("grid-cols-[1fr_auto_1fr]");

    fireEvent.click(screen.getByRole("button", { name: "Ay ve yıl seç: Ağustos 2026" }));

    expect(screen.getByRole("button", { name: "Eylül" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "2027" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Eylül" }));
    expect(handleMonthChange).toHaveBeenLastCalledWith(new Date(2026, 8, 1));

    fireEvent.click(screen.getByRole("button", { name: "Ay ve yıl seç: Ağustos 2026" }));
    fireEvent.click(screen.getByRole("button", { name: "2027" }));
    expect(handleMonthChange).toHaveBeenLastCalledWith(new Date(2027, 7, 1));
  });
});
