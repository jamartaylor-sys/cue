import Kbd from '../ui/Kbd.jsx';

export default function Footer() {
  return (
    <footer className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 pt-2 pb-28 text-xs text-muted sm:px-6 lg:px-8">
      <p>Cue stores your tasks privately in this browser. Nothing leaves your device.</p>
      <p className="hidden items-center gap-3 sm:flex" aria-label="Keyboard shortcuts">
        <span className="flex items-center gap-1.5">
          <Kbd>N</Kbd> New task
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>/</Kbd> Search
        </span>
        <span className="flex items-center gap-1.5">
          <Kbd>Ctrl</Kbd>
          <Kbd>Z</Kbd> Undo delete
        </span>
      </p>
    </footer>
  );
}
