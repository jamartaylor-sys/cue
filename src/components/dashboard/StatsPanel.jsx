import ProgressBar from './ProgressBar.jsx';

function progressMessage({ total, completed, percent }) {
  if (total === 0) return 'Add a task to start tracking progress.';
  if (percent === 100) return 'Everything’s done. Nicely handled.';
  return `${completed} of ${total} ${total === 1 ? 'task' : 'tasks'} complete`;
}

function Stat({ label, value, alert = false }) {
  return (
    <div className="rounded-2xl bg-cream-100/[0.06] px-3 py-2.5 ring-1 ring-cream-100/[0.07] ring-inset">
      <dt className="text-[11px] font-medium tracking-wider text-cream-100/60 uppercase">{label}</dt>
      <dd className={`mt-0.5 text-xl font-semibold tabular-nums ${alert ? 'text-clay-300' : 'text-cream-50'}`}>
        {value}
      </dd>
    </div>
  );
}

export default function StatsPanel({ stats }) {
  return (
    <section
      aria-labelledby="progress-heading"
      className="relative overflow-hidden rounded-3xl bg-forest-900 p-5 text-cream-100 shadow-card dark:bg-forest-950 dark:ring-1 dark:ring-forest-800"
    >
      {/* Decorative rings echoing the logo mark */}
      <svg
        viewBox="0 0 200 200"
        aria-hidden="true"
        className="pointer-events-none absolute -top-16 -right-16 size-52 text-cream-100/[0.06]"
      >
        <circle cx="100" cy="100" r="70" fill="none" stroke="currentColor" strokeWidth="24" />
      </svg>

      <h2 id="progress-heading" className="relative text-xs font-medium tracking-[0.14em] text-cream-100/70 uppercase">
        Progress
      </h2>
      <p className="relative mt-3 font-display text-5xl leading-none font-semibold tabular-nums">
        {stats.percent}
        <span className="text-2xl text-cream-100/55">%</span>
      </p>
      <p className="relative mt-2 text-sm text-cream-100/75" aria-live="polite">
        {progressMessage(stats)}
      </p>
      <ProgressBar value={stats.percent} className="relative mt-4" />

      <dl className="relative mt-5 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-2">
        <Stat label="Active" value={stats.active} />
        <Stat label="Done" value={stats.completed} />
        <Stat label="Due today" value={stats.dueToday} />
        <Stat label="Overdue" value={stats.overdue} alert={stats.overdue > 0} />
      </dl>
    </section>
  );
}
