---
name: "@types/react dedupe override"
description: Why the workspace pins @types/react via pnpm overrides and what breaks without it
---

The pnpm workspace has a root override pinning `@types/react` (~19.1.x) and `@types/react-dom`.

**Why:** The Expo mobile app requires `@types/react` ~19.1 while the catalog range (^19.2) drifted newer after a lockfile refresh, producing two installed versions. Radix/shadcn packages then peer-resolve against a different copy than the app compiles with, causing baffling website typecheck errors ("Two different types with this name exist") in untouched shadcn files.

**How to apply:** If website typecheck suddenly fails inside `components/ui/*` with type-identity errors after a merge or `pnpm install`, check `ls node_modules/.pnpm | grep '@types+react@'` for duplicates and keep the override in `pnpm-workspace.yaml` in sync with the React runtime version. Don't remove the override when bumping React types — bump both together.
