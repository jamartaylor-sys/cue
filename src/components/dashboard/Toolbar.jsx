import { PRIORITIES, PRIORITY_LABELS, SORTS } from '../../lib/tasks.js';
import { SearchIcon, XIcon } from '../icons.jsx';
import Kbd from '../ui/Kbd.jsx';
import Select from '../ui/Select.jsx';

const PRIORITY_OPTIONS = [
  { value: 'all', label: 'All priorities' },
  ...[...PRIORITIES].reverse().map((priority) => ({ value: priority, label: `${PRIORITY_LABELS[priority]} priority` })),
];
const SORT_OPTIONS = SORTS.map(({ id, label }) => ({ value: id, label }));

export default function Toolbar({
  filters,
  onChange,
  searchRef,
  resultCount,
  totalCount,
  completedCount,
  onClearCompleted,
}) {
  const plural = (n) => `${n} ${n === 1 ? 'task' : 'tasks'}`;

  return (
    <div className="space-y-3">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="task-search" className="sr-only">
            Search tasks
          </label>
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <input
            id="task-search"
            ref={searchRef}
            type="search"
            value={filters.query}
            onChange={(event) => onChange({ query: event.target.value })}
            onKeyDown={(event) => {
              if (event.key === 'Escape' && filters.query) {
                event.preventDefault();
                onChange({ query: '' });
              }
            }}
            placeholder="Search tasks"
            autoComplete="off"
            className="focus-ring h-10 w-full rounded-full border border-line bg-surface pr-10 pl-10 text-sm text-fg transition-colors placeholder:text-muted hover:border-line-strong"
          />
          {filters.query ? (
            <button
              type="button"
              onClick={() => {
                onChange({ query: '' });
                searchRef.current?.focus();
              }}
              aria-label="Clear search"
              className="focus-ring absolute top-1/2 right-2 grid size-7 -translate-y-1/2 place-items-center rounded-full text-muted transition-colors hover:bg-surface-2 hover:text-fg"
            >
              <XIcon className="size-3.5" />
            </button>
          ) : (
            <span className="pointer-events-none absolute top-1/2 right-3 hidden -translate-y-1/2 sm:block">
              <Kbd>/</Kbd>
            </span>
          )}
        </div>

        <div className="flex gap-2">
          <Select
            id="priority-filter"
            label="Filter by priority"
            value={filters.priority}
            onChange={(event) => onChange({ priority: event.target.value })}
            options={PRIORITY_OPTIONS}
            className="flex-1 sm:w-40 sm:flex-none"
          />
          <Select
            id="sort-order"
            label="Sort tasks"
            value={filters.sort}
            onChange={(event) => onChange({ sort: event.target.value })}
            options={SORT_OPTIONS}
            className="flex-1 sm:w-40 sm:flex-none"
          />
        </div>
      </div>

      <div className="flex min-h-8 items-center justify-between gap-3 px-1 text-sm text-muted">
        <p aria-live="polite">
          {resultCount === totalCount ? plural(totalCount) : `Showing ${resultCount} of ${plural(totalCount)}`}
        </p>
        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="focus-ring rounded-full px-3 py-1.5 text-sm font-medium text-fg-soft transition-colors hover:bg-danger-soft hover:text-danger"
          >
            Clear completed ({completedCount})
          </button>
        )}
      </div>
    </div>
  );
}
