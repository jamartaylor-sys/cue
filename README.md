# Cue

**Tasks, right on cue.** Cue is a calm, focused to-do list dashboard built with React, Vite and Tailwind CSS. It runs entirely in your browser: no accounts, no servers, no paid APIs. Your tasks are saved locally and survive page refreshes.

**Live demo:** [cue-eight-rho.vercel.app](https://cue-eight-rho.vercel.app)

---

## Features

| | |
|---|---|
| **Full CRUD** | Create, view, edit (inline) and delete tasks |
| **Completion** | Mark tasks done or not done with an animated checkbox |
| **Priorities** | Low, Medium and High, each with its own visual treatment |
| **Due dates** | Friendly labels (*Today*, *Tomorrow*, *Friday*) plus overdue highlighting |
| **Search & filter** | Live search, priority filter, and views: All, Active, Due today, Upcoming, Overdue, Completed |
| **Sorting** | Smart order, due date, priority, newest first, or A to Z |
| **Progress** | Completion percentage, a progress bar and live counts |
| **Undo** | Every delete (including *Clear completed*) can be undone from a toast or with <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Z</kbd> |
| **Validation** | Empty or whitespace-only tasks are rejected with a clear message |
| **Persistence** | Saved to `localStorage`, synced across open tabs, and resilient to corrupted data |
| **Light & dark mode** | Follows your system setting until you choose, with no flash on load |
| **Accessible** | Semantic HTML, labelled controls, visible focus rings, live announcements, reduced-motion support |
| **Responsive** | Designed for phones, tablets and desktops |

### Keyboard shortcuts

| Key | Action |
|---|---|
| <kbd>N</kbd> | Focus the new-task field |
| <kbd>/</kbd> | Focus search |
| <kbd>Esc</kbd> | Cancel an edit, or clear the search |
| <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>Z</kbd> | Undo the last delete |
| Double-click a task | Edit it |

---

## Getting started

### Prerequisites

- [Node.js](https://nodejs.org/) **22.12 or newer** (the current LTS, Node 26, is recommended). npm comes with it.
- [Git](https://git-scm.com/) (optional, for version control and GitHub).

Check what's installed:

```bash
node --version
npm --version
git --version
```

### Install and run

```bash
npm install      # install dependencies (first time only)
npm run dev      # start the dev server at http://localhost:5173
```

### Available scripts

| Command | What it does |
|---|---|
| `npm run dev` | Starts the development server with hot reload |
| `npm run build` | Creates an optimised production build in `dist/` |
| `npm run preview` | Serves the production build locally to check it |
| `npm test` | Runs the automated test suite once |
| `npm run test:watch` | Re-runs tests as you edit |
| `npm run lint` | Checks the code for common mistakes |

---

## Project structure

```
Cue/
├── index.html               # The single HTML page; also applies the saved theme before load
├── public/
│   └── favicon.svg          # Browser-tab icon (the Cue mark)
├── src/
│   ├── main.jsx             # Entry point: loads fonts and styles, mounts <App />
│   ├── App.jsx              # Page layout, filters state and keyboard shortcuts
│   ├── index.css            # Tailwind setup, brand colours, light/dark tokens, animations
│   ├── lib/                 # Plain JavaScript logic, no React (easy to test)
│   │   ├── tasks.js         # Task shape, reducer, filtering, sorting, statistics
│   │   ├── dates.js         # Local date helpers ("Today", "Tomorrow", overdue)
│   │   └── storage.js       # Safe localStorage read/write
│   ├── hooks/               # Reusable React state
│   │   ├── useTasks.js      # The task list: load, save, add/edit/delete/undo
│   │   ├── useTheme.js      # Light/dark mode
│   │   └── useToday.js      # Today's date, refreshed after midnight
│   ├── components/
│   │   ├── layout/          # Header, Footer, ThemeToggle
│   │   ├── dashboard/       # StatsPanel, ProgressBar, ViewNav, Toolbar
│   │   ├── task/            # TaskForm, TaskList, TaskItem, TaskEditor, Priority, DueDate…
│   │   ├── ui/              # Generic building blocks: IconButton, Select, Kbd
│   │   ├── EmptyState.jsx
│   │   ├── UndoToast.jsx
│   │   ├── Logo.jsx
│   │   └── icons.jsx
│   └── test/setup.js        # Test configuration
├── vite.config.js           # Vite + React + Tailwind + test settings
├── eslint.config.js         # Lint rules
├── vercel.json              # Vercel build settings
└── package.json             # Dependencies and scripts
```

**How data flows:** `useTasks` holds the list and saves it to `localStorage` whenever it changes. Every change goes through one function, `tasksReducer` in `lib/tasks.js`, which makes behaviour predictable and testable. `App.jsx` combines the list with the current filters to decide what to show, then passes data down to the components.

### Data model

Each task is stored as:

```json
{
  "id": "2b1c…",
  "title": "Draft the Q1 plan",
  "priority": "high",
  "dueDate": "2026-12-18",
  "completed": false,
  "createdAt": "2026-12-14T15:04:05.000Z",
  "updatedAt": "2026-12-14T15:04:05.000Z",
  "completedAt": null
}
```

Tasks live under the `cue.tasks.v1` key; the theme lives under `cue.theme`. Clearing your browser's site data removes them.

---

## Design

- **Palette:** deep forest green (`#173d2b`), cream (`#f6f1e4`) and near-black (`#0a0b0a`), with a muted clay used only for high priority and overdue warnings.
- **Typography:** *Fraunces* for display headings, *Inter* for the interface. Both are self-hosted through Fontsource, so there are no external font requests.
- **Motion:** gentle entrance, check and toast animations, all disabled when the OS "reduce motion" setting is on.

---

## Deployment

The project is ready for GitHub and Vercel but **has not been published**.

### Push to GitHub

```bash
git init
git add .
git commit -m "Initial commit: Cue to-do app"
git branch -M main
git remote add origin https://github.com/<your-username>/cue.git
git push -u origin main
```

### Deploy on Vercel

1. Sign in at [vercel.com](https://vercel.com) and choose **Add New → Project**.
2. Import the GitHub repository.
3. Vercel detects Vite automatically (`vercel.json` pins the settings): build command `npm run build`, output directory `dist`.
4. Click **Deploy**.

No environment variables are needed.

---

## Testing

`npm test` runs unit tests for the task logic and integration tests that drive the real UI: creating, validating, completing, editing, deleting and undoing tasks, filtering, searching, persistence across reloads, corrupted-storage recovery and theme switching.

## Notes and limitations

- Data is per browser and per device; there is no cloud sync by design.
- Undo covers the most recent deletion only.

## License

Add the license of your choice (for example MIT) before publishing.
