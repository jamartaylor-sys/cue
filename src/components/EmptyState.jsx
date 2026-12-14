export default function EmptyState({ hasAnyTasks, onResetFilters }) {
  return (
    <div className="flex animate-fade-up flex-col items-center rounded-3xl border border-dashed border-line-strong/70 px-6 py-14 text-center">
      <svg viewBox="0 0 64 64" className="size-16" aria-hidden="true" focusable="false">
        <circle cx="32" cy="32" r="30" className="fill-accent-soft" />
        <path
          d="M41.5 21.5A14 14 0 1 0 41.5 42.5"
          fill="none"
          className="stroke-accent-text"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <circle cx="43" cy="32" r="3.5" className="fill-forest-400" />
      </svg>

      {hasAnyTasks ? (
        <>
          <h2 className="mt-5 font-display text-xl font-semibold text-fg">Nothing here</h2>
          <p className="mt-1.5 max-w-xs text-sm text-muted">No tasks match this view or search.</p>
          <button
            type="button"
            onClick={onResetFilters}
            className="focus-ring mt-5 h-9 rounded-full border border-line bg-surface px-4 text-sm font-medium text-fg-soft transition-colors hover:border-line-strong hover:bg-surface-2"
          >
            Show all tasks
          </button>
        </>
      ) : (
        <>
          <h2 className="mt-5 font-display text-xl font-semibold text-fg">A clear slate</h2>
          <p className="mt-1.5 max-w-xs text-sm text-muted">
            Add your first task above. Cue keeps everything saved right here in this browser.
          </p>
        </>
      )}
    </div>
  );
}
