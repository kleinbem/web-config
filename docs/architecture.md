# Architecture

`@kleinbem/web-config` is the shared zero-build-step configuration, design-token, and Svelte 5 component library consumed across the kleinbem web apps (`foyer`, `attic-ui`, `kleinbem-site`, `cadre`, `coderabbit-steward`, etc.).

## Module Boundaries

| Layer | Path | Responsibility |
|---|---|---|
| Build & TS config | `src/vite.js`, `src/vite.d.ts`, `src/index.js`, `src/index.d.ts`, `tsconfig.base.json`, `tsconfig.svelte.json` | `defineWebConfig()` wiring Tailwind v4, SvelteKit 3 (runes for app code, deterministic source-hash build version, default `adapter-static`), and the `web-config:init-check` Vite warning plugin. |
| Blocking FOUC init & CLI | `src/initTheme.js`, `src/initFontSize.js`, `src/initHtml.js`, `bin/web-config.js` | Self-contained `<head>` scripts (`getInitThemeScript`, `getInitFontSizeScript`) plus `syncInitBlock` / `checkInitBlock` and the `web-config sync` / `check` CLI keeping `<consumer>/src/app.html` blocks in sync. |
| Reactive state controllers | `src/persisted.svelte.js`, `src/theme.svelte.js`, `src/fontSize.svelte.js` | Cross-tab `localStorage`-backed Svelte 5 runes controllers (`Persisted`, `Theme`, `FontSize`) with token-stacked `attach()` ownership of `document.documentElement`. |
| Pure UI helpers | `src/commandPalette.js`, `src/radioGroup.js` | Pure, Svelte-free helpers for command filtering (`filterCommandItems`), safe URL resolution (`resolveCommandUrl`), and roving-tabindex radio navigation (`moveRadioIndex`, `handleRadioKeydown`). |
| Svelte 5 components | `src/ThemeToggle.svelte`, `src/FontSizeToggle.svelte`, `src/StatusDot.svelte`, `src/CommandPalette.svelte` | Accessible runes components with hand-maintained `.d.ts` files matching every `package.json` export. |
| Design tokens & CSS | `src/theme.css`, `src/theme-dark.css`, `src/theme-light.css`, `src/base.css`, `src/badges.css`, `src/prose.css`, `src/styles.css` | Light/dark `light-dark()` semantic tokens (`--color-bg`, `--color-surface`, `--color-surface-high`, `--color-accent`, `--color-accent-soft-fg`, status tokens) and Tailwind v4 utilities. |
| Verification harness | `fixture/`, `scripts/install-fixture.js`, `test/` | Packed-tarball consumer fixture built and type-checked by `npm run check`, plus hermetic `node:test` suites (`test/initHtml.test.js`, `test/state.test.js`, `test/commandPalette.test.js`, `test/radioGroup.test.js`, `test/vite.test.js`, `test/theme.test.js`). |

## Key Invariants

- **Zero build step**: Ship plain ESM JavaScript with JSDoc and explicit `.d.ts` files; never add `prepare`, `build`, or install scripts to `package.json` because consumers install directly from GitHub tags.
- **Export parity**: Every public entry point in `package.json` `exports` has matching runtime + `.d.ts` files and is exercised in `fixture/src/routes/+page.svelte`.
- **WCAG AA token contract** (enforced by `test/theme.test.js`):
  - `--color-fg` and `--color-muted` meet `>= 4.5:1` on `bg`, `surface`, and `surface-high` in both light and dark themes.
  - `--color-accent` is a filled button background paired with `--color-accent-fg` (`#ffffff`); for accent foreground text on surfaces/tinted pills, use `--color-accent-soft-fg` (paired with `--color-accent-soft` when tinted).
- **Safe command navigation**: `CommandPalette` routes `item.url` through `resolveCommandUrl` so only `http:`, `https:`, and relative paths are navigated; `javascript:`, `data:`, and `//` URLs are rejected.
- **Consumer compatibility**: Changes reach consumers when `version` is bumped in `package.json` and tagged `vX.Y.Z` after merge.
