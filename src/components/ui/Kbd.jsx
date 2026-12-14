export default function Kbd({ children, className = '' }) {
  return (
    <kbd
      className={`inline-flex min-w-5 items-center justify-center rounded-md border border-line bg-surface px-1.5 py-0.5 font-sans text-[11px] font-medium text-fg-soft ${className}`}
    >
      {children}
    </kbd>
  );
}
