import { useRef } from 'react';
import TaskItem from './TaskItem.jsx';
import EmptyState from '../EmptyState.jsx';

const nextFrame = (callback) => (window.requestAnimationFrame ?? setTimeout)(callback);

export default function TaskList({
  tasks,
  today,
  hasAnyTasks,
  onToggle,
  onUpdate,
  onDelete,
  onResetFilters,
  fallbackFocusRef,
}) {
  const listRef = useRef(null);

  // After deleting, move focus to a neighbouring task so keyboard users
  // don't lose their place.
  function handleDelete(id) {
    const index = tasks.findIndex((task) => task.id === id);
    onDelete(id);
    nextFrame(() => {
      const checkboxes = listRef.current?.querySelectorAll('input[type="checkbox"]');
      const target = checkboxes?.length
        ? checkboxes[Math.min(index, checkboxes.length - 1)]
        : fallbackFocusRef?.current;
      target?.focus({ preventScroll: true });
    });
  }

  if (!tasks.length) {
    return <EmptyState hasAnyTasks={hasAnyTasks} onResetFilters={onResetFilters} />;
  }

  return (
    <ul ref={listRef} aria-label="Tasks" className="space-y-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          task={task}
          today={today}
          onToggle={onToggle}
          onUpdate={onUpdate}
          onDelete={handleDelete}
        />
      ))}
    </ul>
  );
}
