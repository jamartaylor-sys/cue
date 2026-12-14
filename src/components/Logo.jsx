/** The Cue mark: an open "C" with a dot — a prompt, waiting for its cue. */
export function LogoMark({ className = 'size-8' }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
      <rect width="32" height="32" rx="9" className="fill-forest-800 dark:fill-forest-600" />
      <path
        d="M21.56 10.25A8 8 0 1 0 21.56 21.75"
        fill="none"
        className="stroke-cream-100"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="22.4" cy="16" r="2.2" className="fill-forest-300" />
    </svg>
  );
}

export default function Logo() {
  return (
    <span className="flex items-center gap-2.5">
      <LogoMark />
      <span className="font-display text-[1.4rem] font-semibold leading-none tracking-tight text-fg">Cue</span>
    </span>
  );
}
