import { useId, useState } from 'react';
import { DEFAULT_PRIORITY, TITLE_MAX_LENGTH, normalizeTitle } from '../../lib/tasks.js';
import { PlusIcon } from '../icons.jsx';
import { PriorityPicker } from './Priority.jsx';
import DateField from './DateField.jsx';

/** The "add a task" card. Rejects empty or whitespace-only titles. */
export default function TaskForm({ onAdd, inputRef }) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState(DEFAULT_PRIORITY);
  const [dueDate, setDueDate] = useState('');
  const [error, setError] = useState('');
  const [shaking, setShaking] = useState(false);
  const errorId = useId();

  function handleSubmit(event) {
    event.preventDefault();
    const cleanTitle = normalizeTitle(title);
    if (!cleanTitle) {
      setError('Please enter a task name before adding it.');
      setShaking(true);
      inputRef.current?.focus();
      return;
    }
    onAdd({ title: cleanTitle, priority, dueDate });
    setTitle('');
    setPriority(DEFAULT_PRIORITY);
    setDueDate('');
    setError('');
    inputRef.current?.focus();
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-label="Add a new task"
      onAnimationEnd={() => setShaking(false)}
      className={`rounded-3xl border bg-surface p-2 shadow-card transition-colors focus-within:border-line-strong sm:p-2.5 ${
        error ? 'border-danger/50' : 'border-line'
      } ${shaking ? 'animate-shake' : ''}`}
    >
      <label htmlFor="new-task" className="sr-only">
        New task
      </label>
      <input
        id="new-task"
        ref={inputRef}
        value={title}
        onChange={(event) => {
          setTitle(event.target.value);
          if (error) setError('');
        }}
        placeholder="What needs doing?"
        maxLength={TITLE_MAX_LENGTH}
        autoComplete="off"
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="w-full bg-transparent px-3 py-2.5 text-base text-fg outline-none placeholder:text-muted sm:text-[17px]"
      />
      {error && (
        <p id={errorId} role="alert" className="px-3 pb-1.5 text-sm font-medium text-danger">
          {error}
        </p>
      )}
      <div className="mt-1 flex flex-wrap items-center gap-2 border-t border-line/70 px-1 pt-2.5">
        <PriorityPicker value={priority} onChange={setPriority} />
        <DateField value={dueDate} onChange={setDueDate} />
        <button
          type="submit"
          className="focus-ring inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-accent px-5 text-sm font-semibold text-accent-fg shadow-sm transition hover:bg-accent-hover active:scale-[0.98] sm:ml-auto sm:w-auto"
        >
          <PlusIcon className="size-4" strokeWidth={2.25} />
          Add task
        </button>
      </div>
    </form>
  );
}
