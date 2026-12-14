import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTasks } from './hooks/useTasks.js';
import { useTheme } from './hooks/useTheme.js';
import { useToday } from './hooks/useToday.js';
import { formatLongDate, parseDateKey } from './lib/dates.js';
import { DEFAULT_FILTERS, countByView, filterTasks, getStats, selectVisibleTasks } from './lib/tasks.js';
import Header from './components/layout/Header.jsx';
import Footer from './components/layout/Footer.jsx';
import StatsPanel from './components/dashboard/StatsPanel.jsx';
import ViewNav from './components/dashboard/ViewNav.jsx';
import Toolbar from './components/dashboard/Toolbar.jsx';
import TaskForm from './components/task/TaskForm.jsx';
import TaskList from './components/task/TaskList.jsx';
import UndoToast from './components/UndoToast.jsx';

function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

function summary({ total, active, dueToday }) {
  if (total === 0) return 'Nothing on your list yet.';
  if (active === 0) return 'All caught up.';
  const open = `${active} open ${active === 1 ? 'task' : 'tasks'}`;
  return dueToday ? `${open} · ${dueToday} due today` : open;
}

/** True when the user is typing in a text field (so shortcuts shouldn't fire). */
function isTypingTarget(target) {
  if (!(target instanceof HTMLElement)) return false;
  if (target.isContentEditable || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT') return true;
  return target.tagName === 'INPUT' && !['checkbox', 'radio', 'button', 'submit'].includes(target.type);
}

export default function App() {
  const {
    tasks,
    addTask,
    updateTask,
    toggleTask,
    deleteTask,
    clearCompleted,
    undoDelete,
    dismissUndo,
    lastDeleted,
    storageAvailable,
  } = useTasks();
  const { theme, toggleTheme } = useTheme();
  const today = useToday();
  const [filters, setFilters] = useState(DEFAULT_FILTERS);
  const newTaskRef = useRef(null);
  const searchRef = useRef(null);
  const headingRef = useRef(null);

  const visibleTasks = useMemo(() => selectVisibleTasks(tasks, filters, today), [tasks, filters, today]);
  const stats = useMemo(() => getStats(tasks, today), [tasks, today]);
  const counts = useMemo(() => countByView(tasks, today), [tasks, today]);

  const updateFilters = useCallback((patch) => setFilters((current) => ({ ...current, ...patch })), []);
  const resetFilters = useCallback(() => setFilters((current) => ({ ...DEFAULT_FILTERS, sort: current.sort })), []);

  const handleAdd = useCallback(
    (input) => {
      const task = addTask(input);
      // If the new task would be hidden by the current view/search, reveal it.
      if (task && filterTasks([task], filters, today).length === 0) resetFilters();
    },
    [addTask, filters, today, resetFilters],
  );

  // Keyboard shortcuts: N = new task, / = search, Ctrl/Cmd+Z = undo delete.
  useEffect(() => {
    function onKeyDown(event) {
      const typing = isTypingTarget(event.target);
      const mod = event.metaKey || event.ctrlKey;

      if (mod && !event.shiftKey && event.key.toLowerCase() === 'z' && !typing && lastDeleted) {
        event.preventDefault();
        undoDelete();
        return;
      }
      if (typing || mod || event.altKey) return;

      if (event.key === '/') {
        event.preventDefault();
        searchRef.current?.focus();
      } else if (event.key.toLowerCase() === 'n') {
        event.preventDefault();
        newTaskRef.current?.focus();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lastDeleted, undoDelete]);

  return (
    <div className="min-h-dvh">
      <a
        href="#tasks-heading"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-4 focus:z-50 focus:rounded-full focus:bg-accent focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-accent-fg"
      >
        Skip to tasks
      </a>

      <Header theme={theme} onToggleTheme={toggleTheme} />

      {!storageAvailable && (
        <div role="status" className="border-b border-danger/30 bg-danger-soft px-4 py-2.5 text-center text-sm text-danger">
          This browser is blocking local storage, so changes won’t be saved after you close the tab.
        </div>
      )}

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:gap-10 lg:px-8 lg:py-10">
        <aside aria-label="Overview" className="min-w-0 animate-fade-up space-y-5 lg:sticky lg:top-24 lg:self-start">
          <StatsPanel stats={stats} />
          <ViewNav view={filters.view} counts={counts} onChange={(view) => updateFilters({ view })} />
        </aside>

        <section aria-label="Your tasks" className="min-w-0 animate-fade-up space-y-5 [animation-delay:80ms]">
          <div className="flex flex-wrap items-end justify-between gap-x-4 gap-y-1">
            <div>
              <p className="text-sm font-medium text-muted">{formatLongDate(parseDateKey(today))}</p>
              <h1
                id="tasks-heading"
                ref={headingRef}
                tabIndex={-1}
                className="mt-1 font-display text-3xl font-semibold tracking-tight text-fg outline-none sm:text-[2.5rem] sm:leading-tight"
              >
                {greeting()}.
              </h1>
            </div>
            <p className="pb-1 text-sm text-muted">{summary(stats)}</p>
          </div>

          <TaskForm onAdd={handleAdd} inputRef={newTaskRef} />

          <Toolbar
            filters={filters}
            onChange={updateFilters}
            searchRef={searchRef}
            resultCount={visibleTasks.length}
            totalCount={tasks.length}
            completedCount={stats.completed}
            onClearCompleted={clearCompleted}
          />

          <TaskList
            tasks={visibleTasks}
            today={today}
            hasAnyTasks={tasks.length > 0}
            onToggle={toggleTask}
            onUpdate={updateTask}
            onDelete={deleteTask}
            onResetFilters={resetFilters}
            fallbackFocusRef={headingRef}
          />
        </section>
      </main>

      <Footer />
      <UndoToast deletion={lastDeleted} onUndo={undoDelete} onDismiss={dismissUndo} />
    </div>
  );
}
