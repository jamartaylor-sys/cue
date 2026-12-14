import { ChevronDownIcon } from '../icons.jsx';

/** A styled native <select>: keeps full keyboard and screen-reader support. */
export default function Select({ id, label, value, onChange, options, className = '' }) {
  return (
    <div className={`relative ${className}`}>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <select
        id={id}
        value={value}
        onChange={onChange}
        className="focus-ring h-10 w-full appearance-none rounded-full border border-line bg-surface pr-9 pl-4 text-sm font-medium text-fg-soft transition-colors hover:border-line-strong"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDownIcon className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 text-muted" />
    </div>
  );
}
