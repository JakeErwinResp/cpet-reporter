# CPET Reporter

Privacy-first, 100% client-side CPET (cardiopulmonary exercise testing) analysis app.
No backend: all data enters via local file upload and lives in the browser (Zustand store,
optionally persisted to `sessionStorage` and exportable as a `.cpet` JSON session file).

## Stack

- React 19 + TypeScript + Vite
- Tailwind CSS v4 (`@tailwindcss/vite`)
- shadcn/ui v4 (base preset) in `src/components/ui`
- react-router-dom v7 — routes `/prepare`, `/upload`, `/analyse`, `/report`, each with `?step=n`
- Zustand store in `src/store/use-session-store.ts`
- TanStack Table (+ virtual) for tabular data
- visx for charts
- Papa Parse (csv/txt), SheetJS (xlsx/xls), Fuse.js (fuzzy column matching)

## Structure

- `src/components/ui/` — generated shadcn components only
- `src/components/` — shared app components (layout, stepper, navigators)
- `src/features/<section>/` — feature-specific pages and components
- `src/store/` — Zustand stores
- `src/lib/` — parsers, session save/load, constants
- `src/types/` — shared TypeScript types

Conventions: kebab-case files, PascalCase components, camelCase functions, `@/` alias imports.

## Scripts

- `npm run dev` — dev server
- `npm run build` — typecheck (`tsc -b`) + production build
- `npm run preview` — serve the production build
