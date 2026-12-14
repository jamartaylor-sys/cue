import { UndoIcon, XIcon } from './icons.jsx';

const truncate = (text, max = 42) => (text.length > max ? `${text.slice(0, max - 1)}…` : text);

/**
 * Appears after a deletion. Auto-dismisses when the countdown bar finishes;
 * hovering or focusing the toast pauses the countdown.
 */
export default function UndoToast({ deletion, onUndo, onDismiss }) {
  const count = deletion?.entries.length ?? 0;

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-0 z-50 flex justify-center p-4 sm:p-6"
    >
      {deletion && (
        <div
          key={deletion.key}
          className="group/toast pointer-events-auto relative flex w-full max-w-md animate-toast-in items-center gap-3 overflow-hidden rounded-2xl bg-ink-900 py-3 pr-2 pl-4 text-cream-100 shadow-toast ring-1 ring-white/10 dark:bg-cream-100 dark:text-ink-900 dark:ring-black/5"
        >
          <p className="min-w-0 flex-1 truncate text-sm">
            {count === 1 ? (
              <>
                Deleted <span className="font-semibold">“{truncate(deletion.entries[0].task.title)}”</span>
              </>
            ) : (
              <>
                Deleted <span className="font-semibold">{count} tasks</span>
              </>
            )}
          </p>
          <button
            type="button"
            onClick={onUndo}
            className="focus-ring inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full bg-forest-300 px-3.5 text-sm font-semibold text-forest-950 transition-colors hover:bg-forest-200 dark:bg-forest-800 dark:text-cream-100 dark:hover:bg-forest-700"
          >
            <UndoIcon className="size-4" />
            Undo
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss"
            className="focus-ring grid size-9 shrink-0 place-items-center rounded-full text-cream-100/60 transition-colors hover:bg-white/10 hover:text-cream-100 dark:text-ink-600 dark:hover:bg-black/5 dark:hover:text-ink-900"
          >
            <XIcon className="size-4" />
          </button>
          <div
            aria-hidden="true"
            onAnimationEnd={onDismiss}
            className="toast-timer absolute bottom-0 left-0 h-0.5 w-full origin-left animate-toast-timer bg-forest-300 group-focus-within/toast:[animation-play-state:paused] group-hover/toast:[animation-play-state:paused] dark:bg-forest-600"
          />
        </div>
      )}
    </div>
  );
}
