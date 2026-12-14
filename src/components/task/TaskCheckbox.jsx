import { CheckIcon } from '../icons.jsx';

/** A round, animated checkbox with a 40px touch target. */
export default function TaskCheckbox({ checked, onChange, label }) {
  return (
    <span className="relative grid size-10 shrink-0 place-items-center">
      <input
        type="checkbox"
        checked={checked}
        onChange={onChange}
        aria-label={label}
        className="focus-ring peer size-[22px] cursor-pointer appearance-none rounded-full border-[1.5px] border-line-strong bg-surface transition-colors not-checked:hover:border-accent-text checked:border-accent checked:bg-accent"
      />
      {checked && (
        <CheckIcon className="pointer-events-none absolute size-3.5 animate-pop text-accent-fg" strokeWidth={2.75} />
      )}
    </span>
  );
}
