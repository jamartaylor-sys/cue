import { MoonIcon, SunIcon } from '../icons.jsx';

export default function ThemeToggle({ theme, onToggle }) {
  const isDark = theme === 'dark';
  const label = isDark ? 'Switch to light mode' : 'Switch to dark mode';

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={label}
      title={label}
      className="focus-ring relative grid size-10 place-items-center overflow-hidden rounded-full border border-line bg-surface text-fg transition-colors hover:border-line-strong hover:bg-surface-2"
    >
      <SunIcon
        className={`absolute size-[18px] transition duration-500 ${
          isDark ? 'rotate-0 scale-100 opacity-100' : '-rotate-90 scale-50 opacity-0'
        }`}
      />
      <MoonIcon
        className={`absolute size-[18px] transition duration-500 ${
          isDark ? 'rotate-90 scale-50 opacity-0' : 'rotate-0 scale-100 opacity-100'
        }`}
      />
    </button>
  );
}
