# AGENTS.md — Code Explainer frontend (rules for AI coding agents)

This repository is the **frontend** (React) of Code Explainer. The backend is a separate repository (`backend`). For a local full-stack run or to refresh the API spec, clone both side by side (`<dir>/backend`, `<dir>/frontend`).

These rules are binding for every task in this repository. Part A holds the project-wide rules shared with the backend repo; Part B holds the frontend rules. If two rules conflict, Part A wins.

# Part A — Project rules (shared by the backend and frontend repos)

## A0. Project in one paragraph

Code Explainer is a web app. A user pastes a Python or JavaScript snippet and gets a 2–4 sentence plain-English explanation. Each sentence is linked to highlighted code ranges. The backend (FastAPI) parses the code into an AST, sends AST facts plus the code to an LLM, and **validates the LLM output against the AST** before returning it. The frontend (React + Monaco) shows the code, highlights and explanation, plus history and an optional diff view of an AI-optimized version.

Stack: Python 3.12, FastAPI, Pydantic v2, SQLAlchemy 2 async, SQLite (WAL) via aiosqlite, Alembic, tree-sitter | React 18, TypeScript strict, Vite, TanStack Query, Monaco, Tailwind | Docker Compose, GitHub Actions.

Datastore: **SQLite only**, as one file on a persistent volume. There is no Redis and no database server. The backend runs as a single process.

LLM: **Groq API only**, through the official `groq` Python SDK. Users pick the model in the UI from an allowlist defined in the backend's `config/models.yaml` and served by `GET /api/v1/models`. Default model: `openai/gpt-oss-120b`.

## A1. Hard constraints — NEVER violate, no exceptions

1. NEVER execute user-submitted code. No `eval`, `exec`, `compile` (other than `ast.parse`), `subprocess`, `pickle`, `new Function`, `vm`, or a shell on user input.
2. NEVER return LLM output to the client without running it through the backend's `app/llm/validator.py`.
3. NEVER let the LLM produce line numbers or ranges. Ranges come only from the AST (`segment_id` → range).
4. NEVER log, persist or send to a third party user code that has not passed secret redaction (the backend's `app/core/security.py`).
5. NEVER log user code, prompts, completions, secrets or tokens.
6. NEVER hard-code secrets, API keys, model IDs, URLs or limits. Read them from config.
7. NEVER import an LLM vendor SDK outside the backend's `app/llm/adapters/`.
8. NEVER hand-write API types. Regenerate them from `openapi.json` (synced from the backend) with `pnpm api:generate`.
9. NEVER use `dangerouslySetInnerHTML` or render LLM output as HTML.
10. NEVER disable, skip or weaken a test, lint rule or type check to make a task pass (`# type: ignore`, `# noqa`, `@ts-ignore`, `eslint-disable`, `.skip`, lowering coverage thresholds).
11. NEVER add, remove or upgrade a dependency unless the task explicitly asks for it. NEVER add Redis, Postgres, or any other datastore or broker.
12. NEVER modify generated or synced files by hand: `src/api/generated/**`, `openapi.json`, or lockfiles.
13. NEVER commit, push, force-push, rewrite git history or change branch protection unless the user explicitly asks.
14. NEVER create files outside the structure in §A4 and the Part B directory map without a stated reason.
15. NEVER call a real LLM provider in tests. Use `FakeProvider` with recorded responses.
16. NEVER accept, forward or store a model ID from a client unless it is an enabled entry in the backend's `config/models.yaml`. NEVER hard-code model IDs in frontend or backend code. They come from the registry or config.
17. NEVER add a non-Groq LLM provider.

## A2. Stop and ask the user before you

- Change a public API contract (rename or remove a field or endpoint, change a status code).
- Write a database migration that drops or renames a column or table, or rewrites data.
- Change the SQLite PRAGMAs, the write-lock design, or the single-process deployment model.
- Change a prompt file, add, enable or remove a model in `models.yaml`, change the default model or fallback order, or change validator rules. These need an eval run.
- Touch auth, secret redaction, rate limiting, CORS, CSP or the sandbox.
- Add a new external service, provider, or dependency.
- Find that the task contradicts these rules or the existing architecture.
- Need to delete more than a few lines of code you did not write in this task.

When you ask, state the question, the options, and your recommendation in under 6 lines.

## A3. Workflow for every task

Follow these steps in order. Do not skip any.

1. **Read the rules.** Read this whole file (Part A and Part B).
2. **Locate the code.** Search the codebase for existing implementations, helpers, and patterns before writing new ones. Reuse first.
3. **Plan.** For changes touching more than 2 files, write a short plan: files to change, what changes, which tests prove it. Keep it under 10 lines.
4. **Write tests first** when fixing a bug (reproduce it with a failing test), and alongside new code for features.
5. **Implement the smallest diff that solves the task.** No drive-by refactors, renames or formatting changes in unrelated code.
6. **Run the checks** (§A5). Fix every failure you introduced.
7. **Self-review the diff** against the checklist in §A7.
8. **Report** using the format in §A8.

If a check fails for a reason unrelated to your change, do not fix it silently. Mention it in the report.

## A4. Repository map

```
frontend/                  # this repository
├── AGENTS.md              # this file (CLAUDE.md points here)
├── src/                   # React app (Part B §1)
├── tests/e2e/             # Playwright specs
├── openapi.json           # copy of the backend's API spec (`pnpm api:sync`); never edit by hand
├── docker-compose.yml     # local run: web only (talks to the backend on VITE_API_BASE_URL)
├── .env.example           # every frontend env var (VITE_* are public), placeholder values only
└── .github/workflows/     # CI
```

Data flow (do not bypass any step):
`client → API route → preprocess (limits, language, redaction) → AST analysis → cache → prompt builder → LLM provider → validator → persist → response`

## A5. Commands

Run commands from the repository root. Use these exact commands, and do not invent alternatives.

| Purpose | Command |
| --- | --- |
| Install | `pnpm install --frozen-lockfile` |
| Format | `pnpm format` |
| Lint | `pnpm lint` |
| Types | `pnpm typecheck` |
| Unit tests | `pnpm test` |
| All tests | `pnpm test && pnpm e2e` |
| Build | `pnpm build` |
| Codegen | `pnpm api:sync && pnpm api:generate` (sync copies `../backend/openapi.json`) |
| Run locally | `docker compose up --build` (start the backend first) |

**Minimum checks before reporting done:** format, lint, types and unit tests. If the backend API changed, also run `pnpm api:sync`, `pnpm api:generate`, then `pnpm typecheck`.

## A6. Universal coding rules

- Match the style of the surrounding code. Consistency beats personal preference.
- Name things by intent: `segment_id`, `explanationStatus`. Do not use `data`, `tmp`, `obj`, `res2` or `x`.
- Keep functions short (aim for under 40 lines) and single-purpose. Extract helpers instead of nesting deeper than 3 levels.
- No magic numbers. Use a named constant or a config value.
- No commented-out code. No `print`/`console.log` debugging left behind.
- A `TODO` must reference an issue: `TODO(#123): reason`. Do not leave open TODOs for work in your own task.
- Handle expected errors explicitly. Never swallow an exception or a rejected promise silently.
- Comments explain *why*, not *what*. Public functions get a docstring or TSDoc.
- Prefer pure functions. Keep side effects (I/O, network, storage) at the edges.
- Every new behaviour needs a test. Every bug fix needs a regression test.
- Update `.env.example`, the README and docs when you add config or change behaviour.
- Record a significant architectural decision as an ADR in the backend repo's `docs/adr/` (ADRs are shared), using the next number and the format Context / Decision / Consequences.

### Configuration and flags

- All config comes from build-time `VITE_*` environment variables, validated by `src/config/env.ts`.
- Every new env var goes in `.env.example` with a placeholder and a one-line comment.
- New user-facing features ship behind a `FEATURE_*` flag that defaults to off.

### LLM rules (all code paths)

- Prompts live in versioned files (the backend's `app/llm/prompts/<name>.v<N>.md`). To change a prompt, create a new version file and update the config. Never edit an existing version.
- Use Groq structured outputs only: `response_format={"type": "json_schema", "json_schema": {"name": ..., "strict": True, "schema": ...}}`. Never parse free text with regex. Do not combine structured outputs with streaming or tool calls, because Groq doesn't support that.
- `temperature ≤ 0.2`, explicit `max_tokens`, explicit timeout on every call.
- Model IDs, labels, default and fallback order live only in the backend's `config/models.yaml`. The frontend gets them only from `GET /api/v1/models`.
- Every response reports `meta.model` (the model that answered), `meta.requested_model` and `meta.fallback_used`. The UI must show the model that answered.

## A7. Self-review checklist (run before reporting)

- [ ] No hard constraint in §A1 is violated.
- [ ] The diff contains only changes needed for the task.
- [ ] Tests were added or updated and pass. No test was skipped or weakened.
- [ ] Format, lint, types and tests are clean.
- [ ] No secrets, user code, or debug output in code or logs.
- [ ] Errors are handled and user-facing messages are safe.
- [ ] Config, `.env.example`, docs and generated API client are updated if affected.
- [ ] New user-facing behaviour is behind a feature flag.

## A8. Completion report format

End every task with exactly this structure:

```
## Summary
<1–3 sentences: what changed and why>

## Files changed
- path/to/file.py — <what changed>

## Verification
- <command> → <pass/fail + key numbers>

## Notes
<risks, follow-ups, pre-existing failures, assumptions made; "None" if none>
```

Do not claim a check passed unless you ran it in this task and saw it pass.

# Part B — Frontend rules

Stack: React 18 · TypeScript strict · Vite · TanStack Query v5 · React Router · `@monaco-editor/react` · Tailwind CSS + CSS-variable tokens · zod · Vitest · Testing Library · MSW · Playwright · pnpm.

## 1. Directory map — put code exactly here

```
src/
├── main.tsx
├── app/                         # providers, router, root layout, root ErrorBoundary
├── api/
│   ├── generated/               # openapi-typescript output — NEVER edit, regenerate with `pnpm api:generate`
│   ├── client.ts                # the ONLY fetch wrapper (base URL, headers, problem+json → ApiError)
│   └── queries/<resource>.ts    # TanStack Query hooks + query key factories
├── features/
│   ├── explain/                 # editor panel, submit flow, explanation panel
│   ├── history/
│   ├── highlight/               # segment ↔ sentence linking, Monaco decorations
│   ├── model-picker/            # Groq model dropdown, selection persistence, fallback notice
│   └── diff/                    # optimize + DiffEditor (behind FEATURE_OPTIMIZE)
│       └── index.ts             # each feature exports its public API ONLY from index.ts
├── components/ui/               # presentational, stateless, no API calls
├── hooks/                       # generic hooks (useDebounce, useMediaQuery)
├── lib/                         # pure TS utilities, framework-free (ranges.ts, format.ts)
├── config/
│   ├── env.ts                   # zod-validated import.meta.env — the ONLY place env is read
│   └── flags.ts
└── styles/
    ├── tokens.css               # design tokens (CSS variables), light + dark
    └── index.css
tests/e2e/              # Playwright specs
```

Place tests next to their source: `ExplanationPanel.tsx` → `ExplanationPanel.test.tsx`.

## 2. Import rules

- Use the `@/` alias for `src/`. Never use `../../..` style imports.
- A feature imports other features only through their `index.ts` (`@/features/history`), never through internal paths.
- `components/ui` never imports from `features/`, `api/` or `app/`.
- `lib/` imports nothing from React or the app.
- `fetch`/`axios` is allowed only in `api/client.ts`.
- `import.meta.env` is allowed only in `config/env.ts`.
- Use named exports only. Default exports are allowed only for lazy-loaded route modules.

## 3. TypeScript rules

- `strict`, `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes` are on. Code must compile with zero errors.
- No `any`. Use `unknown` and narrow it. No `@ts-ignore`. `@ts-expect-error` only with a reason and an issue link.
- No non-null assertions (`!`) except on values proven non-null in the same scope, with a comment.
- Model UI and request state as discriminated unions:
  `type ExplainState = { status: "idle" } | { status: "loading" } | { status: "ok"; data: Explanation } | { status: "error"; error: ApiError }`
- API types come only from `@/api/generated`. If a type is missing, regenerate it. Never redeclare it by hand.
- Validate untrusted runtime data (env, `localStorage`, URL params) with zod.

## 4. Component rules

- Function components and hooks only. One component per file. The file name matches the component name in PascalCase.
- Keep components under about 150 lines. Move logic into a `useXxx` hook in the same feature.
- Type props explicitly with `type Props = { ... }`. Destructure them in the signature.
- Use the stable domain ID as `key` (`segment.id`, `explanation.id`). Never use the array index.
- Do not add `useMemo`/`useCallback`/`React.memo` by default. Add them only for a measured problem or for referential stability that a dependency array needs.
- Do not define components inside other components.
- Use `useEffect` only to sync with external systems (Monaco, DOM, subscriptions). Never use it to derive state or fetch data.
- Use semantic elements first (`button`, `nav`, `main`, `aside`, `ul`). Never put a `div` with `onClick` where a `button` belongs.

## 5. State and data fetching

| State | Location |
| --- | --- |
| Server data | TanStack Query (`api/queries/*`) |
| Selected result | URL `/e/:id` (React Router) |
| Editor text, language, hover target | Local state or a feature context |
| Session ID, UI prefs, selected model ID | `localStorage` via a zod-validated helper wrapped in try/catch |
| Available models | TanStack Query: `useModels()` on `GET /api/v1/models` |

- Never copy query data into `useState`. Derive it.
- Define query keys in a factory: `explanationKeys = { all: ["explanations"] as const, detail: (id: string) => [...explanationKeys.all, id] as const }`.
- Mutations update or invalidate the exact keys they affect.
- Retries: GET queries retry at most 2 times and never on 4xx. Mutations do not retry.
- The live `/analyze` call is debounced by 400 ms and must abort in-flight requests via `AbortSignal`.
- Handle every response state explicitly: `ok`, `low_confidence`, `degraded`, and errors `400`, `413`, `422`, `429` (show the `Retry-After` countdown) and `5xx`.

## 6. Monaco rules

- Lazy-load Monaco (`React.lazy`) in its own chunk and show a skeleton while it loads.
- Register only Python and JavaScript. Do not load other language workers.
- All decorations go through `features/highlight/useSegmentDecorations.ts`. It must keep the decoration IDs and clear them on change and on unmount.
- Convert backend ranges (1-based lines, 0-based columns) only with `@/lib/ranges.ts`. Never convert inline.
- Show syntax errors with `monaco.editor.setModelMarkers`.
- Keep editor options in one constant (`EDITOR_OPTIONS`). Do not change options ad hoc inside components.
- `DiffEditor` lives only in `features/diff` and mounts only when the modal is open.

## 7. Model picker (Groq models)

- The model list comes **only** from `useModels()` (`GET /api/v1/models`, `staleTime` 60 s, refetch on window focus). Never hard-code a model ID, label or default anywhere in the frontend, tests excepted (use MSW fixtures there).
- Render the picker as a labelled, keyboard-operable combobox (`<label>Model</label>`) in the editor toolbar, next to the language picker. It lives in `features/model-picker/ModelPicker.tsx`.
- Each option shows `label`. A `status: "preview"` model gets a "Preview" badge. A model with `available: false` is shown disabled, with the reason and `available_after` formatted in local time ("Rate-limited until 14:05").
- Selection state is held by `useSelectedModel()`:
  1. Read the saved ID from `localStorage` (zod-validated).
  2. If it's in the current list and available, use it.
  3. Otherwise use the entry with `is_default: true`, and show a one-time notice that the saved model isn't available.
  4. Save to `localStorage` on change.
- Send the selected ID as `model` in `POST /explanations` and `POST /explanations/{id}/optimize`. Never send a model that isn't in the current list.
- After a response:
  - Show a model chip with the label of `meta.model`.
  - If `meta.fallback_used` is true, show an inline notice: "Answered by {label of meta.model} because {label of meta.requested_model} was unavailable."
  - If the label isn't in the list (a removed model), show the raw ID.
- History rows show the model chip. The explanation panel has a "Re-explain with…" menu listing the other available models. It reruns the same code with that model and navigates to the new result.
- Changing the model never triggers a request by itself. The user still submits.
- If `GET /models` fails, keep the last cached list if there is one. Otherwise disable the picker with "Models unavailable" and let the request go without `model`, so the server default applies.
- Tests:
  - picker renders options from MSW;
  - disabled and preview states;
  - the fallback to default when the saved model is missing;
  - `model` is sent in the request body;
  - the fallback notice;
  - keyboard selection.

## 8. Rendering LLM output

- Never use `dangerouslySetInnerHTML`. The ESLint rule `react/no-danger` is an error.
- Render explanation text with the restricted renderer in `features/explain/SafeText.tsx`, which allows inline code only.
- Always render the confidence badge, the assumptions list, and the "AI suggestion — not verified" label on optimized code.
- Make an identifier interactive only if it matches a segment or symbol returned by the API.

## 9. Styling

- Use Tailwind utility classes and tokens from `styles/tokens.css`. No hex or rgb values in components. No inline `style` except for computed dynamic values.
- Every color must work in both light and dark themes. Use the token, never a theme-specific color.
- Segment highlights use color plus a non-color cue (gutter glyph and a text label).
- Responsive layout: three panels at 1200 px and wider, a collapsible history panel at 900 px and wider, stacked tabs below 900 px.

## 10. Accessibility (required, not optional)

- Every interactive element must work with the keyboard and show a visible focus ring.
- Every hover behaviour must also trigger on focus.
- Modals trap focus, close on `Esc` and restore focus on close.
- Announce async results and errors through an `aria-live="polite"` region.
- Icon-only buttons need an `aria-label`. Form controls need an associated `<label>`.
- `eslint-plugin-jsx-a11y` must pass. Component tests for panels include an axe check.

## 11. Error and loading states

- Wrap each feature panel in an error boundary. A failure in one panel must not blank the page.
- Every async view implements: empty, loading (skeleton), success, low-confidence, degraded, error and rate-limited.
- Error messages are short and actionable, and show the trace ID with a copy button. Never show raw response bodies or stack traces.

## 12. Recipes — follow these step lists

### 12.1 Consume a new or changed API endpoint
1. Run `pnpm api:sync` then `pnpm api:generate`. Never edit `openapi.json` or `src/api/generated/**`.
2. Add a query or mutation hook and key factory entries in `src/api/queries/<resource>.ts`.
3. Add MSW handlers in `src/test/msw/handlers.ts` using the generated types.
4. Use the hook in the feature and handle all states from §5.
5. Write component tests for the success, loading, error and degraded states.

### 12.2 Add a UI component
1. Generic and presentational → `components/ui/<Name>.tsx`. Feature-specific → `features/<feature>/<Name>.tsx`.
2. Write explicit props, semantic HTML and token-based classes.
3. Add a test that queries by role or label (`getByRole`, `getByLabelText`). Use `getByTestId` only as a last resort.
4. If it's interactive, add a keyboard test and an axe check.

### 12.3 Add a feature-flagged feature
1. Add the flag in `config/flags.ts`, defaulting to `false`.
2. Gate the entry point (button, route) and lazy-load the feature module.
3. Test both the flag-on and flag-off states.

## 13. Testing rules

- **Vitest + Testing Library + MSW** for unit and component tests. Use **Playwright** for E2E in `tests/e2e/`.
- Test user-visible behaviour, not implementation details. Do not assert on class names or internal state.
- Use fake timers for debounce and countdown logic. No real network: MSW only.
- `lib/` and feature hooks need ≥ 80% coverage. Never lower thresholds.
- Snapshot tests only for small, stable output. Never snapshot whole panels.
- E2E specs to keep green: paste → explain → hover highlights code; switch model → explain → model chip matches; re-explain with another model; fallback notice; reopen from history; degraded mode; rate-limited state; diff modal with the flag on.

## 14. Performance

- Initial JS must stay ≤ 250 KB gzip, excluding the Monaco chunk. `pnpm size` must pass.
- Lazy-load the diff feature, Monaco and any route that isn't on the main screen.
- Virtualize the history list when it holds more than 100 items.
- Never import a whole library for one function, for example all of `lodash`.

## 15. Security

- Only `VITE_*` public values in env. Never put a secret in the frontend.
- `localStorage` holds only the session ID and UI preferences. Never store code, results or tokens.
- External links use `target="_blank" rel="noopener noreferrer"`.

## 16. Done criteria (frontend)

Run and pass:

```
pnpm format:check
pnpm lint
pnpm typecheck
pnpm test
pnpm build
pnpm size
```

Also run `pnpm e2e` if you changed a user flow, routing or API usage. Then report using the format in §A8.
