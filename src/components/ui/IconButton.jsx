const TONES = {
  default: 'hover:bg-surface-2 hover:text-fg',
  danger: 'hover:bg-danger-soft hover:text-danger',
};

/** A round, icon-only button. `label` is required: it's what screen readers announce. */
export default function IconButton({ label, onClick, children, tone = 'default', className = '', ref }) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`focus-ring grid size-9 shrink-0 place-items-center rounded-full text-muted transition-colors ${TONES[tone]} ${className}`}
    >
      {children}
    </button>
  );
}
