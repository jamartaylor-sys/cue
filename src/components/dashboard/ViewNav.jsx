import { VIEWS } from '../../lib/tasks.js';
import { AlertIcon, ArrowRightIcon, CalendarIcon, CheckCircleIcon, CircleIcon, InboxIcon } from '../icons.jsx';

const VIEW_ICONS = {
  all: InboxIcon,
  active: CircleIcon,
  today: CalendarIcon,
  upcoming: ArrowRightIcon,
  overdue: AlertIcon,
  completed: CheckCircleIcon,
};

/** Sidebar list on desktop; a horizontally scrolling row of chips on mobile. */
export default function ViewNav({ view, counts, onChange }) {
  return (
    <nav aria-label="Task views" className="min-w-0">
      <h2 className="mb-2 hidden px-3 text-xs font-medium tracking-[0.14em] text-muted uppercase lg:block">Views</h2>
      <ul className="no-scrollbar -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0 lg:flex-col lg:gap-0.5 lg:pb-0">
        {VIEWS.map(({ id, label }) => {
          const Icon = VIEW_ICONS[id];
          const active = view === id;
          const count = counts[id] ?? 0;

          let countTone = 'text-muted';
          if (active) countTone = 'text-accent-fg/75';
          else if (id === 'overdue' && count > 0) countTone = 'font-semibold text-danger';

          return (
            <li key={id} className="shrink-0">
              <button
                type="button"
                aria-pressed={active}
                onClick={() => onChange(id)}
                className={`focus-ring flex w-full items-center gap-2.5 rounded-full border px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors lg:rounded-xl lg:border-transparent ${
                  active
                    ? 'border-accent bg-accent text-accent-fg'
                    : 'border-line bg-surface text-fg-soft hover:bg-surface-2 lg:bg-transparent'
                }`}
              >
                <Icon className="size-4 shrink-0 opacity-80" />
                <span className="flex-1 text-left">{label}</span>
                <span className={`text-xs tabular-nums ${countTone}`}>{count}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
