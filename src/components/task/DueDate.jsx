import { describeDueDate } from '../../lib/dates.js';
import { CalendarIcon } from '../icons.jsx';

export default function DueDate({ date, today, completed }) {
  const { label, isOverdue, isToday } = describeDueDate(date, today);
  const overdue = isOverdue && !completed;

  let tone = 'text-muted';
  if (overdue) tone = 'font-medium text-danger';
  else if (isToday && !completed) tone = 'font-medium text-accent-text';

  return (
    <span className={`inline-flex items-center gap-1 text-xs ${tone}`}>
      <CalendarIcon className="size-3.5" />
      <span className="sr-only">Due </span>
      <time dateTime={date}>{overdue ? `Overdue · ${label}` : label}</time>
    </span>
  );
}
