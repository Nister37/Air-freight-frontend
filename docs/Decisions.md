# Decisions — Air Freight frontend

Why each choice was made. One entry per decision. Add a new entry when a choice is made or changed.

## Team split
- **Ronalds:** design system, general components (layout, menu, footer, buttons), load planning, universal 4xx/5xx pages, shared app setup.
- **Paweł:** flight planning, usability tests.
- Shared pieces (security, API client, time helpers) have one owner each, agreed before building.

## Stack
- **Vite + React + TypeScript**, as in the course. TypeScript everywhere; props typed with an `interface`.
- **pnpm** as package manager, as used in the course slides.
- **Libraries:** TanStack Query (server state), React Router (routing), Axios (HTTP), keycloak-js (login), MUI (UI), React Hook Form + Zod (forms and validation).

## Linter: ESLint
- The course relies on the `react-hooks` rules (rules of hooks, exhaustive deps, compiler-related rules).
- OxLint is faster but doesn't fully cover these rules yet.

## React Compiler
- Enabled in `vite.config.ts` (`@rolldown/plugin-babel` + `reactCompilerPreset`, mode `infer`), as in React part 4.
- The compiler memoizes automatically, so no hand-written `memo` / `useMemo` / `useCallback` unless profiling shows a need.

## Dev server on port 5173 (strictPort)
- The backend's CORS only allows `http://localhost:5173`.
- `strictPort` makes Vite fail instead of silently switching to 5174, which would show up as confusing CORS errors.

## Environment variables
- `VITE_BACKEND_URL`, `VITE_KC_URL`, `VITE_KC_REALM`, `VITE_KC_CLIENT_ID` in `.env.development`.
- Every `VITE_` variable ends up in the bundle: fine for URLs, never for secrets.

## Folder structure and naming
- `model/`: central model types and Zod schemas.
- `services/`: Axios calls, one file per backend resource, no React.
- `hooks/`: `use…` wrappers around `useQuery` / `useMutation`.
- `contexts/`: app-wide context (security).
- `components/`: reusable, props-only components (`…View`, layout, buttons).
- `pages/`: one per route (`…Page`); reads the URL, calls hooks, passes data to views.
- Layers: page → hook → service → backend. Components never call Axios directly.

## Design system: MUI
- Course-aligned (Piggybank uses MUI start to finish); full component set; theming via `createTheme` + `ThemeProvider`.
- Trade-off: components live in `node_modules`, so customisation goes through props, `sx`, the theme or a wrapper component.
- The aircraft deck is custom-drawn; no library has a floor plan.

## Visual style: dark, aviation-inspired
- Inspired by the FocusFlight app's style; no branding copied.
- Dark scheme by default, light scheme available (theming criterion).
- White pill = primary action, amber = accent/status, outlined = secondary action.
- Monospace font (JetBrains Mono) for flight numbers, ULD codes and times, so digits line up. Inter for everything else.
- Cards: rounded (20px), thin divider border, no MUI dark-mode overlay.

## Theming rules
- Default mode forced to dark (`ThemeProvider defaultMode="dark"`); otherwise MUI follows the OS setting.
- Colours only from theme tokens (`background.default`, `text.primary`, `secondary.main`…), never hard-coded in components.
- Styling only via the theme and `sx`; no loose CSS files (`index.css` / `App.css` removed, `CssBaseline` resets the browser styles).

## Routing and layout
- React Router, declarative (`BrowserRouter`, `Routes`, `Route`).
- `Layout` is a parent route with `<Outlet />`, so the header and footer stay on every page; pages without the layout can sit outside it later.
- `/` redirects to `/flights`; the brief says the app opens on today's flights.
- `*` → `NotFoundPage`, inside the layout so the menu stays usable.

## Buttons
- `PrimaryButton` (contained, white pill) for the main action; `SecondaryButton` (outlined) for other actions.
- Always use these instead of a raw MUI Button, so the look stays consistent across pages.
