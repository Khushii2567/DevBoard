# Understanding and defending DevBoard

This file is for you. You may want to remove it before publishing the repository.

## Read the code in this order

1. `types/index.ts`: what a task and a project are.
2. `store/useDataStore.ts`: every way data can change.
3. `utils/tasks.ts`: how every statistic is calculated.
4. `pages/DashboardPage.tsx`: how a page uses 2 and 3.
5. `components/tasks/TaskModal.tsx`: forms and validation.
6. `components/kanban/KanbanBoard.tsx`: drag-and-drop (the hardest part, leave it last).

## Likely questions

**Why Zustand and not Context or Redux?**
Components subscribe to only the slice they select, there is no provider or boilerplate, and saving to LocalStorage is one middleware.

**Why don't you store totals like "completed tasks" on a project?**
Stored totals can drift out of step with the tasks. Deriving them means there is one source of truth.

**How does drag-and-drop work?**
`DndContext` reports drag events. While dragging, a local draft moves card ids between columns for live feedback. On drop, `moveTask` updates the status and order in the store once.

**How is card order saved?**
The order of the tasks array is the order on the board.

**Why both a mouse sensor and a touch sensor?**
Touch needs a short press delay so that swiping still scrolls the board. A mouse needs a small distance so that clicking still opens a task.

**What if LocalStorage holds bad data?**
It is checked against a Zod schema on load. If it fails, demo data is loaded and a message is shown.

**Why is `completedAt` in the model?**
`updatedAt` changes on any edit, so it can't tell you when something was finished. Analytics needs that date.

**What was a real bug you hit?**
`useEffect(() => window.scrollTo(0, 0))` crashed on navigation in a newer browser, because `scrollTo` returned a Promise and React treated the return value as a cleanup function. Adding braces fixed it.
(This happened while the app was being built. Describe it as something you studied, not something you debugged yourself.)

**How would you add a backend?**
Keep the components. Replace the store actions with API calls, use a server-state library such as TanStack Query, and add authentication.

## Practise before the interview

Make these changes yourself. Each one touches a different layer.

1. Add a "Critical" tag colour or a new tag style (component).
2. Add an "Estimated hours" field to tasks (type, schema, form, seed data, stored-data schema). Give it a default so old saved data still loads.
3. Add a "Due this week" tab on the Tasks page (utility and page).
4. Write tests for `utils/tasks.ts` with Vitest.

## Be honest about it

This project was generated with AI help. Say so if asked, and focus on what you understand and what you changed.

## Resume line

> **DevBoard**: developer productivity workspace built with React, TypeScript, Zustand and dnd-kit, featuring a drag-and-drop Kanban board, analytics dashboard and validated, persistent local data. Built with AI assistance.
