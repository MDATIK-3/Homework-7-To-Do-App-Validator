export interface CalendarCell {
  day: number;
  isoDate: string;
  outside: boolean;
  selected: boolean;
  today: boolean;
}

export interface CalendarView {
  cells: CalendarCell[];
  monthLabel: string;
  weekdays: string[];
  year: number;
}

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December"
] as const;

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

export class Calendar {
  private readonly today: Date;
  private currentMonth: number;
  private currentYear: number;
  private selectedDate: string;

  constructor(selectedDate = "") {
    this.today = new Date();
    this.selectedDate = selectedDate;

    const baseDate = this.parseDate(selectedDate) ?? this.today;
    this.currentYear = baseDate.getFullYear();
    this.currentMonth = baseDate.getMonth();
  }

  syncSelectedDate(selectedDate: string): void {
    this.selectedDate = selectedDate;

    const parsedDate = this.parseDate(selectedDate);

    if (parsedDate) {
      this.currentYear = parsedDate.getFullYear();
      this.currentMonth = parsedDate.getMonth();
    }
  }

  prevMonth(): void {
    if (this.currentMonth === 0) {
      this.currentMonth = 11;
      this.currentYear -= 1;
      return;
    }

    this.currentMonth -= 1;
  }

  nextMonth(): void {
    if (this.currentMonth === 11) {
      this.currentMonth = 0;
      this.currentYear += 1;
      return;
    }

    this.currentMonth += 1;
  }

  getView(): CalendarView {
    return {
      cells: this.buildCells(),
      monthLabel: MONTHS[this.currentMonth],
      weekdays: [...WEEKDAYS],
      year: this.currentYear
    };
  }

  private buildCells(): CalendarCell[] {
    const cells: CalendarCell[] = [];
    const firstDay = new Date(this.currentYear, this.currentMonth, 1).getDay();
    const daysInMonth = this.getDaysInMonth(this.currentYear, this.currentMonth);
    const prevMonth = this.currentMonth === 0 ? 11 : this.currentMonth - 1;
    const prevYear = this.currentMonth === 0 ? this.currentYear - 1 : this.currentYear;
    const daysInPrevMonth = this.getDaysInMonth(prevYear, prevMonth);

    for (let index = 0; index < 42; index += 1) {
      let day = 0;
      let month = this.currentMonth;
      let year = this.currentYear;
      let outside = false;

      if (index < firstDay) {
        day = daysInPrevMonth - firstDay + index + 1;
        month = prevMonth;
        year = prevYear;
        outside = true;
      } else if (index >= firstDay + daysInMonth) {
        day = index - firstDay - daysInMonth + 1;
        month = this.currentMonth === 11 ? 0 : this.currentMonth + 1;
        year = this.currentMonth === 11 ? this.currentYear + 1 : this.currentYear;
        outside = true;
      } else {
        day = index - firstDay + 1;
      }

      const isoDate = this.toIsoDate(year, month, day);
      const today = this.isToday(year, month, day);

      cells.push({
        day,
        isoDate,
        outside,
        selected: isoDate === this.selectedDate,
        today
      });
    }

    return cells;
  }

  private isLeapYear(year: number): boolean {
    return (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
  }

  private getDaysInMonth(year: number, month: number): number {
    const days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

    if (month === 1 && this.isLeapYear(year)) {
      return 29;
    }

    return days[month];
  }

  private isToday(year: number, month: number, day: number): boolean {
    return (
      year === this.today.getFullYear() &&
      month === this.today.getMonth() &&
      day === this.today.getDate()
    );
  }

  private parseDate(value: string): Date | null {
    if (!value) {
      return null;
    }

    const parsedDate = new Date(`${value}T00:00:00`);

    if (Number.isNaN(parsedDate.getTime())) {
      return null;
    }

    return parsedDate;
  }

  private toIsoDate(year: number, month: number, day: number): string {
    const paddedMonth = String(month + 1).padStart(2, "0");
    const paddedDay = String(day).padStart(2, "0");
    return `${year}-${paddedMonth}-${paddedDay}`;
  }
}
