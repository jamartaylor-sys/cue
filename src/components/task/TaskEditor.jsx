import { useEffect, useId, useRef, useState } from 'react';
import { TITLE_MAX_LENGTH, normalizeTitle } from '../../lib/tasks.js';
import { PriorityPicker } from './Priority.jsx';
import DateField from './DateField.jsx';

/** Inline edit form. Enter saves, Escape cancels, empty titles are refused. */
export default function TaskEditor({ task, onSave, onCancel }) {
  const [title, setTitle] = useState(task.title);
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(task.dueDate);
  const [error, setError] = useState('');
  const inputRef = useRef(null);
  const inputId = useId();
  const errorId = useId();

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = normalizeTitle(title);
    if (!cleanTitle) {
      setError('A task needs a name. Type one in, or press Escape to cancel.');
      inputRef.current?.focus();
      return;
    }
    onSave({ title: cleanTitle, priority, dueDate });
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      noValidate
      aria-label={`Edit task: ${task.title}`}
      className="rounded-2xl border border-accent/40 bg-surface p-3 shadow-card ring-4 ring-accent/10"
    >
      <label htmlFor={inputId} className="sr-only">
        Task name
      </label>
      <input
        id={inputId}
        ref={inputRef}
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          if (error) setError('');
        }}
        maxLength={TITLE_MAX_LENGTH}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full rounded-xl bg-surface-2 px-3 py-2 text-[15px] text-fg outline-none focus-visible:outline-2 focus-visible:outline-forest-500"
      />
      {error && (
        <p id={errorId} role="alert" className="mt-1.5 px-1 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <PriorityPicker value={priority} onChange={setPriority} />
        <DateField value={dueDate} onChange={setDueDate} />
        <div className="ml-auto flex gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="focus-ring h-9 rounded-full px-4 text-sm font-medium text-fg-soft transition-colors hover:bg-surface-2"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="focus-ring h-9 rounded-full bg-accent px-4 text-sm font-semibold text-accent-fg transition-colors hover:bg-accent-hover"
          >
            Save
          </button>
        </div>
      </div>
    </form>
  );
}
