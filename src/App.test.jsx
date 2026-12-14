import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';
import { STORAGE_KEYS } from './lib/storage.js';
import { addDays, toDateKey } from './lib/dates.js';

function setup() {
  const user = userEvent.setup();
  const utils = render(<App />);
  return { user, ...utils };
}

const addForm = () => screen.getByRole('form', { name: /add a new task/i });
const taskList = () => screen.getByRole('list', { name: 'Tasks' });
const itemFor = (title) => within(taskList()).getByText(title).closest('li');
const progress = () => screen.getByRole('progressbar');

async function addTask(user, title, { priority, due } = {}) {
  const form = addForm();
  if (priority) await user.click(within(form).getByRole('radio', { name: priority }));
  if (due) fireEvent.change(within(form).getByLabelText('Due'), { target: { value: due } });
  await user.type(within(form).getByLabelText('New task'), title);
  await user.click(within(form).getByRole('button', { name: /add task/i }));
}

describe('Cue', () => {
  it('shows an empty state and 0% progress on first load', () => {
    setup();
    expect(screen.getByText(/a clear slate/i)).toBeInTheDocument();
    expect(progress()).toHaveAttribute('aria-valuenow', '0');
  });

  it('creates a task and clears the form', async () => {
    const { user } = setup();
    await addTask(user, 'Write the brief');
    expect(within(taskList()).getByText('Write the brief')).toBeInTheDocument();
    expect(screen.getByLabelText('New task')).toHaveValue('');
  });

  it('prevents empty and whitespace-only submissions', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /add task/i }));
    expect(screen.getByRole('alert')).toHaveTextContent(/enter a task name/i);

    await user.type(screen.getByLabelText('New task'), '     {Enter}');
    expect(screen.queryByRole('list', { name: 'Tasks' })).not.toBeInTheDocument();
    expect(screen.getByLabelText('New task')).toHaveAttribute('aria-invalid', 'true');
  });

  it('marks tasks complete and incomplete, updating progress', async () => {
    const { user } = setup();
    await addTask(user, 'Alpha');
    await addTask(user, 'Beta');

    await user.click(screen.getByRole('checkbox', { name: /mark “alpha” as done/i }));
    expect(progress()).toHaveAttribute('aria-valuenow', '50');
    expect(screen.getByRole('checkbox', { name: /mark “alpha” as not done/i })).toBeChecked();

    await user.click(screen.getByRole('checkbox', { name: /mark “alpha” as not done/i }));
    expect(progress()).toHaveAttribute('aria-valuenow', '0');
  });

  it('assigns priority and due dates', async () => {
    const { user } = setup();
    await addTask(user, 'Pay rent', { priority: 'High', due: toDateKey() });
    const item = itemFor('Pay rent');
    expect(within(item).getByText('High')).toBeInTheDocument();
    expect(within(item).getByText('Today')).toBeInTheDocument();
  });

  it('edits a task, supports cancel, and rejects empty titles', async () => {
    const { user } = setup();
    await addTask(user, 'Draft plan');

    // Cancel with Escape
    await user.click(screen.getByRole('button', { name: /edit “draft plan”/i }));
    await user.keyboard('Something else{Escape}');
    expect(within(taskList()).getByText('Draft plan')).toBeInTheDocument();

    // Empty title is refused
    await user.click(screen.getByRole('button', { name: /edit “draft plan”/i }));
    await user.clear(screen.getByLabelText('Task name'));
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/needs a name/i);

    // Real edit: title, priority and due date
    await user.type(screen.getByLabelText('Task name'), 'Final plan');
    const editor = screen.getByRole('form', { name: /edit task/i });
    await user.click(within(editor).getByRole('radio', { name: 'Low' }));
    fireEvent.change(within(editor).getByLabelText('Due'), { target: { value: addDays(toDateKey(), 1) } });
    await user.click(within(editor).getByRole('button', { name: 'Save' }));

    const item = itemFor('Final plan');
    expect(within(item).getByText('Low')).toBeInTheDocument();
    expect(within(item).getByText('Tomorrow')).toBeInTheDocument();
    expect(screen.queryByText('Draft plan')).not.toBeInTheDocument();
  });

  it('deletes a task and restores it with Undo', async () => {
    const { user } = setup();
    await addTask(user, 'Temporary');
    await user.click(screen.getByRole('button', { name: /delete “temporary”/i }));

    expect(screen.queryByText('Temporary', { selector: 'li p' })).not.toBeInTheDocument();
    expect(screen.getByText(/deleted/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /undo/i }));
    expect(within(taskList()).getByText('Temporary')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /undo/i })).not.toBeInTheDocument();
  });

  it('supports Ctrl+Z to undo a delete', async () => {
    const { user } = setup();
    await addTask(user, 'Keyboard task');
    await user.click(screen.getByRole('button', { name: /delete “keyboard task”/i }));
    await user.keyboard('{Control>}z{/Control}');
    expect(within(taskList()).getByText('Keyboard task')).toBeInTheDocument();
  });

  it('clears completed tasks and can undo that too', async () => {
    const { user } = setup();
    await addTask(user, 'One');
    await addTask(user, 'Two');
    await user.click(screen.getByRole('checkbox', { name: /mark “one” as done/i }));
    await user.click(screen.getByRole('button', { name: /clear completed \(1\)/i }));
    expect(within(taskList()).queryByText('One')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /undo/i }));
    expect(within(taskList()).getByText('One')).toBeInTheDocument();
  });

  it('searches and filters by view and priority', async () => {
    const { user } = setup();
    await addTask(user, 'Call the bank', { priority: 'High' });
    await addTask(user, 'Water plants', { priority: 'Low', due: addDays(toDateKey(), -2) });
    await addTask(user, 'Book flights', { due: addDays(toDateKey(), 3) });

    // Search
    await user.type(screen.getByRole('searchbox', { name: 'Search tasks' }), 'bank');
    expect(within(taskList()).getAllByRole('listitem')).toHaveLength(1);
    await user.clear(screen.getByRole('searchbox', { name: 'Search tasks' }));

    // Priority filter
    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'low');
    expect(within(taskList()).getByText('Water plants')).toBeInTheDocument();
    expect(within(taskList()).getAllByRole('listitem')).toHaveLength(1);
    await user.selectOptions(screen.getByLabelText('Filter by priority'), 'all');

    // Views
    await user.click(screen.getByRole('button', { name: /^overdue/i }));
    expect(within(taskList()).getByText('Water plants')).toBeInTheDocument();
    expect(within(taskList()).getByText(/overdue ·/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^upcoming/i }));
    expect(within(taskList()).getAllByRole('listitem')).toHaveLength(1);
    expect(within(taskList()).getByText('Book flights')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^completed/i }));
    expect(screen.getByText(/nothing here/i)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /show all tasks/i }));
    expect(within(taskList()).getAllByRole('listitem')).toHaveLength(3);
  });

  it('reveals a new task that the current view would hide', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /^completed/i }));
    await addTask(user, 'Fresh task');
    expect(within(taskList()).getByText('Fresh task')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^all tasks/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('persists tasks in localStorage across reloads', async () => {
    const { user, unmount } = setup();
    await addTask(user, 'Survive refresh', { priority: 'High' });
    await user.click(screen.getByRole('checkbox', { name: /mark “survive refresh” as done/i }));

    const saved = JSON.parse(localStorage.getItem(STORAGE_KEYS.tasks));
    expect(saved[0]).toMatchObject({ title: 'Survive refresh', priority: 'high', completed: true });

    unmount();
    render(<App />);
    expect(within(taskList()).getByText('Survive refresh')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: /survive refresh/i })).toBeChecked();
  });

  it('recovers gracefully from corrupted storage', () => {
    localStorage.setItem(STORAGE_KEYS.tasks, '{not valid json');
    setup();
    expect(screen.getByText(/a clear slate/i)).toBeInTheDocument();
  });

  it('toggles light and dark mode and remembers the choice', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /switch to dark mode/i }));
    expect(document.documentElement).toHaveClass('dark');
    expect(localStorage.getItem(STORAGE_KEYS.theme)).toBe('dark');

    await user.click(screen.getByRole('button', { name: /switch to light mode/i }));
    expect(document.documentElement).not.toHaveClass('dark');
    expect(localStorage.getItem(STORAGE_KEYS.theme)).toBe('light');
  });
});
