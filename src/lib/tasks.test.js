import { describe, expect, it } from 'vitest';
import {
  countByView,
  createTask,
  getStats,
  normalizeTitle,
  sanitizeTasks,
  selectVisibleTasks,
  sortTasks,
  tasksReducer,
} from './tasks.js';
import { addDays, describeDueDate, isDateKey, toDateKey } from './dates.js';

const TODAY = '2026-12-14';
const task = (overrides = {}) => ({
  ...createTask({ title: 'Task' }, new Date('2026-12-01T10:00:00Z')),
  ...overrides,
});

describe('normalizeTitle', () => {
  it('trims and collapses whitespace', () => {
    expect(normalizeTitle('  Buy   milk \n ')).toBe('Buy milk');
  });
  it('returns an empty string for blank input', () => {
    expect(normalizeTitle('   ')).toBe('');
    expect(normalizeTitle(undefined)).toBe('');
  });
});

describe('createTask', () => {
  it('fills sensible defaults and rejects invalid values', () => {
    const t = createTask({ title: ' Plan ', priority: 'urgent', dueDate: '2026-02-31' });
    expect(t).toMatchObject({ title: 'Plan', priority: 'medium', dueDate: '', completed: false, completedAt: null });
    expect(typeof t.id).toBe('string');
  });
});

describe('tasksReducer', () => {
  it('adds, toggles, updates and removes', () => {
    const a = task({ id: 'a', title: 'A' });
    let state = tasksReducer([], { type: 'add', task: a });
    expect(state).toHaveLength(1);

    state = tasksReducer(state, { type: 'toggle', id: 'a', now: 'T1' });
    expect(state[0]).toMatchObject({ completed: true, completedAt: 'T1' });
    state = tasksReducer(state, { type: 'toggle', id: 'a', now: 'T2' });
    expect(state[0]).toMatchObject({ completed: false, completedAt: null });

    state = tasksReducer(state, { type: 'update', id: 'a', changes: { title: ' B ', priority: 'high' }, now: 'T3' });
    expect(state[0]).toMatchObject({ title: 'B', priority: 'high', updatedAt: 'T3' });

    state = tasksReducer(state, { type: 'remove', ids: ['a'] });
    expect(state).toEqual([]);
  });

  it('refuses an update that would blank the title', () => {
    const state = [task({ id: 'a', title: 'Keep me' })];
    expect(tasksReducer(state, { type: 'update', id: 'a', changes: { title: '   ' } })).toBe(state);
  });

  it('restores deleted tasks at their original positions without duplicates', () => {
    const [a, b, c] = ['a', 'b', 'c'].map((id) => task({ id, title: id }));
    const state = [b];
    const restored = tasksReducer(state, {
      type: 'restore',
      entries: [
        { task: c, index: 2 },
        { task: a, index: 0 },
        { task: b, index: 1 },
      ],
    });
    expect(restored.map((t) => t.id)).toEqual(['a', 'b', 'c']);
  });
});

describe('sanitizeTasks', () => {
  it('drops invalid entries and repairs fields', () => {
    const result = sanitizeTasks([
      null,
      { id: 'x', title: '   ' },
      { id: 'ok', title: 'Fine', priority: 'bogus', dueDate: 'nope', completed: 'yes' },
      { id: 'ok', title: 'Duplicate id' },
    ]);
    expect(result).toHaveLength(1);
    expect(result[0]).toMatchObject({ id: 'ok', priority: 'medium', dueDate: '', completed: false });
  });
  it('returns [] for non-arrays', () => {
    expect(sanitizeTasks({})).toEqual([]);
  });
});

describe('filtering, sorting and stats', () => {
  const tasks = [
    task({ id: 'overdue', title: 'Overdue', dueDate: '2026-12-10', priority: 'low', createdAt: '1' }),
    task({ id: 'today', title: 'Today', dueDate: TODAY, priority: 'high', createdAt: '2' }),
    task({ id: 'later', title: 'Later', dueDate: '2026-12-30', createdAt: '3' }),
    task({ id: 'nodate', title: 'No date', priority: 'high', createdAt: '4' }),
    task({ id: 'done', title: 'Done', completed: true, dueDate: '2026-12-01', createdAt: '5' }),
  ];

  it('counts each view', () => {
    expect(countByView(tasks, TODAY)).toEqual({ all: 5, active: 4, today: 1, upcoming: 1, overdue: 1, completed: 1 });
  });

  it('computes stats', () => {
    expect(getStats(tasks, TODAY)).toEqual({ total: 5, completed: 1, active: 4, overdue: 1, dueToday: 1, percent: 20 });
    expect(getStats([], TODAY).percent).toBe(0);
  });

  it('smart sort: open tasks by due date, undated after, completed last', () => {
    expect(sortTasks(tasks, 'smart').map((t) => t.id)).toEqual(['overdue', 'today', 'later', 'nodate', 'done']);
  });

  it('sorts by priority, newest and alphabetically', () => {
    expect(sortTasks(tasks, 'priority').map((t) => t.id).slice(0, 2)).toEqual(['today', 'nodate']);
    expect(sortTasks(tasks, 'newest')[0].id).toBe('done');
    expect(sortTasks(tasks, 'alpha')[0].id).toBe('done');
  });

  it('combines view, priority and search filters', () => {
    const visible = selectVisibleTasks(tasks, { view: 'active', priority: 'high', query: 'no', sort: 'smart' }, TODAY);
    expect(visible.map((t) => t.id)).toEqual(['nodate']);
  });
});

describe('dates', () => {
  it('validates date keys', () => {
    expect(isDateKey('2026-12-14')).toBe(true);
    expect(isDateKey('2026-02-30')).toBe(false);
    expect(isDateKey('14/12/2026')).toBe(false);
  });
  it('describes relative due dates', () => {
    expect(describeDueDate(TODAY, TODAY)).toMatchObject({ label: 'Today', isToday: true });
    expect(describeDueDate(addDays(TODAY, 1), TODAY).label).toBe('Tomorrow');
    expect(describeDueDate(addDays(TODAY, -1), TODAY)).toMatchObject({ label: 'Yesterday', isOverdue: true });
  });
  it('formats local dates', () => {
    expect(toDateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
});
