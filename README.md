# Programming 6 frontend

React + TypeScript with Vite, pnpm and ESLint. Requires Node.js 24 LTS and pnpm 11.28.2.

## Run

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local URL printed by Vite.

## Check

```sh
pnpm lint
pnpm build
pnpm preview
```

`preview` serves the production build after `build`.

## Folder structure

Add folders as needed, following the lecturers' layout:

```text
public/          Static assets served directly
src/
  assets/        Bundled images and other assets
  components/    Reusable UI components
  context/       Shared state and providers
  hooks/         Custom React hooks
  model/         TypeScript domain types
  pages/         Components attached to routes
  services/      Backend HTTP calls
```
