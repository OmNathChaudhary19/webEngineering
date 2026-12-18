# Assignment 1.4 Notes (State Management)

## What was implemented

- Added TanStack Query setup in `src/main.jsx` with `QueryClientProvider` and `ReactQueryDevtools`.
- Added API module `src/api/users.js` (single place that knows the base URL).
- Added query hooks in `src/hooks/useUsers.js`:
  - `useUsers()` for the users list (`['users']`)
  - `useUser(id)` for a single user (`['users', id]`, enabled only when id exists)
  - `useCreateUser()` mutation for creating a user
- Replaced hard-coded users on the list and detail pages with Query-driven data.
- Added loading, error, retry, and refetch/refresh states.
- Added an "Add user" form (name + email) with disabled submit while pending and inline error.
- Added optional Zustand UI store (`src/store/ui.js`) for grid/list view and search text.
  - Server data stays in TanStack Query.
  - UI-only state stays in Zustand.
  - Only `view` is persisted (`partialize`).

## Why `invalidateQueries` is preferred (when server is source of truth)

`invalidateQueries({ queryKey: ['users'] })` marks cached data as stale and triggers a refetch for active queries. This is preferred with a real API because the server is the source of truth: the refetch returns the authoritative list (including server-generated IDs, sorting, validation/normalization, and changes made by other clients). 

In this assignment we use `setQueryData` after create because JSONPlaceholder does not persist POSTed records. The code includes the `invalidateQueries` alternative as a comment for the real API case (e.g., the Unit 2 `users-api`).

## DevTools observation (how to verify)

1. Run `npm run dev` and open `/users`.
2. Open React Query Devtools (bottom-right TanStack logo).
3. Confirm the `['users']` query is `success` and cached.
4. Open a user detail page, then go back to `/users`.
5. Within `staleTime` (30s), the list should render from cache (no refetch). After staleTime or on manual refetch/window focus, it refetches.

For screenshots (submission): capture Devtools showing cached `['users']`, and capture loading/error states (throttle network or temporarily break `VITE_API_URL`).

## Short answers

### Server state vs client state

- **Server state** lives on a server and the frontend keeps a cached copy (e.g., users fetched from an API). It can become stale and needs fetching, caching, deduping, retries, and synchronization.
- **Client/UI state** lives only in the browser (e.g., modal open, selected tab, grid/list view, search input). It is fully controlled by the UI and does not need server synchronization.

### One reason to choose Redux Toolkit over Zustand

Choose Redux Toolkit when you need strict, predictable state management conventions for a large team/app (single store pattern, action/reducer workflow, strong devtools/time-travel/middleware ecosystem, and patterns like RTK Query) where consistency and auditability matter more than minimal boilerplate.

### What does `staleTime` do?

`staleTime` controls how long fetched data is considered "fresh". While data is fresh, TanStack Query will not refetch it on triggers like mount/focus (it serves the cached data). After `staleTime` passes, data becomes stale and eligible for background refetching.
