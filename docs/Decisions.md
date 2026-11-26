# Decisions — Air Freight frontend

Why each choice was made. One entry per decision. Add a new entry when a choice is made or changed.

## Team split
- **Ronalds:** design system, general components (layout, menu, footer, buttons), load planning, universal 4xx/5xx pages, shared app setup.
- **Paweł:** flight planning, usability tests.
- Shared pieces (security, API client, time helpers) have one owner each, agreed before building.

## Stack
- **Vite + React + TypeScript**, as in the course. TypeScript everywhere; props typed with an `interface`.
- **pnpm** as package manager, as used in the course slides.
- **Libraries:** TanStack Query (server state), React Router (routing), Axios (HTTP), keycloak-js (login), MUI (UI), React Hook Form + Zod (forms and validation), Zustand (scoped ULD selection).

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
Group by feature (KdG Programming 6 slide "Structuring a React project"): one change no longer opens five folders; two domains, two developers, clear ownership.

```
src/
├── main.tsx, App.tsx
├── components/
│   ├── ui/        generic building blocks (buttons, states, error views)
│   ├── layout/    app shell (Layout, Header, Footer)
│   └── (ApiErrorPage, ErrorBoundary, RouteGuard — app-level shared)
├── features/
│   ├── loads/     api/, components/, hooks/, types/
│   └── flights/   api/, components/, hooks/, types/  (teammate's domain)
├── lib/           configured third-party libraries (Axios instance)
├── providers/     global React context + providers (SecurityContext)
├── pages/         one thin component per screen — reads URL, renders feature component
├── types/         global types (User)
└── utils/         global pure functions (apiError, time)
```

**lib/ vs utils/**: `lib/` holds configured third-party library instances (`backend` axios instance); `utils/` holds pure functions we wrote ourselves.

**providers/**: React context lives here instead of `contexts/` to signal that each file is a provider wrapper, not just a type.

**components/ui vs layout**: `ui/` = stateless building blocks reused anywhere; `layout/` = the app shell that wraps every page via `<Outlet>`.

**@/ import alias**: `@/` maps to `src/`. All code outside a feature uses `@/` paths (e.g. `@/components/ui/PrimaryButton`, `@/lib/backend`). Code inside a feature imports its own files with relative paths (`./`, `../`) and shared code with `@/`. One direction only: pages → features → shared. Shared code never imports features or pages. Features never import other features.

**ESLint import-direction rule**: `no-restricted-imports` overrides in `eslint.config.js` enforce the direction. `src/components/**`, `src/lib/**`, `src/providers/**`, `src/types/**`, `src/utils/**` forbid `@/features/**` and `@/pages/**`. `src/features/**` also forbids `@/features/**` and `@/pages/**` (cross-feature imports go through shared instead).

**No barrel files**: no `index.ts` re-exports; import the specific file directly so tree-shaking and refactoring stay clear.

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
- `PrimaryButton` (contained, white pill) for the main action on a screen; `SecondaryButton` (outlined) for other actions.
- Always use these for actions, never a raw MUI Button, so the look stays consistent.
- Exception: menu links in the header are navigation, not actions; they use MUI Button with component={NavLink} and color="inherit".

## Security
- keycloak-js, Authorization Code Flow + PKCE (S256), public client `airfreight-web` (a browser can't keep a secret).
- `SecurityContextProvider` as in the SPA security slides: check-sso on load, isInitCalled guard for StrictMode, token refreshed on expiry.
- Token set on our own axios instance `backend`, never on axios.defaults (it would leak to third-party APIs).
- `RouteGuard` around the layout: every page needs a login. UX only; the backend checks token + role on every request.
- `hasRole()` added to the context so pages decide what to show per role. Role names in one place (`ROLES` in `src/types/User.ts`).
- Keycloak config lives in each developer's local Keycloak (MySQL), not in git; setup steps shared with the team.
- `.env.development` is committed: public URLs only (SPA security slides). Secrets would go in an ignored `*.local` file.

## Header
- Shows the user's first name, their app roles (Keycloak's built-in roles filtered out) and a logout button.
- `ROLE_LABELS` typed as `Record<Role, string>`: adding a role without a label is a type error.

## Time handling
- Backend sends and expects UTC LocalDateTime without Z. All conversion goes through `src/utils/time.ts`; never `new Date(backendString)` (it would be read as browser-local time).
- dayjs + utc/timezone plugins: display and input in Europe/Brussels, correct across daylight-saving changes. Also what MUI date pickers use.
- Every screen states its time zone (`TIME_ZONE_LABEL`).
- Estimated times are only shown when they differ from the schedule (`differs()`).

## Unavailable actions and time zone
- `UnavailableReason`: an unavailable action stays visible but disabled, with the reason as text underneath. Not a tooltip: hover-only and invisible on touch screens; the brief wants the reason visible.
- One `reason` value drives both `disabled={!!reason}` and the message, so the button and the explanation can never disagree.
- `TimeZoneNote` ("All times in Brussels local time") on every screen that shows times; its text comes from `TIME_ZONE_LABEL` in time.ts, so the label and the conversion stay in sync.

## Error pages (4xx/5xx)
- One look (`ErrorPageView`: status code, title, message, actions), three triggers:
    - `NotFoundPage`: unknown URL (`*` route) → 404.
    - `ApiErrorPage`: a page's main request fails → backend status + `detail` message, retry + back to flights.
    - `ErrorBoundary`: a render crash → 500 view with reload.
- `ErrorState` (small) is for a failing section; `ApiErrorPage` replaces the whole page.
- Own class-component boundary (React only catches render errors in class components); no extra library.
- Boundary inside Layout, keyed by pathname: the header stays visible, and navigating to another page resets the error.

## Load planning: model and DTOs
- Central model in `src/features/loads/types/Load.ts` (what components use); backend JSON shapes (DTOs) + mapper in `src/features/loads/api/loadDtos.ts`, converted at the port (React part 4: one model, a DTO per port).
- Mapper unwraps { value } objects and splits ULDs into placed/unplaced once, so views don't filter.
- Times stay backend UTC strings in the model and are formatted only at display time via `src/utils/time.ts`.

## 26 November: focused state and validation improvements

Flight details now compose separate overview, delay and operations components. Each section owns its dialogs and errors; pages still own server/security hooks. Delay forms keep their editing session across refreshes and failed requests.

A scoped Zustand store owns only the selected ULD code. The keyed load screen creates a fresh store when switching flights, avoiding stale selection. The deck and cargo panel subscribe with selectors; loaded flights, ULDs and checks remain in TanStack Query. React Hook Form still owns form values, and SecurityContext still owns authentication.

The deck explains blockers in each affected position's tooltip and accessible label. Selecting a blocked ULD highlights its blockers with dashed outlines, including in read-only mode. Selection permits inspection; backend mutations still require the load-planner role and an open, non-final load.

Read services receive unknown JSON, validate it once with Zod and map it into frontend models. Write responses are unused; after HTTP success, invalidation reloads validated data. A malformed read response therefore offers a safe read retry instead of inviting the user to repeat a write that already committed. Schemas match the backend's nested identifiers and UTC LocalDateTime strings without Z. Invalid route identifiers render Not Found; invalid search filters show a correction message without fetching. Actual-time input validates calendar values, Brussels DST gaps and future times before conversion/submission; backend business validation remains authoritative.

Registering a delay shows submitted mutation variables while pending, then refetches through onSettled. The new-delay dialog hides while saving, keeps its form values, and reappears on failure so the user can retry. Confirmed flight times are not optimistically changed, and departure/finalisation continue to require backend success.
