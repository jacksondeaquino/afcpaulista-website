---
name: Vite + workspace api-client-react duplicate react-query
description: How to wire @workspace/api-client-react (react-query hooks) into a Vite web artifact without "Invalid hook call / multiple copies of React".
---

When a Vite web artifact consumes the source workspace lib `@workspace/api-client-react`
(which depends on `@tanstack/react-query`) AND also imports `@tanstack/react-query`
directly (e.g. for `QueryClientProvider`), Vite pre-bundles the app's react-query but
leaves the linked workspace lib's import raw. That yields two react-query instances and
surfaces as "Invalid hook call... more than one copy of React" + a QueryClientProvider
crash — even though pnpm has only one physical copy installed.

**Fix (vite.config.ts):**
- add `@tanstack/react-query` to `resolve.dedupe`
- add `optimizeDeps.include: ['@workspace/api-client-react', '@tanstack/react-query']`

**Why:** forcing the linked lib into pre-bundling makes both the app and the lib share a
single optimized react-query instance, so the React/query context matches.

**How to apply:** any web (Vite) artifact that starts using generated react-query hooks
from `@workspace/api-client-react` needs these two vite config entries. Mobile (Expo/Metro)
is unaffected.

**Stale pre-bundle after codegen:** when codegen adds a NEW export (e.g. a new
`useCreate*` hook) to `@workspace/api-client-react`, the Vite dev server keeps serving its
old optimized bundle and the page errors with "does not provide an export named '...'".
A plain workflow restart is NOT enough — the optimize cache hash doesn't change. Fix: delete
`artifacts/<web-artifact>/node_modules/.vite` then restart the web workflow so Vite re-bundles.
