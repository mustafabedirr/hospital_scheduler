"use client";

import * as React from "react";
import { addDays, format } from "date-fns";
import { tr } from "date-fns/locale";
import { CalendarIcon } from "lucide-react";
import { type DateRange } from "react-day-picker";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Field, FieldLabel } from "@/components/ui/field";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type DatePicker02Props = {
  value?: DateRange;
  onChange?: (date: DateRange | undefined) => void;
  className?: string;
  label?: string;
  showLabel?: boolean;
  triggerLabel?: string;
  numberOfMonths?: number;
};

function formatRange(date: DateRange | undefined) {
  if (!date?.from) return "Tarih seç";

  if (!date.to) return format(date.from, "d MMM y", { locale: tr });

  return `${format(date.from, "d MMM y", { locale: tr })} - ${format(date.to, "d MMM y", { locale: tr })}`;
}

function DatePickerWithRange({
  value,
  onChange,
  className,
  label = "Tarih aralığı",
  showLabel = true,
  triggerLabel = "Tarih aralığı seç",
  numberOfMonths = 2,
}: DatePicker02Props) {
  const [internalDate, setInternalDate] = React.useState<DateRange | undefined>({
    from: new Date(new Date().getFullYear(), 0, 20),
    to: addDays(new Date(new Date().getFullYear(), 0, 20), 20),
  });
  const date = value ?? internalDate;

  const handleSelect = (nextDate: DateRange | undefined) => {
    if (value === undefined) {
      setInternalDate(nextDate);
    }
    onChange?.(nextDate);
  };

  return (
    <Field className={cn(showLabel ? "mx-auto w-60" : "w-full", className)}>
      {showLabel ? (
        <FieldLabel htmlFor="date-picker-range">{label}</FieldLabel>
      ) : null}
      <Popover>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            id="date-picker-range"
            aria-label={`${triggerLabel}: ${formatRange(date)}`}
            className={cn(
              "h-9 w-full justify-start rounded-lg border-slate-200 bg-white px-2.5 text-xs font-normal"
            )}
          >
            <CalendarIcon />
            <span className="truncate">{formatRange(date)}</span>
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar
            mode="range"
            defaultMonth={date?.from}
            selected={date}
            onSelect={handleSelect}
            numberOfMonths={numberOfMonths}
            locale={tr}
          />
        </PopoverContent>
      </Popover>
    </Field>
  );
}

export { DatePickerWithRange };
export default DatePickerWithRange;
