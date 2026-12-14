import { useId } from 'react';
import { PRIORITIES, PRIORITY_LABELS } from '../../lib/tasks.js';

const DOT_STYLES = {
  high: 'bg-clay-500 dark:bg-clay-400',
  medium: 'bg-forest-500 dark:bg-forest-300',
  low: 'bg-ink-300 dark:bg-ink-500',
};

const BADGE_STYLES = {
  high: 'bg-clay-500/10 text-clay-700 ring-clay-500/25 dark:bg-clay-400/10 dark:text-clay-300 dark:ring-clay-400/25',
  medium: 'bg-accent-soft text-accent-text ring-forest-500/20',
  low: 'bg-surface-2 text-muted ring-line',
};

export function PriorityDot({ priority }) {
  return <span aria-hidden="true" className={`inline-block size-1.5 shrink-0 rounded-full ${DOT_STYLES[priority]}`} />;
}

export function PriorityBadge({ priority }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold tracking-wide uppercase ring-1 ring-inset ${BADGE_STYLES[priority]}`}
    >
      <PriorityDot priority={priority} />
      {PRIORITY_LABELS[priority]}
      <span className="sr-only"> priority</span>
    </span>
  );
}

/** Segmented Low / Medium / High control, built on real radio buttons. */
export function PriorityPicker({ value, onChange }) {
  const name = useId();
  return (
    <fieldset className="min-w-0">
      <legend className="sr-only">Priority</legend>
      <div className="inline-flex rounded-full border border-line bg-surface-2 p-0.5">
        {PRIORITIES.map((priority) => (
          <label key={priority} className="relative">
            <input
              type="radio"
              name={name}
              value={priority}
              checked={value === priority}
              onChange={() => onChange(priority)}
              className="peer sr-only"
            />
            <span className="flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-muted transition-all peer-checked:bg-surface peer-checked:text-fg peer-checked:shadow-sm peer-focus-visible:outline-2 peer-focus-visible:outline-offset-1 peer-focus-visible:outline-forest-500 hover:text-fg">
              <PriorityDot priority={priority} />
              {PRIORITY_LABELS[priority]}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
