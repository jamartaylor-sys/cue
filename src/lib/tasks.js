// Everything about tasks that isn't UI: the data shape, the reducer that
// changes the list, and the helpers that filter, sort and summarise it.
// Keeping this pure (no React, no browser APIs) makes it easy to test.

import { isDateKey } from './dates.js';

export const TITLE_MAX_LENGTH = 200;

export const PRIORITIES = ['low', 'medium', 'high'];
export const DEFAULT_PRIORITY = 'medium';
export const PRIORITY_LABELS = { low: 'Low', medium: 'Medium', high: 'High' };
const PRIORITY_RANK = { high: 0, medium: 1, low: 2 };

export const VIEWS = [
  { id: 'all', label: 'All tasks' },
  { id: 'active', label: 'Active' },
  { id: 'today', label: 'Due today' },
  { id: 'upcoming', label: 'Upcoming' },
  { id: 'overdue', label: 'Overdue' },
  { id: 'completed', label: 'Completed' },
];

export const SORTS = [
  { id: 'smart', label: 'Smart order' },
  { id: 'due', label: 'Due date' },
  { id: 'priority', label: 'Priority' },
  { id: 'newest', label: 'Newest first' },
  { id: 'alpha', label: 'A to Z' },
];

export const DEFAULT_FILTERS = { view: 'all', priority: 'all', query: '', sort: 'smart' };

/* ----------------------------------------------------------------------------
 * Creating & validating
 * ------------------------------------------------------------------------- */

/** Collapse whitespace and trim. An empty result means "not a valid title". */
export function normalizeTitle(value) {
  return String(value ?? '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, TITLE_MAX_LENGTH);
}

export function isPriority(value) {
  return Object.hasOwn(PRIORITY_RANK, value);
}

export function createId() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  // Fallback for non-secure contexts (e.g. opening the dev server over a LAN IP).
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function createTask({ title, priority = DEFAULT_PRIORITY, dueDate = '' }, now = new Date()) {
  const timestamp = now.toISOString();
  return {
    id: createId(),
    title: normalizeTitle(title),
    priority: isPriority(priority) ? priority : DEFAULT_PRIORITY,
    dueDate: isDateKey(dueDate) ? dueDate : '',
    completed: false,
    createdAt: timestamp,
    updatedAt: timestamp,
    completedAt: null,
  };
}

/**
 * Clean up data read from storage. Anything malformed is repaired or dropped,
 * so a hand-edited or corrupted localStorage value can never crash the app.
 */
export function sanitizeTasks(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const tasks = [];

  for (const item of value) {
    if (!item || typeof item !== 'object') continue;
    const title = normalizeTitle(item.title);
    if (!title || typeof item.id !== 'string' || !item.id || seen.has(item.id)) continue;
    seen.add(item.id);

    const createdAt = typeof item.createdAt === 'string' ? item.createdAt : new Date(0).toISOString();
    const completed = item.completed === true;
    tasks.push({
      id: item.id,
      title,
      priority: isPriority(item.priority) ? item.priority : DEFAULT_PRIORITY,
      dueDate: isDateKey(item.dueDate) ? item.dueDate : '',
      completed,
      createdAt,
      updatedAt: typeof item.updatedAt === 'string' ? item.updatedAt : createdAt,
      completedAt: completed && typeof item.completedAt === 'string' ? item.completedAt : null,
    });
  }
  return tasks;
}

/* ----------------------------------------------------------------------------
 * Reducer: the only place the task list changes
 * ------------------------------------------------------------------------- */

function cleanChanges(changes = {}) {
  const clean = {};
  if ('title' in changes) {
    const title = normalizeTitle(changes.title);
    if (!title) return null; // Never allow an edit to blank out a task.
    clean.title = title;
  }
  if ('priority' in changes && isPriority(changes.priority)) clean.priority = changes.priority;
  if ('dueDate' in changes) clean.dueDate = isDateKey(changes.dueDate) ? changes.dueDate : '';
  return clean;
}

export function tasksReducer(state, action) {
  switch (action.type) {
    case 'add':
      if (!action.task?.title) return state;
      return [action.task, ...state];

    case 'update': {
      const changes = cleanChanges(action.changes);
      if (!changes) return state;
      return state.map((task) =>
        task.id === action.id ? { ...task, ...changes, updatedAt: action.now } : task,
      );
    }

    case 'toggle':
      return state.map((task) =>
        task.id === action.id
          ? {
              ...task,
              completed: !task.completed,
              completedAt: task.completed ? null : action.now,
              updatedAt: action.now,
            }
          : task,
      );

    case 'remove': {
      const ids = new Set(action.ids);
      return state.filter((task) => !ids.has(task.id));
    }

    case 'restore': {
      // Put deleted tasks back where they were (used by "Undo").
      const next = [...state];
      const existing = new Set(state.map((task) => task.id));
      const entries = [...action.entries].sort((a, b) => a.index - b.index);
      for (const { task, index } of entries) {
        if (existing.has(task.id)) continue;
        next.splice(Math.min(index, next.length), 0, task);
      }
      return next;
    }

    case 'replace':
      return sanitizeTasks(action.tasks);

    default:
      return state;
  }
}

/* ----------------------------------------------------------------------------
 * Selectors: filtering, sorting, statistics
 * ------------------------------------------------------------------------- */

export function isOverdue(task, today) {
  return !task.completed && Boolean(task.dueDate) && task.dueDate < today;
}

export function matchesView(task, view, today) {
  switch (view) {
    case 'active':
      return !task.completed;
    case 'completed':
      return task.completed;
    case 'today':
      return task.dueDate === today;
    case 'upcoming':
      return !task.completed && Boolean(task.dueDate) && task.dueDate > today;
    case 'overdue':
      return isOverdue(task, today);
    default:
      return true;
  }
}

export function filterTasks(tasks, { view = 'all', priority = 'all', query = '' }, today) {
  const needle = query.trim().toLowerCase();
  return tasks.filter(
    (task) =>
      matchesView(task, view, today) &&
      (priority === 'all' || task.priority === priority) &&
      (!needle || task.title.toLowerCase().includes(needle)),
  );
}

const byCompleted = (a, b) => Number(a.completed) - Number(b.completed);
const byPriority = (a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority];
const byNewest = (a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0);
const byTitle = (a, b) => a.title.localeCompare(b.title, undefined, { sensitivity: 'base', numeric: true });
const byDueDate = (a, b) => {
  if (a.dueDate === b.dueDate) return 0;
  if (!a.dueDate) return 1; // Tasks without a date go last.
  if (!b.dueDate) return -1;
  return a.dueDate < b.dueDate ? -1 : 1;
};

const SORT_CHAINS = {
  smart: [byCompleted, byDueDate, byPriority, byNewest],
  due: [byDueDate, byPriority, byNewest],
  priority: [byPriority, byDueDate, byNewest],
  newest: [byNewest],
  alpha: [byTitle, byNewest],
};

export function sortTasks(tasks, sort = 'smart') {
  const chain = SORT_CHAINS[sort] ?? SORT_CHAINS.smart;
  return [...tasks].sort((a, b) => {
    for (const compare of chain) {
      const result = compare(a, b);
      if (result) return result;
    }
    return 0;
  });
}

export function selectVisibleTasks(tasks, filters, today) {
  return sortTasks(filterTasks(tasks, filters, today), filters.sort);
}

export function countByView(tasks, today) {
  return Object.fromEntries(
    VIEWS.map(({ id }) => [id, tasks.filter((task) => matchesView(task, id, today)).length]),
  );
}

export function getStats(tasks, today) {
  const total = tasks.length;
  const completed = tasks.filter((task) => task.completed).length;
  return {
    total,
    completed,
    active: total - completed,
    overdue: tasks.filter((task) => isOverdue(task, today)).length,
    dueToday: tasks.filter((task) => !task.completed && task.dueDate === today).length,
    percent: total ? Math.round((completed / total) * 100) : 0,
  };
}
