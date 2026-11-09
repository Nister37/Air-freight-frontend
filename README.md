# Air Freight Operations frontend

React client for flight and load planning. It uses the Programming 6 frontend stack: React function components and
hooks, TypeScript, React Router, TanStack Query, React Hook Form with Zod, Material UI and Keycloak.

## Run locally on Windows

Requirements: Node.js, pnpm, Java 25 and Docker Desktop.

1. Start the backend infrastructure from the backend repository:

   ```powershell
   Set-Location "C:\Users\Pawel\IdeaProjects\Programming 6"
   docker compose up -d app_postgres app_rabbitmq idp_mysql idp_keycloak
   ```

2. Start the backend with local sample flights:

   ```powershell
   .\gradlew.bat bootRun --args="--spring.profiles.active=local,simulation"
   ```

3. In another PowerShell window, install and run the frontend:

   ```powershell
   Set-Location "C:\Users\Pawel\IdeaProjects\Programming 6 frontend"
   pnpm install
   pnpm dev
   ```

4. Open `http://localhost:5173`.

The development environment points to the API at `http://localhost:8080` and Keycloak at `http://localhost:8380`. Vite
deliberately keeps port 5173 because the backend and browser client are configured for that exact origin.

## Browser configuration and production builds

`src/config.ts` reads the public settings listed in [.env.example](.env.example). Its local defaults work in both
development and a production preview:

| Variable            | Local default           |
|---------------------|-------------------------|
| `VITE_BACKEND_URL`  | `http://localhost:8080` |
| `VITE_KC_URL`       | `http://localhost:8380` |
| `VITE_KC_REALM`     | `airfreight`            |
| `VITE_KC_CLIENT_ID` | `airfreight-web`        |

Copy `.env.example` to `.env.local` to override these values locally. For deployment, supply the target values in the
build environment or `.env.production.local` before `pnpm build`. All `VITE_` values are public and are embedded at
build time; do not put secrets in them. Rebuild after changing them.

To check the production build against the local backend and Keycloak, stop the dev server, then run:

```powershell
pnpm build
pnpm preview --port 5173 --strictPort
```

Keep port 5173 for the preview as well, because the local backend CORS and Keycloak redirect settings use that origin. A
deployed site needs its own allowed origin and Keycloak redirect URI configured.

## Keycloak

The browser client is the public client `airfreight-web` in realm `airfreight`. Create realm roles with these exact
names:

- `flight-planner`
- `load-planner`
- `admin`

Assign `flight-planner` to a user who needs to register/correct/remove delays and record departure or arrival. Do not
prefix realm roles with `ROLE_`; Spring adds that authority prefix after reading the token. Passwords are chosen during
local user setup and are not stored in this repository. The
backend [authentication.http](../Programming%206/src/test/http/authentication.http) documents the complete local
realm/client setup.

If login redirects to port 8380 and the browser reports `ERR_CONNECTION_REFUSED`, first check `docker compose ps`, wait
until `idp_mysql` is healthy, then restart only Keycloak with `docker compose restart idp_keycloak`.

## Available screens

- `/flights`: searchable list that defaults to today's UTC flights; choosing **All dates** explicitly lists every
  retained flight.
- `/flights/:number/:date/:airport`: flight times, delays and actual movement actions.
- `/flights/:number/:date/:airport/load`: load plan.

All displayed and entered operational times are explicitly Brussels local time. API conversion to and from UTC is
centralised in `src/utils/time.ts`.

## Verification

```powershell
pnpm lint
pnpm build
```
