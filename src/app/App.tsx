import { FormEvent, useRef, useState } from "react";
import { AddTaskForm } from "./components/AddTaskForm";
import { FilterSection } from "./components/FilterSection";
import { TaskTable } from "./components/TaskTable";
import { ValidationErrors, Validator } from "./classes/Validator";
import { getNextSortState, getVisibleTasks, createTaskId } from "./taskUtils";
import { SortKey, SortState, Task, TaskDraft, TaskDraftField, TaskFilters } from "./types";

const defaultTaskDraft: TaskDraft = {
  title: "",
  description: "",
  date: "",
  priority: ""
};

const defaultTaskFilters: TaskFilters = {
  showCompleted: false,
  text: "",
  from: "",
  to: ""
};

const defaultSortState: SortState = {
  key: "date" as const,
  dir: 1 as const
};

export function App() {
  const titleInputRef = useRef<HTMLInputElement>(null);
  const descriptionInputRef = useRef<HTMLTextAreaElement>(null);
  const prioritySelectRef = useRef<HTMLSelectElement>(null);
  const dateButtonRef = useRef<HTMLButtonElement>(null);
  const validatorRef = useRef(
    new Validator<TaskDraftField>([
      { key: "title", label: "Title" },
      { key: "description", label: "Description" },
      { key: "priority", label: "Priority" },
      { key: "date", label: "Date" }
    ])
  );
  const [tasks, setTasks] = useState<Task[]>([]);
  const [taskDraft, setTaskDraft] = useState<TaskDraft>(defaultTaskDraft);
  const [taskFilters, setTaskFilters] = useState<TaskFilters>(defaultTaskFilters);
  const [sortState, setSortState] = useState<SortState>(defaultSortState);
  const [validationErrors, setValidationErrors] = useState<ValidationErrors<TaskDraftField>>({});

  const visibleTasks = getVisibleTasks(tasks, taskFilters, sortState);
  const validator = validatorRef.current;

  function handleTaskSubmit(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();

    const errors = validator.validate({
      title: taskDraft.title,
      description: taskDraft.description,
      priority: taskDraft.priority,
      date: taskDraft.date
    });

    setValidationErrors(errors);

    if (validator.hasErrors(errors)) {
      focusFirstInvalidField(errors);
      return;
    }

    const title = taskDraft.title.trim();

    const nextTask: Task = {
      id: createTaskId(),
      title,
      description: taskDraft.description.trim(),
      date: taskDraft.date,
      priority: taskDraft.priority,
      done: false
    };

    setTasks((currentTasks) => [nextTask, ...currentTasks]);
    setTaskDraft((currentDraft) => ({
      ...defaultTaskDraft,
      date: currentDraft.date
    }));
    setValidationErrors(validator.clearErrors());
    titleInputRef.current?.focus();
  }

  function handleToggleDone(taskId: string): void {
    setTasks((currentTasks) =>
      currentTasks.map((task) => (task.id === taskId ? { ...task, done: !task.done } : task))
    );
  }

  function handleSort(nextSortKey: SortKey): void {
    setSortState((currentSortState) => getNextSortState(currentSortState, nextSortKey));
  }

  function updateTaskDraft<Key extends keyof TaskDraft>(key: Key, value: TaskDraft[Key]): void {
    setTaskDraft((currentDraft) => ({
      ...currentDraft,
      [key]: value
    }));

    setValidationErrors(() => validator.showError(key, String(value)));
  }

  function updateTaskFilters<Key extends keyof TaskFilters>(key: Key, value: TaskFilters[Key]): void {
    setTaskFilters((currentFilters) => ({
      ...currentFilters,
      [key]: value
    }));
  }

  function focusFirstInvalidField(errors: ValidationErrors<TaskDraftField>): void {
    const firstInvalidField = validator.getFirstInvalidField(errors);

    if (!firstInvalidField) {
      return;
    }

    if (firstInvalidField === "title") {
      titleInputRef.current?.focus();
      return;
    }

    if (firstInvalidField === "description") {
      descriptionInputRef.current?.focus();
      return;
    }

    if (firstInvalidField === "priority") {
      prioritySelectRef.current?.focus();
      return;
    }

    dateButtonRef.current?.focus();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-3 py-4 sm:px-5 sm:py-8">
      <main className="w-full max-w-6xl rounded-md bg-white p-3 text-[13px] text-slate-900 shadow-sm sm:p-5 [font-family:Arial,sans-serif]">
        <AddTaskForm
          dateButtonRef={dateButtonRef}
          descriptionInputRef={descriptionInputRef}
          prioritySelectRef={prioritySelectRef}
          taskDraft={taskDraft}
          validationErrors={validationErrors}
          titleInputRef={titleInputRef}
          onSubmit={handleTaskSubmit}
          onTaskDraftChange={updateTaskDraft}
        />
        <FilterSection taskFilters={taskFilters} onTaskFiltersChange={updateTaskFilters} />
        <TaskTable
          sortState={sortState}
          tasks={visibleTasks}
          onSort={handleSort}
          onToggleDone={handleToggleDone}
        />
      </main>
    </div>
  );
}
