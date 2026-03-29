import { CalendarInput } from "./CalendarInput";
import { TaskFilters } from "../types";

interface FilterSectionProps {
  taskFilters: TaskFilters;
  onTaskFiltersChange: <Key extends keyof TaskFilters>(key: Key, value: TaskFilters[Key]) => void;
}

export function FilterSection({ taskFilters, onTaskFiltersChange }: FilterSectionProps) {
  return (
    <fieldset className="mb-3 rounded-none border border-slate-500 px-2.5 pb-2.5 pt-2">
      <legend className="px-1">Filter</legend>
      <div className="mb-1.5 flex flex-col gap-1.5 sm:flex-row sm:items-center">
        <label className="flex items-center gap-1.5" htmlFor="showCompleted">
          <input
            className="h-4 w-4 accent-slate-700"
            checked={taskFilters.showCompleted}
            id="showCompleted"
            type="checkbox"
            onChange={(event) => onTaskFiltersChange("showCompleted", event.target.checked)}
          />
          Show completed
        </label>
        <CalendarInput
          allowClear={true}
          inputId="filterFrom"
          placeholder="Date From"
          value={taskFilters.from}
          onChange={(value) => onTaskFiltersChange("from", value)}
        />
        <CalendarInput
          allowClear={true}
          inputId="filterTo"
          panelAlign="right"
          placeholder="Date To"
          value={taskFilters.to}
          onChange={(value) => onTaskFiltersChange("to", value)}
        />
      </div>
      <input
        className="w-full border border-slate-400 px-1.5 py-1 outline-none focus:border-slate-600"
        id="filterText"
        placeholder="Text search (title + description)"
        type="text"
        value={taskFilters.text}
        onChange={(event) => onTaskFiltersChange("text", event.target.value)}
      />
    </fieldset>
  );
}
