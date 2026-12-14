import { useId } from 'react';
import { XIcon } from '../icons.jsx';

/** A pill-shaped native date picker labelled "Due", with a clear button. */
export default function DateField({ value, onChange }) {
  const id = useId();
  return (
    <div className="flex items-center gap-1">
      <label
        htmlFor={id}
        className="flex h-9 cursor-pointer items-center gap-2 rounded-full border border-line bg-surface pr-2 pl-3 transition-colors focus-within:border-line-strong focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-forest-500 hover:border-line-strong"
      >
        <span className="text-xs font-medium text-muted">Due</span>
        <input
          id={id}
          type="date"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="bg-transparent text-sm text-fg outline-none"
        />
      </label>
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="Clear due date"
          title="Clear due date"
          className="focus-ring grid size-7 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg"
        >
          <XIcon className="size-3.5" />
        </button>
      )}
    </div>
  );
}
