import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import DatePicker02 from "@/components/shadcn-space/date-picker/date-picker-02";

describe("DatePicker02", () => {
  it("uses Turkish copy and locale for the shadcn range picker", async () => {
    render(<DatePicker02 />);

    expect(screen.getByText("Tarih aralığı")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Tarih aralığı seç/i })).toBeInTheDocument();
    expect(screen.queryByText("Select Travel Dates")).not.toBeInTheDocument();
    expect(screen.queryByText(/Pick a date/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/January/i)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Tarih aralığı seç/i }));

    expect(await screen.findByText(/Ocak 2026/i)).toBeInTheDocument();
  });
});
