import { FormEvent, RefObject } from "react";
import { ValidationErrors } from "../classes/Validator";
import { CalendarInput } from "./CalendarInput";
import { Priority, TaskDraft, TaskDraftField } from "../types";

interface AddTaskFormProps {
  taskDraft: TaskDraft;
  validationErrors: ValidationErrors<TaskDraftField>;
  dateButtonRef: RefObject<HTMLButtonElement | null>;
  descriptionInputRef: RefObject<HTMLTextAreaElement | null>;
  prioritySelectRef: RefObject<HTMLSelectElement | null>;
  titleInputRef: RefObject<HTMLInputElement | null>;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onTaskDraftChange: <Key extends keyof TaskDraft>(key: Key, value: TaskDraft[Key]) => void;
}

export function AddTaskForm({
  taskDraft,
  validationErrors,
  dateButtonRef,
  descriptionInputRef,
  prioritySelectRef,
  titleInputRef,
  onSubmit,
  onTaskDraftChange
}: AddTaskFormProps) {
  const validationMessages = Object.values(validationErrors);
  const titleClassName = validationErrors.title
    ? "w-full border border-red-500 bg-red-50 px-1.5 py-1 outline-none focus:border-red-600 sm:flex-[2]"
    : "w-full border border-slate-400 px-1.5 py-1 outline-none focus:border-slate-600 sm:flex-[2]";
  const priorityClassName = validationErrors.priority
    ? "w-full border border-red-500 bg-red-50 px-1 py-1 outline-none focus:border-red-600 sm:flex-1"
    : "w-full border border-slate-400 px-1 py-1 outline-none focus:border-slate-600 sm:flex-1";
  const descriptionClassName = validationErrors.description
    ? "mb-1 h-14 w-full resize-y border border-red-500 bg-red-50 px-1.5 py-1 outline-none focus:border-red-600"
    : "mb-1 h-14 w-full resize-y border border-slate-400 px-1.5 py-1 outline-none focus:border-slate-600";

  return (
    <form onSubmit={onSubmit}>
      <fieldset className="mb-3 rounded-none border border-slate-500 px-2.5 pb-2.5 pt-2">
        <legend className="px-1">Add Task</legend>
        <div className="mb-1 flex flex-col gap-1 sm:flex-row">
          <input
            ref={titleInputRef}
            className={titleClassName}
            id="inTitle"
            placeholder="Title"
            type="text"
            value={taskDraft.title}
            onChange={(event) => onTaskDraftChange("title", event.target.value)}
          />
          <select
            ref={prioritySelectRef}
            className={priorityClassName}
            id="inPriority"
            value={taskDraft.priority}
            onChange={(event) => onTaskDraftChange("priority", event.target.value as Priority)}
          >
            <option value="">Priority</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <CalendarInput
            inputId="inDate"
            buttonRef={dateButtonRef}
            hasError={Boolean(validationErrors.date)}
            value={taskDraft.date}
            onChange={(value) => onTaskDraftChange("date", value)}
          />
        </div>
        <textarea
          ref={descriptionInputRef}
          className={descriptionClassName}
          id="inDesc"
          placeholder="Description"
          value={taskDraft.description}
          onChange={(event) => onTaskDraftChange("description", event.target.value)}
        />
        <div className="flex flex-col items-start gap-2 sm:flex-row sm:items-center sm:justify-end">
          <div className="min-h-[1rem] text-red-600" id="addError">
            {validationMessages.map((message) => (
              <div key={message}>{message}</div>
            ))}
          </div>
          <button
            className="w-full border border-slate-400 bg-slate-100 px-3.5 py-1 transition hover:bg-slate-200 sm:w-auto"
            type="submit"
          >
            Add
          </button>
        </div>
      </fieldset>
    </form>
  );
}
