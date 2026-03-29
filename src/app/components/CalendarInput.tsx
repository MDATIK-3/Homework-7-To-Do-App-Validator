import { RefObject, useEffect, useRef, useState } from "react";
import { Calendar, CalendarView } from "../classes/Calendar";
import { formatDate } from "../taskUtils";

interface CalendarInputProps {
  buttonRef?: RefObject<HTMLButtonElement | null>;
  hasError?: boolean;
  inputId?: string;
  placeholder?: string;
  allowClear?: boolean;
  panelAlign?: "left" | "right";
  value: string;
  onChange: (value: string) => void;
}

export function CalendarInput({
  buttonRef,
  hasError = false,
  inputId,
  placeholder = "Date",
  allowClear = false,
  panelAlign = "left",
  value,
  onChange
}: CalendarInputProps) {
  const calendarRef = useRef(new Calendar(value));
  const containerRef = useRef<HTMLDivElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<CalendarView>(() => calendarRef.current.getView());

  useEffect(() => {
    calendarRef.current.syncSelectedDate(value);
    setView(calendarRef.current.getView());
  }, [value]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handleOutsideClick(event: MouseEvent): void {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleEscape(event: KeyboardEvent): void {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen]);

  function toggleCalendar(): void {
    const nextOpenState = !isOpen;
    setIsOpen(nextOpenState);

    if (nextOpenState) {
      calendarRef.current.syncSelectedDate(value);
      setView(calendarRef.current.getView());
    }
  }

  function showPreviousMonth(): void {
    calendarRef.current.prevMonth();
    setView(calendarRef.current.getView());
  }

  function showNextMonth(): void {
    calendarRef.current.nextMonth();
    setView(calendarRef.current.getView());
  }

  function selectDate(isoDate: string): void {
    onChange(isoDate);
    setIsOpen(false);
  }

  function clearDate(): void {
    onChange("");
    setIsOpen(false);
  }

  const buttonClassName = hasError
    ? "w-full border border-red-500 bg-red-50 px-1 py-1 text-left outline-none focus:border-red-600"
    : "w-full border border-slate-400 bg-white px-1 py-1 text-left outline-none focus:border-slate-600";
  const panelClassName =
    panelAlign === "right"
      ? "absolute right-0 top-full z-20 mt-1 w-full min-w-[17rem] rounded-md border border-slate-300 bg-white p-2 shadow-lg sm:w-[18rem]"
      : "absolute left-0 top-full z-20 mt-1 w-full min-w-[17rem] rounded-md border border-slate-300 bg-white p-2 shadow-lg sm:w-[18rem]";

  return (
    <div className="relative w-full sm:flex-1" ref={containerRef}>
      <button
        ref={buttonRef}
        aria-expanded={isOpen}
        className={buttonClassName}
        id={inputId}
        type="button"
        onClick={toggleCalendar}
      >
        {value ? formatDate(value) : placeholder}
      </button>

      {isOpen ? (
        <div className={panelClassName}>
          <div className="mb-2 flex items-center justify-between gap-2">
            <button
              className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100"
              type="button"
              onClick={showPreviousMonth}
            >
              Prev
            </button>
            <div className="text-center font-semibold">
              {view.monthLabel} {view.year}
            </div>
            <button
              className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100"
              type="button"
              onClick={showNextMonth}
            >
              Next
            </button>
          </div>

          {allowClear ? (
            <div className="mb-2 flex justify-end">
              <button
                className="rounded border border-slate-300 px-2 py-1 text-xs hover:bg-slate-100"
                type="button"
                onClick={clearDate}
              >
                Clear
              </button>
            </div>
          ) : null}

          <div className="mb-1 grid grid-cols-7 gap-1 text-center text-xs font-semibold text-slate-500">
            {view.weekdays.map((weekday) => (
              <span key={weekday}>{weekday}</span>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {view.cells.map((cell) => {
              const cellClassName = cell.outside
                ? "h-9 rounded border border-slate-100 text-slate-300"
                : cell.selected
                  ? "h-9 rounded border border-slate-700 bg-slate-700 text-white"
                  : cell.today
                    ? "h-9 rounded border border-blue-500 bg-blue-50 text-slate-900"
                    : "h-9 rounded border border-slate-200 text-slate-900 hover:bg-slate-100";

              return (
                <button
                  key={cell.isoDate}
                  className={cellClassName}
                  disabled={cell.outside}
                  type="button"
                  onClick={() => selectDate(cell.isoDate)}
                >
                  {cell.day}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
