# Code Explainer — frontend

Paste a Python or JavaScript snippet and get a 2–4 sentence plain-English explanation. Each sentence is linked to highlighted ranges in the code.

This repository is the web UI. The API, which handles AST analysis, Groq calls and validation, lives in the separate **backend** repository.

## Stack

React 18, TypeScript (strict), Vite, TanStack Query, React Router, Monaco, Tailwind, zod | Vitest, Testing Library, MSW, Playwright | pnpm, Docker (unprivileged nginx), GitHub Actions.

## Layout

```
.
├── AGENTS.md              # binding rules for AI coding agents (CLAUDE.md points here)
├── src/                   # React app
├── tests/e2e/             # Playwright specs (mocked API)
├── openapi.json           # copy of the backend's API spec (pnpm api:sync); never edit by hand
├── docker-compose.yml     # local run: web on :8080
└── .env.example           # every config variable (VITE_* are public)
```

## Run locally

Start the backend first, from its own repository. Then:

```sh
cp .env.example .env        # VITE_API_BASE_URL must point at the backend (default http://localhost:8000)
docker compose up --build
```

Web UI: http://localhost:8080. The backend's `CORS_ALLOWED_ORIGINS` must include this origin (its default does).

Development (Node 22+):

```sh
corepack enable             # once, provides the pinned pnpm
pnpm install --frozen-lockfile
pnpm dev                    # http://localhost:5173 (add that origin to the backend's CORS_ALLOWED_ORIGINS)
pnpm format:check && pnpm lint && pnpm typecheck
pnpm test                   # Vitest + Testing Library + MSW + axe
pnpm e2e                    # Playwright (run `pnpm exec playwright install chromium` once)
pnpm build && pnpm size
```

## Using the app

The UI is a single workspace with three panels: history, the Monaco editor, and the explanation. At 900–1199 px wide, the history panel collapses behind a toggle. Below 900 px, the panels become tabs.

- Paste code and press **Explain** or <kbd>Ctrl</kbd>/<kbd>⌘</kbd>+<kbd>Enter</kbd>. Each result has its own URL, `/e/:id`.
- Hover over or focus a sentence number, segment chip or inline identifier to highlight its code. Moving the cursor in the editor highlights the matching sentences.
- The model list comes only from the backend's `GET /api/v1/models`. Your choice is saved in `localStorage`. A chip shows which model answered, with a notice if a fallback model answered instead.
- To show history, set `VITE_FEATURE_HISTORY=true` here and `FEATURE_HISTORY=true` in the backend, then rebuild.
- To show the **Optimize** button, set `VITE_FEATURE_OPTIMIZE=true` here and `FEATURE_OPTIMIZE_DIFF=true` in the backend, then rebuild. It opens a side-by-side diff of your code and an AI-suggested version. The backend checks that the suggestion parses and keeps every function and class name, but never runs it, so it is labelled "AI suggestion — not verified".

## API types

`src/api/generated/` is generated from `openapi.json`. Never edit either by hand. When the backend API changes, clone the backend next to this repo and run:

```sh
pnpm api:sync               # copies ../backend/openapi.json
pnpm api:generate
pnpm typecheck
```

CI checks that the generated types match `openapi.json`.

## Configuration

All configuration comes from build-time `VITE_*` variables, validated in `src/config/env.ts`. They end up in the public bundle, so never put a secret in them. New user-facing features ship behind a flag that defaults to `false`.

## Deploy online

The backend repository's `deploy/deploy.sh` builds this app's image from a sibling clone and deploys both. See that repository's `deploy/README.md`.

## Contributing

Read [AGENTS.md](AGENTS.md) first. Its rules are binding for humans and agents alike.
