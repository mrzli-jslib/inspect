# @mrzli-jslib/inspect

Turns any value into a short, safe text for messages.

`README.md` documents its API.

## Rules

- Read `docs/conventions/shared/` and `docs/conventions/library.md` before
  changing code, tests or docs.
- `docs/conventions/shared/` is copied from the meta repository and is not
  edited here. This library's own rules go in `docs/conventions/library.md`.
  A library rule may override a shared one, with the reason stated.
- `src/index.ts` is the public API. A change to its exports updates the
  README in the same change.
- The library is self-contained. Nothing in it depends on the meta repository
  or on sibling folders.
- Bun is the package manager and runner, unless
  `docs/conventions/library.md` names an exception.
- Ask before changing `bunfig.toml`. It sets how dependencies are installed:
  exact versions and a minimum release age.
- Work in progress goes in `.scratch/`. Transient files go in
  `.scratch/temp/`, which Git ignores. Potential work goes in
  `.scratch/backlog.md`.

## Checks

- `bun run verify` for every change.
- `git diff --check` for every change.
- `bun run coverage` prints a per-file coverage table on demand. It has no
  thresholds and is not part of `verify`.
