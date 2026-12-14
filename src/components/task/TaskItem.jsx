import { useEffect, useRef, useState } from 'react';
import { PencilIcon, TrashIcon } from '../icons.jsx';
import IconButton from '../ui/IconButton.jsx';
import { PriorityBadge } from './Priority.jsx';
import DueDate from './DueDate.jsx';
import TaskCheckbox from './TaskCheckbox.jsx';
import TaskEditor from './TaskEditor.jsx';

export default function TaskItem({ task, today, onToggle, onUpdate, onDelete }) {
  const [editing, setEditing] = useState(false);
  const editButtonRef = useRef(null);
  const restoreFocus = useRef(false);

  // After closing the editor, return keyboard focus to the Edit button.
  useEffect(() => {
    if (!editing && restoreFocus.current) {
      restoreFocus.current = false;
      editButtonRef.current?.focus();
    }
  }, [editing]);

  function closeEditor() {
    restoreFocus.current = true;
    setEditing(false);
  }

  if (editing) {
    return (
      <li className="animate-task-in">
        <TaskEditor
          task={task}
          onCancel={closeEditor}
          onSave={(changes) => {
            onUpdate(task.id, changes);
            closeEditor();
          }}
        />
      </li>
    );
  }

  return (
    <li
      className={`group flex animate-task-in items-start gap-2 rounded-2xl border py-2 pr-2 pl-1.5 transition-[border-color,box-shadow,background-color] duration-200 hover:border-line-strong hover:shadow-card sm:gap-3 sm:pr-3 sm:pl-2 ${
        task.completed ? 'border-line/70 bg-surface/55' : 'border-line bg-surface'
      }`}
    >
      <TaskCheckbox
        checked={task.completed}
        onChange={() => onToggle(task.id)}
        label={`Mark “${task.title}” as ${task.completed ? 'not done' : 'done'}`}
      />

      <div className="min-w-0 flex-1 py-1.5">
        <p
          onDoubleClick={() => setEditing(true)}
          className={`text-[15px] leading-snug break-words transition-colors duration-300 ${
            task.completed ? 'text-muted line-through decoration-1' : 'text-fg'
          }`}
        >
          {task.title}
        </p>
        <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1">
          <PriorityBadge priority={task.priority} />
          {task.dueDate && <DueDate date={task.dueDate} today={today} completed={task.completed} />}
        </div>
      </div>

      <div className="flex items-center gap-0.5 pt-0.5 transition-opacity duration-200 can-hover:opacity-0 can-hover:group-hover:opacity-100 can-hover:group-focus-within:opacity-100">
        <IconButton ref={editButtonRef} label={`Edit “${task.title}”`} onClick={() => setEditing(true)}>
          <PencilIcon className="size-[17px]" />
        </IconButton>
        <IconButton label={`Delete “${task.title}”`} tone="danger" onClick={() => onDelete(task.id)}>
          <TrashIcon className="size-[17px]" />
        </IconButton>
      </div>
    </li>
  );
}
