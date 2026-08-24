import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";

import StaffPreferenceCalendar, {
  type StaffShiftType,
} from "@/components/staff/staff-preference-calendar";

const shiftTypes: StaffShiftType[] = [
  {
    id: 1,
    name: "Gündüz",
    startTime: "08:00:00",
    endTime: "16:00:00",
    isNight: false,
    color: "#16a34a",
  },
];

function ControlledCalendar({ onToggleShift = vi.fn() }: { onToggleShift?: (shiftType: StaffShiftType) => void }) {
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  return (
    <>
      <button type="button" onClick={() => setSelectedDate(null)}>
        Sayfa boşluğu
      </button>
      <StaffPreferenceCalendar
        monthDate={new Date(2026, 7, 1)}
        selectedDate={selectedDate}
        shiftTypes={shiftTypes}
        preferences={[]}
        selectedDatePreferences={[]}
        savingShiftIds={[]}
        onPrevMonth={vi.fn()}
        onNextMonth={vi.fn()}
        onToday={vi.fn()}
        onSelectDate={(date) => setSelectedDate(date)}
        onToggleShift={onToggleShift}
        onToggleMonthShift={vi.fn()}
      />
    </>
  );
}

describe("StaffPreferenceCalendar day dropdown", () => {
  it("keeps only one day menu open and closes it after a shift selection", () => {
    const handleToggleShift = vi.fn();
    render(<ControlledCalendar onToggleShift={handleToggleShift} />);

    fireEvent.click(screen.getByLabelText("3. gün için vardiya engelleme menüsünü aç"));
    expect(screen.getByRole("button", { name: /Gündüz/ })).toBeInTheDocument();

    fireEvent.click(screen.getByLabelText("4. gün için vardiya engelleme menüsünü aç"));
    expect(screen.getByRole("button", { name: /Gündüz/ })).toBeInTheDocument();
    expect(screen.getByLabelText("3. gün için vardiya engelleme menüsünü aç")).toHaveClass("opacity-0");

    fireEvent.click(screen.getByRole("button", { name: /Gündüz/ }));

    expect(handleToggleShift).toHaveBeenCalledWith(shiftTypes[0]);
    expect(screen.queryByRole("button", { name: /Gündüz/ })).not.toBeInTheDocument();
  });

  it("closes an open day menu when clicking somewhere else on the page", () => {
    render(<ControlledCalendar />);

    fireEvent.click(screen.getByLabelText("3. gün için vardiya engelleme menüsünü aç"));
    expect(screen.getByRole("button", { name: /Gündüz/ })).toBeInTheDocument();

    fireEvent.mouseDown(screen.getByRole("button", { name: "Sayfa boşluğu" }));

    expect(screen.queryByRole("button", { name: /Gündüz/ })).not.toBeInTheDocument();
  });
});
