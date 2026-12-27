# Immutable sort (copy, then sort)

**Impact:** MEDIUM-HIGH

Do not mutate props/state arrays with `.sort()`. Copy, then sort.

**Incorrect:**

```typescript
const sorted = useMemo(() => items.sort((a, b) => a.name.localeCompare(b.name)), [items]);
```

**Correct:**

```typescript
const sorted = useMemo(() => [...items].sort((a, b) => a.name.localeCompare(b.name)), [items]);
```

`.toSorted()` is ES2023 and fails `pnpm type-check` here: `tsconfig.app.json` sets `lib` to ES2020.
