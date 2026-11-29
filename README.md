<div align="center">
  <a href="https://stateglyph.js.org/">
    <img src="./apps/docs/public/stateglyph-sg-favicon.png" alt="StateGlyph logo" width="72" height="72" />
  </a>

  <h1>StateGlyph</h1>

  <p>
    <strong>Icons that understand interface state.</strong><br />
    One typed, animated, accessible React component per action — 55 icons, 161 states, 14 categories.
  </p>

  <p>
    <a href="https://github.com/kamalhara/StateGlyph/actions/workflows/ci.yml">
      <img src="https://github.com/kamalhara/StateGlyph/actions/workflows/ci.yml/badge.svg?branch=master" alt="CI" />
    </a>
    <a href="https://www.npmjs.com/package/@stateglyph/react">
      <img src="https://img.shields.io/npm/v/@stateglyph/react.svg?logo=npm&color=34d399" alt="npm version" />
    </a>
    <a href="https://stateglyph.js.org/">
      <img src="https://img.shields.io/badge/docs-stateglyph.js.org-34d399.svg" alt="Documentation" />
    </a>
    <a href="https://stateglyph.js.org/icons">
      <img src="https://img.shields.io/badge/icons-55%20%C2%B7%20161%20states-5c625d.svg" alt="55 icons, 161 states" />
    </a>
    <a href="./LICENSE">
      <img src="https://img.shields.io/badge/license-MIT-5c625d.svg" alt="License: MIT" />
    </a>
  </p>

  <p>
    <a href="https://stateglyph.js.org/icons">Browse Icons</a> ·
    <a href="https://stateglyph.js.org/docs">Documentation</a> ·
    <a href="#quick-start">Quick Start</a> ·
    <a href="#packages">Packages</a>
  </p>

  <br />

  <a href="https://stateglyph.js.org/">
    <img src="./.github/assets/stateglyph-readme-hero.png" alt="StateGlyph upload icon transitioning from idle to loading to success" width="760" />
  </a>
</div>

---

## Quick Start

Install the React package (or [copy components directly with the CLI](#copy--own-with-the-cli)):

```bash
npm install @stateglyph/react
```

Pass a typed `state` prop instead of swapping separate icon imports:

```tsx
import { UploadStateIcon } from "@stateglyph/react";

export function UploadButton({
  status,
}: {
  status: "idle" | "loading" | "success" | "error";
}) {
  return (
    <button>
      <UploadStateIcon state={status} size={18} />
      Upload file
    </button>
  );
}
```

Or import a single icon directly for smaller entry points:

```tsx
import { UploadStateIcon } from "@stateglyph/react/upload";
```

> StateGlyph is an early `0.2.0` release built on [Lucide](https://lucide.dev/). The API may evolve before `1.0.0`.

---

## Why StateGlyph?

Stop juggling separate icon imports and conditional JSX for every UI state:

<table>
<tr>
<th>Before</th>
<th>With StateGlyph</th>
</tr>
<tr>
<td>

```tsx
import { Upload, LoaderCircle, CircleCheck, CircleAlert } from "lucide-react";

{
  status === "idle" && <Upload />;
}
{
  status === "loading" && <LoaderCircle className="animate-spin" />;
}
{
  status === "success" && <CircleCheck />;
}
{
  status === "error" && <CircleAlert />;
}
```

</td>
<td>

```tsx
import { UploadStateIcon } from "@stateglyph/react";

<UploadStateIcon state={status} />;
```

</td>
</tr>
</table>

- **Typed states** — Every component narrows `state` to a TypeScript literal union so invalid states are caught at compile time.
- **Built-in transitions** — Outgoing and incoming glyphs blend smoothly on every change, and continuous states spin automatically with zero setup.
- **Accessible by default** — Decorative (`aria-hidden="true"`) out of the box, with automatic state-aware labels when `decorative={false}`.
- **Package or CLI** — Install `@stateglyph/react` or copy editable `.tsx` source directly into your project.

---

## Copy & Own with the CLI

Prefer zero runtime StateGlyph dependencies? Generate self-contained TypeScript components straight into your codebase:

```bash
npx @stateglyph/cli list
npx @stateglyph/cli add upload
npx @stateglyph/cli add upload save --dir src/components/stateglyph
npx @stateglyph/cli add all
```

Generated files depend only on `react` and `lucide-react`. Existing files are skipped unless you pass `--force` (preview changes first with `--dry-run`).

---

## Props & Transitions

Every icon component accepts standard SVG props plus:

| Prop           | Type                   | Default               | Purpose                                                          |
| -------------- | ---------------------- | --------------------- | ---------------------------------------------------------------- |
| `state`        | `string` literal union | **Required**          | Current visual state (e.g. `"idle"`, `"loading"`, `"done"`)      |
| `size`         | `number \| string`     | `24`                  | Width and height of the SVG                                      |
| `strokeWidth`  | `number`               | `2`                   | SVG stroke width                                                 |
| `decorative`   | `boolean`              | `true`                | Set `false` to announce state with `role="img"` and `aria-label` |
| `label`        | `string`               | State label           | Custom `aria-label` when `decorative={false}`                    |
| `transition`   | `StateIconTransition`  | Definition default    | `"crossfade"`, `"scale-fade"`, `"rotate"`, `"slide"`, `"morph"`  |
| `duration`     | `number`               | Preset / CSS variable | Transition duration in milliseconds (`0` disables transition)    |
| `spinDuration` | `number`               | `900`                 | Continuous spin duration in milliseconds                         |
| `animated`     | `boolean`              | `true`                | Set `false` to disable all state transitions and spinning        |

```tsx
import { ThemeStateIcon, WifiStateIcon, PriorityStateIcon } from "@stateglyph/react";

<ThemeStateIcon state="dark" duration={300} transition="rotate" />
<WifiStateIcon state="weak" transition="scale-fade" />
<PriorityStateIcon state="high" animated={false} />
```

All animations respect `prefers-reduced-motion` automatically. To configure timing presets via CSS variables (`--stateglyph-duration`, `--stateglyph-spin-duration`, `--stateglyph-easing`), optionally import `@stateglyph/transitions`:

```ts
import "@stateglyph/transitions/styles.css";
```

---

## Accessibility

Icons are decorative (`aria-hidden="true"`) when sitting next to text labels. When an icon is the sole indicator of state, set `decorative={false}`:

```tsx
// Decorative (default) — inside a labeled button
<UploadStateIcon state="loading" />

// Semantic — standalone status indicator
<UploadStateIcon state="success" decorative={false} label="Upload complete" />
```

---

## Icon Catalog

**55 icons · 161 states · 14 categories** — [browse interactive previews →](https://stateglyph.js.org/icons) or inspect [source definitions](./packages/core/src/icons).

| Category            | Icons                                                                                         |
| ------------------- | --------------------------------------------------------------------------------------------- |
| Navigation & layout | `menu`, `expand`, `sidebar`, `view`, `chevron-vertical`, `chevron-horizontal`, `panel`        |
| Media controls      | `play-pause`, `playback`, `volume`, `microphone`, `camera`, `fullscreen`, `repeat`, `shuffle` |
| Async workflows     | `upload`, `download`, `save`, `delete`, `refresh`, `sync`, `send`, `install`, `publish`       |
| Connectivity        | `wifi`, `bluetooth`, `ethernet`, `cellular`                                                   |
| Security & privacy  | `lock`, `visibility`, `shield`, `authentication`                                              |
| Files & folders     | `folder`, `file-access`, `archive`, `link`                                                    |
| Feedback & toggles  | `copy`, `like`, `bookmark`                                                                    |
| Appearance          | `theme`, `brightness`, `contrast`                                                             |
| Editing tools       | `tool`, `text-format`, `alignment`                                                            |
| Productivity        | `task`, `priority`, `pin`                                                                     |
| Weather & time      | `weather`, `daylight`, `temperature`                                                          |
| Commerce            | `payment`, `add-to-cart`                                                                      |
| Form states         | `submit`                                                                                      |
| Notifications       | `notification`                                                                                |

---

## Packages

| Package                                             | Version | Purpose                                              |
| --------------------------------------------------- | ------- | ---------------------------------------------------- |
| [`@stateglyph/react`](./packages/react)             | `0.2.0` | Ready-to-use, tree-shakeable React components        |
| [`@stateglyph/cli`](./packages/cli)                 | `0.2.0` | Copy-and-own component generator                     |
| [`@stateglyph/core`](./packages/core)               | `0.2.0` | Framework-independent icon definitions and metadata  |
| [`@stateglyph/transitions`](./packages/transitions) | `0.2.0` | Optional CSS timing presets and reduced-motion rules |

---

## Local Development

```bash
npm install
npm run dev
```

Before opening a pull request, run:

```bash
npm run lint
npm run typecheck
npm test
npm run build
```

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines.

## License

StateGlyph is licensed under the [MIT License](./LICENSE). Underlying glyphs are sourced from [Lucide](https://lucide.dev/) under the ISC License.
