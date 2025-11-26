# Repository Guidelines

This is a Next.js 16 (App Router) project using TypeScript, Tailwind CSS 4, and ESLint with the Next Core Web Vitals rules. Use this guide to keep contributions consistent.

## Project Structure & Module Organization
- `app/`: Layout (`layout.tsx`), global styles (`globals.css`), and routed pages like `page.tsx`. Add shared UI in `app/(components|sections)/` to keep pages lean.
- `public/`: Static assets served as-is; reference with `/asset-name.ext`.
- `.next/`: Build output (generated); never commit.
- Config roots: `next.config.ts`, `tsconfig.json`, `eslint.config.mjs`, `postcss.config.mjs`. Keep changes small and documented in PRs.

## Build, Test, and Development Commands
- `npm run dev`: Start the dev server at `http://localhost:3000` with hot reload.
- `npm run build`: Production build (required before `start`); fails on type or lint errors.
- `npm run start`: Serve the built app locally; run `build` first.
- `npm run lint`: ESLint with Next presets; run before pushing to catch regressions early.

## Coding Style & Naming Conventions
- TypeScript, functional React components, and hooks-first patterns. Prefer server components unless client state/effects are required.
- Keep files and components in PascalCase (`NavBar.tsx`); co-locate styles next to components when practical.
- Indent with two spaces; end lines with semicolons; prefer double quotes to match existing files.
- Tailwind: compose utility classes; avoid inline styles unless necessary for dynamic values.

## Testing Guidelines
- A formal test suite is not yet configured. When adding tests, place them near the code (`Component.test.tsx`) or under `app/__tests__/`.
- Use React Testing Library for component behavior and Playwright for end-to-end flows; favor accessibility-first queries.
- At minimum, run `npm run lint` before PRs; add tests for new behaviors or bug fixes, especially around routing and data formatting.

## Commit & Pull Request Guidelines
- No convention beyond the initial scaffold commit; use short, imperative summaries (e.g., `Add chart grid overlay`). Include a brief body when context is non-obvious.
- Scope each commit to a single concern; avoid mixing refactors with feature work.
- PRs: provide a clear description, linked issue (if any), screenshots for UI-facing changes, and manual test notes (`npm run dev` steps or lint results). Flag breaking changes or required migrations.

## Security & Configuration Tips
- Never commit secrets; store env values in `.env.local` and document required keys in the PR.
- Remove debug data before committing. Validate any new dependencies for license and bundle impact.
