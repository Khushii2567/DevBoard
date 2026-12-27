# DevBoard

A developer productivity and project management workspace. Frontend only: all data lives in your browser's LocalStorage.

![Dashboard](docs/dashboard.png)

## Features

- **Dashboard** with live statistics, weekly productivity, upcoming deadlines and activity
- **Projects** in grid or list view, with search, filter, sort and full CRUD
- **Kanban board** with drag-and-drop (mouse, touch and keyboard) and filters
- **Tasks** in table or list view, grouped into all, assigned, due today, overdue and completed
- **Calendar** with month and week views for deadlines and scheduled work
- **Analytics** with date ranges, trends, breakdowns and project progress
- **Settings**: profile, avatar, light/dark/system theme, preferences, export and reset
- Global search (`Ctrl/Cmd + K`), responsive layout, confirmation dialogs, toasts

![Board in dark mode](docs/board-dark.png)

## Tech stack

React, TypeScript, Vite, Tailwind CSS, React Router, Zustand, dnd-kit, Recharts, React Hook Form, Zod, date-fns, Sonner, Lucide.

## Run it

Needs Node.js 20.19+ or 22.12+.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # type-check and production build
npm run preview   # serve the build
```

## Deploy

Import the repository into Vercel (`vercel.json` handles page refreshes) or Netlify (`public/_redirects` does). Build command `npm run build`, output folder `dist`.

## Architecture

```
src/
  types/        Task, Project, Settings models
  constants/    Status, priority and colour metadata; mock teammates
  data/         Demo data with dates relative to today
  store/        data (persisted), settings (persisted), UI (temporary)
  utils/        Pure functions: statistics, sorting, dates, Zod schemas
  hooks/        Theme, media queries, shortcuts, delete confirmations
  components/   layout, common, tasks, projects, kanban, analytics
  pages/        One file per route, lazy loaded
```

Data flows one way: a component calls a store action, the store updates and saves to LocalStorage, and every page re-derives its numbers from the same task list.

## Limitations

- No accounts or sync: data stays in one browser.
- Teammates are mock profiles.
- "Notifications" are in-app toasts, not system notifications.
- The email field is profile data only; nothing is sent.
