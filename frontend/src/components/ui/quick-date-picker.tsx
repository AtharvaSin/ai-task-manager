import { useState, useCallback } from "react";
import { format, addDays, addWeeks, startOfDay, setHours, setMinutes } from "date-fns";
import { Calendar, Clock, X } from "lucide-react";
import { cn } from "../../lib/utils";
import { Button } from "./button";

interface QuickDatePickerProps {
  value: string | null | undefined;
  onChange: (value: string | null) => void;
  showTime?: boolean;
  placeholder?: string;
  className?: string;
}

type QuickOption = {
  label: string;
  getValue: () => Date;
};

const quickDateOptions: QuickOption[] = [
  { label: "Today", getValue: () => startOfDay(new Date()) },
  { label: "Tomorrow", getValue: () => startOfDay(addDays(new Date(), 1)) },
  { label: "Next Week", getValue: () => startOfDay(addWeeks(new Date(), 1)) },
];

const quickTimeOptions = [
  { label: "9:00 AM", hour: 9, minute: 0 },
  { label: "12:00 PM", hour: 12, minute: 0 },
  { label: "2:00 PM", hour: 14, minute: 0 },
  { label: "5:00 PM", hour: 17, minute: 0 },
  { label: "8:00 PM", hour: 20, minute: 0 },
];

export function QuickDatePicker({
  value,
  onChange,
  showTime = false,
  placeholder = "Select date",
  className,
}: QuickDatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date | null>(() => {
    if (!value) return null;
    const date = new Date(value);
    return isNaN(date.getTime()) ? null : date;
  });

  const handleQuickDateSelect = useCallback(
    (option: QuickOption) => {
      const date = option.getValue();
      if (showTime && selectedDate) {
        // Preserve time if already set
        date.setHours(selectedDate.getHours(), selectedDate.getMinutes());
      }
      setSelectedDate(date);
      onChange(date.toISOString());
    },
    [onChange, selectedDate, showTime]
  );

  const handleTimeSelect = useCallback(
    (hour: number, minute: number) => {
      const date = selectedDate || startOfDay(new Date());
      const newDate = setMinutes(setHours(date, hour), minute);
      setSelectedDate(newDate);
      onChange(newDate.toISOString());
    },
    [onChange, selectedDate]
  );

  const handleCustomDateChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newDate = new Date(e.target.value);
      if (!isNaN(newDate.getTime())) {
        setSelectedDate(newDate);
        onChange(newDate.toISOString());
      }
    },
    [onChange]
  );

  const handleClear = useCallback(() => {
    setSelectedDate(null);
    onChange(null);
  }, [onChange]);

  const displayValue = selectedDate
    ? showTime
      ? format(selectedDate, "MMM d, yyyy h:mm a")
      : format(selectedDate, "MMM d, yyyy")
    : null;

  return (
    <div className={cn("relative", className)}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          "flex w-full items-center gap-2 rounded-md border bg-background px-3 py-2 text-sm",
          "hover:bg-accent hover:text-accent-foreground",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          !displayValue && "text-muted-foreground"
        )}
      >
        <Calendar className="h-4 w-4" />
        <span className="flex-1 text-left">{displayValue || placeholder}</span>
        {selectedDate && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              handleClear();
            }}
            className="rounded p-0.5 hover:bg-muted"
          >
            <X className="h-3 w-3" />
          </button>
        )}
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 z-40"
            onClick={() => setIsOpen(false)}
          />

          {/* Picker Panel */}
          <div className="absolute left-0 top-full z-50 mt-1 w-64 rounded-lg border bg-background p-3 shadow-lg">
            {/* Quick Date Options */}
            <div className="mb-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Quick Select
              </p>
              <div className="flex flex-wrap gap-1">
                {quickDateOptions.map((option) => (
                  <Button
                    key={option.label}
                    type="button"
                    variant={
                      selectedDate &&
                      format(selectedDate, "yyyy-MM-dd") ===
                        format(option.getValue(), "yyyy-MM-dd")
                        ? "default"
                        : "outline"
                    }
                    size="sm"
                    onClick={() => handleQuickDateSelect(option)}
                    className="text-xs"
                  >
                    {option.label}
                  </Button>
                ))}
                <Button
                  type="button"
                  variant={!selectedDate ? "default" : "outline"}
                  size="sm"
                  onClick={handleClear}
                  className="text-xs"
                >
                  No Date
                </Button>
              </div>
            </div>

            {/* Custom Date Input */}
            <div className="mb-3">
              <p className="mb-2 text-xs font-medium text-muted-foreground">
                Or pick a date
              </p>
              <input
                type="date"
                value={selectedDate ? format(selectedDate, "yyyy-MM-dd") : ""}
                onChange={handleCustomDateChange}
                className="w-full rounded-md border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>

            {/* Time Selection */}
            {showTime && (
              <div>
                <p className="mb-2 text-xs font-medium text-muted-foreground">
                  <Clock className="mr-1 inline h-3 w-3" />
                  Time
                </p>
                <div className="flex flex-wrap gap-1">
                  {quickTimeOptions.map((option) => (
                    <Button
                      key={option.label}
                      type="button"
                      variant={
                        selectedDate &&
                        selectedDate.getHours() === option.hour &&
                        selectedDate.getMinutes() === option.minute
                          ? "default"
                          : "outline"
                      }
                      size="sm"
                      onClick={() =>
                        handleTimeSelect(option.hour, option.minute)
                      }
                      className="text-xs"
                    >
                      {option.label}
                    </Button>
                  ))}
                </div>
                <input
                  type="time"
                  value={selectedDate ? format(selectedDate, "HH:mm") : ""}
                  onChange={(e) => {
                    const [hours, minutes] = e.target.value.split(":").map(Number);
                    if (!isNaN(hours) && !isNaN(minutes)) {
                      handleTimeSelect(hours, minutes);
                    }
                  }}
                  className="mt-2 w-full rounded-md border bg-background px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            )}

            {/* Done Button */}
            <Button
              type="button"
              onClick={() => setIsOpen(false)}
              className="mt-3 w-full"
              size="sm"
            >
              Done
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default QuickDatePicker;
