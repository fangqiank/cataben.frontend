# cataben.frontend

The frontend for **Cataben** — a leetcode-styled coding-challenge & learning platform. Built with **Next.js 16** (App Router), **React 19**, **Tailwind CSS v4**, and **shadcn/ui**.

Design direction: **leetcode.cn light palette** + **leetcode.com problem-set layout** — single light theme (no dark mode, no orange), Chinese UI text.

## Tech stack

| | |
|---|---|
| **Framework** | Next.js 16 (App Router) · middleware file is `proxy.ts` (Next 16 convention) |
| **UI** | React 19 · Tailwind CSS v4 (CSS-first config in `app/globals.css`) · shadcn/ui (`new-york`) |
| **Auth** | `@clerk/nextjs` — session token forwarded to the backend as a `Bearer` token |
| **Server state** | `@tanstack/react-query` |
| **Editor** | `@monaco-editor/react` (challenge IDE, C#, client-only dynamic import) |
| **Misc** | `radix-ui` (unified package) · `sonner` (toasts) · `react-resizable-panels` |
| **Package manager** | pnpm |

## Pages

- `/dashboard` — overview (level, XP, gems, streak, recent activity)
- `/problems` + `/problems/[id]` — challenge playground / IDE (Monaco editor, run + submit, test-case & result panels)
- `/learning-paths` + `/learning-paths/[id]` — curated learning paths
- `/achievements` — achievement wall
- `/leaderboard` — rankings (all / month / week / 30d / 7d)
- `/activity` — submission heatmap
- `/rewards` — gem reward store
- `/membership` — plans + checkout
- `/account` — profile & billing
- `/admin/*` — admin content-management dashboard (Admin role only)

## Getting started

```bash
pnpm install
pnpm run dev      # http://localhost:3000
```

### Environment

Copy `.env.example` → `.env.local` and fill in real values:

| Var | Purpose |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Backend URL (default `http://localhost:5000`) |
| `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` | Clerk publishable key (client bundle) |
| `CLERK_SECRET_KEY` | Clerk secret key (**server-only**) |

Get both Clerk keys from https://dashboard.clerk.com. `.env.local` is gitignored; `.env.example` holds placeholders only.

### Backend

The backend lives in `Cataben.Backend` (.NET 10, Clean Architecture). The frontend forwards the Clerk session token to `/api/*` as a Bearer token; the backend resolves the internal user via `User.ExternalId`.

## Scripts

```bash
pnpm run dev            # dev server
pnpm run build          # production build
pnpm run lint           # eslint
pnpm exec tsc --noEmit  # typecheck
```

## Conventions

- **Server state**: each feature has a `lib/hooks/useX.ts` (read = `useQuery`, write = `useMutation` + `invalidateQueries` + `sonner` toast) and a thin `lib/api/x.ts` fetcher built on `apiFetch` (`lib/api/client.ts`).
- **shadcn/ui** primitives live in `components/ui/`; project-specific UI in feature folders under `components/`.
- **Design tokens** (`--color-*`) are defined in `app/globals.css` — single light theme, no dark mode, no orange.
- No `react-hook-form` / `zod` — forms use `useState` + a shared `Field` helper + toast.
